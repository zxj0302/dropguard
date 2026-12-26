import type { Context, Next } from 'hono';

interface QuotaRecord {
  date: string; // YYYY-MM-DD
  count: number;
}

export interface QuotaLimiterStub {
  consume(scopeKey: string, date: string, limit: number): Promise<{ allowed: boolean; count: number; limit: number }>;
  rollback(scopeKey: string, date: string): Promise<number>;
  getCount(scopeKey: string, date: string): Promise<number>;
  reset(scopeKey: string): Promise<void>;
}

export interface QuotaLimiterNamespace {
  getByName(name: string): QuotaLimiterStub;
}

const DAILY_FREE_LIMIT = 3;
const DEFAULT_IP_DAILY_FREE_LIMIT = 30;
const DEFAULT_FREE_MODE_IP_DAILY_LIMIT = 200;
const MAX_MAP_ENTRIES = 5000;
const PRUNE_THROTTLE_MS = 5 * 60 * 1000;

// Regular expression ensuring strict character set and length boundaries:
// 8 to 128 characters, allowing alphanumeric, hyphens, underscores, and dots.
const DEVICE_ID_REGEX = /^[a-zA-Z0-9_.-]{8,128}$/;

/**
 * Validates whether a device ID conforms to security and operational boundaries.
 * Prevents empty strings, whitespace spoofing, and oversized keys in memory maps.
 */
export function isValidDeviceId(id: unknown): id is string {
  if (typeof id !== 'string') return false;
  const trimmed = id.trim();
  if (trimmed.length < 8 || trimmed.length > 128) return false;
  if (trimmed === 'undefined' || trimmed.length === 0 || trimmed === 'null' || trimmed === '[object Object]') return false;
  return DEVICE_ID_REGEX.test(trimmed);
}

/**
 * Sanitizes and extracts a valid device ID, or returns null if invalid.
 */
export function sanitizeAndValidateDeviceId(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  return isValidDeviceId(trimmed) ? trimmed : null;
}

// In-memory fallback quota storage (keyed by device_id) used when QUOTA_LIMITER DO is absent (Node/tests)
const deviceQuotas = new Map<string, QuotaRecord>();

// Pro subscriber entitlements with optional Node.js disk persistence via registration hooks.
export interface ProRecord {
  expiresAt?: number | null; // epoch ms
  plan?: string;
  activatedAt?: number;
  paymentIntent?: string;
  sessions?: string[]; // processed Stripe checkout session ids (idempotency)
}

const PRO_CACHE_TTL_MS = 30_000;
const proCacheAt = new Map<string, number>();

const MONTHLY_VALIDITY_MS = 31 * 24 * 3600 * 1000;
const ANNUAL_VALIDITY_MS = 366 * 24 * 3600 * 1000;

const proDevices = new Map<string, ProRecord>();

let savePersistedProDevicesHook: ((devices: Map<string, ProRecord>) => boolean) | null = null;
let clientIpFallbackHook: ((c: Context) => string | null | undefined) | null = null;

/**
 * Registers Node-only disk persistence callbacks for Pro entitlements.
 * Never imported or called in Cloudflare Workers.
 */
export function registerNodeQuotaPersistence(
  loader: () => Map<string, ProRecord>,
  saver: (devices: Map<string, ProRecord>) => boolean
): void {
  savePersistedProDevicesHook = saver;
  try {
    const loaded = loader();
    for (const [id, rec] of loaded.entries()) {
      if (!proDevices.has(id)) {
        proDevices.set(id, rec);
      }
    }
  } catch {
    // ignore
  }
}

/**
 * Registers Node-only remote address fallback hook.
 */
export function registerClientIpFallback(fn: (c: Context) => string | null | undefined): void {
  clientIpFallbackHook = fn;
}

function savePersistedProDevices(devices: Map<string, ProRecord>): boolean {
  if (!savePersistedProDevicesHook) return false;
  try {
    return savePersistedProDevicesHook(devices);
  } catch {
    return false;
  }
}

/**
 * Determines whether FREE_MODE is enabled in the current environment/request context.
 */
export function isFreeMode(c?: Context): boolean {
  const ctxVal = (c?.env as Record<string, unknown> | undefined)?.FREE_MODE;
  if (ctxVal !== undefined && ctxVal !== null && String(ctxVal).trim() !== '') {
    return String(ctxVal).trim().toLowerCase() === 'true';
  }
  if (typeof process !== 'undefined' && process.env?.FREE_MODE !== undefined && process.env.FREE_MODE.trim() !== '') {
    return process.env.FREE_MODE.trim().toLowerCase() === 'true';
  }
  return false;
}

function readPositiveIntEnv(c: Context | undefined, key: string, fallback: number): number {
  const ctxVal = (c?.env as Record<string, unknown> | undefined)?.[key];
  if (ctxVal !== undefined && ctxVal !== null) {
    const parsed = Number(ctxVal);
    if (Number.isFinite(parsed) && parsed > 0) return Math.floor(parsed);
  }
  if (typeof process !== 'undefined' && process.env?.[key]) {
    const parsed = Number(process.env[key]);
    if (Number.isFinite(parsed) && parsed > 0) return Math.floor(parsed);
  }
  return fallback;
}

/**
 * Enforces hard memory boundaries on ephemeral quota counters to eliminate memory amplification attacks.
 */
export function enforceMemoryMapCap(): boolean {
  if (deviceQuotas.size <= MAX_MAP_ENTRIES) return true;
  const today = getTodayDateString();
  for (const [key, record] of deviceQuotas.entries()) {
    if (record.date !== today) deviceQuotas.delete(key);
  }
  if (deviceQuotas.size <= MAX_MAP_ENTRIES) return true;
  for (const [key, record] of deviceQuotas.entries()) {
    if (record.count === 0) deviceQuotas.delete(key);
  }
  return deviceQuotas.size <= MAX_MAP_ENTRIES;
}

export interface ActivateOptions {
  /** 'monthly' (31 days) or 'annual' (366 days). Omit for a non-expiring (admin/dev) activation. */
  plan?: 'monthly' | 'annual';
  /** Stripe checkout session id; used to make activation idempotent (webhook + redirect). */
  sessionId?: string;
  paymentIntent?: string;
}

export async function activateProDeviceAsync(
  deviceId: string,
  options: ActivateOptions = {},
  kv?: any
): Promise<boolean> {
  const safeId = sanitizeAndValidateDeviceId(deviceId);
  if (!safeId) return false;

  const now = Date.now();
  let existing = proDevices.get(safeId);

  if (kv && typeof kv.get === 'function') {
    try {
      existing = (await kv.get(`pro:${safeId}`, 'json')) ?? existing;
    } catch {
      // ignore
    }
  }

  if (options.sessionId && existing?.sessions?.includes(options.sessionId)) return true;

  const next: ProRecord = { ...(existing || {}) };
  next.activatedAt = now;
  if (options.plan) {
    const duration = options.plan === 'annual' ? ANNUAL_VALIDITY_MS : MONTHLY_VALIDITY_MS;
    const wasPermanent = existing !== undefined && (existing.expiresAt === null || existing.expiresAt === undefined);
    if (wasPermanent) {
      next.expiresAt = null;
    } else {
      const base = Math.max(now, existing?.expiresAt ?? now);
      next.expiresAt = base + duration;
    }
    next.plan = options.plan;
  } else {
    next.expiresAt = null;
  }
  if (options.paymentIntent) next.paymentIntent = options.paymentIntent;
  if (options.sessionId) next.sessions = [...(existing?.sessions || []), options.sessionId].slice(-20);

  proDevices.set(safeId, next);
  proCacheAt.set(safeId, Date.now());
  let kvOk = true;

  if (kv && typeof kv.put === 'function') {
    try {
      await kv.put(`pro:${safeId}`, JSON.stringify(next));
      if (next.paymentIntent) {
        await kv.put(`pi:${next.paymentIntent}`, safeId);
      }
    } catch (err) {
      kvOk = false;
      console.error(`[DropGuard Quota] ❌ Failed to write Pro device to KV: ${(err as Error)?.message}`);
    }
  }

  savePersistedProDevices(proDevices);

  return kvOk;
}

export function activateProDevice(deviceId: string, options: ActivateOptions = {}): boolean {
  const safeId = sanitizeAndValidateDeviceId(deviceId);
  if (!safeId) return false;

  const now = Date.now();
  const existing = proDevices.get(safeId);

  if (options.sessionId && existing?.sessions?.includes(options.sessionId)) return true;

  const next: ProRecord = { ...(existing || {}) };
  next.activatedAt = now;
  if (options.plan) {
    const duration = options.plan === 'annual' ? ANNUAL_VALIDITY_MS : MONTHLY_VALIDITY_MS;
    const wasPermanent = existing !== undefined && (existing.expiresAt === null || existing.expiresAt === undefined);
    if (wasPermanent) {
      next.expiresAt = null;
    } else {
      const base = Math.max(now, existing?.expiresAt ?? now);
      next.expiresAt = base + duration;
    }
    next.plan = options.plan;
  } else {
    next.expiresAt = null;
  }
  if (options.paymentIntent) next.paymentIntent = options.paymentIntent;
  if (options.sessionId) next.sessions = [...(existing?.sessions || []), options.sessionId].slice(-20);

  proDevices.set(safeId, next);
  savePersistedProDevices(proDevices);
  return true;
}

export async function getProRecordAsync(deviceId: string, kv?: any): Promise<ProRecord | null> {
  const safeId = sanitizeAndValidateDeviceId(deviceId);
  if (!safeId) return null;

  if (kv && typeof kv.get === 'function') {
    const rec = await kv.get(`pro:${safeId}`, 'json');
    if (rec && typeof rec === 'object') {
      return rec as ProRecord;
    }
    return null;
  }

  return proDevices.get(safeId) ?? null;
}

export async function isProDeviceAsync(deviceId: string, kv?: any): Promise<boolean> {
  const safeId = sanitizeAndValidateDeviceId(deviceId);
  if (!safeId) return false;

  const cached = proDevices.get(safeId);
  const cachedAt = proCacheAt.get(safeId) ?? 0;
  const usable = (rec: ProRecord) => !(typeof rec.expiresAt === 'number' && rec.expiresAt <= Date.now());

  if (!kv || typeof kv.get !== 'function') {
    return Boolean(cached && usable(cached));
  }

  if (cached && Date.now() - cachedAt < PRO_CACHE_TTL_MS) {
    return usable(cached);
  }
  try {
    const rec = await kv.get(`pro:${safeId}`, 'json');
    if (rec && typeof rec === 'object') {
      proDevices.set(safeId, rec);
      proCacheAt.set(safeId, Date.now());
      return usable(rec);
    }
    proDevices.delete(safeId);
    proCacheAt.delete(safeId);
    return false;
  } catch {
    return Boolean(cached && usable(cached));
  }
}

export function isProDevice(deviceId: string): boolean {
  const safeId = sanitizeAndValidateDeviceId(deviceId);
  if (!safeId) return false;
  const rec = proDevices.get(safeId);
  if (!rec) return false;
  if (typeof rec.expiresAt === 'number' && rec.expiresAt <= Date.now()) return false;
  return true;
}

/**
 * Revokes Pro for a device (admin reset or refund).
 * Fails closed when KV is bound: propagates/returns false if KV read/delete fails,
 * and deletes both `pro:${deviceId}` and `pi:${paymentIntent}` index keys.
 */
export async function revokeProDeviceAsync(deviceId: string, kv?: any): Promise<boolean> {
  const safeId = sanitizeAndValidateDeviceId(deviceId);
  if (!safeId) return false;

  const cachedRec = proDevices.get(safeId);
  let paymentIntent = cachedRec?.paymentIntent;
  let existed = proDevices.has(safeId);

  if (kv && typeof kv.delete === 'function') {
    if (!paymentIntent && typeof kv.get === 'function') {
      const kvRec = await kv.get(`pro:${safeId}`, 'json');
      if (kvRec && typeof kvRec === 'object') {
        existed = true;
        if (typeof (kvRec as ProRecord).paymentIntent === 'string') {
          paymentIntent = (kvRec as ProRecord).paymentIntent;
        }
      }
    }
    await kv.delete(`pro:${safeId}`);
    if (paymentIntent) {
      await kv.delete(`pi:${paymentIntent}`);
    }
  }

  proDevices.delete(safeId);
  proCacheAt.delete(safeId);
  savePersistedProDevices(proDevices);

  return existed || Boolean(kv);
}

export function revokeProDevice(deviceId: string): boolean {
  const safeId = sanitizeAndValidateDeviceId(deviceId);
  if (!safeId || !proDevices.has(safeId)) return false;
  proDevices.delete(safeId);
  savePersistedProDevices(proDevices);
  return true;
}

/**
 * Finds the device bound to a Stripe PaymentIntent (used for refund handling).
 * Propagates KV read errors so callers can fail closed and request retry.
 */
export async function findDeviceByPaymentIntentAsync(paymentIntent: string, kv?: any): Promise<string | null> {
  if (!paymentIntent) return null;
  for (const [id, rec] of proDevices.entries()) {
    if (rec.paymentIntent === paymentIntent) return id;
  }
  if (kv && typeof kv.get === 'function') {
    const foundId = await kv.get(`pi:${paymentIntent}`);
    if (foundId) return foundId;
  }
  return null;
}

export function findDeviceByPaymentIntent(paymentIntent: string): string | null {
  if (!paymentIntent) return null;
  for (const [id, rec] of proDevices.entries()) {
    if (rec.paymentIntent === paymentIntent) return id;
  }
  return null;
}

const DEFAULT_UPGRADE_HOST = 'localhost:8787';

/**
 * Safely constructs the Pro upgrade URL without trusting unvalidated client headers.
 */
export function generateSafeUpgradeUrl(c: Context, deviceId: string): string {
  let lang = 'en';
  try {
    const queryLang = typeof c?.req?.query === 'function' ? c.req.query('lang') : undefined;
    if (queryLang) {
      lang = queryLang.toLowerCase().startsWith('zh') ? 'zh' : 'en';
    } else {
      const acceptLang = (typeof c?.req?.header === 'function' ? c.req.header('accept-language') : '') || '';
      if (acceptLang.toLowerCase().includes('zh')) {
        lang = 'zh';
      }
    }
  } catch {
    // fallback to 'en'
  }

  const configuredBaseUrl =
    (c?.env as any)?.APP_BASE_URL ||
    (c?.env as any)?.PUBLIC_URL ||
    (c?.env as any)?.UPGRADE_BASE_URL ||
    (typeof process !== 'undefined' ? (process.env?.APP_BASE_URL || process.env?.PUBLIC_URL || process.env?.UPGRADE_BASE_URL) : '');

  if (configuredBaseUrl) {
    try {
      const parsed = new URL(configuredBaseUrl);
      return `${parsed.origin}/pricing?deviceId=${encodeURIComponent(deviceId)}&lang=${lang}`;
    } catch {
      // Ignore invalid URL format in env and fallback to whitelist check
    }
  }

  const rawAllowedHosts =
    ((c?.env as any)?.ALLOWED_HOSTS ? String((c.env as any).ALLOWED_HOSTS) : '') ||
    (typeof process !== 'undefined' && process.env?.ALLOWED_HOSTS ? process.env.ALLOWED_HOSTS : '');
  const envHosts = rawAllowedHosts ? rawAllowedHosts.split(',') : [];

  const allowedHosts = new Set<string>([
    'localhost:8787',
    '127.0.0.1:8787',
    'localhost',
    '127.0.0.1',
    'dropguard-api.dropguard.workers.dev',
    'api.dropguard.io',
    'dropguard.io',
    ...envHosts.map((h: string) => h.trim().toLowerCase()),
  ]);

  const appBaseUrl = (c?.env as any)?.APP_BASE_URL || (typeof process !== 'undefined' && process.env?.APP_BASE_URL ? process.env.APP_BASE_URL : '');
  if (appBaseUrl) {
    try {
      const parsedUrl = new URL(appBaseUrl);
      if (parsedUrl.host) allowedHosts.add(parsedUrl.host.toLowerCase());
    } catch {
      // ignore
    }
  }

  const rawHeader = c.req.header('x-forwarded-host') || c.req.header('host') || '';
  const firstHostSegment = rawHeader.split(',')[0].trim();
  const candidateHost = firstHostSegment.split('/')[0].trim().toLowerCase();

  let fallbackHost = DEFAULT_UPGRADE_HOST;
  if (appBaseUrl) {
    try {
      const parsedUrl = new URL(appBaseUrl);
      if (parsedUrl.host) fallbackHost = parsedUrl.host;
    } catch {
      // ignore
    }
  }

  const host = allowedHosts.has(candidateHost) ? candidateHost : fallbackHost;

  const rawProtoHeader = c.req.header('x-forwarded-proto') || '';
  const firstProto = rawProtoHeader.split(',')[0].trim().toLowerCase();
  const proto =
    firstProto === 'https' || firstProto === 'http'
      ? firstProto
      : host.startsWith('localhost') || host.startsWith('127.0.0.1')
      ? 'http'
      : 'https';

  return `${proto}://${host}/pricing?deviceId=${encodeURIComponent(deviceId)}&lang=${lang}`;
}

function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

function getNextResetIsoString(): string {
  const tomorrow = new Date();
  tomorrow.setUTCHours(24, 0, 0, 0);
  return tomorrow.toISOString();
}

let lastPruneTimestamp = 0;

const MAX_IP_ENTRIES = 20000;
const ipQuotas = new Map<string, QuotaRecord>();

function pruneExpiredQuotas() {
  const now = Date.now();
  if (now - lastPruneTimestamp >= PRUNE_THROTTLE_MS) {
    lastPruneTimestamp = now;
    const today = getTodayDateString();
    for (const [key, record] of deviceQuotas.entries()) {
      if (record.date !== today) {
        deviceQuotas.delete(key);
      }
    }
  }

  const todayIp = getTodayDateString();
  for (const [ip, rec] of ipQuotas.entries()) {
    if (rec.date !== todayIp) ipQuotas.delete(ip);
  }
}

/**
 * Resolves the client IP.
 * Trusts Cloudflare Connecting IP only on Cloudflare Workers runtime or when TRUST_PROXY=true.
 */
export function getClientIp(c: Context): string {
  const env = c?.env as Record<string, unknown> | undefined;
  const isCloudflareWorkersRuntime = Boolean(
    env?.DROP_GUARD_KV ||
      env?.QUOTA_LIMITER ||
      (typeof globalThis !== 'undefined' && (globalThis as any).navigator?.userAgent === 'Cloudflare-Workers')
  );
  const trustProxy =
    (typeof process !== 'undefined' && process.env?.TRUST_PROXY === 'true') ||
    String(env?.TRUST_PROXY ?? '').trim().toLowerCase() === 'true';

  if (isCloudflareWorkersRuntime || trustProxy) {
    const cfIp = c.req.header('cf-connecting-ip');
    if (cfIp && cfIp.trim()) return cfIp.trim();
  }

  if (trustProxy) {
    const xff = c.req.header('x-forwarded-for');
    if (xff) {
      const first = xff.split(',')[0].trim();
      if (first) return first;
    }
    const real = c.req.header('x-real-ip');
    if (real && real.trim()) return real.trim();
  }

  if (clientIpFallbackHook) {
    try {
      return clientIpFallbackHook(c) || 'unknown';
    } catch {
      return 'unknown';
    }
  }

  return 'unknown';
}

function consumeMemoryScope(
  map: Map<string, QuotaRecord>,
  key: string,
  date: string,
  limit: number,
  isDeviceMap: boolean
): { allowed: boolean; count: number; limit: number; capacityError?: boolean } {
  let rec = map.get(key);
  if (!rec || rec.date !== date) {
    if (!rec) {
      if (isDeviceMap) {
        if (!enforceMemoryMapCap()) {
          return { allowed: false, count: 0, limit, capacityError: true };
        }
      } else if (map.size >= MAX_IP_ENTRIES) {
        pruneExpiredQuotas();
        if (map.size >= MAX_IP_ENTRIES) {
          return { allowed: true, count: 0, limit };
        }
      }
    }
    rec = { date, count: 0 };
    map.set(key, rec);
  }
  if (rec.count >= limit) {
    return { allowed: false, count: rec.count, limit };
  }
  rec.count += 1;
  return { allowed: true, count: rec.count, limit };
}

function rollbackMemoryScope(map: Map<string, QuotaRecord>, key: string, date: string): number {
  const rec = map.get(key);
  if (!rec || rec.date !== date) return 0;
  rec.count = Math.max(0, rec.count - 1);
  return rec.count;
}

async function consumeQuotaScope(
  kind: 'dev' | 'ip',
  id: string,
  date: string,
  limit: number,
  limiter?: QuotaLimiterNamespace
): Promise<{ allowed: boolean; count: number; limit: number; capacityError?: boolean }> {
  const scopeKey = `${kind}:${id}`;
  if (limiter && typeof limiter.getByName === 'function') {
    const stub = limiter.getByName(scopeKey);
    return stub.consume(scopeKey, date, limit);
  }
  const map = kind === 'dev' ? deviceQuotas : ipQuotas;
  return consumeMemoryScope(map, id, date, limit, kind === 'dev');
}

async function rollbackQuotaScope(
  kind: 'dev' | 'ip',
  id: string,
  date: string,
  limiter?: QuotaLimiterNamespace
): Promise<number> {
  const scopeKey = `${kind}:${id}`;
  if (limiter && typeof limiter.getByName === 'function') {
    const stub = limiter.getByName(scopeKey);
    return stub.rollback(scopeKey, date);
  }
  const map = kind === 'dev' ? deviceQuotas : ipQuotas;
  return rollbackMemoryScope(map, id, date);
}

async function getQuotaScopeCount(
  kind: 'dev' | 'ip',
  id: string,
  date: string,
  limiter?: QuotaLimiterNamespace
): Promise<number> {
  const scopeKey = `${kind}:${id}`;
  if (limiter && typeof limiter.getByName === 'function') {
    const stub = limiter.getByName(scopeKey);
    return stub.getCount(scopeKey, date);
  }
  const map = kind === 'dev' ? deviceQuotas : ipQuotas;
  const rec = map.get(id);
  if (!rec || rec.date !== date) return 0;
  return rec.count;
}

/**
 * Quota middleware enforcing FREE_MODE (relaxed per-IP daily cap) or paid 3/day device cap.
 */
export async function quotaMiddleware(c: Context, next: Next) {
  const kv = (c.env as any)?.DROP_GUARD_KV;
  const limiter = (c.env as any)?.QUOTA_LIMITER as QuotaLimiterNamespace | undefined;
  const freeMode = isFreeMode(c);

  c.header('X-Free-Mode', freeMode ? 'true' : 'false');

  if (!limiter && deviceQuotas.size > 500) {
    pruneExpiredQuotas();
  }

  const rawDeviceId = c.req.header('x-device-id') || c.req.header('X-Device-Id');
  const trimmedDeviceId = typeof rawDeviceId === 'string' ? rawDeviceId.trim() : '';

  if (freeMode) {
    let deviceId: string | null = null;
    if (trimmedDeviceId) {
      deviceId = sanitizeAndValidateDeviceId(trimmedDeviceId);
      if (!deviceId) {
        return c.json(
          {
            error: 'INVALID_DEVICE_ID',
            message: 'Invalid X-Device-Id header. Must be 8-128 characters containing only alphanumeric characters, hyphens, underscores, or dots.',
          },
          400
        );
      }
    }

    const isPro = deviceId ? await isProDeviceAsync(deviceId, kv) : false;
    if (isPro) {
      c.header('X-Quota-Limit', '999999');
      c.header('X-Quota-Remaining', '999999');
      c.header('X-Quota-Reset', getNextResetIsoString());
      c.header('X-User-Tier', 'PRO');
      await next();
      return;
    }

    const today = getTodayDateString();
    const clientIp = getClientIp(c);
    const freeModeIpLimit = readPositiveIntEnv(c, 'FREE_MODE_IP_DAILY_LIMIT', DEFAULT_FREE_MODE_IP_DAILY_LIMIT);
    let ipConsumed = false;

    if (clientIp !== 'unknown') {
      const ipResult = await consumeQuotaScope('ip', clientIp, today, freeModeIpLimit, limiter);
      if (!ipResult.allowed) {
        c.header('X-Quota-Limit', '999999');
        c.header('X-Quota-Remaining', '0');
        c.header('X-Quota-Reset', getNextResetIsoString());
        c.header('X-User-Tier', 'FREE');
        return c.json(
          {
            error: 'RATE_LIMITED',
            message: 'Too many requests from this network today. Please try again tomorrow.',
            remaining_quota: 0,
            reset_at: getNextResetIsoString(),
          },
          429
        );
      }
      ipConsumed = true;
    }

    try {
      await next();
    } finally {
      if (ipConsumed && (!c.res || c.res.status < 200 || c.res.status >= 400)) {
        await rollbackQuotaScope('ip', clientIp, today, limiter);
      }
      c.header('X-Free-Mode', 'true');
      c.header('X-User-Tier', 'FREE');
      c.header('X-Quota-Limit', '999999');
      c.header('X-Quota-Remaining', '999999');
      c.header('X-Quota-Reset', getNextResetIsoString());
    }
    return;
  }

  // Standard (paid) mode: require valid X-Device-Id
  if (!trimmedDeviceId) {
    return c.json(
      {
        error: 'MISSING_DEVICE_ID',
        message: 'Missing required authentication header: X-Device-Id',
      },
      400
    );
  }

  const deviceId = sanitizeAndValidateDeviceId(trimmedDeviceId);
  if (!deviceId) {
    return c.json(
      {
        error: 'INVALID_DEVICE_ID',
        message: 'Invalid X-Device-Id header. Must be 8-128 characters containing only alphanumeric characters, hyphens, underscores, or dots.',
      },
      400
    );
  }

  const isPro = await isProDeviceAsync(deviceId, kv);
  if (isPro) {
    c.header('X-Quota-Limit', '999999');
    c.header('X-Quota-Remaining', '999999');
    c.header('X-Quota-Reset', getNextResetIsoString());
    c.header('X-User-Tier', 'PRO');
    await next();
    return;
  }

  const today = getTodayDateString();
  const clientIp = getClientIp(c);
  const ipLimit = readPositiveIntEnv(c, 'IP_DAILY_FREE_LIMIT', DEFAULT_IP_DAILY_FREE_LIMIT);

  const devResult = await consumeQuotaScope('dev', deviceId, today, DAILY_FREE_LIMIT, limiter);
  if (devResult.capacityError) {
    return c.json({ error: 'SERVICE_BUSY', message: 'Quota tracking capacity reached. Please try again later.' }, 503);
  }

  if (!devResult.allowed) {
    const upgradeUrl = generateSafeUpgradeUrl(c, deviceId);
    c.header('X-Quota-Limit', String(DAILY_FREE_LIMIT));
    c.header('X-Quota-Remaining', '0');
    c.header('X-Quota-Reset', getNextResetIsoString());
    return c.json(
      {
        error: 'QUOTA_EXCEEDED',
        message: `Daily free quota exceeded (${DAILY_FREE_LIMIT}/${DAILY_FREE_LIMIT} scans used). Upgrade to Pro for unlimited real-time IP defense and sourcing analytics.`,
        current_usage: devResult.count,
        limit: DAILY_FREE_LIMIT,
        remaining_quota: 0,
        reset_at: getNextResetIsoString(),
        upgrade_url: upgradeUrl,
      },
      402
    );
  }

  let ipConsumed = false;
  if (clientIp !== 'unknown') {
    const ipResult = await consumeQuotaScope('ip', clientIp, today, ipLimit, limiter);
    if (!ipResult.allowed) {
      await rollbackQuotaScope('dev', deviceId, today, limiter);
      c.header('X-Quota-Limit', String(DAILY_FREE_LIMIT));
      c.header('X-Quota-Remaining', '0');
      c.header('X-Quota-Reset', getNextResetIsoString());
      return c.json(
        {
          error: 'RATE_LIMITED',
          message: 'Too many free scans from this network today. Upgrade to Pro or try again tomorrow.',
          remaining_quota: 0,
          reset_at: getNextResetIsoString(),
          upgrade_url: generateSafeUpgradeUrl(c, deviceId),
        },
        429
      );
    }
    ipConsumed = true;
  }

  let finalCount = devResult.count;
  try {
    await next();
  } finally {
    if (!c.res || c.res.status < 200 || c.res.status >= 400) {
      finalCount = await rollbackQuotaScope('dev', deviceId, today, limiter);
      if (ipConsumed) {
        await rollbackQuotaScope('ip', clientIp, today, limiter);
      }
    }

    const remaining = Math.max(0, DAILY_FREE_LIMIT - finalCount);
    c.header('X-Quota-Limit', String(DAILY_FREE_LIMIT));
    c.header('X-Quota-Remaining', String(remaining));
    c.header('X-Quota-Reset', getNextResetIsoString());
  }
}

export async function getDeviceQuotaStatusAsync(
  deviceId: string,
  kv?: any,
  limiter?: QuotaLimiterNamespace,
  freeMode = false
) {
  const today = getTodayDateString();
  if (freeMode) {
    const safeId = sanitizeAndValidateDeviceId(deviceId);
    const isPro = safeId ? await isProDeviceAsync(safeId, kv) : false;
    return {
      date: today,
      used: 0,
      remaining: 999999,
      limit: 999999,
      is_pro: isPro,
      free_mode: true,
    };
  }

  const safeId = sanitizeAndValidateDeviceId(deviceId);
  if (!safeId) {
    return {
      date: today,
      used: 0,
      remaining: 0,
      limit: DAILY_FREE_LIMIT,
      is_pro: false,
      free_mode: false,
      error: 'INVALID_DEVICE_ID',
    };
  }

  const isPro = await isProDeviceAsync(safeId, kv);
  if (isPro) {
    return {
      date: today,
      used: 0,
      remaining: 999999,
      limit: 999999,
      is_pro: true,
      free_mode: false,
    };
  }

  const used = await getQuotaScopeCount('dev', safeId, today, limiter);
  return {
    date: today,
    used,
    remaining: Math.max(0, DAILY_FREE_LIMIT - used),
    limit: DAILY_FREE_LIMIT,
    is_pro: false,
    free_mode: false,
  };
}

export function getDeviceQuotaStatus(deviceId: string) {
  const safeId = sanitizeAndValidateDeviceId(deviceId);
  if (!safeId) {
    return {
      date: getTodayDateString(),
      used: 0,
      remaining: 0,
      limit: DAILY_FREE_LIMIT,
      is_pro: false,
      error: 'INVALID_DEVICE_ID',
    };
  }

  const isPro = isProDevice(safeId);
  if (isPro) {
    return {
      date: getTodayDateString(),
      used: 0,
      remaining: 999999,
      limit: 999999,
      is_pro: true,
    };
  }

  const today = getTodayDateString();
  const record = deviceQuotas.get(safeId);
  if (!record || record.date !== today) {
    return { date: today, used: 0, remaining: DAILY_FREE_LIMIT, limit: DAILY_FREE_LIMIT, is_pro: false };
  }
  return {
    date: today,
    used: record.count,
    remaining: Math.max(0, DAILY_FREE_LIMIT - record.count),
    limit: DAILY_FREE_LIMIT,
    is_pro: false,
  };
}

export function resetDeviceQuota(deviceId: string, revokePro = false) {
  const safeId = sanitizeAndValidateDeviceId(deviceId);
  if (!safeId) return;
  deviceQuotas.delete(safeId);
  if (revokePro) {
    revokeProDevice(safeId);
  }
}

export async function resetDeviceQuotaAsync(
  deviceId: string,
  revokePro = false,
  kv?: any,
  limiter?: QuotaLimiterNamespace
): Promise<void> {
  const safeId = sanitizeAndValidateDeviceId(deviceId);
  if (!safeId) return;
  deviceQuotas.delete(safeId);
  const today = getTodayDateString();

  if (limiter && typeof limiter.getByName === 'function') {
    try {
      await limiter.getByName(`dev:${safeId}`).reset(`dev:${safeId}`);
    } catch {
      // ignore
    }
  }

  if (kv && typeof kv.delete === 'function') {
    try {
      await kv.delete(`quota:${today}:${safeId}`);
    } catch {
      // ignore
    }
  }
  if (revokePro) {
    await revokeProDeviceAsync(safeId, kv);
  }
}
