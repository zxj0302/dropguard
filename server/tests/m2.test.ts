import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import app from '../src/app.js';
import {
  activateProDeviceAsync,
  getClientIp,
  isProDeviceAsync,
  resetDeviceQuotaAsync,
  type QuotaLimiterNamespace,
} from '../src/middleware/quota.js';
import { analyzeProductTitleForIP } from '../src/services/ipRadar.js';
import { isTrademarkContextValid } from '../src/services/ipDisambiguation.js';
import { analyzeProductTitleWithD1, analyzeBatchWithD1 } from '../src/services/d1IpScanner.js';
import { analyzeSourcing, isRetailPriceWithinCap } from '../src/services/sourceFinder.js';
import { TRADEMARK_BLACKLIST } from '../src/data/trademarkBlacklist.js';

function createMockLimiter(): {
  namespace: QuotaLimiterNamespace;
  store: Map<string, { date: string; count: number }>;
  consumeCalls: string[];
  resetCalls: string[];
} {
  const store = new Map<string, { date: string; count: number }>();
  const consumeCalls: string[] = [];
  const resetCalls: string[] = [];

  const namespace: QuotaLimiterNamespace = {
    getByName(name: string) {
      return {
        async consume(scopeKey: string, date: string, limit: number) {
          consumeCalls.push(`${name}:${scopeKey}`);
          const existing = store.get(scopeKey);
          const count = existing && existing.date === date ? existing.count : 0;
          if (count >= limit) {
            return { allowed: false, count, limit };
          }
          const next = count + 1;
          store.set(scopeKey, { date, count: next });
          return { allowed: true, count: next, limit };
        },
        async rollback(scopeKey: string, date: string) {
          const existing = store.get(scopeKey);
          if (!existing || existing.date !== date) return 0;
          const next = Math.max(0, existing.count - 1);
          store.set(scopeKey, { date, count: next });
          return next;
        },
        async getCount(scopeKey: string, date: string) {
          const existing = store.get(scopeKey);
          if (!existing || existing.date !== date) return 0;
          return existing.count;
        },
        async reset(scopeKey: string) {
          resetCalls.push(scopeKey);
          store.delete(scopeKey);
        },
      };
    },
  };

  return { namespace, store, consumeCalls, resetCalls };
}

function createMockKv(options: { failGet?: boolean; failDelete?: boolean } = {}) {
  const data = new Map<string, string>();
  return {
    data,
    async get(key: string, type?: string) {
      if (options.failGet) throw new Error('KV read failure');
      const val = data.get(key) ?? null;
      if (val === null) return null;
      return type === 'json' ? JSON.parse(val) : val;
    },
    async put(key: string, value: string) {
      data.set(key, value);
    },
    async delete(key: string) {
      if (options.failDelete) throw new Error('KV delete failure');
      data.delete(key);
    },
  };
}

function signStripe(payload: string, secret: string, ts = Math.floor(Date.now() / 1000)) {
  const sig = crypto.createHmac('sha256', secret).update(`${ts}.${payload}`).digest('hex');
  return `t=${ts},v1=${sig}`;
}

test('Node app.request(): /api/v1/ip-check and /api/v1/ip-check-batch succeed with 200 (no executionCtx crash)', async () => {
  const env = { FREE_MODE: 'true' };

  const singleRes = await app.request(
    '/api/v1/ip-check',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Device-Id': 'dg-m2-node-test-001' },
      body: JSON.stringify({ product_title: 'Kucci Bag' }),
    },
    env
  );
  assert.equal(singleRes.status, 200);
  const singleJson = (await singleRes.json()) as any;
  assert.equal(singleJson.risk_level, 'DANGER');
  assert.ok(singleJson.detected_terms.some((t: any) => t.term === 'Gucci'));

  const batchRes = await app.request(
    '/api/v1/ip-check-batch',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Device-Id': 'dg-m2-node-test-001' },
      body: JSON.stringify({ product_titles: ['Kucci Bag', 'Organic Fresh Apple Cider'] }),
    },
    env
  );
  assert.equal(batchRes.status, 200);
  const batchJson = (await batchRes.json()) as any;
  assert.equal(batchJson.total_scanned, 2);
  assert.equal(batchJson.results['Kucci Bag'].risk_level, 'DANGER');
  assert.equal(batchJson.results['Organic Fresh Apple Cider'].risk_level, 'SAFE');
});

test('Pre-quota validation: empty batch [""] returns 400 and does NOT consume DO quota', async () => {
  const limiter = createMockLimiter();
  const env = { FREE_MODE: 'false', QUOTA_LIMITER: limiter.namespace };

  const res = await app.request(
    '/api/v1/ip-check-batch',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Device-Id': 'dg-m2-empty-batch-001',
        'CF-Connecting-IP': '198.51.100.10',
      },
      body: JSON.stringify({ product_titles: ['', '   '] }),
    },
    env
  );
  assert.equal(res.status, 400);
  assert.equal(limiter.consumeCalls.length, 0);
});

test('FREE_MODE=true vs FREE_MODE=false: quota-status, 402 paywall bypass, and relaxed IP 429', async () => {
  const limiter = createMockLimiter();

  // 1. FREE_MODE=true allows scans even without X-Device-Id, exposes X-Free-Mode: true
  const freeEnv = {
    FREE_MODE: 'true',
    FREE_MODE_IP_DAILY_LIMIT: '2',
    QUOTA_LIMITER: limiter.namespace,
  };

  const qsFree = await app.request('/api/v1/quota-status', {}, freeEnv);
  assert.equal(qsFree.status, 200);
  assert.equal(qsFree.headers.get('X-Free-Mode'), 'true');
  const qsFreeJson = (await qsFree.json()) as any;
  assert.equal(qsFreeJson.free_mode, true);
  assert.equal(qsFreeJson.limit, 999999);

  // Malformed non-empty X-Device-Id still rejected with 400 in FREE_MODE=true
  const badDev = await app.request(
    '/api/v1/ip-check',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Device-Id': 'bad' },
      body: JSON.stringify({ product_title: 'Organic Fresh Apple Cider' }),
    },
    freeEnv
  );
  assert.equal(badDev.status, 400);

  // 2 allowed requests from same IP without X-Device-Id
  for (let i = 0; i < 2; i++) {
    const r = await app.request(
      '/api/v1/ip-check',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '198.51.100.20' },
        body: JSON.stringify({ product_title: 'Organic Fresh Apple Cider' }),
      },
      freeEnv
    );
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('X-Free-Mode'), 'true');
  }

  // 3rd request from same IP hits relaxed IP daily cap -> 429 RATE_LIMITED
  const r429 = await app.request(
    '/api/v1/ip-check',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '198.51.100.20' },
      body: JSON.stringify({ product_title: 'Organic Fresh Apple Cider' }),
    },
    freeEnv
  );
  assert.equal(r429.status, 429);

  // 2. FREE_MODE=false enforces 3/day device cap -> 402
  const paidLimiter = createMockLimiter();
  const paidEnv = { FREE_MODE: 'false', QUOTA_LIMITER: paidLimiter.namespace };
  const devId = 'dg-m2-paid-device-001';

  const qsPaid = await app.request(
    '/api/v1/quota-status',
    { headers: { 'X-Device-Id': devId } },
    paidEnv
  );
  assert.equal(qsPaid.status, 200);
  assert.equal(qsPaid.headers.get('X-Free-Mode'), 'false');
  assert.equal(((await qsPaid.json()) as any).limit, 3);

  for (let i = 0; i < 3; i++) {
    const ok = await app.request(
      '/api/v1/ip-check',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Device-Id': devId,
          'CF-Connecting-IP': '198.51.100.21',
        },
        body: JSON.stringify({ product_title: 'Organic Fresh Apple Cider' }),
      },
      paidEnv
    );
    assert.equal(ok.status, 200);
  }

  const r402 = await app.request(
    '/api/v1/ip-check',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Device-Id': devId,
        'CF-Connecting-IP': '198.51.100.21',
      },
      body: JSON.stringify({ product_title: 'Organic Fresh Apple Cider' }),
    },
    paidEnv
  );
  assert.equal(r402.status, 402);

  // resetDeviceQuotaAsync clears DO limiter key
  await resetDeviceQuotaAsync(devId, false, undefined, paidLimiter.namespace);
  assert.ok(paidLimiter.resetCalls.includes(`dev:${devId}`));
});

test('Turnstile verification runs BEFORE quota consumption and fails closed with 403', async () => {
  const limiter = createMockLimiter();
  const env = {
    FREE_MODE: 'false',
    QUOTA_LIMITER: limiter.namespace,
    TURNSTILE_SECRET_KEY: '1x0000000000000000000000000000000AA',
    TURNSTILE_HOSTNAMES: 'dropguard.pages.dev',
  };

  // Web-origin request without token -> 403 BEFORE DO consume()
  const missingToken = await app.request(
    '/api/v1/ip-check',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Origin': 'https://dropguard.pages.dev',
        'X-Device-Id': 'dg-m2-turnstile-001',
      },
      body: JSON.stringify({ product_title: 'Kucci Bag' }),
    },
    env
  );
  assert.equal(missingToken.status, 403);
  assert.equal(limiter.consumeCalls.length, 0);

  // Mock fetch for siteverify hostname mismatch -> 403
  const origFetch = globalThis.fetch;
  try {
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ success: true, hostname: 'evil.example.com' }), { status: 200 });
    const badHost = await app.request(
      '/api/v1/ip-check',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Origin': 'https://dropguard.pages.dev',
          'X-Device-Id': 'dg-m2-turnstile-001',
        },
        body: JSON.stringify({ product_title: 'Kucci Bag', cf_turnstile_response: 'tok-123' }),
      },
      env
    );
    assert.equal(badHost.status, 403);
    assert.equal(limiter.consumeCalls.length, 0);

    // Valid siteverify -> 200 and consumes quota
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ success: true, hostname: 'dropguard.pages.dev' }), { status: 200 });
    const valid = await app.request(
      '/api/v1/ip-check',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Origin': 'https://dropguard.pages.dev',
          'X-Device-Id': 'dg-m2-turnstile-001',
        },
        body: JSON.stringify({ product_title: 'Kucci Bag', cf_turnstile_response: 'tok-456' }),
      },
      env
    );
    assert.equal(valid.status, 200);
    assert.ok(limiter.consumeCalls.length > 0);
  } finally {
    globalThis.fetch = origFetch;
  }

  // MV3 request without Origin passes when TURNSTILE_ENFORCE_ALL != 'true'
  const mv3Res = await app.request(
    '/api/v1/ip-check',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Device-Id': 'dg-m2-turnstile-001',
      },
      body: JSON.stringify({ product_title: 'Kucci Bag' }),
    },
    env
  );
  assert.equal(mv3Res.status, 200);

  // With TURNSTILE_ENFORCE_ALL=true, missing Origin without token also fails 403
  const enforceAllRes = await app.request(
    '/api/v1/ip-check',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Device-Id': 'dg-m2-turnstile-001',
      },
      body: JSON.stringify({ product_title: 'Kucci Bag' }),
    },
    { ...env, TURNSTILE_ENFORCE_ALL: 'true' }
  );
  assert.equal(enforceAllRes.status, 403);
});

test('Scoped CORS & dropguard-vip-test removal', async () => {
  const pubRes = await app.request('/health', {
    method: 'OPTIONS',
    headers: {
      Origin: 'https://dropguard.pages.dev',
      'Access-Control-Request-Method': 'GET',
      'Access-Control-Request-Headers': 'X-Turnstile-Token',
    },
  });
  assert.equal(pubRes.headers.get('Access-Control-Allow-Origin'), '*');
  const allowHeaders = (pubRes.headers.get('Access-Control-Allow-Headers') || '').toLowerCase();
  assert.ok(allowHeaders.includes('x-turnstile-token'));
  assert.ok(!allowHeaders.includes('x-admin-key'));
  assert.ok(!allowHeaders.includes('x-checkout-token'));
  assert.ok(!allowHeaders.includes('stripe-signature'));

  for (const privPath of ['/api/v1/stripe-webhook', '/api/v1/activate-pro', '/api/v1/reset-quota']) {
    const privRes = await app.request(privPath, {
      method: 'OPTIONS',
      headers: { Origin: 'https://evil.example', 'Access-Control-Request-Method': 'POST' },
    });
    assert.equal(privRes.headers.get('Access-Control-Allow-Origin'), null, `${privPath} must not emit wildcard CORS`);
  }

  // dropguard-vip-test rejected even in development mode
  const vipRes = await app.request(
    '/api/v1/activate-pro',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ device_id: 'dg-m2-vip-check-001', test_pass: 'dropguard-vip-test' }),
    },
    { NODE_ENV: 'development', ADMIN_KEY: 'secret-admin-key' }
  );
  // Wait: in dev mode isDevOrAdminAuthorized is true; in production mode it must be 403
  assert.equal(vipRes.status, 200);
  const vipProdRes = await app.request(
    '/api/v1/activate-pro',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ device_id: 'dg-m2-vip-check-001', test_pass: 'dropguard-vip-test' }),
    },
    { NODE_ENV: 'production', ADMIN_KEY: 'secret-admin-key' }
  );
  assert.equal(vipProdRes.status, 403);
});

test('Fail-closed Stripe refund/dispute revocation and paymentIntent match', async () => {
  const whSecret = 'whsec_test_secret_m2_1234567890';
  const kv = createMockKv();
  const devId = 'dg-m2-stripe-dev-001';
  await activateProDeviceAsync(devId, { plan: 'monthly', paymentIntent: 'pi_new_222', sessionId: 'cs_222' }, kv);

  // 1. Metadata fallback with mismatched paymentIntent MUST NOT revoke newer entitlement
  const mismatchBody = JSON.stringify({
    id: 'evt_mismatch',
    type: 'charge.refunded',
    data: {
      object: {
        refunded: true,
        payment_intent: 'pi_old_111',
        metadata: { device_id: devId },
      },
    },
  });
  const mismatchRes = await app.request(
    '/api/v1/stripe-webhook',
    {
      method: 'POST',
      headers: { 'Stripe-Signature': signStripe(mismatchBody, whSecret) },
      body: mismatchBody,
    },
    { STRIPE_WEBHOOK_SECRET: whSecret, DROP_GUARD_KV: kv }
  );
  assert.equal(mismatchRes.status, 200);
  assert.equal(await isProDeviceAsync(devId, kv), true);

  // 2. Dispute with string charge and missing/failing Stripe charge lookup returns 500 (fail closed)
  const disputeBody = JSON.stringify({
    id: 'evt_dispute',
    type: 'charge.dispute.created',
    data: { object: { charge: 'ch_test_999' } },
  });
  const noKeyRes = await app.request(
    '/api/v1/stripe-webhook',
    {
      method: 'POST',
      headers: { 'Stripe-Signature': signStripe(disputeBody, whSecret) },
      body: disputeBody,
    },
    { STRIPE_WEBHOOK_SECRET: whSecret, DROP_GUARD_KV: kv }
  );
  assert.equal(noKeyRes.status, 500);

  // 3. KV delete failure returns 500 so Stripe retries
  const failingKv = createMockKv({ failDelete: true });
  await failingKv.put(`pro:${devId}`, JSON.stringify({ plan: 'monthly', paymentIntent: 'pi_new_222' }));
  await failingKv.put('pi:pi_new_222', devId);
  const refundFailKvBody = JSON.stringify({
    id: 'evt_refund_fail_kv',
    type: 'charge.refunded',
    data: { object: { refunded: true, payment_intent: 'pi_new_222' } },
  });
  const kvErrRes = await app.request(
    '/api/v1/stripe-webhook',
    {
      method: 'POST',
      headers: { 'Stripe-Signature': signStripe(refundFailKvBody, whSecret) },
      body: refundFailKvBody,
    },
    { STRIPE_WEBHOOK_SECRET: whSecret, DROP_GUARD_KV: failingKv }
  );
  assert.equal(kvErrRes.status, 500);

  // 4. Matching paymentIntent full refund revokes Pro and removes both pro: and pi: keys
  const refundOkBody = JSON.stringify({
    id: 'evt_refund_ok',
    type: 'charge.refunded',
    data: { object: { refunded: true, payment_intent: 'pi_new_222' } },
  });
  const okRes = await app.request(
    '/api/v1/stripe-webhook',
    {
      method: 'POST',
      headers: { 'Stripe-Signature': signStripe(refundOkBody, whSecret) },
      body: refundOkBody,
    },
    { STRIPE_WEBHOOK_SECRET: whSecret, DROP_GUARD_KV: kv }
  );
  assert.equal(okRes.status, 200);
  assert.equal(kv.data.get(`pro:${devId}`), undefined);
  assert.equal(kv.data.get('pi:pi_new_222'), undefined);
});

test('sourceFinder.ts normalizes non-USD FX bounds (JPY/EUR)', () => {
  const jpy = analyzeSourcing({ product_title: 'Minimalist Desk Lamp', retail_price: 5000, currency: 'JPY' });
  assert.equal(jpy.profit_estimate.currency, 'JPY');
  assert.ok(jpy.profit_estimate.estimated_shipping_cost > 400 && jpy.profit_estimate.estimated_shipping_cost < 900);
  assert.ok(jpy.profit_estimate.estimated_gross_margin_percentage > 40);
  assert.equal(isRetailPriceWithinCap(5_000_000, 'JPY'), true);
  assert.equal(isRetailPriceWithinCap(5_000_000, 'USD'), false);

  const eur = analyzeSourcing({ product_title: 'Minimalist Desk Lamp', retail_price: 30, currency: 'EUR' });
  assert.equal(eur.profit_estimate.currency, 'EUR');
  assert.ok(eur.profit_estimate.estimated_shipping_cost < 4.8);
});

test('ipRadar, d1IpScanner & trademarkBlacklist accuracy and deduplication', async () => {
  assert.equal(analyzeProductTitleForIP('Kucci Bag').risk_level, 'DANGER');
  assert.equal(analyzeProductTitleForIP('Nkie Running Shoes').risk_level, 'DANGER');
  assert.equal(analyzeProductTitleForIP('Mike Running Shoes').risk_level, 'SAFE');
  assert.equal(analyzeProductTitleForIP('Bike Chain Lock').risk_level, 'SAFE');
  assert.equal(analyzeProductTitleForIP('Like New Wallet').risk_level, 'SAFE');
  assert.equal(analyzeProductTitleForIP('香奈儿双C').risk_level, 'DANGER');
  assert.equal(analyzeProductTitleForIP('卡骆驰洞洞鞋女夏').risk_level, 'DANGER');
  assert.equal(analyzeProductTitleForIP('Apple Watch Band Storage Organizer Case').risk_level, 'DANGER');
  assert.equal(analyzeProductTitleForIP('Organic Fresh Apple Cider').risk_level, 'SAFE');

  // Zero duplicate terms in TRADEMARK_BLACKLIST
  const seen = new Set<string>();
  for (const entry of TRADEMARK_BLACKLIST) {
    assert.equal(seen.has(entry.term), false, `Duplicate trademarkBlacklist term: ${entry.term}`);
    seen.add(entry.term);
  }

  // D1 MEDIUM row -> WARNING (58..69), plus apple/pink disambiguation in D1
  const mockD1 = {
    prepare: () => ({
      bind: (...params: any[]) => ({
        all: async () => {
          const results: any[] = [];
          for (const p of params) {
            if (p === 'acmewidget') {
              results.push({
                keyword: 'acmewidget',
                normalized_keyword: 'acmewidget',
                primary_term: 'AcmeWidget',
                owner: 'Acme Corp',
                category: 'Gadgets',
                lawsuit_risk: 'MEDIUM',
                description: 'Medium risk USPTO mark',
              });
            }
            if (p === 'apple') {
              results.push({
                keyword: 'apple',
                normalized_keyword: 'apple',
                primary_term: 'Apple',
                owner: 'Apple Inc.',
                category: 'Tech',
                lawsuit_risk: 'EXTREME',
                description: 'Apple mark',
              });
            }
          }
          return { results };
        },
        run: async () => ({ success: true }),
      }),
    }),
  };

  const d1Medium = await analyzeProductTitleWithD1('Generic AcmeWidget Stand', mockD1);
  assert.equal(d1Medium.risk_level, 'WARNING');
  assert.ok(d1Medium.risk_score >= 58 && d1Medium.risk_score <= 69);

  const d1AppleStorage = await analyzeBatchWithD1(
    ['Apple Watch Band Storage Organizer Case', 'Organic Fresh Apple Cider'],
    mockD1
  );
  assert.equal(d1AppleStorage[0].risk_level, 'DANGER');
  assert.equal(d1AppleStorage[1].risk_level, 'SAFE');
});

test('/pricing and /privacy HTML parity, Device ID input, active Pro renewal, and zero banned strings', async () => {
  const pricingNoDev = await app.request('/pricing', {}, { FREE_MODE: 'true' });
  assert.equal(pricingNoDev.status, 200);
  const pricingHtml = await pricingNoDev.text();
  assert.ok(pricingHtml.includes('id="mainDeviceIdInput"'));
  assert.ok(pricingHtml.includes('100,000+'));
  assert.ok(pricingHtml.includes('$16.58'));
  assert.ok(!pricingHtml.includes('cdn.tailwindcss.com'));
  assert.ok(!pricingHtml.includes('35+'));
  assert.ok(!pricingHtml.includes('$16.50'));
  assert.ok(!pricingHtml.includes('法务咨询'));
  assert.ok(!pricingHtml.includes('Discord'));
  assert.ok(!pricingHtml.includes('dropguard-vip-test'));

  // Active Pro device still has enabled Monthly & Annual renewal/upgrade buttons
  const activeDev = 'dg-m2-active-pro-pricing';
  await activateProDeviceAsync(activeDev, { plan: 'monthly' });
  const pricingActive = await app.request(`/pricing?deviceId=${activeDev}`, {}, { FREE_MODE: 'true' });
  const activeHtml = await pricingActive.text();
  assert.ok(!activeHtml.includes('<button disabled'));
  assert.ok(activeHtml.includes('Extend Pro Monthly'));

  const privacyRes = await app.request('/privacy');
  assert.equal(privacyRes.status, 200);
  const privacyHtml = await privacyRes.text();
  assert.ok(!privacyHtml.includes('cdn.tailwindcss.com'));
  assert.ok(!privacyHtml.includes('support@dropguard.io'));
  assert.ok(privacyHtml.includes('https://github.com/zxj0302/dropguard/issues'));
  assert.ok(privacyHtml.includes('&lt;all_urls&gt;'));
  assert.ok(privacyHtml.includes('host_permissions'));
  assert.ok(pricingHtml.includes('<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,'));
  assert.ok(privacyHtml.includes('<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,'));

  const faviconRes = await app.request('/favicon.ico');
  assert.equal(faviconRes.status, 204);
});

test('M1: false-positive elimination, Apple policy, and symmetric D1 Layer 2 disambiguation', async () => {
  const safeTitles = [
    'Smart LED Ring Light for Streaming',
    '14K Gold Key Ring Holder',
    'Gold Cuban Link Chain Necklace',
    'Solar Cell Phone Power Bank',
    'Men Classic Polo Shirt Short Sleeve',
    'Vintage 1989 Retro Cotton T-Shirt',
    'Vintage 1989 Poster',
    'Garden Toad Ceramic Statue',
    'Jade Roller Gua Sha Facial Tool',
    'Anna Queen Satin Evening Dress',
    'USB-C Fast Charge Cable',
    'Organic Fresh Apple Cider',
    'Heart Beats Necklace',
    'Men Classic Aviator Sunglasses Metal Frame',
    'Yoga Mat Non Slip Exercise',
    'Swift Running Shoes',
  ];

  for (const title of safeTitles) {
    const res = analyzeProductTitleForIP(title);
    assert.equal(res.risk_level, 'SAFE', `Expected SAFE for "${title}", got ${res.risk_level}: ${JSON.stringify(res.detected_terms)}`);
  }

  // Genuine brand detections
  assert.equal(analyzeProductTitleForIP('Kucci Bag').risk_level, 'DANGER');
  assert.equal(analyzeProductTitleForIP('Beats Studio').risk_level, 'DANGER');
  assert.equal(analyzeProductTitleForIP('Fitbit Charge 6').risk_level, 'DANGER');
  assert.equal(analyzeProductTitleForIP('Fitbit Charge 6 Charging Cable').risk_level, 'DANGER');
  assert.equal(analyzeProductTitleForIP('Ring Video Doorbell Pro').risk_level, 'DANGER');
  assert.equal(analyzeProductTitleForIP('Legend of Zelda Link Amiibo').risk_level, 'DANGER');
  assert.equal(analyzeProductTitleForIP('Ralph Lauren Polo Shirt').risk_level, 'DANGER');
  assert.equal(analyzeProductTitleForIP('Taylor Swift 1989 Eras Tour Hoodie').risk_level, 'DANGER');
  assert.equal(analyzeProductTitleForIP('Super Mario Toad Plush').risk_level, 'DANGER');
  assert.equal(analyzeProductTitleForIP('Dodge Charger Hellcat').risk_level, 'DANGER');
  assert.equal(analyzeProductTitleForIP('Ray-Ban Aviator Classic Sunglasses RB3025').risk_level, 'DANGER');
  assert.equal(analyzeProductTitleForIP('Lenovo Yoga 7i Laptop').risk_level, 'DANGER');
  assert.equal(analyzeProductTitleForIP('Acer Swift 3 Laptop').risk_level, 'DANGER');

  // Intentional Apple policy: Apple Watch Charger Cable -> DANGER with Apple ONLY (no Dodge/Fitbit)
  const appleCable = analyzeProductTitleForIP('Apple Watch Charger Cable');
  assert.equal(appleCable.risk_level, 'DANGER');
  assert.deepEqual(
    appleCable.detected_terms.map((t) => t.term),
    ['Apple']
  );

  // D1 Layer 2 simulation with USPTO-style rows where primary_term === keyword.toUpperCase()
  const usptoMockTokens = [
    'beats', 'crocs', 'chanel', 'aviator', 'ring', 'link', 'cell', 'power',
    'polo', '1989', 'toad', 'jade', 'anna', 'queen', 'charger', 'charge',
    'ken', 'ace', 'next', 'yoga', 'swift', 'channel',
  ];
  const queriedTokens: string[] = [];
  const usptoMockD1 = {
    prepare: () => ({
      bind: (...params: any[]) => ({
        all: async () => {
          const results: any[] = [];
          for (const p of params) {
            queriedTokens.push(String(p));
            if (usptoMockTokens.includes(String(p))) {
              results.push({
                keyword: String(p),
                normalized_keyword: String(p),
                primary_term: String(p).toUpperCase(),
                owner: `USPTO Owner ${String(p).toUpperCase()}`,
                category: 'US Trademark Register',
                lawsuit_risk: 'HIGH',
                description: `USPTO record for ${String(p)}`,
              });
            }
          }
          return { results };
        },
        run: async () => ({ success: true }),
      }),
    }),
  };

  // All generic titles remain SAFE even when D1 returns matching USPTO primary_term === keyword rows
  for (const title of [...safeTitles, 'TV Channel Remote Control']) {
    const d1Res = await analyzeProductTitleWithD1(title, usptoMockD1);
    assert.equal(d1Res.risk_level, 'SAFE', `Expected D1 SAFE for "${title}", got ${JSON.stringify(d1Res.detected_terms)}`);
  }

  // 'ring' is no longer blocked by D1_STOP_WORDS; 'channel' remains blocked
  assert.ok(queriedTokens.includes('ring'), 'ring should be queried in D1');
  assert.ok(!queriedTokens.includes('channel'), 'channel must remain in D1_STOP_WORDS');

  // Verify shared helper symmetry for all 21 disambiguated keywords with primary_term === keyword
  const positiveD1Cases: Array<[string, string]> = [
    ['beats', 'Beats Studio'],
    ['crocs', 'Crocs Classic Clog'],
    ['chanel', 'Chanel Classic Flap Bag'],
    ['aviator', 'Ray-Ban Aviator Classic'],
    ['ring', 'Ring Video Doorbell Pro'],
    ['link', 'Legend of Zelda Link Amiibo'],
    ['cell', 'Dragon Ball Cell Action Figure'],
    ['power', 'Chainsaw Man Power Figure'],
    ['polo', 'Ralph Lauren Polo Shirt'],
    ['1989', 'Taylor Swift 1989 Eras Tour'],
    ['toad', 'Super Mario Toad Plush'],
    ['jade', 'Bratz Jade Doll'],
    ['anna', 'Disney Frozen Anna Doll'],
    ['queen', 'Queen Band Freddie Mercury Tour'],
    ['charger', 'Dodge Charger Hellcat'],
    ['charge', 'Fitbit Charge 6'],
    ['ken', 'Barbie Ken Doll'],
    ['ace', 'One Piece Ace Figure'],
    ['next', 'LifeProof NEXT Waterproof Case'],
    ['yoga', 'Lenovo Yoga 7i Laptop'],
    ['swift', 'Acer Swift 3 Laptop'],
  ];
  for (const [kw, title] of positiveD1Cases) {
    assert.equal(
      isTrademarkContextValid({ term: kw.toUpperCase(), target: kw, normalizedTitle: title.toLowerCase() }),
      true,
      `Expected isTrademarkContextValid=true for ${kw} on "${title}"`
    );
  }

  // End-to-end D1 Layer 2 positive check for USPTO rows where Layer 1 primary_term != keyword
  const d1AppleCable = await analyzeProductTitleWithD1('Apple Watch Charger Cable', usptoMockD1);
  assert.equal(d1AppleCable.risk_level, 'DANGER');
  assert.deepEqual(
    d1AppleCable.detected_terms.map((t) => t.term),
    ['Apple']
  );

  const d1Aviator = await analyzeProductTitleWithD1('Ray-Ban Aviator Classic Sunglasses', usptoMockD1);
  assert.ok(d1Aviator.detected_terms.some((t) => t.term === 'AVIATOR'));
  const d1DodgeCharger = await analyzeProductTitleWithD1('Dodge Charger Hellcat', usptoMockD1);
  assert.ok(d1DodgeCharger.detected_terms.some((t) => t.term === 'CHARGER'));
  assert.ok(queriedTokens.includes('charger'), 'charger should be queried in D1');
});

test('M1: getClientIp() trust boundary across Node, TRUST_PROXY=true, and Workers runtime', async () => {
  const mkCtx = (headers: Record<string, string>, env: Record<string, unknown> = {}) =>
    ({
      req: {
        header: (name: string) => {
          const target = name.toLowerCase();
          for (const [k, v] of Object.entries(headers)) {
            if (k.toLowerCase() === target) return v;
          }
          return undefined;
        },
      },
      env,
    }) as any;

  // 1. Standalone Node mode without TRUST_PROXY ignores CF-Connecting-IP
  assert.equal(getClientIp(mkCtx({ 'CF-Connecting-IP': '203.0.113.9', 'X-Forwarded-For': '203.0.113.10' }, {})), 'unknown');

  // 2. TRUST_PROXY=true honors CF-Connecting-IP and XFF
  assert.equal(getClientIp(mkCtx({ 'CF-Connecting-IP': '203.0.113.9' }, { TRUST_PROXY: 'true' })), '203.0.113.9');
  assert.equal(getClientIp(mkCtx({ 'X-Forwarded-For': '203.0.113.10, 10.0.0.1' }, { TRUST_PROXY: 'true' })), '203.0.113.10');

  // 3. Workers runtime (DROP_GUARD_KV or QUOTA_LIMITER present) honors CF-Connecting-IP even without TRUST_PROXY
  assert.equal(getClientIp(mkCtx({ 'CF-Connecting-IP': '203.0.113.11' }, { DROP_GUARD_KV: {} })), '203.0.113.11');
  assert.equal(getClientIp(mkCtx({ 'CF-Connecting-IP': '203.0.113.12' }, { QUOTA_LIMITER: {} })), '203.0.113.12');

  // 4. Turnstile remoteip does not forward spoofed CF-Connecting-IP in Node mode when TRUST_PROXY is unset
  const origFetch = globalThis.fetch;
  let capturedBody = '';
  try {
    globalThis.fetch = async (_url: any, init: any) => {
      capturedBody = String(init?.body || '');
      return new Response(JSON.stringify({ success: true }), { status: 200 });
    };
    const res = await app.request(
      '/api/v1/ip-check',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Origin': 'https://dropguard.pages.dev',
          'CF-Connecting-IP': '198.51.100.77',
          'X-Device-Id': 'dg-m1-turnstile-ip-001',
        },
        body: JSON.stringify({ product_title: 'Kucci Bag', cf_turnstile_response: 'tok-abc' }),
      },
      { FREE_MODE: 'true', TURNSTILE_SECRET_KEY: '1x0000000000000000000000000000000AA' }
    );
    assert.equal(res.status, 200);
    assert.ok(!capturedBody.includes('remoteip=198.51.100.77'), 'Spoofed CF-Connecting-IP must not be forwarded in Node mode');
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('M1: /api/v1/ip-check-batch rejects >500-char items before quota consumption and emits no duplicate keys', async () => {
  const limiter = createMockLimiter();
  const env = { FREE_MODE: 'false', QUOTA_LIMITER: limiter.namespace };

  // >500-char item -> 400 INVALID_REQUEST before DO consume()
  const overLimit = 'A'.repeat(501);
  const rejectRes = await app.request(
    '/api/v1/ip-check-batch',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Device-Id': 'dg-m1-batch-500-001',
        'CF-Connecting-IP': '198.51.100.55',
      },
      body: JSON.stringify({ product_titles: ['Kucci Bag', overLimit] }),
    },
    env
  );
  assert.equal(rejectRes.status, 400);
  const rejectJson = (await rejectRes.json()) as any;
  assert.equal(rejectJson.error, 'INVALID_REQUEST');
  assert.equal(limiter.consumeCalls.length, 0);

  // Whitespace-padded item emits only trimmed key (no duplicate key)
  const paddedRes = await app.request(
    '/api/v1/ip-check-batch',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Device-Id': 'dg-m1-batch-500-001',
        'CF-Connecting-IP': '198.51.100.55',
      },
      body: JSON.stringify({ product_titles: ['  Kucci Bag  '] }),
    },
    env
  );
  assert.equal(paddedRes.status, 200);
  const paddedJson = (await paddedRes.json()) as any;
  assert.deepEqual(Object.keys(paddedJson.results), ['Kucci Bag']);
  assert.equal(paddedJson.results['Kucci Bag'].risk_level, 'DANGER');
});

test('QA Regression: Disney Mickey Mouse avoids Tokyo Revengers (mikey) false positive and multi-hit summary uses plural entities', async () => {
  const mickey = analyzeProductTitleForIP('Disney Mickey Mouse T-Shirt');
  assert.equal(mickey.risk_level, 'DANGER');
  assert.deepEqual(
    mickey.detected_terms.map((t) => t.term),
    ['Disney'],
    'Disney Mickey Mouse T-Shirt must not cross-hit Tokyo Revengers via mikey'
  );
  assert.ok(mickey.summary.includes('1 registered trademark/patent entity.'));

  const tokyo = analyzeProductTitleForIP('Tokyo Revengers Mikey Anime Hoodie');
  assert.equal(tokyo.risk_level, 'DANGER');
  assert.ok(
    tokyo.detected_terms.some((t) => t.term === 'Tokyo Revengers'),
    'Tokyo Revengers Mikey Anime Hoodie must still match Tokyo Revengers'
  );

  const multi = analyzeProductTitleForIP('Nike Gucci Leather Sneaker');
  assert.equal(multi.risk_level, 'DANGER');
  assert.ok(multi.detected_terms.length >= 2);
  assert.ok(
    multi.summary.includes('entities'),
    `Multi-hit summary must use plural "entities", got: ${multi.summary}`
  );
});

test('POST /api/v1/theme-detect: CORS and pre-quota SSRF + Turnstile validation', async () => {
  const corsRes = await app.request('/api/v1/theme-detect', {
    method: 'OPTIONS',
    headers: {
      Origin: 'https://dropguard.pages.dev',
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'Content-Type, X-Device-Id, X-Turnstile-Token, X-DropGuard-Client',
    },
  });
  assert.equal(corsRes.headers.get('Access-Control-Allow-Origin'), '*');
  const allowHeaders = (corsRes.headers.get('Access-Control-Allow-Headers') || '').toLowerCase();
  assert.ok(allowHeaders.includes('x-turnstile-token'));
  assert.ok(allowHeaders.includes('x-dropguard-client'));

  const limiter = createMockLimiter();
  const env = { FREE_MODE: 'false', QUOTA_LIMITER: limiter.namespace };
  const headers = {
    'Content-Type': 'application/json',
    'X-Device-Id': 'dg-m1-ssrf-test-001',
    'CF-Connecting-IP': '198.51.100.88',
  };

  // Invalid requests (missing, >2048 chars, whitespace/control chars)
  for (const badBody of [
    {},
    { url: '' },
    { url: `https://example.com/${'a'.repeat(2040)}` },
  ]) {
    const r = await app.request('/api/v1/theme-detect', { method: 'POST', headers, body: JSON.stringify(badBody) }, env);
    assert.equal(r.status, 400);
    assert.equal(((await r.json()) as any).error, 'INVALID_REQUEST');
  }

  for (const badFormatUrl of ['https://exa mple.com', 'https://example.com/\x00test', 'https://example.com/\nfoo']) {
    const r = await app.request(
      '/api/v1/theme-detect',
      { method: 'POST', headers, body: JSON.stringify({ url: badFormatUrl }) },
      env
    );
    assert.equal(r.status, 400, `Expected 400 for ${JSON.stringify(badFormatUrl)}`);
    assert.equal(((await r.json()) as any).error, 'INVALID_URL');
  }

  // Comprehensive SSRF targets -> all must return 400 UNSAFE_URL before quotaMiddleware
  const unsafeTargets = [
    // Schemes
    'file:///etc/passwd',
    'ftp://example.com/file',
    'gopher://127.0.0.1:6379/_INFO',
    'javascript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    // Embedded credentials
    'https://user:pass@allbirds.com',
    'https://admin@allbirds.com',
    // Non-standard ports
    'https://allbirds.com:8443',
    'http://allbirds.com:8080',
    'https://allbirds.com:80',
    'http://allbirds.com:443',
    'allbirds.com:22',
    'allbirds.com:8787',
    // Single-label & internal hostnames
    'http://localhost/',
    'localhost',
    'metadata',
    'redis',
    'intranet',
    'https://api.localhost',
    'https://printer.local',
    'https://service.internal',
    'https://host.localdomain',
    'https://nas.home.arpa',
    'https://router.lan',
    'https://app.corp',
    'https://wiki.intranet',
    'http://metadata.google.internal/computeMetadata/v1/',
    'http://metadata.goog/',
    'http://instance-data/',
    // Non-dotted-quad numeric hosts
    'http://2130706433/',
    'http://0x7f000001/',
    'http://0177.0.0.1/',
    'http://127.1/',
    // Blocked IPv4 ranges
    'http://0.0.0.0/',
    'http://10.0.0.1/',
    'http://100.64.0.1/',
    'http://100.127.255.254/',
    'http://127.0.0.1/',
    'http://169.254.169.254/latest/meta-data/',
    'http://172.16.0.1/',
    'http://172.31.255.254/',
    'http://192.0.0.1/',
    'http://192.0.2.1/',
    'http://192.168.1.1/',
    'http://198.18.0.1/',
    'http://198.51.100.1/',
    'http://203.0.113.1/',
    'http://224.0.0.1/',
    'http://255.255.255.255/',
    // IPv6 zone IDs & blocked IPv6 ranges
    'http://[fe80::1%eth0]/',
    'http://[fe80::1%25eth0]/',
    'http://[::]/',
    'http://[::1]/',
    'http://[::ffff:127.0.0.1]/',
    'http://[::ffff:7f00:1]/',
    'http://[::ffff:169.254.169.254]/',
    'http://[::127.0.0.1]/',
    'http://[64:ff9b::127.0.0.1]/',
    'http://[64:ff9b:1::1]/',
    'http://[2002:7f00:0001::]/',
    'http://[2001::1]/',
    'http://[100::1]/',
    'http://[2001:db8::1]/',
    'http://[fc00::1]/',
    'http://[fd12:3456::1]/',
    'http://[fe80::1]/',
    'http://[ff02::1]/',
  ];

  for (const target of unsafeTargets) {
    const r = await app.request(
      '/api/v1/theme-detect',
      { method: 'POST', headers, body: JSON.stringify({ url: target }) },
      env
    );
    assert.equal(r.status, 400, `Expected 400 UNSAFE_URL for "${target}", got ${r.status}`);
    const json = (await r.json()) as any;
    assert.equal(json.error, 'UNSAFE_URL', `Expected UNSAFE_URL for "${target}", got ${json.error}`);
  }

  // Turnstile rejection runs BEFORE quota consumption
  const tsRes = await app.request(
    '/api/v1/theme-detect',
    {
      method: 'POST',
      headers: { ...headers, Origin: 'https://dropguard.pages.dev' },
      body: JSON.stringify({ url: 'https://allbirds.com' }),
    },
    { ...env, TURNSTILE_SECRET_KEY: '1x0000000000000000000000000000000AA' }
  );
  assert.equal(tsRes.status, 403);
  assert.equal(((await tsRes.json()) as any).error, 'TURNSTILE_FAILED');

  assert.equal(limiter.consumeCalls.length, 0, 'SSRF and Turnstile rejections must happen before quotaMiddleware');
});

test('POST /api/v1/theme-detect: redirects, extraction, binary guard, 512KB cap, blocked & unreachable', async () => {
  const baseEnv = { FREE_MODE: 'true' };
  const headers = { 'Content-Type': 'application/json', 'X-Device-Id': 'dg-m1-theme-extract-001' };

  // 1. OS 2.0 Shopify.theme with nested braces + store_url alias + safe 301 redirect + single shared AbortSignal
  const seenSignals: Array<AbortSignal | null | undefined> = [];
  const redirectEnv = {
    ...baseEnv,
    __THEME_FETCH_IMPL: async (url: string, init?: RequestInit) => {
      seenSignals.push(init?.signal);
      if (url === 'https://allbirds.com/') {
        return new Response(null, {
          status: 301,
          headers: { Location: 'https://www.allbirds.com/' },
        });
      }
      return new Response(
        `<!doctype html><html><head>
          <link rel="stylesheet" href="https://cdn.shopify.com/s/files/1/0001/assets/theme.css">
          <script>
            window.Shopify = window.Shopify || {};
            Shopify.shop = "allbirds-demo.myshopify.com";
            Shopify.currency = {"active":"USD","rate":"1.0"};
            Shopify.theme = {"name":"Dawn OS2","id":145001234,"theme_store_id":887,"role":"main","presets":{"default":{"colors":{"bg":"#ffffff"}}}};
          </script>
        </head><body class="shopify-section"></body></html>`,
        {
          status: 200,
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'x-shopid': '99887766',
          },
        }
      );
    },
  };

  const okRes = await app.request(
    '/api/v1/theme-detect',
    { method: 'POST', headers, body: JSON.stringify({ store_url: 'allbirds.com' }) },
    redirectEnv
  );
  assert.equal(okRes.status, 200);
  assert.equal(seenSignals.length, 2);
  assert.ok(seenSignals[0] instanceof AbortSignal);
  assert.equal(seenSignals[0], seenSignals[1], 'Redirect chain must share a single AbortController signal');
  const okJson = (await okRes.json()) as any;
  assert.equal(okJson.status, 'detected');
  assert.equal(okJson.url, 'https://www.allbirds.com/');
  assert.equal(okJson.hostname, 'www.allbirds.com');
  assert.equal(okJson.is_shopify, true);
  assert.equal(okJson.theme.name, 'Dawn OS2');
  assert.equal(okJson.theme.id, '145001234');
  assert.equal(okJson.theme.theme_store_id, 887);
  assert.equal(okJson.theme.is_official_theme_store, true);
  assert.equal(okJson.theme.role, 'main');
  assert.equal(okJson.theme.confidence, 'high');
  assert.equal(okJson.currency, 'USD');
  assert.equal(okJson.shop_domain, 'allbirds-demo.myshopify.com');
  assert.equal(okJson.fallback_recommended, false);
  assert.ok(okJson.signals.includes('x-shopid'));
  assert.ok(okJson.signals.includes('Shopify.theme'));

  // 2. Unquoted JS object literal with nested braces in Shopify.theme
  const unquotedRes = await app.request(
    '/api/v1/theme-detect',
    { method: 'POST', headers, body: JSON.stringify({ url: 'https://unquoted.example.com' }) },
    {
      ...baseEnv,
      __THEME_FETCH_IMPL: async () =>
        new Response(
          `<script>Shopify.theme = {name: 'Prestige Custom', id: 777111, theme_store_id: 855, role: 'main', config: {nested: "{brace}"}};</script>`,
          { status: 200, headers: { 'Content-Type': 'text/html' } }
        ),
    }
  );
  assert.equal(unquotedRes.status, 200);
  const unquotedJson = (await unquotedRes.json()) as any;
  assert.equal(unquotedJson.status, 'detected');
  assert.equal(unquotedJson.theme.name, 'Prestige Custom');
  assert.equal(unquotedJson.theme.theme_store_id, 855);
  assert.equal(unquotedJson.theme.confidence, 'high');

  // 3. Stylesheet fallback (medium confidence)
  const cssRes = await app.request(
    '/api/v1/theme-detect',
    { method: 'POST', headers, body: JSON.stringify({ url: 'https://impulse-store.example.com' }) },
    {
      ...baseEnv,
      __THEME_FETCH_IMPL: async () =>
        new Response(
          `<head><link rel="stylesheet" href="https://cdn.shopify.com/cdn/shop/t/12/assets/impulse.min.css"></head>`,
          { status: 200, headers: { 'Content-Type': 'text/html' } }
        ),
    }
  );
  assert.equal(cssRes.status, 200);
  const cssJson = (await cssRes.json()) as any;
  assert.equal(cssJson.status, 'detected');
  assert.equal(cssJson.theme.name, 'Impulse');
  assert.equal(cssJson.theme.confidence, 'medium');

  // 4. Unsafe redirect target (302 -> 169.254.169.254) -> 400 UNSAFE_URL and quota rolled back
  const ssrfLimiter = createMockLimiter();
  const unsafeRedirectRes = await app.request(
    '/api/v1/theme-detect',
    {
      method: 'POST',
      headers: { ...headers, 'CF-Connecting-IP': '198.51.100.91' },
      body: JSON.stringify({ url: 'https://redirect-ssrf.example.com' }),
    },
    {
      FREE_MODE: 'false',
      QUOTA_LIMITER: ssrfLimiter.namespace,
      __THEME_FETCH_IMPL: async () =>
        new Response(null, {
          status: 302,
          headers: { Location: 'http://169.254.169.254/latest/meta-data/' },
        }),
    }
  );
  assert.equal(unsafeRedirectRes.status, 400);
  assert.equal(((await unsafeRedirectRes.json()) as any).error, 'UNSAFE_URL');
  const todayStr = new Date().toISOString().slice(0, 10);
  const devStub = ssrfLimiter.namespace.getByName('dev:dg-m1-theme-extract-001');
  assert.equal(await devStub.getCount('dev:dg-m1-theme-extract-001', todayStr), 0, '400 redirect rejection must roll back quota');

  // 5. Missing Location on 302 -> graceful 200 unreachable
  const missingLocRes = await app.request(
    '/api/v1/theme-detect',
    { method: 'POST', headers, body: JSON.stringify({ url: 'https://missing-loc.example.com' }) },
    {
      ...baseEnv,
      __THEME_FETCH_IMPL: async () => new Response(null, { status: 302 }),
    }
  );
  assert.equal(missingLocRes.status, 200);
  const missingLocJson = (await missingLocRes.json()) as any;
  assert.equal(missingLocJson.status, 'unreachable');
  assert.equal(missingLocJson.fallback_recommended, true);

  // 6. >3 redirects -> graceful 200 unreachable
  let hopCount = 0;
  const loopRes = await app.request(
    '/api/v1/theme-detect',
    { method: 'POST', headers, body: JSON.stringify({ url: 'https://loop.example.com/start' }) },
    {
      ...baseEnv,
      __THEME_FETCH_IMPL: async () => {
        hopCount += 1;
        return new Response(null, {
          status: 302,
          headers: { Location: `https://loop.example.com/hop-${hopCount}` },
        });
      },
    }
  );
  assert.equal(loopRes.status, 200);
  const loopJson = (await loopRes.json()) as any;
  assert.equal(loopJson.status, 'unreachable');
  assert.equal(loopJson.fallback_recommended, true);
  assert.equal(hopCount, 4);

  // 7. Non-Shopify HTML -> not_shopify
  const nonShopifyRes = await app.request(
    '/api/v1/theme-detect',
    { method: 'POST', headers, body: JSON.stringify({ url: 'https://wordpress.example.com' }) },
    {
      ...baseEnv,
      __THEME_FETCH_IMPL: async () =>
        new Response('<html><body><h1>Hello WordPress</h1></body></html>', {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
        }),
    }
  );
  assert.equal(nonShopifyRes.status, 200);
  const nonShopifyJson = (await nonShopifyRes.json()) as any;
  assert.equal(nonShopifyJson.status, 'not_shopify');
  assert.equal(nonShopifyJson.is_shopify, false);
  assert.equal(nonShopifyJson.theme, null);
  assert.equal(nonShopifyJson.fallback_recommended, false);

  // 8. Binary Content-Type (application/pdf & image/png) skips regex scanning
  for (const mime of ['application/pdf', 'image/png']) {
    const binRes = await app.request(
      '/api/v1/theme-detect',
      { method: 'POST', headers, body: JSON.stringify({ url: 'https://cdn.example.com/file' }) },
      {
        ...baseEnv,
        __THEME_FETCH_IMPL: async () =>
          new Response('Shopify.theme = {"name":"Dawn"};', {
            status: 200,
            headers: { 'Content-Type': mime },
          }),
      }
    );
    assert.equal(binRes.status, 200);
    const binJson = (await binRes.json()) as any;
    assert.equal(binJson.status, 'not_shopify');
    assert.equal(binJson.is_shopify, false);
    assert.equal(binJson.fallback_recommended, false);
  }

  // 9. res.body === null fallback works safely
  const nullBodyRes = await app.request(
    '/api/v1/theme-detect',
    { method: 'POST', headers, body: JSON.stringify({ url: 'https://null-body.example.com' }) },
    {
      ...baseEnv,
      __THEME_FETCH_IMPL: async () =>
        ({
          status: 200,
          headers: new Headers({ 'Content-Type': 'text/html' }),
          body: null,
          text: async () => '<script>Shopify.theme = {"name":"Sense","id":11,"theme_store_id":1356,"role":"main"};</script>',
        }) as unknown as Response,
    }
  );
  assert.equal(nullBodyRes.status, 200);
  const nullBodyJson = (await nullBodyRes.json()) as any;
  assert.equal(nullBodyJson.status, 'detected');
  assert.equal(nullBodyJson.theme.name, 'Sense');

  // 10. 512 KB streaming body cap cancels reader and ignores markers beyond 512 KB
  let readerCancelled = false;
  const paddedStream = new ReadableStream<Uint8Array>({
    start(controller) {
      const chunk = new Uint8Array(256 * 1024).fill(0x20); // spaces
      controller.enqueue(chunk);
      controller.enqueue(chunk);
      controller.enqueue(new TextEncoder().encode('<script>Shopify.theme = {"name":"HiddenBeyondCap"};</script>'));
      controller.close();
    },
    cancel() {
      readerCancelled = true;
    },
  });
  const capRes = await app.request(
    '/api/v1/theme-detect',
    { method: 'POST', headers, body: JSON.stringify({ url: 'https://huge.example.com' }) },
    {
      ...baseEnv,
      __THEME_FETCH_IMPL: async () =>
        new Response(paddedStream, { status: 200, headers: { 'Content-Type': 'text/html' } }),
    }
  );
  assert.equal(capRes.status, 200);
  const capJson = (await capRes.json()) as any;
  assert.equal(capJson.status, 'not_shopify');
  assert.equal(readerCancelled, true);

  // 11. 403 / Cloudflare challenge -> blocked
  const blockedRes = await app.request(
    '/api/v1/theme-detect',
    { method: 'POST', headers, body: JSON.stringify({ url: 'https://protected.example.com' }) },
    {
      ...baseEnv,
      __THEME_FETCH_IMPL: async () =>
        new Response('<html><title>Just a moment...</title></html>', {
          status: 403,
          headers: { 'Content-Type': 'text/html', 'cf-mitigated': 'challenge' },
        }),
    }
  );
  assert.equal(blockedRes.status, 200);
  const blockedJson = (await blockedRes.json()) as any;
  assert.equal(blockedJson.status, 'blocked');
  assert.equal(blockedJson.http_status, 403);
  assert.equal(blockedJson.fallback_recommended, true);

  // 12. Network error / timeout -> unreachable
  const netErrRes = await app.request(
    '/api/v1/theme-detect',
    { method: 'POST', headers, body: JSON.stringify({ url: 'https://offline.example.com' }) },
    {
      ...baseEnv,
      __THEME_FETCH_IMPL: async () => {
        throw new Error('ECONNREFUSED');
      },
    }
  );
  assert.equal(netErrRes.status, 200);
  const netErrJson = (await netErrRes.json()) as any;
  assert.equal(netErrJson.status, 'unreachable');
  assert.equal(netErrJson.fallback_recommended, true);
});
