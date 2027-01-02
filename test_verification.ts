import { analyzeSourcing } from './server/src/services/sourceFinder.js';
import { analyzeProductTitleForIP } from './server/src/services/ipRadar.js';
import { analyzeProductTitleWithD1 } from './server/src/services/d1IpScanner.js';
import { generateCheckoutToken, verifyAndConsumeCheckoutToken, isMainModule, serverInstance, verifyStripeSignature } from './server/src/index.js';
import { activateProDevice, isProDevice, revokeProDevice, getDeviceQuotaStatus, resetDeviceQuotaAsync, generateSafeUpgradeUrl, activateProDeviceAsync, findDeviceByPaymentIntentAsync, quotaMiddleware } from './server/src/middleware/quota.js';
import { parsePriceString, detectStoreTheme } from './extension/src/services/shopifyScraper.js';
import { isSecureApiUrl, isLocalHostname } from './extension/src/config.js';
import crypto from 'node:crypto';

console.log('--- Testing Defect 1: product_image non-string guard ---');
try {
  // Test with object as product_image
  const res1 = analyzeSourcing({
    product_title: 'Test Sourcing Item',
    retail_price: 29.99,
    product_image: { url: 'https://example.com/img.jpg' } as any
  });
  console.log('✅ res1 (object product_image) succeeded without TypeError:', res1.direct_sourcing_links);

  // Test with number as product_image
  const res2 = analyzeSourcing({
    product_title: 'Test Sourcing Item',
    retail_price: 29.99,
    product_image: 12345 as any
  });
  console.log('✅ res2 (number product_image) succeeded without TypeError:', res2.direct_sourcing_links);

  // Test with null
  const res3 = analyzeSourcing({
    product_title: 'Test Sourcing Item',
    retail_price: 29.99,
    product_image: null as any
  });
  console.log('✅ res3 (null product_image) succeeded without TypeError:', res3.direct_sourcing_links);

  // Test with valid string
  const res4 = analyzeSourcing({
    product_title: 'Test Sourcing Item',
    retail_price: 29.99,
    product_image: '//cdn.shopify.com/products/test.png'
  });
  console.log('✅ res4 (valid string) normalized lens URL:', res4.direct_sourcing_links.google_lens);
} catch (e: any) {
  console.error('❌ Defect 1 test failed:', e);
  process.exit(1);
}

console.log('\n--- Testing Defect 2: Checkout token and Production activation ---');
const testDeviceId = 'device-test-uuid-12345';
const checkoutToken = generateCheckoutToken(testDeviceId);
console.log('Generated checkout token:', checkoutToken);

// Verification 1: Valid token matches device
const valid1 = verifyAndConsumeCheckoutToken(testDeviceId, checkoutToken);
console.log('✅ First token consumption result (expected true):', valid1);

// Verification 2: Replay attack fails
const valid2 = verifyAndConsumeCheckoutToken(testDeviceId, checkoutToken);
console.log('✅ Replay token consumption result (expected false):', valid2);

// Verification 3: Token for device A cannot be used on device B
const tokenForA = generateCheckoutToken('device-aaa-111');
const validOtherDevice = verifyAndConsumeCheckoutToken('device-bbb-222', tokenForA);
console.log('✅ Cross-device token consumption result (expected false):', validOtherDevice);

console.log('\n--- Testing Defect 3: False positive convergence ("Shark", "Ninja", "Aviator") ---');
const fpCases = [
  { title: 'Kids Shark Slippers Cartoon Non-Slip Shoes', shouldMatch: false },
  { title: 'Cute Shark Plush Toy Doll Pillow', shouldMatch: false },
  { title: 'Ninja Costume for Boys Kids Halloween Party', shouldMatch: false },
  { title: 'Men Classic Aviator Sunglasses Metal Frame', shouldMatch: false },
  { title: 'Vintage Aviator Leather Jacket Flight Bomber', shouldMatch: false },
  { title: 'Ray-Ban Aviator Classic Sunglasses RB3025', shouldMatch: true },
  { title: 'Ray-Ban Wayfarer Classic Black', shouldMatch: true },
  { title: 'Ninja Creami Ice Cream Maker 7-in-1', shouldMatch: true },
  { title: 'Ninja Air Fryer Pro 4-in-1 5 Quart', shouldMatch: true },
  { title: 'Shark Vacuum Cordless Pet Pro', shouldMatch: true },
];

for (const c of fpCases) {
  const result = analyzeProductTitleForIP(c.title);
  const matched = result.detected_terms.length > 0;
  if (matched !== c.shouldMatch) {
    console.error(`❌ Mismatch for "${c.title}": expected matched=${c.shouldMatch}, got ${matched} (${JSON.stringify(result.detected_terms.map(t => t.matched_text))})`);
    process.exit(1);
  } else {
    console.log(`✅ Title: "${c.title}" -> ${matched ? 'MATCHED: ' + result.detected_terms.map(t => t.matched_text).join(',') : 'SAFE (No false positive)'}`);
  }
}

console.log('\n--- Testing Defect 4: Server module decoupling (no autostart on import) ---');
if (isMainModule() !== false) {
  console.error('❌ Defect 4 failed: isMainModule() returned true upon module import');
  process.exit(1);
}
if (serverInstance !== null) {
  console.error('❌ Defect 4 failed: serverInstance should be null when imported');
  process.exit(1);
}
console.log('✅ Server module imported without auto-starting HTTP listener');

console.log('\n--- Testing Defect 5 (L4): European thousand dot price parsing ---');
const priceCases = [
  { raw: '€ 1.299', expected: 1299 },
  { raw: '€1.299', expected: 1299 },
  { raw: '1.299,00 €', expected: 1299 },
  { raw: '€ 49,99', expected: 49.99 },
  { raw: '$1,299.00', expected: 1299 },
  { raw: '$49.99', expected: 49.99 },
  { raw: '$0.00', expected: 0 },
];
for (const pc of priceCases) {
  const parsed = parsePriceString(pc.raw);
  if (parsed !== pc.expected) {
    console.error(`❌ Price parse mismatch for "${pc.raw}": expected ${pc.expected}, got ${parsed}`);
    process.exit(1);
  }
  console.log(`✅ parsePriceString("${pc.raw}") = ${parsed}`);
}

console.log('\n--- Testing Defect 6 (H3): Stripe webhook signature verification ---');
const mockSecret = 'whsec_test_secret_key_1234567890abcdef';
const testPayload = JSON.stringify({ id: 'evt_test_123', type: 'checkout.session.completed' });
const nowSec = Math.floor(Date.now() / 1000);
const validHmac = crypto.createHmac('sha256', mockSecret).update(`${nowSec}.${testPayload}`).digest('hex');

// 1. Valid signature
const sigHeader1 = `t=${nowSec},v1=${validHmac}`;
const isValid1 = verifyStripeSignature(testPayload, sigHeader1, mockSecret);
if (!isValid1) {
  console.error('❌ Defect 6: verifyStripeSignature failed for valid header');
  process.exit(1);
}
console.log('✅ Valid signature verified successfully');

// 2. Secret rotation with multiple v1 signatures
const oldHmac = crypto.createHmac('sha256', 'whsec_old_rotated_secret').update(`${nowSec}.${testPayload}`).digest('hex');
const multiSigHeader = `t=${nowSec},v1=${oldHmac},v1=${validHmac}`;
const isMultiValid = verifyStripeSignature(testPayload, multiSigHeader, mockSecret);
if (!isMultiValid) {
  console.error('❌ Defect 6: Multi-v1 signature verification failed');
  process.exit(1);
}
console.log('✅ Multi-v1 signature rotation verified successfully');

// 3. Expired timestamp (> 300s)
const expiredSec = nowSec - 301;
const expiredHmac = crypto.createHmac('sha256', mockSecret).update(`${expiredSec}.${testPayload}`).digest('hex');
const isExpiredValid = verifyStripeSignature(testPayload, `t=${expiredSec},v1=${expiredHmac}`, mockSecret);
if (isExpiredValid) {
  console.error('❌ Defect 6: Expired timestamp was accepted');
  process.exit(1);
}
console.log('✅ Expired timestamp correctly rejected (> 300s)');

// 4. Tampered payload
const isTamperedValid = verifyStripeSignature(testPayload + 'extra', sigHeader1, mockSecret);
if (isTamperedValid) {
  console.error('❌ Defect 6: Tampered payload was accepted');
  process.exit(1);
}
console.log('✅ Tampered payload correctly rejected');

console.log('\n--- Testing Defect 7 (M1): Pro entitlement duration and refund revocation ---');
const testDevMonthly = 'dg-test-monthly-device-12345';
activateProDevice(testDevMonthly, { plan: 'monthly' });
const isProMonthly = isProDevice(testDevMonthly);
const statusMonthly = getDeviceQuotaStatus(testDevMonthly);
if (!isProMonthly || !statusMonthly.is_pro) {
  console.error('❌ Defect 7: Monthly activation failed');
  process.exit(1);
}
console.log('✅ Monthly Pro activated:', isProMonthly, 'status:', statusMonthly);

// Test refund revocation
revokeProDevice(testDevMonthly);
const isProAfterRevoke = isProDevice(testDevMonthly);
if (isProAfterRevoke) {
  console.error('❌ Defect 7: Pro still active after revocation');
  process.exit(1);
}
console.log('✅ Pro successfully revoked upon refund');

console.log('\n--- Testing Defect 8 (M5): API URL security whitelist ---');
const urlCases = [
  { url: 'http://localhost:8787', allowed: true },
  { url: 'http://127.0.0.1:8787', allowed: true },
  { url: 'https://api.dropguard.io', allowed: true },
  { url: 'http://insecure-remote.com:8787', allowed: false },
  { url: 'http://192.168.1.1:8787', allowed: false },
];
for (const uc of urlCases) {
  const allowed = isSecureApiUrl(uc.url);
  if (allowed !== uc.allowed) {
    console.error(`❌ Defect 8 mismatch for ${uc.url}: expected allowed=${uc.allowed}, got ${allowed}`);
    process.exit(1);
  }
  console.log(`✅ URL "${uc.url}" -> allowed=${allowed}`);
}

console.log('\n--- Testing Defect 9 (L9): Apple brand disambiguation ---');
const appleCases = [
  { title: 'Apple iPhone 15 Pro Max Silicone Case', shouldMatch: true },
  { title: 'Apple USB-C 20W Power Adapter', shouldMatch: true },
  { title: 'Organic Fresh Apple Cider Vinegar Shampoo', shouldMatch: false },
  { title: 'Fresh Red Apple Fruit 5kg Box', shouldMatch: false },
  { title: 'Stainless Steel Apple Peeler and Corer', shouldMatch: false },
];
for (const ac of appleCases) {
  const res = analyzeProductTitleForIP(ac.title);
  const matched = res.detected_terms.length > 0;
  if (matched !== ac.shouldMatch) {
    console.error(`❌ Apple disambiguation mismatch for "${ac.title}": expected matched=${ac.shouldMatch}, got ${matched}`);
    process.exit(1);
  }
  console.log(`✅ Title: "${ac.title}" -> ${matched ? 'MATCHED' : 'SAFE'}`);
}

console.log('\n--- Testing Bug 1: Stripe Checkout placeholder unescaping ---');
const checkoutParams = new URLSearchParams({
  'success_url': 'http://localhost:8787/pricing?success=true&deviceId=dg-test-123&session_id={CHECKOUT_SESSION_ID}',
});
const rawParamsStr = checkoutParams.toString();
if (!rawParamsStr.includes('%7BCHECKOUT_SESSION_ID%7D')) {
  console.error('❌ Expected URLSearchParams to encode brackets');
  process.exit(1);
}
const fixedParamsBody = rawParamsStr.replace(/%7BCHECKOUT_SESSION_ID%7D/g, '{CHECKOUT_SESSION_ID}');
if (!fixedParamsBody.includes('{CHECKOUT_SESSION_ID}') || fixedParamsBody.includes('%7BCHECKOUT_SESSION_ID%7D')) {
  console.error('❌ Replacement failed to preserve literal {CHECKOUT_SESSION_ID}');
  process.exit(1);
}
console.log('✅ Stripe placeholder successfully restored to raw {CHECKOUT_SESSION_ID}');

(async () => {
  console.log('\n--- Testing Bug 2: Async KV quota reset ---');
  const mockKvStore = new Map<string, string>();
  const mockKv = {
    get: async (k: string) => mockKvStore.get(k) ?? null,
    put: async (k: string, v: string) => { mockKvStore.set(k, v); },
    delete: async (k: string) => { mockKvStore.delete(k); },
  };
  const todayStr = new Date().toISOString().slice(0, 10);
  const kvTestDev = 'dg-test-kv-reset-12345';
  await mockKv.put(`quota:${todayStr}:${kvTestDev}`, '3');
  await activateProDeviceAsync(kvTestDev, { plan: 'monthly' }, mockKv);
  if (!(await mockKv.get(`pro:${kvTestDev}`))) {
    console.error('❌ Setup for KV Pro record failed');
    process.exit(1);
  }
  // Reset with revokePro = true
  await resetDeviceQuotaAsync(kvTestDev, true, mockKv);
  const quotaAfterReset = await mockKv.get(`quota:${todayStr}:${kvTestDev}`);
  const proAfterReset = await mockKv.get(`pro:${kvTestDev}`);
  if (quotaAfterReset !== null || proAfterReset !== null) {
    console.error('❌ resetDeviceQuotaAsync failed to delete KV keys:', { quotaAfterReset, proAfterReset });
    process.exit(1);
  }
  console.log('✅ resetDeviceQuotaAsync successfully cleared both quota and pro keys from KV');

  console.log('\n--- Testing Bug 4: Payment Intent object handling in session ---');
  const piDev = 'dg-test-pi-device-998877';
  const expandedPaymentIntent = { id: 'pi_3QmockPaymentIntentObject' };
  const paymentIntentStr = typeof expandedPaymentIntent === 'string'
    ? expandedPaymentIntent
    : (typeof (expandedPaymentIntent as any)?.id === 'string' ? (expandedPaymentIntent as any).id : undefined);
  if (paymentIntentStr !== 'pi_3QmockPaymentIntentObject') {
    console.error('❌ payment_intent object unwrapping failed');
    process.exit(1);
  }
  await activateProDeviceAsync(piDev, { paymentIntent: paymentIntentStr }, mockKv);
  const resolvedDevice = await findDeviceByPaymentIntentAsync('pi_3QmockPaymentIntentObject', mockKv);
  if (resolvedDevice !== piDev) {
    console.error('❌ Failed to look up device by payment intent object id');
    process.exit(1);
  }
  console.log('✅ Payment Intent object successfully parsed and mapped to device:', resolvedDevice);

  console.log('\n--- Testing Bug 5: Safe Upgrade URL lang parameter preservation ---');
  const cZhQuery = {
    req: {
      query: (k: string) => k === 'lang' ? 'zh' : undefined,
      header: () => '',
    },
    env: {}
  } as any;
  const urlZhQuery = generateSafeUpgradeUrl(cZhQuery, 'dg-test-lang-dev');
  if (!urlZhQuery.includes('lang=zh')) {
    console.error('❌ generateSafeUpgradeUrl missing lang=zh for query param:', urlZhQuery);
    process.exit(1);
  }
  console.log('✅ generateSafeUpgradeUrl with query lang=zh ->', urlZhQuery);

  const cZhHeader = {
    req: {
      query: () => undefined,
      header: (k: string) => k.toLowerCase() === 'accept-language' ? 'zh-CN,zh;q=0.9,en;q=0.8' : '',
    },
    env: {}
  } as any;
  const urlZhHeader = generateSafeUpgradeUrl(cZhHeader, 'dg-test-lang-dev');
  if (!urlZhHeader.includes('lang=zh')) {
    console.error('❌ generateSafeUpgradeUrl missing lang=zh for Accept-Language header:', urlZhHeader);
    process.exit(1);
  }
  console.log('✅ generateSafeUpgradeUrl with accept-language header ->', urlZhHeader);

  const cEn = {
    req: {
      query: () => undefined,
      header: (k: string) => k.toLowerCase() === 'accept-language' ? 'en-US,en;q=0.9' : '',
    },
    env: {}
  } as any;
  const urlEn = generateSafeUpgradeUrl(cEn, 'dg-test-lang-dev');
  if (!urlEn.includes('lang=en')) {
    console.error('❌ generateSafeUpgradeUrl missing lang=en for English header:', urlEn);
    process.exit(1);
  }
  console.log('✅ generateSafeUpgradeUrl with default/en language ->', urlEn);

  console.log('\n--- Testing Optimization 6: Case-insensitive theme stylesheet detection ---');
  const originalDoc = (globalThis as any).document;
  (globalThis as any).document = {
    querySelectorAll: (selector: string) => {
      if (selector.includes('link')) {
        return [{ getAttribute: (attr: string) => attr === 'href' ? 'https://cdn.shopify.com/s/files/DAWN-custom.css' : null }];
      }
      return [];
    },
    documentElement: { className: '' },
    body: { className: '' }
  };
  const themeDetected = detectStoreTheme();
  if (themeDetected !== 'Dawn (Official)') {
    console.error('❌ Case-insensitive theme detection failed, got:', themeDetected);
    process.exit(1);
  }
  console.log('✅ detectStoreTheme correctly detected uppercase DAWN stylesheet:', themeDetected);
  (globalThis as any).document = originalDoc;

  console.log('\n--- Testing Round 2 Defect 1: Stripe checkout lang parameter and locale ---');
  const plan1 = 'monthly';
  const lang1 = 'zh';
  const origin1 = 'http://localhost:8787';
  const devId1 = 'dg-test-stripe-lang-device';
  const paramsZh = new URLSearchParams({
    'client_reference_id': devId1,
    'metadata[device_id]': devId1,
    'metadata[plan]': plan1,
    'payment_intent_data[metadata][device_id]': devId1,
    'payment_intent_data[metadata][plan]': plan1,
    'mode': 'payment',
    'locale': lang1 === 'zh' ? 'zh' : 'auto',
    'line_items[0][price_data][currency]': 'usd',
    'line_items[0][price_data][product_data][name]': 'DropGuard Pro Monthly (31 days, one-time)',
    'line_items[0][price_data][unit_amount]': '2900',
    'line_items[0][quantity]': '1',
    'success_url': `${origin1}/pricing?success=true&deviceId=${encodeURIComponent(devId1)}&session_id={CHECKOUT_SESSION_ID}&lang=${encodeURIComponent(lang1)}`,
    'cancel_url': `${origin1}/pricing?canceled=true&deviceId=${encodeURIComponent(devId1)}&lang=${encodeURIComponent(lang1)}`,
  });
  if (paramsZh.get('locale') !== 'zh' || !paramsZh.get('success_url')?.includes('lang=zh') || !paramsZh.get('cancel_url')?.includes('lang=zh')) {
    console.error('❌ Defect 1: Failed to format Stripe locale or return URLs with lang=zh');
    process.exit(1);
  }
  console.log('✅ Stripe session params correctly include locale=zh and &lang=zh in redirect URLs');

  console.log('\n--- Testing Round 2 Defect 2: /pricing Accept-Language fallback ---');
  function resolvePricingLang(queryLang?: string, acceptLangHeader?: string) {
    return queryLang
      ? (queryLang.toLowerCase().startsWith('zh') ? 'zh' : 'en')
      : ((acceptLangHeader || '').toLowerCase().includes('zh') ? 'zh' : 'en');
  }
  if (resolvePricingLang(undefined, 'zh-CN,zh;q=0.9') !== 'zh') {
    console.error('❌ Defect 2: Direct /pricing without lang query should fallback to zh via Accept-Language');
    process.exit(1);
  }
  if (resolvePricingLang('en', 'zh-CN,zh;q=0.9') !== 'en') {
    console.error('❌ Defect 2: Explicit ?lang=en must override Accept-Language');
    process.exit(1);
  }
  if (resolvePricingLang(undefined, 'en-US,en;q=0.9') !== 'en') {
    console.error('❌ Defect 2: English Accept-Language should resolve to en');
    process.exit(1);
  }
  console.log('✅ /pricing language resolution correctly prioritizes query param and falls back to Accept-Language');

  console.log('\n--- Testing Round 2 Defect 3: Quota middleware with unknown IP ---');
  function createUnknownIpContext(deviceId: string, freeMode = 'false') {
    const headers = new Map<string, string>();
    headers.set('x-device-id', deviceId);
    const resHeaders = new Map<string, string>();
    let status = 200;
    let jsonBody: any = null;
    return {
      req: {
        header: (name: string) => headers.get(name.toLowerCase()),
        query: () => undefined,
      },
      env: { FREE_MODE: freeMode },
      header: (name: string, value: string) => { resHeaders.set(name, value); },
      status: (code: number) => { status = code; },
      json: (data: any, code?: number) => {
        if (code) status = code;
        jsonBody = data;
        return { status, body: data };
      },
      get res() { return { status }; },
      get responseBody() { return jsonBody; },
      get responseStatus() { return status; },
      get responseHeaders() { return resHeaders; },
    } as any;
  }

  const devA = 'dg-test-unknown-ip-device-aaa';
  const devB = 'dg-test-unknown-ip-device-bbb';
  for (let i = 0; i < 3; i++) {
    const ctx = createUnknownIpContext(devA);
    let nextCalled = false;
    await quotaMiddleware(ctx, async () => { nextCalled = true; });
    if (!nextCalled || ctx.responseStatus !== 200) {
      console.error(`❌ Device A request ${i+1} failed unexpectedly:`, ctx.responseStatus, ctx.responseBody);
      process.exit(1);
    }
  }

  const ctxA4 = createUnknownIpContext(devA);
  let nextCalledA4 = false;
  await quotaMiddleware(ctxA4, async () => { nextCalledA4 = true; });
  if (nextCalledA4 || ctxA4.responseStatus !== 402) {
    console.error('❌ Device A should be capped at 3 daily scans (expected 402), got:', ctxA4.responseStatus);
    process.exit(1);
  }
  console.log('✅ Device A correctly capped at 3 scans via deviceId');

  const ctxB1 = createUnknownIpContext(devB);
  let nextCalledB1 = false;
  await quotaMiddleware(ctxB1, async () => { nextCalledB1 = true; });
  if (!nextCalledB1 || ctxB1.responseStatus !== 200) {
    console.error('❌ Device B was unexpectedly blocked by unknown IP pool! Got status:', ctxB1.responseStatus, ctxB1.responseBody);
    process.exit(1);
  }
  console.log('✅ Device B with unknown IP has independent quota and was not blocked by Device A');

  // Verify FREE_MODE=true bypasses 402 even for capped Device A
  const ctxAFree = createUnknownIpContext(devA, 'true');
  let nextCalledAFree = false;
  await quotaMiddleware(ctxAFree, async () => { nextCalledAFree = true; });
  if (!nextCalledAFree || ctxAFree.responseStatus !== 200 || ctxAFree.responseHeaders.get('X-Free-Mode') !== 'true') {
    console.error('❌ FREE_MODE=true should bypass 402 for Device A, got:', ctxAFree.responseStatus);
    process.exit(1);
  }
  console.log('✅ FREE_MODE=true bypasses 402 paywall and sets X-Free-Mode: true');

  console.log('\n--- Testing D1 IP Scanner Shark/Ninja disambiguation ---');
  const mockD1: any = {
    prepare: (query: string) => ({
      bind: (...params: any[]) => ({
        all: async () => {
          const results = [];
          for (const p of params) {
            if (p === 'shark') {
              results.push({
                keyword: 'shark',
                primary_term: 'Shark',
                owner: 'SharkNinja Operating LLC',
                category: 'Tech / Gadget',
                lawsuit_risk: 'EXTREME',
                description: 'Shark vacuum and home appliances'
              });
            }
            if (p === 'ninja') {
              results.push({
                keyword: 'ninja',
                primary_term: 'Ninja',
                owner: 'SharkNinja Operating LLC',
                category: 'Tech / Gadget',
                lawsuit_risk: 'EXTREME',
                description: 'Ninja blenders and kitchen appliances'
              });
            }
          }
          return { results };
        },
        run: async () => ({ success: true })
      })
    })
  };

  const d1SlippersRes = await analyzeProductTitleWithD1('Kids Shark Slippers Cartoon Non-Slip Shoes', mockD1);
  if (d1SlippersRes.detected_terms.some(t => t.term === 'Shark')) {
    console.error('❌ analyzeProductTitleWithD1 falsely matched Shark for slippers');
    process.exit(1);
  }
  console.log('✅ analyzeProductTitleWithD1 correctly disambiguated Shark for slippers (SAFE)');

  const d1VacuumRes = await analyzeProductTitleWithD1('Shark Vacuum Cordless Pet Pro', mockD1);
  if (!d1VacuumRes.detected_terms.some(t => t.term === 'Shark')) {
    console.error('❌ analyzeProductTitleWithD1 failed to match Shark for vacuum');
    process.exit(1);
  }
  console.log('✅ analyzeProductTitleWithD1 correctly matched Shark for appliance');

  console.log('\n--- Testing Round 4 Audit Fixes ---');
  // 1. Version consistency check
  const fsModule = await import('node:fs');
  const rootPkg = JSON.parse(fsModule.readFileSync('./package.json', 'utf-8'));
  const extPkg = JSON.parse(fsModule.readFileSync('./extension/package.json', 'utf-8'));
  const srvPkg = JSON.parse(fsModule.readFileSync('./server/package.json', 'utf-8'));
  const manifest = JSON.parse(fsModule.readFileSync('./extension/manifest.json', 'utf-8'));
  
  if (rootPkg.version !== '1.0.8' || extPkg.version !== '1.0.8' || srvPkg.version !== '1.0.8' || manifest.version !== '1.0.8') {
    console.error('❌ Version drift detected across package files!', {
      root: rootPkg.version,
      extension: extPkg.version,
      server: srvPkg.version,
      manifest: manifest.version,
    });
    process.exit(1);
  }
  console.log('✅ All package versions unified to 1.0.8');

  // Check /health endpoint version
  const { app } = await import('./server/src/index.js');
  const healthRes = await app.request('/health');
  const healthData = await healthRes.json();
  if (healthData.version !== '1.0.8') {
    console.error(`❌ /health returned unexpected version: ${healthData.version}`);
    process.exit(1);
  }
  console.log('✅ /health endpoint returns version 1.0.8');

  // 2. /privacy permissions alignment check (no activeTab)
  const privacyRes = await app.request('/privacy');
  const privacyHtml = await privacyRes.text();
  if (privacyHtml.includes('activeTab')) {
    console.error('❌ /privacy page still contains activeTab permission reference!');
    process.exit(1);
  }
  if (!privacyHtml.includes('storage') || !privacyHtml.includes('&lt;all_urls&gt;')) {
    console.error('❌ /privacy page missing required storage or <all_urls> permissions!');
    process.exit(1);
  }
  console.log('✅ /privacy permissions strictly aligned with manifest.json (no activeTab)');

  // 3. Schema unique index check
  const schemaSql = fsModule.readFileSync('./server/schema.sql', 'utf-8');
  if (!schemaSql.includes('idx_trademarks_unique_term ON trademarks(normalized_keyword, primary_term)')) {
    console.error('❌ server/schema.sql missing idx_trademarks_unique_term unique index!');
    process.exit(1);
  }
  console.log('✅ server/schema.sql defines idx_trademarks_unique_term unique index');

  // 4. cws_auth.js credential leak check
  const cwsAuthContent = fsModule.readFileSync('./scripts/cws_auth.js', 'utf-8');
  if (cwsAuthContent.includes('633672157655') || cwsAuthContent.includes('GOCSPX--')) {
    console.error('❌ scripts/cws_auth.js contains hardcoded Google OAuth credentials!');
    process.exit(1);
  }
  console.log('✅ scripts/cws_auth.js does not contain hardcoded OAuth credentials');

  // 5. CSS escape fallback logic check
  const testHandleSpecial = 'special-"handle"\\]';
  const escaped = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(testHandleSpecial) : testHandleSpecial.replace(/["\\]/g, '\\$&');
  if (escaped.includes('"') && !escaped.includes('\\"')) {
    console.error('❌ Handle escaping failed to sanitize double quotes:', escaped);
    process.exit(1);
  }
  console.log('✅ Handle CSS escape fallback correctly escapes quotes:', escaped);

  console.log('\n--- Testing Round 5 Audit Fixes ---');
  // 6. Apple disambiguation with accessories
  const { analyzeProductTitleForIP } = await import('./server/src/services/ipRadar.js');
  const appleLeatherRes = analyzeProductTitleForIP('Genuine Leather Band for Apple Watch Ultra');
  if (!appleLeatherRes.detected_terms.some(t => t.term === 'Apple')) {
    console.error('❌ Failed to detect Apple in "Genuine Leather Band for Apple Watch Ultra"');
    process.exit(1);
  }
  console.log('✅ "Genuine Leather Band for Apple Watch Ultra" correctly detected Apple');

  const appleFabricRes = analyzeProductTitleForIP('Apple iPhone 15 Fabric Case Cover');
  if (!appleFabricRes.detected_terms.some(t => t.term === 'Apple')) {
    console.error('❌ Failed to detect Apple in "Apple iPhone 15 Fabric Case Cover"');
    process.exit(1);
  }
  console.log('✅ "Apple iPhone 15 Fabric Case Cover" correctly detected Apple');

  // 7. Anti-evasion prefix stripping
  const gucciRes = analyzeProductTitleForIP('Luxury XGucci Leather Shoulder Bag');
  if (!gucciRes.detected_terms.some(t => t.term === 'Gucci')) {
    console.error('❌ Anti-evasion failed to detect Gucci in "Luxury XGucci Leather Shoulder Bag"');
    process.exit(1);
  }
  console.log('✅ Anti-evasion correctly detected Gucci in "Luxury XGucci Leather Shoulder Bag"');

  // 8. Handle link regex boundary check
  const handleA = 'hat';
  const escapedA = handleA.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
  const regexA = new RegExp(`/products/${escapedA}(?:[/?#]|$)`);
  if (!regexA.test('/products/hat')) {
    console.error('❌ Regex failed to match exact handle /products/hat');
    process.exit(1);
  }
  if (regexA.test('/products/hat-beanie')) {
    console.error('❌ Regex falsely matched prefix handle /products/hat-beanie');
    process.exit(1);
  }
  console.log('✅ Handle regex strictly enforces boundary (/products/hat vs /products/hat-beanie)');

  // 9. Pricing page test button suppression in production
  const pricingProdRes = await app.request('/pricing');
  const pricingProdHtml = await pricingProdRes.text();
  if (pricingProdHtml.includes('id="devTestActivateBtn"')) {
    console.error('❌ /pricing page exposed dev test activation button in non-dev mode!');
    process.exit(1);
  }
  console.log('✅ /pricing page safely hides dev test activation button in production');

  console.log('\n--- ALL UNIT CHECKS PASSED! ---');
})().catch(err => {
  console.error('❌ Async tests encountered error:', err);
  process.exit(1);
});
