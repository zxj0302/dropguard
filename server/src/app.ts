import crypto from 'node:crypto';
import { Hono, type Context } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { bodyLimit } from 'hono/body-limit';
import {
  quotaMiddleware,
  isFreeMode,
  getDeviceQuotaStatusAsync,
  resetDeviceQuotaAsync,
  activateProDeviceAsync,
  isProDeviceAsync,
  revokeProDeviceAsync,
  findDeviceByPaymentIntentAsync,
  getProRecordAsync,
  sanitizeAndValidateDeviceId,
  type QuotaLimiterNamespace,
} from './middleware/quota.js';
import { analyzeProductTitleWithD1, analyzeBatchWithD1 } from './services/d1IpScanner.js';
import {
  analyzeSourcing,
  isRetailPriceWithinCap,
  type SourceFinderRequest,
} from './services/sourceFinder.js';
import {
  detectShopifyTheme,
  validateThemeTargetUrl,
} from './services/themeDetector.js';
import { verifyTurnstileIfConfigured } from './services/turnstile.js';

export type CloudflareBindings = {
  DROP_GUARD_KV?: any;
  DB?: any;
  QUOTA_LIMITER?: QuotaLimiterNamespace;
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  CHECKOUT_SECRET?: string;
  ADMIN_KEY?: string;
  ADMIN_SECRET?: string;
  NODE_ENV?: string;
  TRUST_PROXY?: string;
  APP_BASE_URL?: string;
  PUBLIC_URL?: string;
  UPGRADE_BASE_URL?: string;
  ALLOWED_HOSTS?: string;
  FREE_MODE?: string;
  FREE_MODE_IP_DAILY_LIMIT?: string;
  IP_DAILY_FREE_LIMIT?: string;
  TURNSTILE_SECRET_KEY?: string;
  TURNSTILE_SITE_KEY?: string;
  TURNSTILE_HOSTNAMES?: string;
  TURNSTILE_ENFORCE_ALL?: string;
};

type AppVariables = {
  parsedBody?: any;
  parsedBatch?: { rawTitles: string[] };
};

const app = new Hono<{ Bindings: CloudflareBindings; Variables: AppVariables }>();

let cachedCheckoutSecret: string | null = null;
export function getCheckoutSecret(envSecret?: string): string {
  if (envSecret && typeof envSecret === 'string' && envSecret.length >= 16) return envSecret;
  if (cachedCheckoutSecret) return cachedCheckoutSecret;
  if (typeof process !== 'undefined' && process.env?.CHECKOUT_SECRET && process.env.CHECKOUT_SECRET.length >= 16) {
    cachedCheckoutSecret = process.env.CHECKOUT_SECRET;
  } else {
    cachedCheckoutSecret = crypto.randomBytes(32).toString('hex');
    console.warn('[DropGuard Server] CHECKOUT_SECRET not set (or shorter than 16 chars); generated a random one for this process.');
  }
  return cachedCheckoutSecret;
}

const STRIPE_TIMEOUT_MS = 10_000;
const WEBHOOK_TOLERANCE_SECONDS = 300;
const CHECKOUT_TOKEN_TTL_MS = 24 * 3600 * 1000;
const MAX_USED_TOKENS = 100_000;

const usedCheckoutTokens = new Map<string, number>();
let persistUsedTokensHook: ((tokens: Map<string, number>) => void) | null = null;

/**
 * Registers Node-only disk persistence for consumed checkout tokens.
 * Never imported or called in Cloudflare Workers.
 */
export function registerUsedTokensPersistence(
  loader: () => Map<string, number>,
  saver: (tokens: Map<string, number>) => void
): void {
  persistUsedTokensHook = saver;
  try {
    const loaded = loader();
    const now = Date.now();
    for (const [token, exp] of loaded.entries()) {
      if (exp > now && !usedCheckoutTokens.has(token)) {
        usedCheckoutTokens.set(token, exp);
      }
    }
  } catch {
    // ignore
  }
}

function persistUsedTokens(tokens: Map<string, number>) {
  if (!persistUsedTokensHook) return;
  try {
    persistUsedTokensHook(tokens);
  } catch {
    // ignore
  }
}

/**
 * Explicit development mode: only NODE_ENV=development enables simulation and open admin endpoints.
 */
export function isDevMode(c?: Context): boolean {
  if (c?.env?.NODE_ENV) return c.env.NODE_ENV === 'development';
  return typeof process !== 'undefined' && (process.env?.NODE_ENV as string | undefined) === 'development';
}

/**
 * Generates a tamper-proof HMAC-signed checkout token for simulated payments (development mode only).
 */
export function generateCheckoutToken(deviceId: string, secretOverride?: string): string {
  const secret = getCheckoutSecret(secretOverride);
  const timestamp = Date.now();
  const nonce = crypto.randomBytes(16).toString('hex');
  const payload = `${deviceId}:${timestamp}:${nonce}`;
  const hmac = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return Buffer.from(`${payload}:${hmac}`).toString('base64url');
}

export async function verifyAndConsumeCheckoutTokenAsync(
  deviceId: string,
  token: string,
  kv?: any,
  secretOverride?: string
): Promise<boolean> {
  try {
    if (!token || typeof token !== 'string') return false;
    if (usedCheckoutTokens.has(token)) return false;

    if (kv && typeof kv.get === 'function') {
      const isUsed = await kv.get(`token:${token}`);
      if (isUsed) return false;
    }

    const decoded = Buffer.from(token, 'base64url').toString('utf-8');
    const parts = decoded.split(':');
    if (parts.length !== 4) return false;
    const [tokenDeviceId, timestampStr, nonce, hmac] = parts;
    const timestamp = Number(timestampStr);

    if (tokenDeviceId !== deviceId) return false;
    if (!Number.isFinite(timestamp) || Date.now() - timestamp > CHECKOUT_TOKEN_TTL_MS || Date.now() < timestamp - 60000) {
      return false;
    }

    const secret = getCheckoutSecret(secretOverride);
    const payload = `${tokenDeviceId}:${timestampStr}:${nonce}`;
    const expectedHmac = crypto.createHmac('sha256', secret).update(payload).digest('hex');
    const given = Buffer.from(hmac, 'hex');
    const expected = Buffer.from(expectedHmac, 'hex');
    if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return false;

    if (usedCheckoutTokens.size >= MAX_USED_TOKENS) {
      const now = Date.now();
      for (const [t, exp] of usedCheckoutTokens) {
        if (exp <= now) usedCheckoutTokens.delete(t);
      }
      if (usedCheckoutTokens.size >= MAX_USED_TOKENS) return false;
    }
    usedCheckoutTokens.set(token, timestamp + CHECKOUT_TOKEN_TTL_MS);

    if (kv && typeof kv.put === 'function') {
      try {
        await kv.put(`token:${token}`, '1', { expirationTtl: Math.ceil(CHECKOUT_TOKEN_TTL_MS / 1000) });
      } catch {
        // ignore
      }
    }

    persistUsedTokens(usedCheckoutTokens);
    return true;
  } catch {
    return false;
  }
}

export function verifyAndConsumeCheckoutToken(deviceId: string, token: string, secretOverride?: string): boolean {
  try {
    if (!token || typeof token !== 'string') return false;
    if (usedCheckoutTokens.has(token)) return false;

    const decoded = Buffer.from(token, 'base64url').toString('utf-8');
    const parts = decoded.split(':');
    if (parts.length !== 4) return false;
    const [tokenDeviceId, timestampStr, nonce, hmac] = parts;
    const timestamp = Number(timestampStr);

    if (tokenDeviceId !== deviceId) return false;
    if (!Number.isFinite(timestamp) || Date.now() - timestamp > CHECKOUT_TOKEN_TTL_MS || Date.now() < timestamp - 60000) {
      return false;
    }

    const secret = getCheckoutSecret(secretOverride);
    const payload = `${tokenDeviceId}:${timestampStr}:${nonce}`;
    const expectedHmac = crypto.createHmac('sha256', secret).update(payload).digest('hex');
    const given = Buffer.from(hmac, 'hex');
    const expected = Buffer.from(expectedHmac, 'hex');
    if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return false;

    if (usedCheckoutTokens.size >= MAX_USED_TOKENS) {
      const now = Date.now();
      for (const [t, exp] of usedCheckoutTokens) {
        if (exp <= now) usedCheckoutTokens.delete(t);
      }
      if (usedCheckoutTokens.size >= MAX_USED_TOKENS) return false;
    }
    usedCheckoutTokens.set(token, timestamp + CHECKOUT_TOKEN_TTL_MS);
    persistUsedTokens(usedCheckoutTokens);
    return true;
  } catch {
    return false;
  }
}

function escapeHtml(str: string): string {
  return (str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeEqual(a: string, b: string): boolean {
  const ha = crypto.createHash('sha256').update(a).digest();
  const hb = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export function isDevOrAdminAuthorized(c: any): boolean {
  if (isDevMode(c)) return true;

  const adminKey =
    c?.env?.ADMIN_KEY ||
    c?.env?.ADMIN_SECRET ||
    (typeof process !== 'undefined' ? (process.env?.ADMIN_KEY || process.env?.ADMIN_SECRET) : '');
  if (!adminKey) return false;

  const reqAdminKey = c.req.header('x-admin-key') || '';
  const authHeader = c.req.header('authorization') || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  return (reqAdminKey !== '' && safeEqual(reqAdminKey, adminKey)) || (bearerToken !== '' && safeEqual(bearerToken, adminKey));
}

function getAppBaseUrl(c?: any): string | null {
  const configured =
    c?.env?.APP_BASE_URL ||
    c?.env?.PUBLIC_URL ||
    (typeof process !== 'undefined' ? (process.env?.APP_BASE_URL || process.env?.RENDER_EXTERNAL_URL) : '');
  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      return null;
    }
  }
  if (isDevMode(c)) return `http://localhost:${(typeof process !== 'undefined' && Number(process.env?.PORT)) || 8787}`;
  return null;
}

export function verifyStripeSignature(rawBody: string, sigHeader: string, secret: string, nowMs = Date.now()): boolean {
  if (!secret || !sigHeader) return false;
  let timestamp = '';
  const signatures: string[] = [];
  for (const item of sigHeader.split(',')) {
    const idx = item.indexOf('=');
    if (idx <= 0) continue;
    const k = item.slice(0, idx).trim();
    const v = item.slice(idx + 1).trim();
    if (k === 't') timestamp = v;
    else if (k === 'v1' && v) signatures.push(v);
  }
  const ts = Number(timestamp);
  if (!timestamp || !Number.isFinite(ts) || signatures.length === 0) return false;
  if (Math.abs(nowMs / 1000 - ts) > WEBHOOK_TOLERANCE_SECONDS) return false;

  const expected = Buffer.from(crypto.createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest('hex'), 'hex');
  for (const sig of signatures) {
    if (!/^[0-9a-fA-F]+$/.test(sig) || sig.length % 2 !== 0) continue;
    const given = Buffer.from(sig, 'hex');
    if (given.length === expected.length && crypto.timingSafeEqual(given, expected)) return true;
  }
  return false;
}

async function activateFromPaidSession(session: any, kv?: any): Promise<string | null> {
  if (!session || session.payment_status !== 'paid') return null;
  const dev = sanitizeAndValidateDeviceId(session.client_reference_id || session.metadata?.device_id || '');
  if (!dev) return null;
  const plan = session.metadata?.plan === 'annual' ? 'annual' : 'monthly';
  const paymentIntent =
    typeof session.payment_intent === 'string'
      ? session.payment_intent
      : (typeof session.payment_intent?.id === 'string' ? session.payment_intent.id : undefined);
  const ok = await activateProDeviceAsync(
    dev,
    {
      plan,
      sessionId: typeof session.id === 'string' ? session.id : undefined,
      paymentIntent,
    },
    kv
  );
  return ok ? dev : null;
}

// Global Middlewares
app.use('*', logger());
app.use(
  '/api/*',
  bodyLimit({
    maxSize: 256 * 1024,
    onError: (c) => c.json({ error: 'PAYLOAD_TOO_LARGE', message: 'Request body too large' }, 413),
  })
);

// Scoped CORS ONLY for public/extension routes (explicitly omitted from webhook/admin routes)
const publicCors = cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'X-Device-Id', 'Authorization', 'X-Turnstile-Token', 'X-DropGuard-Client'],
  exposeHeaders: ['X-Quota-Limit', 'X-Quota-Remaining', 'X-Quota-Reset', 'X-User-Tier', 'X-Free-Mode'],
  maxAge: 86400,
});

for (const publicRoute of [
  '/health',
  '/api/v1/ip-check',
  '/api/v1/ip-check-batch',
  '/api/v1/source-finder',
  '/api/v1/theme-detect',
  '/api/v1/quota-status',
  '/api/v1/create-stripe-checkout',
  '/api/v1/checkout-token',
]) {
  app.use(publicRoute, publicCors);
}

const FAVICON_LINK_TAG =
  `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%2306b6d4'/%3E%3Cstop offset='100%25' stop-color='%232563eb'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath d='M32 4l22 10v16c0 14.5-9.4 27.2-22 30C19.4 57.2 10 44.5 10 30V14L32 4z' fill='url(%23g)'/%3E%3Cpath d='M26 33l5 5 11-12' stroke='%23fff' stroke-width='4.5' stroke-linecap='round' stroke-linejoin='round' fill='none'/%3E%3C/svg%3E">`;

// 0. Favicon (prevent browser 404 console error on Worker origin)
app.get('/favicon.ico', (c) => c.body(null, 204));

// 1. Health Check
app.get('/health', (c) => {
  const stripeKey = (c.env as any)?.STRIPE_SECRET_KEY || (typeof process !== 'undefined' ? process.env?.STRIPE_SECRET_KEY : '') || '';
  return c.json({
    status: 'ok',
    service: 'DropGuard Radar Server',
    version: '1.0.7',
    platform: (c.env as any)?.DROP_GUARD_KV ? 'cloudflare-workers' : 'node',
    free_mode: isFreeMode(c),
    stripe_configured: Boolean(stripeKey),
    timestamp: new Date().toISOString(),
    uptime_seconds: typeof process !== 'undefined' && typeof process.uptime === 'function' ? Math.floor(process.uptime()) : 0,
  });
});

// 1.1 Privacy Policy Page (Self-contained CSS, verifiable GitHub Issues support channel)
app.get('/privacy', (c) => {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Privacy Policy - DropGuard</title>
  ${FAVICON_LINK_TAG}
  <style>
    :root { color-scheme: dark; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      background: #020617;
      color: #f1f5f9;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      line-height: 1.6;
      padding: 3rem 1rem;
      -webkit-font-smoothing: antialiased;
    }
    .card {
      max-width: 48rem;
      margin: 0 auto;
      background: #0f172a;
      border: 1px solid #1e293b;
      border-radius: 1rem;
      padding: 2.5rem;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.6);
    }
    .header {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding-bottom: 1.5rem;
      margin-bottom: 2rem;
      border-bottom: 1px solid #1e293b;
    }
    .logo { font-size: 2rem; }
    h1 { margin: 0; font-size: 1.5rem; font-weight: 700; color: #ffffff; }
    .meta { margin: 0.25rem 0 0; font-size: 0.75rem; color: #94a3b8; }
    section { margin-bottom: 1.5rem; }
    h2 { margin: 0 0 0.5rem; font-size: 1rem; font-weight: 600; color: #22d3ee; }
    p, li { font-size: 0.875rem; color: #cbd5e1; }
    ul { margin: 0.5rem 0 0; padding-left: 1.25rem; }
    li { margin-bottom: 0.45rem; }
    strong { color: #ffffff; }
    code {
      background: #1e293b;
      color: #67e8f9;
      padding: 0.15rem 0.4rem;
      border-radius: 0.3rem;
      font-size: 0.8em;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }
    a { color: #22d3ee; text-decoration: underline; }
    a:hover { color: #67e8f9; }
    .footer {
      margin-top: 2rem;
      padding-top: 1.5rem;
      border-top: 1px solid #1e293b;
      font-size: 0.75rem;
      color: #64748b;
      text-align: center;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <span class="logo">🛡️</span>
      <div>
        <h1>DropGuard Privacy Policy</h1>
        <p class="meta">Effective Date: October 28, 2026 | Last Updated: December 26, 2026</p>
      </div>
    </div>

    <section>
      <h2>1. Overview &amp; Commitment</h2>
      <p>DropGuard ("we", "our", or "the Extension") is dedicated to safeguarding user privacy. We adhere strictly to Google Chrome Web Store's Single Purpose Policy and Limited Use Policy. We do not harvest, monetize, or sell personal data.</p>
    </section>

    <section>
      <h2>2. Information We Process</h2>
      <ul>
        <li><strong>Anonymous Device Identifier:</strong> A randomly generated UUID stored in your browser's local storage (via <code>crypto.randomUUID()</code>) to enforce rate-limiting and optional license state. It is never linked to your identity or personal profile.</li>
        <li><strong>Product Title &amp; Sourcing Parameters:</strong> When you scan a product or analyze margins, the title and visible listing price are sent to our radar API solely to perform trademark infringement and factory cost calculations. We do not retain or correlate search queries with individuals.</li>
        <li><strong>Payment Information:</strong> Any optional paid transactions are processed directly by Stripe, Inc. We never handle, store, or receive complete credit card numbers or banking credentials.</li>
      </ul>
    </section>

    <section>
      <h2>3. Permissions &amp; Justification</h2>
      <ul>
        <li><code>storage</code>: Retains your anonymous device identifier and UI language/theme preferences locally.</li>
        <li><code>&lt;all_urls&gt;</code> (<code>content_scripts.matches</code>): Independent Shopify storefronts operate across custom top-level domains. On non-Shopify domains, the extension remains idle and performs no background catalog requests or polling.</li>
        <li><code>host_permissions</code> (<code>https://dropguard-api.dropguard.workers.dev/*</code>): Extension network calls are strictly scoped to the DropGuard API origin.</li>
      </ul>
    </section>

    <section>
      <h2>4. Data Sharing &amp; Third Parties</h2>
      <p>We do NOT sell, rent, or lease any data to data brokers, ad networks, or third parties. Data is only communicated with our Cloudflare Workers edge API for real-time trademark and sourcing analysis, and with Stripe if a paid checkout is initiated.</p>
    </section>

    <section>
      <h2>5. Contact &amp; Support</h2>
      <p>If you have any questions, privacy inquiries, or feedback regarding this Privacy Policy, please open an issue on our official repository: <a href="https://github.com/zxj0302/dropguard/issues" target="_blank" rel="noopener noreferrer">https://github.com/zxj0302/dropguard/issues</a>.</p>
    </section>

    <div class="footer">
      DropGuard &copy; 2026. All rights reserved.
    </div>
  </div>
</body>
</html>`;
  return c.html(html);
});

// 2. Interactive Pricing & Stripe Checkout Landing Page
app.get('/pricing', async (c) => {
  const rawDeviceId = c.req.query('deviceId') || '';
  const validatedId = sanitizeAndValidateDeviceId(rawDeviceId);
  const deviceId = validatedId || '';
  const queryLang = c.req.query('lang');
  const initialLang = queryLang
    ? (queryLang.toLowerCase().startsWith('zh') ? 'zh' : 'en')
    : ((c.req.header('accept-language') || '').toLowerCase().includes('zh') ? 'zh' : 'en');
  const safeDeviceId = escapeHtml(deviceId);
  const simulationEnabled = isDevMode(c);
  const freeModeEnabled = isFreeMode(c);
  const checkoutSecret = (c.env as any)?.CHECKOUT_SECRET;
  const checkoutToken = simulationEnabled && deviceId ? generateCheckoutToken(deviceId, checkoutSecret) : '';
  const stripeKey = (c.env as any)?.STRIPE_SECRET_KEY || (typeof process !== 'undefined' ? process.env?.STRIPE_SECRET_KEY : '') || '';
  const hasStripe = Boolean(stripeKey);
  const isSuccessRedirect = c.req.query('success') === 'true';
  const sessionId = c.req.query('session_id') || '';

  if (isSuccessRedirect && sessionId && stripeKey) {
    try {
      const sRes = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
        headers: { Authorization: `Bearer ${stripeKey}` },
        signal: AbortSignal.timeout(STRIPE_TIMEOUT_MS),
      });
      if (sRes.ok) {
        const sData = (await sRes.json()) as { payment_status?: string };
        if (sData.payment_status === 'paid') {
          const dev = await activateFromPaidSession(sData, (c.env as any)?.DROP_GUARD_KV);
          if (dev) {
            console.log(`[DropGuard Stripe Redirect] 🎉 Verified paid session ${sessionId}! Activated PRO for device: ${dev}`);
          }
        }
      }
    } catch (err) {
      console.error(`[DropGuard Stripe Redirect] Session verification failed: ${(err as Error)?.message}`);
    }
  }

  const isCurrentlyPro = Boolean(deviceId && (await isProDeviceAsync(deviceId, (c.env as any)?.DROP_GUARD_KV)));

  const html = `<!DOCTYPE html>
<html lang="${initialLang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>DropGuard Pro - Upgrade &amp; Pricing</title>
  ${FAVICON_LINK_TAG}
  <style>
    :root { color-scheme: dark; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      background: #020617;
      color: #f1f5f9;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      -webkit-font-smoothing: antialiased;
      position: relative;
    }
    .aura {
      position: fixed;
      top: -10rem;
      left: 50%;
      transform: translateX(-50%);
      width: 44rem;
      height: 22rem;
      background: radial-gradient(circle, rgba(6,182,212,0.22) 0%, rgba(79,70,229,0.12) 55%, transparent 75%);
      pointer-events: none;
      z-index: 0;
    }
    .container {
      position: relative;
      z-index: 1;
      max-width: 64rem;
      margin: 0 auto;
      padding: 2.5rem 1rem 4rem;
    }
    .header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      border-bottom: 1px solid rgba(30, 41, 59, 0.9);
      padding-bottom: 1.25rem;
      margin-bottom: 2.5rem;
    }
    .brand { display: flex; align-items: center; gap: 0.75rem; }
    .brand-icon {
      height: 2.5rem;
      width: 2.5rem;
      border-radius: 0.75rem;
      background: linear-gradient(135deg, #06b6d4, #2563eb);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.25rem;
    }
    .brand-name { font-size: 1.125rem; font-weight: 900; letter-spacing: 0.06em; text-transform: uppercase; color: #fff; }
    .badge-pro {
      margin-left: 0.4rem;
      padding: 0.15rem 0.5rem;
      border-radius: 0.35rem;
      background: rgba(6,182,212,0.16);
      color: #67e8f9;
      border: 1px solid rgba(6,182,212,0.35);
      font-size: 0.72rem;
      font-weight: 700;
    }
    .header-right { display: flex; align-items: center; gap: 1rem; }
    .lang-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      border: 1px solid #334155;
      background: #0f172a;
      color: #e2e8f0;
      padding: 0.4rem 0.8rem;
      border-radius: 0.5rem;
      font-size: 0.75rem;
      font-weight: 700;
      cursor: pointer;
    }
    .lang-btn:hover { background: #1e293b; color: #fff; }
    .device-pill { font-size: 0.75rem; color: #94a3b8; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    .cyan { color: #22d3ee; font-weight: 600; }
    .banner {
      border-radius: 1rem;
      padding: 1.25rem 1.5rem;
      margin-bottom: 2rem;
      text-align: center;
    }
    .banner-free {
      border: 1px solid rgba(34,211,238,0.4);
      background: rgba(8,51,68,0.45);
    }
    .banner-pro {
      border: 1px solid rgba(16,185,129,0.5);
      background: linear-gradient(90deg, rgba(6,78,59,0.55), #0f172a, rgba(19,78,74,0.55));
    }
    .banner h3 { margin: 0.35rem 0 0; font-size: 1.25rem; color: #fff; }
    .banner p { margin: 0.5rem auto 0; max-width: 38rem; font-size: 0.85rem; color: #cbd5e1; }
    .hero { text-align: center; max-width: 42rem; margin: 0 auto 2.25rem; }
    .hero-tag {
      display: inline-block;
      padding: 0.3rem 0.8rem;
      border-radius: 999px;
      border: 1px solid rgba(245,158,11,0.35);
      background: rgba(245,158,11,0.1);
      color: #fcd34d;
      font-size: 0.75rem;
      font-weight: 600;
      margin-bottom: 1rem;
    }
    .hero h1 { margin: 0; font-size: clamp(1.85rem, 4vw, 3rem); font-weight: 900; line-height: 1.15; color: #fff; }
    .hero-grad {
      background: linear-gradient(90deg, #22d3ee, #60a5fa, #818cf8);
      -webkit-background-clip: text;
      color: transparent;
    }
    .hero p { margin: 1rem 0 0; font-size: 0.95rem; color: #cbd5e1; line-height: 1.6; }
    .device-box {
      max-width: 42rem;
      margin: 0 auto 2.5rem;
      background: #0f172a;
      border: 1px solid #1e293b;
      border-radius: 1rem;
      padding: 1.1rem 1.25rem;
    }
    .device-box-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      margin-bottom: 0.5rem;
    }
    .device-box label { font-size: 0.8rem; font-weight: 700; color: #e2e8f0; }
    .device-box small { font-size: 0.72rem; color: #22d3ee; }
    .device-input {
      width: 100%;
      padding: 0.65rem 0.85rem;
      border-radius: 0.6rem;
      border: 1px solid #334155;
      background: #020617;
      color: #f8fafc;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.82rem;
    }
    .device-input:focus { outline: none; border-color: #06b6d4; }
    .device-help { margin: 0.45rem 0 0; font-size: 0.75rem; color: #94a3b8; }
    .device-help.warn { color: #fcd34d; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.75rem;
      max-width: 52rem;
      margin: 0 auto 3rem;
    }
    .plan-card {
      position: relative;
      border-radius: 1rem;
      padding: 2rem;
      background: rgba(15,23,42,0.92);
      border: 1px solid #1e293b;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .plan-card.featured { border: 2px solid rgba(6,182,212,0.65); }
    .popular-pill {
      position: absolute;
      top: -0.75rem;
      right: 1.25rem;
      padding: 0.25rem 0.75rem;
      border-radius: 999px;
      background: linear-gradient(90deg, #06b6d4, #2563eb);
      color: #fff;
      font-size: 0.68rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .plan-label { font-size: 0.8rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: #22d3ee; }
    .plan-label.indigo { color: #818cf8; }
    .price-row { display: flex; align-items: baseline; gap: 0.35rem; margin-top: 0.9rem; }
    .price-big { font-size: 2.75rem; font-weight: 900; color: #fff; }
    .price-unit { font-size: 0.85rem; color: #94a3b8; font-weight: 600; }
    .plan-desc { margin: 0.6rem 0 0; font-size: 0.8rem; color: #cbd5e1; line-height: 1.5; }
    .divider { border: 0; border-top: 1px solid #1e293b; margin: 1.25rem 0; }
    .feat-list { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.7rem; font-size: 0.8rem; color: #e2e8f0; }
    .feat-list li { display: flex; gap: 0.5rem; align-items: flex-start; }
    .check { color: #34d399; font-weight: 800; }
    .cta-btn {
      margin-top: 1.75rem;
      width: 100%;
      padding: 0.9rem 1rem;
      border: 0;
      border-radius: 0.75rem;
      font-size: 0.875rem;
      font-weight: 700;
      color: #fff;
      cursor: pointer;
    }
    .cta-primary { background: linear-gradient(90deg, #06b6d4, #2563eb, #4f46e5); }
    .cta-secondary { background: #1e293b; border: 1px solid #334155; }
    .cta-btn:hover { opacity: 0.92; }
    .guarantees {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 1.5rem;
      padding-top: 1.5rem;
      border-top: 1px solid #0f172a;
      font-size: 0.78rem;
      color: #94a3b8;
    }
    .modal {
      position: fixed;
      inset: 0;
      z-index: 50;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(2,6,23,0.82);
      padding: 1rem;
    }
    .modal.hidden, .hidden { display: none; }
    .modal-card {
      position: relative;
      width: 100%;
      max-width: 28rem;
      border-radius: 1rem;
      border: 1px solid #1e293b;
      background: #0f172a;
      padding: 1.5rem;
    }
    .modal-close {
      position: absolute;
      top: 1rem;
      right: 1rem;
      background: transparent;
      border: 0;
      color: #94a3b8;
      font-size: 1rem;
      cursor: pointer;
    }
    .summary-box {
      border-radius: 0.75rem;
      border: 1px solid #1e293b;
      background: rgba(2,6,23,0.6);
      padding: 0.9rem;
      margin: 1rem 0;
      font-size: 0.8rem;
    }
    .summary-row { display: flex; justify-content: space-between; margin-bottom: 0.45rem; }
    .pay-btn {
      width: 100%;
      padding: 0.8rem;
      border: 0;
      border-radius: 0.75rem;
      background: linear-gradient(90deg, #10b981, #0d9488);
      color: #fff;
      font-weight: 700;
      font-size: 0.85rem;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <div class="aura"></div>

  <div class="container">
    <header class="header">
      <div class="brand">
        <div class="brand-icon">🛡️</div>
        <div>
          <span class="brand-name">DropGuard</span>
          <span class="badge-pro">PRO</span>
        </div>
      </div>

      <div class="header-right">
        <button onclick="togglePageLanguage()" id="langSwitchBtn" class="lang-btn" type="button">
          <span>🌐</span>
          <span id="langSwitchLabel">中文</span>
        </button>
        <div class="device-pill">
          <span data-i18n="connectedDevice">Device:</span>
          <span id="displayDeviceId" class="mono cyan">${safeDeviceId || 'Not connected'}</span>
        </div>
      </div>
    </header>

    ${freeModeEnabled ? `
    <div class="banner banner-free">
      <strong style="color:#67e8f9;font-size:0.8rem;letter-spacing:0.06em;text-transform:uppercase;" data-i18n="freeModeBadge">FREE ACCESS ENABLED</strong>
      <h3 data-i18n="freeModeHeading">DropGuard Core IP Radar &amp; Margin Tools Are Currently Open Free</h3>
      <p data-i18n="freeModeSub">Paywalls are disabled under Free Mode. You can scan unlimited products directly from the extension or our web tools. Optional Pro licenses below remain available for priority support &amp; future continuity.</p>
    </div>
    ` : ''}

    ${isCurrentlyPro ? `
    <div class="banner banner-pro">
      <strong style="color:#6ee7b7;font-size:0.8rem;letter-spacing:0.06em;text-transform:uppercase;" data-i18n="proActiveBadge">ACTIVE PRO MEMBER</strong>
      <h3 data-i18n="proActiveHeading">Your Device is Active on DropGuard PRO</h3>
      <p data-i18n="proActiveSub">Device <span class="mono cyan">${safeDeviceId}</span> is active on DropGuard PRO. You can renew or extend your license validity at any time below.</p>
    </div>
    ` : ''}

    <div class="hero">
      <span class="hero-tag" data-i18n="badge">E-Commerce IP Defense &amp; Factory Sourcing Intelligence</span>
      <h1>
        <span data-i18n="heroH1">DropGuard Pro</span><br/>
        <span class="hero-grad" data-i18n="heroH2">Eliminate Legal TROs &amp; Maximize Margins</span>
      </h1>
      <p data-i18n="heroP">Safeguard your Shopify and dropshipping stores against predatory law firm TROs. Scan 100,000+ USPTO &amp; TRO trademark records in real time and uncover 1688 factory cost estimates.</p>
    </div>

    <!-- Always-visible Device ID input bar (works seamlessly even when ?deviceId= is omitted) -->
    <div class="device-box">
      <div class="device-box-row">
        <label for="mainDeviceIdInput" data-i18n="modalDeviceLabel">Plugin Device ID</label>
        <small data-i18n="modalDeviceHelp">Copy from the DropGuard extension footer</small>
      </div>
      <input
        id="mainDeviceIdInput"
        type="text"
        class="device-input"
        placeholder="e.g. dg-usr-1740000000000-xxxx"
        value="${safeDeviceId}"
        oninput="handleDeviceIdInput(this.value)"
      />
      <p id="mainDeviceHelpText" class="device-help ${!safeDeviceId ? 'warn' : ''}">
        ${!safeDeviceId
          ? 'Enter your Device ID from the DropGuard extension footer to bind or renew your license.'
          : 'Pro tier will be bound or extended directly for device ' + safeDeviceId}
      </p>
    </div>

    <div class="grid">
      <!-- Pro Monthly -->
      <div class="plan-card featured">
        <div class="popular-pill" data-i18n="popular">Most Popular</div>
        <div>
          <div class="plan-label" data-i18n="monthlyPlan">Pro Monthly Plan</div>
          <div class="price-row">
            <span class="price-big">$29</span>
            <span class="price-unit" data-i18n="perMonth">/ month</span>
          </div>
          <p class="plan-desc" data-i18n="monthlyDesc">One-time payment, Pro valid for 31 days (no auto-renewal). Ideal for scaling dropshippers and high-frequency product testing.</p>
          <hr class="divider" />
          <ul class="feat-list">
            <li><span class="check">✓</span><span data-i18n="mFeature1"><strong>Real-Time IP Trademark Scans</strong> (100,000+ USPTO &amp; TRO trademark records)</span></li>
            <li><span class="check">✓</span><span data-i18n="mFeature2"><strong>Damerau-Levenshtein Fuzzy Brand Variation Detection</strong></span></li>
            <li><span class="check">✓</span><span data-i18n="mFeature3"><strong>1688 &amp; AliExpress Factory Margin Calculator</strong></span></li>
            <li><span class="check">✓</span><span data-i18n="mFeature4"><strong>Shopify Store Theme &amp; Catalog Feed Spy</strong></span></li>
            <li><span class="check">✓</span><span data-i18n="mFeature5"><strong>Meta &amp; TikTok Ad Breakeven CPA Limit Model</strong></span></li>
          </ul>
        </div>

        <button type="button" onclick="handleSubscribe(29, 'monthly')" class="cta-btn cta-primary">
          <span data-i18n="${isCurrentlyPro ? 'btnRenewMonthly' : 'btnMonthly'}">${isCurrentlyPro ? 'Extend Pro Monthly (+31 days) — $29' : 'Start Pro Monthly ($29)'}</span> →
        </button>
      </div>

      <!-- Pro Annual -->
      <div class="plan-card">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="plan-label indigo" data-i18n="annualPlan">Pro Annual Plan</span>
            <span style="padding:0.2rem 0.5rem;border-radius:0.35rem;background:rgba(16,185,129,0.16);color:#6ee7b7;font-size:0.7rem;font-weight:700;" data-i18n="savePercent">Save 42%</span>
          </div>
          <div class="price-row">
            <span class="price-big">$199</span>
            <span class="price-unit" data-i18n="perYear">/ year</span>
          </div>
          <p class="plan-desc" data-i18n="annualDesc">One-time payment, Pro valid for 366 days (no auto-renewal) — just $16.58/month equivalent. Complete year-round defense with priority custom trademark watchlist support.</p>
          <hr class="divider" />
          <ul class="feat-list">
            <li><span class="check">✓</span><span data-i18n="aFeature1">Includes all Pro Monthly features</span></li>
            <li><span class="check">✓</span><span data-i18n="aFeature2"><strong>Priority Updates for Emerging High-Risk TRO Targets</strong></span></li>
            <li><span class="check">✓</span><span data-i18n="aFeature3"><strong>Valid for 366 days from purchase (stackable on renewal)</strong></span></li>
            <li><span class="check">✓</span><span data-i18n="aFeature4">Priority GitHub Issues Support &amp; Watchlist Requests</span></li>
          </ul>
        </div>

        <button type="button" onclick="handleSubscribe(199, 'annual')" class="cta-btn cta-secondary">
          <span data-i18n="${isCurrentlyPro ? 'btnRenewAnnual' : 'btnAnnual'}">${isCurrentlyPro ? 'Extend / Upgrade Pro Annual (+366 days) — $199' : 'Start Pro Annual ($199/yr)'}</span> →
        </button>
      </div>
    </div>

    <div class="guarantees">
      <div><span class="check">✓</span> <span data-i18n="guarantee1">256-Bit SSL Encrypted Checkout via Stripe</span></div>
      <div><span class="check">✓</span> <span data-i18n="guarantee2">Instant Device License Activation</span></div>
      <div><span class="check">✓</span> <span data-i18n="guarantee3">14-Day Money-Back Guarantee</span></div>
    </div>
  </div>

  <!-- Development Simulation Checkout Modal -->
  <div id="checkoutModal" class="modal hidden">
    <div class="modal-card">
      <button onclick="closeCheckoutModal()" class="modal-close" type="button">✕</button>
      <h3 style="margin:0;font-size:1rem;color:#fff;" id="modalCheckoutTitle">Stripe Quick Checkout (Simulation)</h3>
      <p style="margin:0.25rem 0 1rem;font-size:0.78rem;color:#94a3b8;" id="modalCheckoutSubtitle">One-click device license activation</p>

      <div style="margin-bottom:0.85rem;">
        <label for="inputDeviceId" style="display:block;font-size:0.75rem;font-weight:700;margin-bottom:0.35rem;" data-i18n="modalDeviceLabel">Plugin Device ID</label>
        <input
          id="inputDeviceId"
          type="text"
          required
          placeholder="e.g. dg-usr-1740000000000-xxxx"
          value="${safeDeviceId}"
          class="device-input"
          oninput="handleDeviceIdInput(this.value)"
        />
        <p id="deviceIdHelpText" class="device-help ${!safeDeviceId ? 'warn' : ''}">
          ${!safeDeviceId
            ? 'No device ID detected. Please copy your Device ID from the DropGuard extension footer.'
            : 'Pro tier will be bound directly to device ' + safeDeviceId}
        </p>
      </div>

      <div class="summary-box">
        <div class="summary-row">
          <span style="color:#94a3b8;" id="modalPlanName">DropGuard Pro Monthly ($29/mo)</span>
          <span class="mono" style="font-weight:700;color:#fff;" id="modalAmount">$29.00 USD</span>
        </div>
        <div class="summary-row" style="margin-bottom:0;color:#94a3b8;">
          <span data-i18n="tax">Taxes &amp; Fees</span>
          <span class="mono">$0.00</span>
        </div>
      </div>

      <form id="paymentForm" onsubmit="handlePaymentSubmit(event)">
        <button type="submit" id="payButton" class="pay-btn">
          <span data-i18n="payConfirm">Authorize &amp; Instantly Activate Pro</span>
        </button>
      </form>

      <div id="successBanner" class="hidden" style="text-align:center;padding:1rem 0;">
        <h4 style="margin:0 0 0.5rem;color:#6ee7b7;" data-i18n="successTitle">Payment Authorized &amp; Pro Activated!</h4>
        <p style="font-size:0.8rem;color:#cbd5e1;">
          <span data-i18n="successDesc">Device</span> <span id="activatedDeviceIdDisplay" class="mono cyan"></span>
          <span data-i18n="successDesc2">has been upgraded to Pro tier. Please reopen the DropGuard extension.</span>
        </p>
        <button onclick="closeAndReturn()" type="button" class="cta-btn cta-secondary" style="margin-top:0.75rem;" data-i18n="closeBtn">Close Window</button>
      </div>
    </div>
  </div>

  <script>
    let activePrice = 29;
    let targetDeviceId = "${safeDeviceId}";
    let currentCheckoutToken = "${checkoutToken}";
    const simulationEnabled = ${simulationEnabled};
    const hasStripeBackend = ${hasStripe};
    let currentLang = "${initialLang}";

    const i18nDict = {
      en: {
        connectedDevice: 'Device:',
        freeModeBadge: 'FREE ACCESS ENABLED',
        freeModeHeading: 'DropGuard Core IP Radar & Margin Tools Are Currently Open Free',
        freeModeSub: 'Paywalls are disabled under Free Mode. You can scan unlimited products directly from the extension or our web tools. Optional Pro licenses below remain available for future continuity.',
        badge: 'E-Commerce IP Defense & Factory Sourcing Intelligence',
        heroH1: 'DropGuard Pro',
        heroH2: 'Eliminate Legal TROs & Maximize Margins',
        heroP: 'Safeguard your Shopify and dropshipping stores against predatory law firm TROs. Scan 100,000+ USPTO & TRO trademark records in real time and uncover 1688 factory cost estimates.',
        popular: 'Most Popular',
        monthlyPlan: 'Pro Monthly Plan',
        perMonth: '/ month',
        monthlyDesc: 'One-time payment, Pro valid for 31 days (no auto-renewal). Ideal for scaling dropshippers and high-frequency product testing.',
        mFeature1: '<strong>Real-Time IP Trademark Scans</strong> (100,000+ USPTO & TRO trademark records)',
        mFeature2: '<strong>Damerau-Levenshtein Fuzzy Brand Variation Detection</strong>',
        mFeature3: '<strong>1688 & AliExpress Factory Margin Calculator</strong>',
        mFeature4: '<strong>Shopify Store Theme & Catalog Feed Spy</strong>',
        mFeature5: '<strong>Meta & TikTok Ad Breakeven CPA Limit Model</strong>',
        proActiveBadge: 'ACTIVE PRO MEMBER',
        proActiveHeading: 'DropGuard PRO Active on this Device',
        proActiveSub: 'Device {deviceId} is active on DropGuard PRO. You can renew or extend your license validity at any time below.',
        btnMonthly: 'Start Pro Monthly ($29)',
        btnRenewMonthly: 'Extend Pro Monthly (+31 days) — $29',
        annualPlan: 'Pro Annual Plan',
        savePercent: 'Save 42%',
        perYear: '/ year',
        annualDesc: 'One-time payment, Pro valid for 366 days (no auto-renewal) — just $16.58/month equivalent. Complete year-round defense with priority custom trademark watchlist support.',
        aFeature1: 'Includes all Pro Monthly features',
        aFeature2: '<strong>Priority Updates for Emerging High-Risk TRO Targets</strong>',
        aFeature3: '<strong>Valid for 366 days from purchase (stackable on renewal)</strong>',
        aFeature4: 'Priority GitHub Issues Support & Watchlist Requests',
        btnAnnual: 'Start Pro Annual ($199/yr)',
        btnRenewAnnual: 'Extend / Upgrade Pro Annual (+366 days) — $199',
        guarantee1: '256-Bit SSL Encrypted Checkout via Stripe',
        guarantee2: 'Instant Device License Activation',
        guarantee3: '14-Day Money-Back Guarantee',
        modalDeviceLabel: 'Plugin Device ID',
        modalDeviceHelp: 'Copy from the DropGuard extension footer',
        tax: 'Taxes & Fees',
        payConfirm: 'Authorize & Instantly Activate Pro',
        successTitle: 'Payment Authorized & Pro Activated!',
        successDesc: 'Device',
        successDesc2: 'has been upgraded to Pro tier. Please reopen the DropGuard extension.',
        closeBtn: 'Close Window',
        langSwitchLabel: '中文',
      },
      zh: {
        connectedDevice: '已关联设备:',
        freeModeBadge: '免费开放模式已启用',
        freeModeHeading: 'DropGuard 核心侵权雷达与利润工具当前免费开放',
        freeModeSub: '当前处于免费开放模式（FREE_MODE），插件与网页工具均无需付费墙即可使用。如需续费或保留授权，下方方案仍可正常购买。',
        badge: '跨境电商独立站法务防御与源头选品工具',
        heroH1: 'DropGuard Pro',
        heroH2: '阻断侵权冻结，测算源头底价',
        heroP: '告别 GBC / Keith 律所跨境 TRO 资产冻结风险。实时扫描 100,000+ USPTO 与 TRO 商标专利库，一键测算 1688 出厂利润。',
        popular: '最受欢迎',
        monthlyPlan: 'Pro 月度版',
        perMonth: '/ 月',
        monthlyDesc: '一次性付款，Pro 有效期 31 天（不会自动续费）。适合处于起量与高频选品期的跨境独立站卖家。',
        mFeature1: '<strong>实时侵权排查</strong>（100,000+ USPTO 与 TRO 商标专利库）',
        mFeature2: '<strong>Damerau-Levenshtein 智能防规避拼写模糊检测</strong>',
        mFeature3: '<strong>1688 / AliExpress 图搜与出厂底价估算</strong>',
        mFeature4: '<strong>Shopify 模板识别与店铺商品批量扫描</strong>',
        mFeature5: '<strong>Meta & TikTok 广告保本 CPA 测算模型</strong>',
        proActiveBadge: 'PRO 会员已生效',
        proActiveHeading: '当前设备已激活 DropGuard PRO',
        proActiveSub: '设备 {deviceId} 当前处于 PRO 有效期内，您可随时通过下方按钮续费叠加有效期或升级年度版。',
        btnMonthly: '开通 Pro 月度版 ($29)',
        btnRenewMonthly: '续费 Pro 月度版 (+31天) — $29',
        annualPlan: 'Pro 年度版',
        savePercent: '立省 42%',
        perYear: '/ 年',
        annualDesc: '一次性付款，Pro 有效期 366 天（不会自动续费），折合仅 $16.58/月。全年防御，支持优先词库增补请求。',
        aFeature1: '包含月度版所有全部 Pro 功能',
        aFeature2: '<strong>优先收录高危律所最新起诉品牌与外观专利</strong>',
        aFeature3: '<strong>自购买之日起 366 天内有效（续费自动叠加天数）</strong>',
        aFeature4: 'GitHub Issues 优先工单与词库增补支持',
        btnAnnual: '开通 Pro 年度版 ($199/年)',
        btnRenewAnnual: '续费 / 升级 Pro 年度版 (+366天) — $199',
        guarantee1: 'Stripe 256 位 SSL 安全加密结账',
        guarantee2: '支付后设备秒级自动授权激活',
        guarantee3: '14 天无理由全额退款保障',
        modalDeviceLabel: '插件 Device ID',
        modalDeviceHelp: '请在 Chrome 插件底部点击复制',
        tax: '税费及手续费',
        payConfirm: '确认安全支付并激活 Pro',
        successTitle: '支付成功，Pro 授权已生效！',
        successDesc: '设备',
        successDesc2: '已成功激活 PRO 权限。请重新打开 DropGuard 插件使用！',
        closeBtn: '关闭页面',
        langSwitchLabel: 'English',
      }
    };

    function escapeHtml(str) {
      return (str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function applyTranslations(lang) {
      currentLang = lang;
      const dict = i18nDict[lang] || i18nDict.en;
      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        if (dict[key]) {
          let text = dict[key];
          if (targetDeviceId && text.includes('{deviceId}')) {
            text = text.replace('{deviceId}', '<span class="mono cyan">' + escapeHtml(targetDeviceId) + '</span>');
          }
          el.innerHTML = text;
        }
      });
      document.getElementById('langSwitchLabel').textContent = dict.langSwitchLabel;
    }

    function togglePageLanguage() {
      const next = currentLang === 'zh' ? 'en' : 'zh';
      applyTranslations(next);
      const url = new URL(window.location.href);
      url.searchParams.set('lang', next);
      window.history.replaceState({}, '', url.toString());
    }

    applyTranslations(currentLang);

    function handleDeviceIdInput(val) {
      const trimmed = (val || '').trim();
      targetDeviceId = trimmed;
      const mainInput = document.getElementById('mainDeviceIdInput');
      const modalInput = document.getElementById('inputDeviceId');
      if (mainInput && mainInput.value !== val) mainInput.value = val;
      if (modalInput && modalInput.value !== val) modalInput.value = val;

      const displaySpan = document.getElementById('displayDeviceId');
      if (displaySpan) {
        displaySpan.textContent = trimmed || (currentLang === 'zh' ? '未检测到设备' : 'Not connected');
      }

      const msg = !trimmed
        ? (currentLang === 'zh' ? '未输入 Device ID。请在 DropGuard 插件底部复制您的 Device ID 填入。' : 'Enter your Device ID from the DropGuard extension footer to bind or renew your license.')
        : (currentLang === 'zh' ? '支付后将即时为设备 ' + trimmed + ' 激活或续费 Pro 权限。' : 'Pro tier will be bound or extended for device ' + trimmed);

      ['mainDeviceHelpText', 'deviceIdHelpText'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) {
          el.className = !trimmed ? 'device-help warn' : 'device-help';
          el.textContent = msg;
        }
      });
    }

    async function handleSubscribe(amount, plan) {
      const mainInput = document.getElementById('mainDeviceIdInput');
      const modalInput = document.getElementById('inputDeviceId');
      const devId = (modalInput?.value || mainInput?.value || targetDeviceId || '').trim();

      if (!devId) {
        alert(currentLang === 'zh' ? '请先在上方输入框填写有效的 Device ID。' : 'Please enter a valid Device ID in the box above first.');
        mainInput?.focus();
        return;
      }

      if (hasStripeBackend) {
        try {
          const res = await fetch('/api/v1/create-stripe-checkout', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ device_id: devId, plan, lang: currentLang })
          });
          const data = await res.json();
          if (data.checkout_url) {
            window.location.href = data.checkout_url;
            return;
          }
          if (!simulationEnabled) {
            alert((currentLang === 'zh' ? '无法创建支付会话：' : 'Could not start checkout: ') + (data.message || 'unknown error'));
            return;
          }
        } catch {
          if (!simulationEnabled) {
            alert(currentLang === 'zh' ? '无法连接支付服务，请稍后重试。' : 'Could not reach the payment service. Please try again later.');
            return;
          }
        }
      }

      if (!simulationEnabled) {
        alert(currentLang === 'zh' ? '支付暂不可用，请稍后重试。' : 'Payments are currently unavailable. Please try again later.');
        return;
      }
      openCheckoutModal(amount, plan);
    }

    function openCheckoutModal(amount, plan) {
      activePrice = amount;
      document.getElementById('modalAmount').textContent = '$' + amount + '.00 USD';
      document.getElementById('modalPlanName').textContent = plan === 'annual' ? 'DropGuard Pro Annual ($199/yr)' : 'DropGuard Pro Monthly ($29/mo)';
      const inputEl = document.getElementById('inputDeviceId');
      if (inputEl && targetDeviceId) {
        inputEl.value = targetDeviceId;
      }
      handleDeviceIdInput(inputEl ? inputEl.value : targetDeviceId);
      document.getElementById('checkoutModal').classList.remove('hidden');
    }

    function closeCheckoutModal() {
      document.getElementById('checkoutModal').classList.add('hidden');
    }

    async function handlePaymentSubmit(e) {
      e.preventDefault();
      const inputEl = document.getElementById('inputDeviceId');
      const devId = (inputEl ? inputEl.value : targetDeviceId).trim();

      if (!devId || devId === 'default-device') {
        alert(currentLang === 'zh' ? '请输入有效的 Device ID！请在 DropGuard 插件底部复制您的设备 ID。' : 'Please provide a valid Device ID copied from DropGuard extension footer.');
        inputEl?.focus();
        return;
      }

      const btn = document.getElementById('payButton');
      btn.disabled = true;
      btn.textContent = currentLang === 'zh' ? '正在处理授权并激活 Pro...' : 'Processing and activating Pro...';

      try {
        let tokenToUse = currentCheckoutToken;
        if (!tokenToUse || devId !== "${safeDeviceId}") {
          const tokenRes = await fetch('/api/v1/checkout-token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ device_id: devId })
          });
          if (!tokenRes.ok) {
            const errData = await tokenRes.json().catch(() => ({}));
            throw new Error(errData.message || 'Invalid Device ID format');
          }
          const tokenJson = await tokenRes.json();
          tokenToUse = tokenJson.checkout_token;
        }

        const res = await fetch('/api/v1/activate-pro', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ device_id: devId, checkout_token: tokenToUse })
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.message || 'Activation failed: ' + res.status);
        }

        const activatedDevIdSpan = document.getElementById('activatedDeviceIdDisplay');
        if (activatedDevIdSpan) activatedDevIdSpan.textContent = devId;

        document.getElementById('paymentForm').classList.add('hidden');
        document.getElementById('successBanner').classList.remove('hidden');
      } catch (err) {
        alert((currentLang === 'zh' ? '支付处理失败：' : 'Payment failed: ') + (err.message || 'Please try again later'));
        btn.disabled = false;
        btn.textContent = currentLang === 'zh' ? '确认安全支付并激活 Pro' : 'Authorize & Instantly Activate Pro';
      }
    }

    function closeAndReturn() {
      window.close();
      closeCheckoutModal();
    }
  </script>
</body>
</html>`;

  return c.html(html);
});

// 2.1 Checkout Token Generator Endpoint
app.post('/api/v1/checkout-token', async (c) => {
  try {
    if (!isDevMode(c)) {
      return c.json(
        {
          error: 'FORBIDDEN',
          message: 'Checkout token generation (simulated payments) is only available when NODE_ENV=development.',
        },
        403
      );
    }

    const body = await c.req.json<{ device_id?: string }>().catch(() => ({} as { device_id?: string }));
    const rawDeviceId = body?.device_id || c.req.query('deviceId') || '';
    const deviceId = sanitizeAndValidateDeviceId(rawDeviceId);
    if (!deviceId) {
      return c.json({ error: 'INVALID_DEVICE_ID', message: 'Valid device_id is required' }, 400);
    }
    const checkoutSecret = (c.env as any)?.CHECKOUT_SECRET;
    const token = generateCheckoutToken(deviceId, checkoutSecret);
    return c.json({ status: 'ok', checkout_token: token, device_id: deviceId });
  } catch {
    return c.json({ error: 'SERVER_ERROR', message: 'Failed to generate checkout token' }, 500);
  }
});

// 2.2 Official Stripe Checkout Session Creator
app.post('/api/v1/create-stripe-checkout', async (c) => {
  try {
    const stripeKey = (c.env as any)?.STRIPE_SECRET_KEY || (typeof process !== 'undefined' ? process.env?.STRIPE_SECRET_KEY : '') || '';
    if (!stripeKey) {
      if (isDevMode(c)) {
        return c.json({ simulated: true, message: 'Stripe secret key not configured. Using local checkout simulation.' });
      }
      return c.json({ error: 'PAYMENTS_UNAVAILABLE', message: 'Payments are not configured.' }, 503);
    }

    const body = await c.req.json<{ device_id?: string; plan?: 'monthly' | 'annual'; lang?: string }>().catch(() => ({} as any));
    const deviceId = sanitizeAndValidateDeviceId(body?.device_id || '');
    if (!deviceId) {
      return c.json({ error: 'INVALID_DEVICE_ID', message: 'Valid device_id is required' }, 400);
    }

    const plan = body?.plan === 'annual' ? 'annual' : 'monthly';
    const lang = (body?.lang || '').toLowerCase().startsWith('zh') ? 'zh' : 'en';
    const origin = getAppBaseUrl(c);
    if (!origin) {
      console.error('[DropGuard Server] APP_BASE_URL is not configured; refusing to create Stripe session.');
      return c.json({ error: 'SERVER_MISCONFIGURED', message: 'Payments are not configured.' }, 503);
    }

    const params = new URLSearchParams({
      'client_reference_id': deviceId,
      'metadata[device_id]': deviceId,
      'metadata[plan]': plan,
      'payment_intent_data[metadata][device_id]': deviceId,
      'payment_intent_data[metadata][plan]': plan,
      'mode': 'payment',
      'locale': lang === 'zh' ? 'zh' : 'auto',
      'line_items[0][price_data][currency]': 'usd',
      'line_items[0][price_data][product_data][name]': plan === 'annual' ? 'DropGuard Pro Annual (366 days, one-time)' : 'DropGuard Pro Monthly (31 days, one-time)',
      'line_items[0][price_data][unit_amount]': plan === 'annual' ? '19900' : '2900',
      'line_items[0][quantity]': '1',
      'success_url': `${origin}/pricing?success=true&deviceId=${encodeURIComponent(deviceId)}&session_id={CHECKOUT_SESSION_ID}&lang=${encodeURIComponent(lang)}`,
      'cancel_url': `${origin}/pricing?canceled=true&deviceId=${encodeURIComponent(deviceId)}&lang=${encodeURIComponent(lang)}`,
    });

    const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${stripeKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString().replace(/%7BCHECKOUT_SESSION_ID%7D/g, '{CHECKOUT_SESSION_ID}'),
      signal: AbortSignal.timeout(STRIPE_TIMEOUT_MS),
    });

    if (!stripeRes.ok) {
      const errJson = (await stripeRes.json().catch(() => ({}))) as { error?: { message?: string } };
      return c.json({ error: 'STRIPE_ERROR', message: errJson?.error?.message || 'Failed to create Stripe session' }, 502);
    }

    const stripeSession = (await stripeRes.json()) as { url?: string; id?: string };
    return c.json({ checkout_url: stripeSession.url, session_id: stripeSession.id });
  } catch (err: any) {
    return c.json({ error: 'SERVER_ERROR', message: err?.message || 'Stripe initialization failed' }, 500);
  }
});

// 2.3 Official Stripe Webhook Endpoint (signature verification + fail-closed refund/dispute revocation)
app.post('/api/v1/stripe-webhook', async (c) => {
  try {
    const webhookSecret = (c.env as any)?.STRIPE_WEBHOOK_SECRET || (typeof process !== 'undefined' ? process.env?.STRIPE_WEBHOOK_SECRET : '') || '';
    if (!webhookSecret) {
      console.error('[DropGuard Stripe Webhook] Rejected: STRIPE_WEBHOOK_SECRET is not configured.');
      return c.json({ error: 'WEBHOOK_NOT_CONFIGURED', message: 'STRIPE_WEBHOOK_SECRET is not configured' }, 500);
    }

    const rawBody = await c.req.text();
    const sigHeader = c.req.header('stripe-signature') || '';
    if (!sigHeader) {
      return c.json({ error: 'MISSING_SIGNATURE' }, 400);
    }
    if (!verifyStripeSignature(rawBody, sigHeader, webhookSecret)) {
      return c.json({ error: 'SIGNATURE_VERIFICATION_FAILED' }, 401);
    }

    const event = JSON.parse(rawBody);
    const obj = event?.data?.object;
    const kv = (c.env as any)?.DROP_GUARD_KV;

    if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
      const dev = await activateFromPaidSession(obj, kv);
      if (dev) {
        console.log(`[DropGuard Stripe Webhook] 🎉 Payment verified! Activated PRO for device: ${dev}`);
      } else if (
        obj?.payment_status === 'paid' &&
        sanitizeAndValidateDeviceId(obj?.client_reference_id || obj?.metadata?.device_id || '')
      ) {
        console.error(`[DropGuard Stripe Webhook] ❌ Paid session ${obj?.id} could not be activated; requesting retry.`);
        return c.json({ error: 'ACTIVATION_FAILED' }, 500);
      }
    } else if (event.type === 'charge.refunded' || event.type === 'charge.dispute.created') {
      const fullyRefunded = event.type === 'charge.dispute.created' || obj?.refunded === true;
      if (fullyRefunded) {
        const stripeKey = (c.env as any)?.STRIPE_SECRET_KEY || (typeof process !== 'undefined' ? process.env?.STRIPE_SECRET_KEY : '') || '';
        let paymentIntent = typeof obj?.payment_intent === 'string' ? obj.payment_intent : (typeof obj?.payment_intent?.id === 'string' ? obj.payment_intent.id : '');
        let dev: string | null = null;

        try {
          dev =
            (await findDeviceByPaymentIntentAsync(paymentIntent, kv)) ||
            sanitizeAndValidateDeviceId(obj?.metadata?.device_id || '');
        } catch (err) {
          console.error(`[DropGuard Stripe Webhook] KV lookup failed during ${event.type}: ${(err as Error)?.message}`);
          return c.json({ error: 'REVOCATION_STORAGE_ERROR' }, 500);
        }

        if (!dev && obj?.charge) {
          if (typeof obj.charge === 'object') {
            const chargePi = typeof obj.charge.payment_intent === 'string' ? obj.charge.payment_intent : (typeof obj.charge.payment_intent?.id === 'string' ? obj.charge.payment_intent.id : '');
            if (chargePi) {
              paymentIntent = paymentIntent || chargePi;
              try {
                dev = await findDeviceByPaymentIntentAsync(chargePi, kv);
              } catch (err) {
                console.error(`[DropGuard Stripe Webhook] KV lookup failed during ${event.type}: ${(err as Error)?.message}`);
                return c.json({ error: 'REVOCATION_STORAGE_ERROR' }, 500);
              }
            }
            if (!dev && obj.charge.metadata?.device_id) {
              dev = sanitizeAndValidateDeviceId(obj.charge.metadata.device_id);
            }
          } else if (typeof obj.charge === 'string') {
            if (!stripeKey) {
              console.error(`[DropGuard Stripe Webhook] Cannot resolve charge ${obj.charge}: STRIPE_SECRET_KEY missing.`);
              return c.json({ error: 'STRIPE_KEY_MISSING' }, 500);
            }
            let cData: any;
            try {
              const cRes = await fetch(`https://api.stripe.com/v1/charges/${encodeURIComponent(obj.charge)}`, {
                headers: { Authorization: `Bearer ${stripeKey}` },
                signal: AbortSignal.timeout(STRIPE_TIMEOUT_MS),
              });
              if (!cRes.ok) {
                console.error(`[DropGuard Stripe Webhook] Stripe charge lookup ${obj.charge} failed with HTTP ${cRes.status}`);
                return c.json({ error: 'CHARGE_LOOKUP_FAILED' }, 500);
              }
              cData = await cRes.json();
            } catch (err) {
              console.error(`[DropGuard Stripe Webhook] Failed to fetch charge ${obj.charge}: ${(err as Error)?.message}`);
              return c.json({ error: 'CHARGE_LOOKUP_FAILED' }, 500);
            }

            const chargePi = typeof cData?.payment_intent === 'string' ? cData.payment_intent : (typeof cData?.payment_intent?.id === 'string' ? cData.payment_intent.id : '');
            if (chargePi) {
              paymentIntent = paymentIntent || chargePi;
              try {
                dev = await findDeviceByPaymentIntentAsync(chargePi, kv);
              } catch (err) {
                console.error(`[DropGuard Stripe Webhook] KV lookup failed for charge PI: ${(err as Error)?.message}`);
                return c.json({ error: 'REVOCATION_STORAGE_ERROR' }, 500);
              }
            }
            if (!dev && cData?.metadata?.device_id) {
              dev = sanitizeAndValidateDeviceId(cData.metadata.device_id);
            }
          }
        }

        if (dev) {
          let existingRec = null;
          try {
            existingRec = await getProRecordAsync(dev, kv);
          } catch (err) {
            console.error(`[DropGuard Stripe Webhook] Failed to read Pro record for ${dev}: ${(err as Error)?.message}`);
            return c.json({ error: 'REVOCATION_STORAGE_ERROR' }, 500);
          }

          if (existingRec?.paymentIntent && paymentIntent && existingRec.paymentIntent !== paymentIntent) {
            console.warn(`[DropGuard Stripe Webhook] Skipping revocation for ${dev}: record paymentIntent ${existingRec.paymentIntent} differs from refunded ${paymentIntent}`);
            return c.json({ received: true });
          }

          try {
            const revoked = await revokeProDeviceAsync(dev, kv);
            if (revoked) {
              console.log(`[DropGuard Stripe Webhook] Revoked PRO for device ${dev} (${event.type})`);
            }
          } catch (err) {
            console.error(`[DropGuard Stripe Webhook] Failed to revoke PRO for ${dev}: ${(err as Error)?.message}`);
            return c.json({ error: 'REVOCATION_FAILED' }, 500);
          }
        }
      }
    }

    return c.json({ received: true });
  } catch (err: any) {
    return c.json({ error: 'WEBHOOK_ERROR', message: err?.message }, 400);
  }
});

// 3. Activate Pro License for a Device (Admin auth or dev-mode checkout token only)
app.post('/api/v1/activate-pro', async (c) => {
  try {
    const body = (await c.req.json().catch(() => ({}))) as any;
    const rawDeviceId =
      body?.device_id ||
      c.req.query('deviceId') ||
      c.req.query('device_id') ||
      c.req.header('x-device-id') ||
      c.req.header('X-Device-Id');

    if (!rawDeviceId || (typeof rawDeviceId === 'string' && !rawDeviceId.trim())) {
      return c.json({ error: 'MISSING_DEVICE_ID', message: 'Field device_id or query ?deviceId required' }, 400);
    }
    const deviceId = sanitizeAndValidateDeviceId(rawDeviceId);
    if (!deviceId) {
      return c.json({ error: 'INVALID_DEVICE_ID', message: 'Invalid device ID format. Must be 8-128 characters containing only alphanumeric characters, hyphens, underscores, or dots.' }, 400);
    }

    const isAdmin = isDevOrAdminAuthorized(c);
    const checkoutToken = body?.checkout_token || c.req.header('x-checkout-token') || '';
    const checkoutSecret = (c.env as any)?.CHECKOUT_SECRET;
    const isCheckoutValid =
      isDevMode(c) && checkoutToken
        ? await verifyAndConsumeCheckoutTokenAsync(deviceId, checkoutToken, (c.env as any)?.DROP_GUARD_KV, checkoutSecret)
        : false;

    if (!isAdmin && !isCheckoutValid) {
      return c.json(
        {
          error: 'FORBIDDEN',
          message: 'This endpoint requires admin credentials. Pro is activated automatically after a verified Stripe payment.',
        },
        403
      );
    }

    await activateProDeviceAsync(deviceId, {}, (c.env as any)?.DROP_GUARD_KV);
    console.log(`[DropGuard Server] 🎉 Device ${deviceId} upgraded to PRO tier!`);
    return c.json({
      status: 'ok',
      tier: 'PRO',
      message: `Pro successfully activated for device ${deviceId}`,
      unlimited: true,
    });
  } catch {
    return c.json({ error: 'SERVER_ERROR', message: 'Failed to activate Pro' }, 500);
  }
});

// 4. Check Device Quota Status (does not deduct quota)
app.get('/api/v1/quota-status', async (c) => {
  const freeMode = isFreeMode(c);
  c.header('X-Free-Mode', freeMode ? 'true' : 'false');

  const rawDeviceId = c.req.header('x-device-id') || c.req.header('X-Device-Id');
  const trimmed = typeof rawDeviceId === 'string' ? rawDeviceId.trim() : '';

  if (!trimmed) {
    if (freeMode) {
      const status = await getDeviceQuotaStatusAsync(
        '',
        (c.env as any)?.DROP_GUARD_KV,
        (c.env as any)?.QUOTA_LIMITER,
        true
      );
      return c.json(status);
    }
    return c.json({ error: 'MISSING_DEVICE_ID', message: 'Header X-Device-Id required' }, 400);
  }

  const deviceId = sanitizeAndValidateDeviceId(trimmed);
  if (!deviceId) {
    return c.json({ error: 'INVALID_DEVICE_ID', message: 'Invalid X-Device-Id header. Must be 8-128 characters containing only alphanumeric characters, hyphens, underscores, or dots.' }, 400);
  }

  const status = await getDeviceQuotaStatusAsync(
    deviceId,
    (c.env as any)?.DROP_GUARD_KV,
    (c.env as any)?.QUOTA_LIMITER,
    freeMode
  );
  return c.json(status);
});

// 5. Reset Device Quota (Dev/Admin Utility)
app.post('/api/v1/reset-quota', async (c) => {
  if (!isDevOrAdminAuthorized(c)) {
    return c.json(
      {
        error: 'FORBIDDEN',
        message: 'This administrative endpoint is restricted in production. Valid admin credentials required.',
      },
      403
    );
  }

  try {
    const body = await c.req.json<{ device_id?: string; revoke_pro?: boolean }>().catch(() => ({} as { device_id?: string; revoke_pro?: boolean }));
    const rawDeviceId = body?.device_id || c.req.header('x-device-id') || c.req.header('X-Device-Id');
    if (!rawDeviceId || (typeof rawDeviceId === 'string' && !rawDeviceId.trim())) {
      return c.json({ error: 'MISSING_DEVICE_ID', message: 'Field device_id or header X-Device-Id required' }, 400);
    }
    const deviceId = sanitizeAndValidateDeviceId(rawDeviceId);
    if (!deviceId) {
      return c.json({ error: 'INVALID_DEVICE_ID', message: 'Invalid device ID format. Must be 8-128 characters containing only alphanumeric characters, hyphens, underscores, or dots.' }, 400);
    }
    await resetDeviceQuotaAsync(
      deviceId,
      body?.revoke_pro === true,
      (c.env as any)?.DROP_GUARD_KV,
      (c.env as any)?.QUOTA_LIMITER
    );
    return c.json({ status: 'ok', message: `Quota reset for device ${deviceId}` });
  } catch {
    return c.json({ error: 'SERVER_ERROR', message: 'Failed to reset quota' }, 500);
  }
});

// Pre-quota validators & Turnstile checks so 400/403 never consume DO quota writes
async function preValidateIpCheck(c: Context<{ Bindings: CloudflareBindings; Variables: AppVariables }>, next: () => Promise<void>) {
  const body = await c.req.json<{
    product_title?: string;
    product_image?: string;
    cf_turnstile_response?: string;
  }>().catch(() => null);

  if (!body || typeof body.product_title !== 'string' || !body.product_title.trim()) {
    return c.json(
      {
        error: 'INVALID_REQUEST',
        message: 'Field "product_title" is required in request body and must be a non-empty string.',
      },
      400
    );
  }

  if (body.product_image !== undefined && body.product_image !== null && typeof body.product_image !== 'string') {
    return c.json(
      {
        error: 'INVALID_REQUEST',
        message: 'Field "product_image" must be a string if provided.',
      },
      400
    );
  }

  if (body.product_title.length > 500) {
    return c.json({ error: 'INVALID_REQUEST', message: 'Field "product_title" must be at most 500 characters.' }, 400);
  }
  if (typeof body.product_image === 'string' && body.product_image.length > 2048) {
    return c.json({ error: 'INVALID_REQUEST', message: 'Field "product_image" must be at most 2048 characters.' }, 400);
  }

  const ts = await verifyTurnstileIfConfigured(c, body as Record<string, unknown>);
  if (!ts.ok) {
    return c.json({ error: ts.error, message: ts.message }, 403);
  }

  c.set('parsedBody', body);
  await next();
}

async function preValidateIpCheckBatch(c: Context<{ Bindings: CloudflareBindings; Variables: AppVariables }>, next: () => Promise<void>) {
  const body = await c.req.json<{
    product_titles?: unknown[];
    cf_turnstile_response?: string;
  }>().catch(() => null);

  if (!body || !Array.isArray(body.product_titles) || body.product_titles.length === 0) {
    return c.json(
      {
        error: 'INVALID_REQUEST',
        message: 'Field "product_titles" is required and must be a non-empty array of strings.',
      },
      400
    );
  }

  if (body.product_titles.length > 50) {
    return c.json(
      {
        error: 'INVALID_REQUEST',
        message: 'Field "product_titles" cannot exceed 50 items per batch request.',
      },
      400
    );
  }

  const rawTitles = body.product_titles.filter(
    (t): t is string => typeof t === 'string' && t.trim().length > 0
  );
  if (rawTitles.length === 0) {
    return c.json(
      {
        error: 'INVALID_REQUEST',
        message: 'Field "product_titles" must contain at least one non-empty string.',
      },
      400
    );
  }

  for (const t of rawTitles) {
    if (t.trim().length > 500) {
      return c.json(
        {
          error: 'INVALID_REQUEST',
          message: 'Each item in "product_titles" must be at most 500 characters.',
        },
        400
      );
    }
  }

  const ts = await verifyTurnstileIfConfigured(c, body as Record<string, unknown>);
  if (!ts.ok) {
    return c.json({ error: ts.error, message: ts.message }, 403);
  }

  c.set('parsedBatch', { rawTitles });
  await next();
}

async function preValidateSourceFinder(c: Context<{ Bindings: CloudflareBindings; Variables: AppVariables }>, next: () => Promise<void>) {
  const body = await c.req.json<SourceFinderRequest & Record<string, unknown>>().catch(() => null);

  if (!body || typeof body.product_title !== 'string' || !body.product_title.trim()) {
    return c.json(
      {
        error: 'INVALID_REQUEST',
        message: 'Field "product_title" is required in request body and must be a non-empty string.',
      },
      400
    );
  }

  if (body.product_image !== undefined && body.product_image !== null && typeof body.product_image !== 'string') {
    return c.json(
      {
        error: 'INVALID_REQUEST',
        message: 'Field "product_image" must be a string if provided.',
      },
      400
    );
  }

  if (body.product_title.length > 500) {
    return c.json({ error: 'INVALID_REQUEST', message: 'Field "product_title" must be at most 500 characters.' }, 400);
  }
  if (typeof body.product_image === 'string' && body.product_image.length > 2048) {
    return c.json({ error: 'INVALID_REQUEST', message: 'Field "product_image" must be at most 2048 characters.' }, 400);
  }

  if (body.currency !== undefined && body.currency !== null) {
    if (typeof body.currency !== 'string' || !/^[A-Za-z]{3}$/.test(body.currency.trim())) {
      return c.json({ error: 'INVALID_REQUEST', message: 'Field "currency" must be a 3-letter currency code.' }, 400);
    }
    body.currency = body.currency.trim().toUpperCase();
  }

  if (body.retail_price !== undefined && body.retail_price !== null) {
    const parsed = typeof body.retail_price === 'number' ? body.retail_price : Number(body.retail_price);
    if (!isRetailPriceWithinCap(parsed, body.currency)) {
      return c.json(
        {
          error: 'INVALID_REQUEST',
          message: 'Field "retail_price" must be a valid finite number within the supported currency cap.',
        },
        400
      );
    }
    body.retail_price = Number(parsed.toFixed(2));
  }

  const ts = await verifyTurnstileIfConfigured(c, body);
  if (!ts.ok) {
    return c.json({ error: ts.error, message: ts.message }, 403);
  }

  c.set('parsedBody', body);
  await next();
}

async function preValidateThemeDetect(c: Context<{ Bindings: CloudflareBindings; Variables: AppVariables }>, next: () => Promise<void>) {
  const body = await c.req
    .json<{
      url?: unknown;
      store_url?: unknown;
      cf_turnstile_response?: unknown;
    }>()
    .catch(() => null);

  if (!body || typeof body !== 'object') {
    return c.json(
      {
        error: 'INVALID_REQUEST',
        message: 'Field "url" (or "store_url") is required in request body and must be a non-empty string.',
      },
      400
    );
  }

  const rawCandidate =
    typeof body.url === 'string' && body.url.trim().length > 0
      ? body.url
      : typeof body.store_url === 'string' && body.store_url.trim().length > 0
        ? body.store_url
        : '';

  if (!rawCandidate || rawCandidate.trim().length > 2048) {
    return c.json(
      {
        error: 'INVALID_REQUEST',
        message: 'Field "url" (or "store_url") must be a non-empty string up to 2048 characters.',
      },
      400
    );
  }

  const validation = validateThemeTargetUrl(rawCandidate);
  if (!validation.ok) {
    return c.json(
      {
        error: validation.error,
        message: validation.message,
      },
      400
    );
  }

  const ts = await verifyTurnstileIfConfigured(c, body as Record<string, unknown>);
  if (!ts.ok) {
    return c.json({ error: ts.error, message: ts.message }, 403);
  }

  c.set('parsedBody', { targetUrl: validation.url });
  await next();
}

// 6. IP Infringement Radar Check (Validated + Turnstile BEFORE Quota Middleware)
app.post('/api/v1/ip-check', preValidateIpCheck, quotaMiddleware, async (c) => {
  try {
    const body = c.get('parsedBody') as { product_title: string };
    const db = (c.env as any)?.DB;
    const result = await analyzeProductTitleWithD1(body.product_title, db);
    return c.json(result);
  } catch (err: any) {
    return c.json(
      {
        error: 'SERVER_ERROR',
        message: err?.message || 'Failed to analyze IP infringement',
      },
      500
    );
  }
});

// 6b. Batch IP Infringement Radar Check (Validated + Turnstile BEFORE Quota Middleware)
app.post('/api/v1/ip-check-batch', preValidateIpCheckBatch, quotaMiddleware, async (c) => {
  try {
    const parsed = c.get('parsedBatch');
    const rawTitles = parsed?.rawTitles || [];
    const titles = rawTitles.map((t) => t.trim());
    const db = (c.env as any)?.DB;

    const results: Record<
      string,
      {
        risk_level: 'SAFE' | 'WARNING' | 'DANGER';
        risk_score: number;
        top_term?: string;
        detected_count: number;
        detected_terms: any[];
      }
    > = {};

    let dangerCount = 0;
    let warningCount = 0;
    let safeCount = 0;

    const batchResponses = await analyzeBatchWithD1(titles, db);

    for (let i = 0; i < titles.length; i++) {
      const title = titles[i];
      const res = batchResponses[i] || {
        risk_level: 'SAFE',
        risk_score: 0,
        detected_terms: [],
      };

      if (res.risk_level === 'DANGER') dangerCount++;
      else if (res.risk_level === 'WARNING') warningCount++;
      else safeCount++;

      const riskEntry = {
        risk_level: res.risk_level,
        risk_score: res.risk_score,
        top_term: res.detected_terms[0]?.term,
        detected_count: res.detected_terms.length,
        detected_terms: res.detected_terms,
      };

      results[title] = riskEntry;
    }

    return c.json({
      total_scanned: titles.length,
      danger_count: dangerCount,
      warning_count: warningCount,
      safe_count: safeCount,
      results,
    });
  } catch (err: any) {
    return c.json(
      {
        error: 'SERVER_ERROR',
        message: err?.message || 'Failed to process batch IP check',
      },
      500
    );
  }
});

// 7. Source Finder & Margin Calculator (Validated + Turnstile BEFORE Quota Middleware)
app.post('/api/v1/source-finder', preValidateSourceFinder, quotaMiddleware, async (c) => {
  try {
    const body = c.get('parsedBody') as SourceFinderRequest;
    const result = analyzeSourcing(body);
    return c.json(result);
  } catch (err: any) {
    return c.json(
      {
        error: 'SERVER_ERROR',
        message: err?.message || 'Failed to analyze sourcing parameters',
      },
      500
    );
  }
});

// 8. Shopify Theme Detector (Validated + SSRF-Checked + Turnstile BEFORE Quota Middleware)
app.post('/api/v1/theme-detect', preValidateThemeDetect, quotaMiddleware, async (c) => {
  try {
    const parsed = c.get('parsedBody') as { targetUrl: URL };
    const fetchImpl = (c.env as any)?.__THEME_FETCH_IMPL as typeof fetch | undefined;
    const result = await detectShopifyTheme(parsed.targetUrl, { fetchImpl });
    if (!result.ok) {
      return c.json({ error: result.error, message: result.message }, result.status);
    }
    return c.json(result.data);
  } catch (err: any) {
    return c.json(
      {
        error: 'SERVER_ERROR',
        message: err?.message || 'Failed to inspect storefront theme',
      },
      500
    );
  }
});

// Fallback 404 Route
app.notFound((c) => {
  return c.json({ error: 'NOT_FOUND', message: 'API route not found' }, 404);
});

export { app };
export default app;
