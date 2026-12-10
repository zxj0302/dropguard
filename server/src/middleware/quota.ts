import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Context, Next } from 'hono';
import { getConnInfo } from '@hono/node-server/conninfo';

interface QuotaRecord {
  date: string; // YYYY-MM-DD
  count: number;
}

const DAILY_FREE_LIMIT = 3;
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
  // Reject literal JS type serializations
  if (trimmed === 'undefined' || trimmed === 'null' || trimmed === '[object Object]') return false;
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

// In-memory persistent quota storage (keyed by device_id)
// Can be backed by Cloudflare KV or Redis in production
const deviceQuotas = new Map<string, QuotaRecord>();

// Pro subscriber entitlements with disk persistence (Node.js dev/testing only).
export interface ProRecord {
  expiresAt?: number | null; // epoch ms
  plan?: string;
  activatedAt?: number;
  paymentIntent?: string;
  sessions?: string[]; // processed Stripe checkout session ids (idempotency)
}

// KV-backed entitlements are cached per isolate only briefly so refunds/revocations propagate across isolates.
const PRO_CACHE_TTL_MS = 30_000;
const proCacheAt = new Map<string, number>();

const MONTHLY_VALIDITY_MS = 31 * 24 * 3600 * 1000;
const ANNUAL_VALIDITY_MS = 366 * 24 * 3600 * 1000;

function getProStoragePath(): string | null {
  try {
    if (typeof process !== 'undefined' && process.env?.PRO_DEVICES_FILE) {
      return path.resolve(process.env.PRO_DEVICES_FILE);
    }
    if (typeof import.meta !== 'undefined' && typeof import.meta.url === 'string' && import.meta.url.startsWith('file:')) {
      const moduleDir = path.dirname(fileURLToPath(import.meta.url));
      const defaultProFile = path.resolve(moduleDir, '..', '..', '.pro_devices.json');
      if (typeof fs !== 'undefined' && typeof fs.existsSync === 'function' && fs.existsSync(defaultProFile)) {
        return defaultProFile;
      }
      if (typeof process !== 'undefined' && typeof process.cwd === 'function') {
        const legacyFiles = [
          path.resolve(process.cwd(), 'server/.pro_devices.json'),
          path.resolve(process.cwd(), '.pro_devices.json'),
        ];
        for (const legacy of legacyFiles) {
          if (fs.existsSync(legacy)) return legacy;
        }
      }
      return defaultProFile;
    }
  } catch {
    // ignore
  }
  return null;
}

function parseProData(data: unknown): Map<string, ProRecord> {
  const map = new Map<string, ProRecord>();
  if (Array.isArray(data)) {
    // Legacy format: array of device id strings (never expire)
    for (const id of data) {
      if (isValidDeviceId(id)) map.set(id.trim(), { expiresAt: null });
    }
  } else if (data && typeof data === 'object') {
    const rawDevices =
      (data as { devices?: Record<string, unknown> }).devices ||
      (data as Record<string, unknown>);

    if (rawDevices && typeof rawDevices === 'object') {
      for (const [id, rec] of Object.entries(rawDevices)) {
        if (id === 'version' || !isValidDeviceId(id)) continue;
        const r: ProRecord = {};
        if (typeof rec === 'string' || typeof rec === 'boolean') {
          // Legacy string or boolean -> treat as lifetime (expiresAt = null)
          r.expiresAt = null;
        } else if (rec && typeof rec === 'object') {
          const recObj = rec as Record<string, any>;
          if (typeof recObj.expiresAt === 'number' && Number.isFinite(recObj.expiresAt)) {
            r.expiresAt = recObj.expiresAt;
          } else {
            // No expiresAt or legacy string -> treat as lifetime for backward compatibility
            r.expiresAt = null;
          }
          if (typeof recObj.plan === 'string') r.plan = recObj.plan;
          if (typeof recObj.activatedAt === 'number') r.activatedAt = recObj.activatedAt;
          if (typeof recObj.paymentIntent === 'string') r.paymentIntent = recObj.paymentIntent;
          if (Array.isArray(recObj.sessions)) r.sessions = recObj.sessions.filter((x: any) => typeof x === 'string').slice(-20);
        } else {
          r.expiresAt = null;
        }
        map.set(id.trim(), r);
      }
    } else {
      throw new Error('Unrecognized pro devices file structure');
    }
  } else {
    throw new Error('Unrecognized pro devices file structure');
  }
  return map;
}

function loadPersistedProDevices(): Map<string, ProRecord> {
  const target = getProStoragePath();
  if (!target || typeof fs === 'undefined' || !fs.existsSync || !fs.existsSync(target)) return new Map();
  try {
    return parseProData(JSON.parse(fs.readFileSync(target, 'utf-8')));
  } catch (err) {
    // Preserve the unreadable file for manual recovery and try the last known good backup.
    const corruptCopy = `${target}.corrupt-${Date.now()}.bak`;
    console.error(`[DropGuard Quota] ❌ Failed to load Pro devices file ${target}: ${(err as Error)?.message}`);
    try {
      fs.copyFileSync(target, corruptCopy);
      console.error(`[DropGuard Quota] Preserved unreadable file as ${corruptCopy}`);
    } catch (copyErr) {
      console.error(`[DropGuard Quota] Could not preserve unreadable file: ${(copyErr as Error)?.message}`);
    }
    const backup = `${target}.bak`;
    if (fs.existsSync(backup)) {
      try {
        const restored = parseProData(JSON.parse(fs.readFileSync(backup, 'utf-8')));
        console.error(`[DropGuard Quota] Recovered ${restored.size} Pro device(s) from ${backup}`);
        return restored;
      } catch (bakErr) {
        console.error(`[DropGuard Quota] Backup ${backup} also unreadable: ${(bakErr as Error)?.message}`);
      }
    }
    return new Map();
  }
}

/** Atomically persists Pro entitlements (temp file + rename). Returns false (and logs) on failure. */
function savePersistedProDevices(devices: Map<string, ProRecord>): boolean {
  const target = getProStoragePath();
  if (!target || typeof fs === 'undefined' || !fs.writeFileSync) return false;
  const tmp = `${target}.${typeof process !== 'undefined' ? process.pid : 'cf'}.${Date.now()}.tmp`;
  try {
    const payload = { version: 2, devices: Object.fromEntries(devices) };
    fs.writeFileSync(tmp, JSON.stringify(payload, null, 2), 'utf-8');
    if (fs.existsSync(target)) {
      try {
        fs.copyFileSync(target, `${target}.bak`);
      } catch (bakErr) {
        console.error(`[DropGuard Quota] Could not refresh backup: ${(bakErr as Error)?.message}`);
      }
    }
    fs.renameSync(tmp, target);
    return true;
  } catch (err) {
    console.error(`[DropGuard Quota] ❌ Failed to persist Pro devices to ${target}: ${(err as Error)?.message}`);
    try {
      if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
    } catch {
      // ignore
    }
    return false;
  }
}

// Map of activated Pro devices (instant unlock)
const proDevices = loadPersistedProDevices();

/**
 * Enforces hard memory boundaries on ephemeral quota counters to eliminate memory amplification attacks.
 * Strategy: first drop stale (previous-day) records, then only records that never consumed any quota.
 * Records holding today's consumed quota are never evicted, so real users' counts are not reset.
 * Returns true when there is room for a new record.
 * Note: Pro subscriber entitlements (proDevices) are persistent entitlements and MUST NOT be blindly evicted.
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

  // With KV bound, always start from the shared record so renewals extend the real expiry (not a stale isolate copy)
  if (kv && typeof kv.get === 'function') {
    try {
      existing = (await kv.get(`pro:${safeId}`, 'json')) ?? existing;
    } catch {
      // ignore
    }
  }

  // Idempotency: the same checkout session must only extend entitlement once
  if (options.sessionId && existing?.sessions?.includes(options.sessionId)) return true;

  const next: ProRecord = { ...(existing || {}) };
  next.activatedAt = now;
  if (options.plan) {
    const duration = options.plan === 'annual' ? ANNUAL_VALIDITY_MS : MONTHLY_VALIDITY_MS;
    const wasPermanent = existing !== undefined && (existing.expiresAt === null || existing.expiresAt === undefined);
    if (wasPermanent) {
      next.expiresAt = null; // never downgrade a non-expiring entitlement
    } else {
      const base = Math.max(now, existing?.expiresAt ?? now);
      next.expiresAt = base + duration;
    }
    next.plan = options.plan;
  } else {
    next.expiresAt = null; // admin/dev activation: non-expiring
  }
  if (options.paymentIntent) next.paymentIntent = options.paymentIntent;
  if (options.sessionId) next.sessions = [...(existing?.sessions || []), options.sessionId].slice(-20);

  proDevices.set(safeId, next);
  proCacheAt.set(safeId, Date.now());
  let kvOk = true;

  // Write to KV if present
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

  // Also persist to disk if filesystem is available
  try {
    savePersistedProDevices(proDevices);
  } catch {
    // ignore in serverless environment
  }

  // If KV was expected but the write failed, report failure so callers (Stripe webhook) can ask for a retry.
  return kvOk;
}

export function activateProDevice(deviceId: string, options: ActivateOptions = {}): boolean {
  const safeId = sanitizeAndValidateDeviceId(deviceId);
  if (!safeId) return false;

  const now = Date.now();
  const existing = proDevices.get(safeId);

  // Idempotency: the same checkout session must only extend entitlement once
  if (options.sessionId && existing?.sessions?.includes(options.sessionId)) return true;

  const next: ProRecord = { ...(existing || {}) };
  next.activatedAt = now;
  if (options.plan) {
    const duration = options.plan === 'annual' ? ANNUAL_VALIDITY_MS : MONTHLY_VALIDITY_MS;
    const wasPermanent = existing !== undefined && (existing.expiresAt === null || existing.expiresAt === undefined);
    if (wasPermanent) {
      next.expiresAt = null; // never downgrade a non-expiring entitlement
    } else {
      const base = Math.max(now, existing?.expiresAt ?? now);
      next.expiresAt = base + duration;
    }
    next.plan = options.plan;
  } else {
    next.expiresAt = null; // admin/dev activation: non-expiring
  }
  if (options.paymentIntent) next.paymentIntent = options.paymentIntent;
  if (options.sessionId) next.sessions = [...(existing?.sessions || []), options.sessionId].slice(-20);

  proDevices.set(safeId, next);
  try {
    if (!savePersistedProDevices(proDevices)) {
      console.error(`[DropGuard Quota] ⚠️ Pro for ${safeId} is active in memory only (persist failed).`);
    }
  } catch {
    // ignore in read-only environment
  }
  return true;
}

export async function isProDeviceAsync(deviceId: string, kv?: any): Promise<boolean> {
  const safeId = sanitizeAndValidateDeviceId(deviceId);
  if (!safeId) return false;

  const cached = proDevices.get(safeId);
  const cachedAt = proCacheAt.get(safeId) ?? 0;
  const usable = (rec: ProRecord) => !(typeof rec.expiresAt === 'number' && rec.expiresAt <= Date.now());

  // Without KV (local dev / tests) the in-memory map is the source of truth.
  if (!kv || typeof kv.get !== 'function') {
    return Boolean(cached && usable(cached));
  }

  // With KV: trust a fresh cache entry, otherwise re-check KV (picks up other isolates' activations and revocations).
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
    // KV outage: fall back to the last known entitlement rather than locking out a paying user.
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

/** Revokes Pro for a device (admin reset or refund). Returns true if a record was removed. */
export async function revokeProDeviceAsync(deviceId: string, kv?: any): Promise<boolean> {
  const safeId = sanitizeAndValidateDeviceId(deviceId);
  if (!safeId) return false;
  const had = proDevices.has(safeId);
  proDevices.delete(safeId);
  proCacheAt.delete(safeId);
  if (kv && typeof kv.delete === 'function') {
    try {
      await kv.delete(`pro:${safeId}`);
    } catch {
      // ignore
    }
  }
  try {
    savePersistedProDevices(proDevices);
  } catch {
    // ignore
  }
  return had || Boolean(kv);
}

export function revokeProDevice(deviceId: string): boolean {
  const safeId = sanitizeAndValidateDeviceId(deviceId);
  if (!safeId || !proDevices.has(safeId)) return false;
  proDevices.delete(safeId);
  try {
    savePersistedProDevices(proDevices);
  } catch {
    // ignore
  }
  return true;
}

/** Finds the device bound to a Stripe PaymentIntent (used for refund handling). */
export async function findDeviceByPaymentIntentAsync(paymentIntent: string, kv?: any): Promise<string | null> {
  if (!paymentIntent) return null;
  for (const [id, rec] of proDevices.entries()) {
    if (rec.paymentIntent === paymentIntent) return id;
  }
  if (kv && typeof kv.get === 'function') {
    try {
      const foundId = await kv.get(`pi:${paymentIntent}`);
      if (foundId) return foundId;
    } catch {
      // ignore
    }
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
 * Safely constructs the Pro upgrade URL without trusting unvalidated client headers (prevents Host injection & phishing redirects).
 */
export function generateSafeUpgradeUrl(c: Context, deviceId: string): string {
  // Determine client language preference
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

  // 1. Explicit environment configuration takes highest precedence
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

  // 2. Strict Host Whitelist validation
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

  // When behind multiple reverse proxies or CDNs (e.g. Cloudflare + Nginx), X-Forwarded-Host may contain a comma-separated list.
  // Take the first client host, then strip any trailing path or slash.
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

/**
 * Returns current UTC date string formatted as YYYY-MM-DD
 */
function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Calculates ISO timestamp for the next midnight UTC reset
 */
function getNextResetIsoString(): string {
  const tomorrow = new Date();
  tomorrow.setUTCHours(24, 0, 0, 0);
  return tomorrow.toISOString();
}

let lastPruneTimestamp = 0;

// Per-IP daily free-scan counters: stops free quota farming by rotating X-Device-Id values.
const IP_DAILY_FREE_LIMIT =
  typeof process !== 'undefined' && Number(process.env?.IP_DAILY_FREE_LIMIT) > 0
    ? Number(process.env.IP_DAILY_FREE_LIMIT)
    : 30;
const MAX_IP_ENTRIES = 20000;
const ipQuotas = new Map<string, QuotaRecord>();

// Prune expired records to prevent unbounded memory leak over time
function pruneExpiredQuotas() {
  const now = Date.now();
  // Throttle daily date pruning to run at most once every 5 minutes
  if (now - lastPruneTimestamp >= PRUNE_THROTTLE_MS) {
    lastPruneTimestamp = now;
    const today = getTodayDateString();
    for (const [key, record] of deviceQuotas.entries()) {
      if (record.date !== today) {
        deviceQuotas.delete(key);
      }
    }
  }

  // Prune stale per-IP counters
  const todayIp = getTodayDateString();
  for (const [ip, rec] of ipQuotas.entries()) {
    if (rec.date !== todayIp) ipQuotas.delete(ip);
  }
}

/**
 * Resolves the client IP.
 * Prioritizes Cloudflare Connecting IP, then trusted reverse proxy headers.
 */
function getClientIp(c: Context): string {
  const cfIp = c.req.header('cf-connecting-ip');
  if (cfIp) return cfIp.trim();

  const trustProxy =
    (typeof process !== 'undefined' && process.env?.TRUST_PROXY === 'true') ||
    (c.env as any)?.TRUST_PROXY === 'true';

  if (trustProxy) {
    const xff = c.req.header('x-forwarded-for');
    if (xff) {
      const first = xff.split(',')[0].trim();
      if (first) return first;
    }
    const real = c.req.header('x-real-ip');
    if (real) return real.trim();
  }
  try {
    return getConnInfo(c).remote.address || 'unknown';
  } catch {
    return 'unknown';
  }
}

/**
 * Quota middleware enforcing 3 free requests per device per day.
 * Returns HTTP 402 with QUOTA_EXCEEDED when exceeded.
 */
export async function quotaMiddleware(c: Context, next: Next) {
  const kv = (c.env as any)?.DROP_GUARD_KV;

  // Periodically prune stale device records if memory map grows
  if (deviceQuotas.size > 500) {
    pruneExpiredQuotas();
  }

  const rawDeviceId = c.req.header('x-device-id') || c.req.header('X-Device-Id');
  if (!rawDeviceId || (typeof rawDeviceId === 'string' && !rawDeviceId.trim())) {
    return c.json(
      {
        error: 'MISSING_DEVICE_ID',
        message: 'Missing required authentication header: X-Device-Id',
      },
      400
    );
  }

  const deviceId = sanitizeAndValidateDeviceId(rawDeviceId);
  if (!deviceId) {
    return c.json(
      {
        error: 'INVALID_DEVICE_ID',
        message: 'Invalid X-Device-Id header. Must be 8-128 characters containing only alphanumeric characters, hyphens, underscores, or dots.',
      },
      400
    );
  }

  // Bypass quota checks for Pro subscribers (checks in-memory and KV)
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
  let currentRecord = deviceQuotas.get(deviceId);

  // With KV the shared counter is authoritative so quota holds across isolates/regions.
  if (kv && typeof kv.get === 'function') {
    let kvVal: string | null | undefined = undefined;
    try {
      kvVal = await kv.get(`quota:${today}:${deviceId}`);
    } catch {
      // KV read failed: fall back to this isolate's in-memory counter
    }
    if (kvVal !== undefined) {
      if (!deviceQuotas.has(deviceId) && !enforceMemoryMapCap()) {
        return c.json({ error: 'SERVICE_BUSY', message: 'Quota tracking capacity reached. Please try again later.' }, 503);
      }
      currentRecord = { date: today, count: kvVal === null ? 0 : parseInt(kvVal, 10) || 0 };
      deviceQuotas.set(deviceId, currentRecord);
    }
  }

  if (!currentRecord || currentRecord.date !== today) {
    // New day or new device -> reset quota to 0 (never evicts today's consumed records)
    if (!currentRecord && !enforceMemoryMapCap()) {
      return c.json({ error: 'SERVICE_BUSY', message: 'Quota tracking capacity reached. Please try again later.' }, 503);
    }
    currentRecord = { date: today, count: 0 };
    deviceQuotas.set(deviceId, currentRecord);
  }

  const record = currentRecord;

  // Per-IP dimension: cap total free scans from one address regardless of device id rotation
  // When clientIp is 'unknown', skip IP-level rate limiting and accumulation to avoid false positives in shared pools.
  const clientIp = getClientIp(c);
  let ipRecord: QuotaRecord | null = null;
  if (clientIp !== 'unknown') {
    let existingIpRecord = ipQuotas.get(clientIp);
    if (!existingIpRecord || existingIpRecord.date !== today) {
      if (!existingIpRecord && ipQuotas.size >= MAX_IP_ENTRIES) pruneExpiredQuotas();
      existingIpRecord = { date: today, count: 0 };
      ipQuotas.set(clientIp, existingIpRecord);
    }
    if (existingIpRecord.count >= IP_DAILY_FREE_LIMIT && record.count < DAILY_FREE_LIMIT) {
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
    ipRecord = existingIpRecord;
  }

  if (record.count >= DAILY_FREE_LIMIT) {
    const upgradeUrl = generateSafeUpgradeUrl(c, deviceId);

    c.header('X-Quota-Limit', String(DAILY_FREE_LIMIT));
    c.header('X-Quota-Remaining', '0');
    c.header('X-Quota-Reset', getNextResetIsoString());

    return c.json(
      {
        error: 'QUOTA_EXCEEDED',
        message: `Daily free quota exceeded (${DAILY_FREE_LIMIT}/${DAILY_FREE_LIMIT} scans used). Upgrade to Pro for unlimited real-time IP defense and sourcing analytics.`,
        current_usage: record.count,
        limit: DAILY_FREE_LIMIT,
        remaining_quota: 0,
        reset_at: getNextResetIsoString(),
        upgrade_url: upgradeUrl,
      },
      402
    );
  }

  // Pre-increment quota atomically to prevent TOCTOU race conditions from concurrent calls
  record.count += 1;
  if (ipRecord) {
    ipRecord.count += 1;
  }
  const countedIpRecord = ipRecord;
  if (kv && typeof kv.put === 'function') {
    try {
      await kv.put(`quota:${today}:${deviceId}`, String(record.count), { expirationTtl: 86400 * 2 });
    } catch {
      // ignore
    }
  }

  try {
    await next();
  } finally {
    // Only keep consumed quota if the handler processed successfully (2xx or 3xx status)
    // Ensures client bad requests (400) or server errors (500) do not consume quota
    if (!c.res || c.res.status < 200 || c.res.status >= 400) {
      record.count = Math.max(0, record.count - 1);
      if (countedIpRecord) {
        countedIpRecord.count = Math.max(0, countedIpRecord.count - 1);
      }
      if (kv && typeof kv.put === 'function') {
        try {
          await kv.put(`quota:${today}:${deviceId}`, String(record.count), { expirationTtl: 86400 * 2 });
        } catch {
          // ignore
        }
      }
    }

    const remaining = Math.max(0, DAILY_FREE_LIMIT - record.count);

    // Set response headers for client visibility
    c.header('X-Quota-Limit', String(DAILY_FREE_LIMIT));
    c.header('X-Quota-Remaining', String(remaining));
    c.header('X-Quota-Reset', getNextResetIsoString());
  }
}

/**
 * Helper to inspect or reset quota (useful for testing)
 */
export async function getDeviceQuotaStatusAsync(deviceId: string, kv?: any) {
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

  const isPro = await isProDeviceAsync(safeId, kv);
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
  let record = deviceQuotas.get(safeId);
  if (kv && typeof kv.get === 'function') {
    try {
      const kvVal = await kv.get(`quota:${today}:${safeId}`);
      if (!deviceQuotas.has(safeId)) {
        enforceMemoryMapCap();
      }
      record = { date: today, count: kvVal === null ? 0 : parseInt(kvVal, 10) || 0 };
      if (deviceQuotas.size < MAX_MAP_ENTRIES || deviceQuotas.has(safeId)) {
        deviceQuotas.set(safeId, record);
      }
    } catch {
      // ignore
    }
  }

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

export async function resetDeviceQuotaAsync(deviceId: string, revokePro = false, kv?: any): Promise<void> {
  const safeId = sanitizeAndValidateDeviceId(deviceId);
  if (!safeId) return;
  deviceQuotas.delete(safeId);
  const today = getTodayDateString();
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
