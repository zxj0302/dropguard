import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import os from 'node:os';
import vm from 'node:vm';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createRequire } from 'node:module';
import app from '../server/src/app.js';
import { TRADEMARK_BLACKLIST } from '../server/src/data/trademarkBlacklist.js';

const require = createRequire(import.meta.url);
const execFileAsync = promisify(execFile);
const ROOT = path.resolve(process.cwd());

// ---------------------------------------------------------------------------
// M1: Release Script Behavioral Verification (cws_auth.js & cws_deploy.js)
// ---------------------------------------------------------------------------

test('M1: cws_auth.js enforces OAuth state CSRF, prevents reflected XSS, and writes 0600 credentials', async () => {
  const cwsAuth = require(path.join(ROOT, 'scripts/cws_auth.js'));
  const expectedState = cwsAuth.generateOAuthState();
  assert.match(expectedState, /^[a-f0-9]{32}$/);

  const authUrl = new URL(cwsAuth.buildAuthUrl('test-client-id', expectedState));
  assert.equal(authUrl.searchParams.get('state'), expectedState);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dg-cws-auth-'));
  const credPath = path.join(tmpDir, '.cws_credentials.json');

  const handler = cwsAuth.createAuthRequestHandler({
    clientId: 'test-client-id',
    clientSecret: 'test-client-secret',
    expectedState,
    credPath,
    port: 0,
    exchangeFn: async (code: string) => ({ refresh_token: `rt-${code}` }),
  });

  const server = http.createServer(handler);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const addr = server.address() as { port: number };
  const base = `http://127.0.0.1:${addr.port}`;

  try {
    // 1. Missing state -> 400
    const missingStateRes = await fetch(`${base}/oauth2callback?code=abc`);
    assert.equal(missingStateRes.status, 400);

    // 2. Mismatched state -> 400
    const badStateRes = await fetch(`${base}/oauth2callback?code=abc&state=wrongstate`);
    assert.equal(badStateRes.status, 400);

    // 3. XSS payload in error parameter with valid state -> text/plain (never text/html)
    const xssPayload = '<script>alert(1)</script>';
    const errRes = await fetch(
      `${base}/oauth2callback?state=${encodeURIComponent(expectedState)}&error=${encodeURIComponent(xssPayload)}`
    );
    assert.equal(errRes.status, 400);
    assert.ok((errRes.headers.get('content-type') || '').startsWith('text/plain'));

    // 4. Valid state & code -> 200 and writes 0600 credentials
    const okRes = await fetch(`${base}/oauth2callback?state=${encodeURIComponent(expectedState)}&code=goodcode`);
    assert.equal(okRes.status, 200);
    assert.ok(fs.existsSync(credPath));
    const stat = fs.statSync(credPath);
    assert.equal(stat.mode & 0o777, 0o600);
    const saved = JSON.parse(fs.readFileSync(credPath, 'utf8'));
    assert.equal(saved.refresh_token, 'rt-goodcode');
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('M1: cws_deploy.js exits non-zero on publish error and invalid CLI arguments', async () => {
  const cwsDeploy = require(path.join(ROOT, 'scripts/cws_deploy.js'));
  const validExtId = 'beonhmmcnpplhahoicndfabcimbbmjkm';

  // Mock https.request returning non-OK publish status
  const mockFailedRequest = (statusCode: number, bodyObj: unknown) => {
    return (_opts: unknown, cb: (res: any) => void) => {
      const listeners: Record<string, Function[]> = {};
      return {
        on: (ev: string, fn: Function) => {
          (listeners[ev] ||= []).push(fn);
        },
        end: () => {
          const resListeners: Record<string, Function[]> = {};
          const res = {
            statusCode,
            on: (ev: string, fn: Function) => {
              (resListeners[ev] ||= []).push(fn);
            },
          };
          cb(res);
          for (const fn of resListeners['data'] || []) fn(Buffer.from(JSON.stringify(bodyObj)));
          for (const fn of resListeners['end'] || []) fn();
        },
      };
    };
  };

  await assert.rejects(
    () => cwsDeploy.publishItem(validExtId, 'tok', 'default', mockFailedRequest(200, { status: ['ITEM_NOT_UPDATABLE'] })),
    /发布未成功/
  );
  await assert.rejects(
    () => cwsDeploy.publishItem(validExtId, 'tok', 'default', mockFailedRequest(400, { error: { message: 'Bad publish' } })),
    /发布失败 \(HTTP 400\)/
  );

  // Subprocess CLI exit code != 0 on unknown command
  await assert.rejects(
    () => execFileAsync('node', [path.join(ROOT, 'scripts/cws_deploy.js'), 'unknown_cmd']),
    (err: any) => err && err.code === 1
  );

  // Subprocess CLI exit code != 0 on invalid extension ID
  await assert.rejects(
    () => execFileAsync('node', [path.join(ROOT, 'scripts/cws_deploy.js'), 'status', 'invalid-id']),
    (err: any) => err && err.code === 1
  );
});

// ---------------------------------------------------------------------------
// M2: Concurrent Race & Node source-finder Acceptance Checks
// ---------------------------------------------------------------------------

test('M2: Concurrent race test enforces exact 3/day cap without TOCTOU over-admission', async () => {
  for (let round = 0; round < 3; round++) {
    const devId = `dg-race-check-${Date.now()}-${round}`;
    const env = { FREE_MODE: 'false' };
    const responses = await Promise.all(
      Array.from({ length: 10 }, (_, idx) =>
        app.request(
          '/api/v1/ip-check',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Device-Id': devId,
              'CF-Connecting-IP': `198.51.100.${100 + round}`,
            },
            body: JSON.stringify({ product_title: `Organic Fresh Apple Cider ${idx}` }),
          },
          env
        )
      )
    );
    const statuses = responses.map((r) => r.status);
    assert.equal(statuses.filter((s) => s === 200).length, 3, `Round ${round} must allow strictly 3 requests`);
    assert.equal(statuses.filter((s) => s === 402).length, 7, `Round ${round} must reject 7 requests with 402`);
  }
});

test('M2: POST /api/v1/source-finder succeeds with 200 in Node app.request() for non-USD currencies', async () => {
  const res = await app.request(
    '/api/v1/source-finder',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        product_title: 'Minimalist Ceramic Desk Lamp',
        retail_price: 5980,
        currency: 'JPY',
      }),
    },
    { FREE_MODE: 'true' }
  );
  assert.equal(res.status, 200);
  const body = (await res.json()) as any;
  assert.equal(body.profit_estimate.currency, 'JPY');
  assert.ok(body.profit_estimate.estimated_gross_margin_percentage > 40);
  assert.ok(body.direct_sourcing_links.alibaba1688.includes('1688.com'));
});

// ---------------------------------------------------------------------------
// M4: Static Website, SEO/GEO, Headers & Interactive Web Tools Verification
// ---------------------------------------------------------------------------

test('M4: docs/ artifacts, PNG dimensions, canonical, OG/Twitter, JSON-LD @graph & zero banned claims', () => {
  const docsDir = path.join(ROOT, 'docs');
  const requiredFiles = [
    'index.html',
    'trademark-checker/index.html',
    'margin-calculator/index.html',
    'privacy/index.html',
    'terms/index.html',
    '404.html',
    'robots.txt',
    'sitemap.xml',
    'llms.txt',
    '_headers',
    'assets/styles.css',
    'assets/tools.js',
    'assets/og-image.png',
  ];
  for (const rel of requiredFiles) {
    assert.ok(fs.existsSync(path.join(docsDir, rel)), `Missing docs/${rel}`);
  }

  // Verify og-image.png is valid 1200x630 PNG
  const ogBuf = fs.readFileSync(path.join(docsDir, 'assets/og-image.png'));
  assert.equal(ogBuf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  const width = ogBuf.readUInt32BE(16);
  const height = ogBuf.readUInt32BE(20);
  assert.equal(width, 1200);
  assert.equal(height, 630);

  // Verify HTML pages SEO/GEO & asset hygiene
  const pageCanonicals: Array<[string, string | null]> = [
    ['index.html', 'https://dropguard.pages.dev/'],
    ['trademark-checker/index.html', 'https://dropguard.pages.dev/trademark-checker/'],
    ['margin-calculator/index.html', 'https://dropguard.pages.dev/margin-calculator/'],
    ['privacy/index.html', 'https://dropguard.pages.dev/privacy/'],
    ['terms/index.html', 'https://dropguard.pages.dev/terms/'],
    ['404.html', null],
  ];

  for (const [rel, expectedCanonical] of pageCanonicals) {
    const html = fs.readFileSync(path.join(docsDir, rel), 'utf8');
    assert.ok(!html.includes('cdn.tailwindcss.com'), `${rel} must not reference cdn.tailwindcss.com`);
    assert.ok(!/35\+|installed apps|法务咨询|support@dropguard\.io|aggregateRating/i.test(html), `${rel} contains banned text`);
    assert.ok(html.includes('href="/assets/styles.css"'), `${rel} must use root-relative /assets/styles.css`);

    const titleMatch = html.match(/<title>([^<]+)<\/title>/);
    assert.ok(titleMatch && titleMatch[1].length <= 65, `${rel} <title> too long or missing`);

    const descMatch = html.match(/<meta name="description" content="([^"]+)"/);
    assert.ok(descMatch && descMatch[1].length <= 160, `${rel} meta description too long or missing`);

    if (expectedCanonical) {
      assert.ok(html.includes(`<link rel="canonical" href="${expectedCanonical}">`), `${rel} missing self canonical`);
      assert.ok(html.includes('<meta property="og:image" content="https://dropguard.pages.dev/assets/og-image.png">'));
      assert.ok(html.includes('<meta name="twitter:card" content="summary_large_image">'));
    }
  }

  // Verify JSON-LD @graph on index.html
  const indexHtml = fs.readFileSync(path.join(docsDir, 'index.html'), 'utf8');
  const ldMatch = indexHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(ldMatch, 'docs/index.html must contain JSON-LD script');
  const ld = JSON.parse(ldMatch![1]);
  assert.ok(Array.isArray(ld['@graph']));
  const types = new Set(ld['@graph'].map((n: any) => n['@type']));
  for (const reqType of ['Organization', 'WebSite', 'WebPage', 'SoftwareApplication', 'VideoObject', 'FAQPage']) {
    assert.ok(types.has(reqType), `JSON-LD @graph missing ${reqType}`);
  }
  const software = ld['@graph'].find((n: any) => n['@type'] === 'SoftwareApplication');
  assert.equal(software.offers.price, '0');
  assert.equal(software.aggregateRating, undefined);
  const video = ld['@graph'].find((n: any) => n['@type'] === 'VideoObject');
  assert.ok(String(video.embedUrl).includes('youtube-nocookie.com/embed/tjzyUp2-X0E'));

  // Verify Turnstile slot exists on index.html & trademark-checker/index.html
  for (const rel of ['index.html', 'trademark-checker/index.html']) {
    const html = fs.readFileSync(path.join(docsDir, rel), 'utf8');
    assert.ok(html.includes('id="turnstile-slot"'), `${rel} missing #turnstile-slot`);
    assert.ok(html.includes('data-turnstile-sitekey=""'), `${rel} missing data-turnstile-sitekey`);
  }
});

test('M4: Ephemeral static server serves docs/ with _headers content-types and 404 on unknown routes', async () => {
  const docsDir = path.join(ROOT, 'docs');
  const headersContent = fs.readFileSync(path.join(docsDir, '_headers'), 'utf8');
  assert.ok(headersContent.includes('Strict-Transport-Security: max-age=31536000; includeSubDomains; preload'));
  assert.ok(headersContent.includes('/llms.txt'));
  assert.ok(headersContent.includes('Content-Type: text/plain; charset=utf-8'));

  const server = http.createServer((req, res) => {
    const reqPath = (req.url || '/').split('?')[0];
    let filePath = path.join(docsDir, reqPath === '/' ? 'index.html' : reqPath);
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }
    if (!fs.existsSync(filePath) || !filePath.startsWith(docsDir)) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(fs.readFileSync(path.join(docsDir, '404.html')));
      return;
    }
    const ext = path.extname(filePath);
    const ct =
      ext === '.html'
        ? 'text/html; charset=utf-8'
        : ext === '.txt'
          ? 'text/plain; charset=utf-8'
          : ext === '.xml'
            ? 'application/xml; charset=utf-8'
            : ext === '.css'
              ? 'text/css; charset=utf-8'
              : ext === '.js'
                ? 'application/javascript; charset=utf-8'
                : ext === '.png'
                  ? 'image/png'
                  : 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': ct });
    res.end(fs.readFileSync(filePath));
  });

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const { port } = server.address() as { port: number };
  const base = `http://127.0.0.1:${port}`;

  try {
    for (const p of ['/', '/trademark-checker/', '/margin-calculator/', '/privacy/', '/terms/']) {
      const r = await fetch(`${base}${p}`);
      assert.equal(r.status, 200, `${p} must return 200`);
      assert.ok((r.headers.get('content-type') || '').includes('text/html'));
    }

    const robots = await fetch(`${base}/robots.txt`);
    assert.equal(robots.status, 200);
    assert.equal(robots.headers.get('content-type'), 'text/plain; charset=utf-8');
    const robotsText = await robots.text();
    assert.ok(robotsText.includes('OAI-SearchBot') && robotsText.includes('Sitemap: https://dropguard.pages.dev/sitemap.xml'));

    const llms = await fetch(`${base}/llms.txt`);
    assert.equal(llms.status, 200);
    assert.equal(llms.headers.get('content-type'), 'text/plain; charset=utf-8');
    assert.ok((await llms.text()).includes('# DropGuard'));

    const sitemap = await fetch(`${base}/sitemap.xml`);
    assert.equal(sitemap.status, 200);
    assert.equal(sitemap.headers.get('content-type'), 'application/xml; charset=utf-8');
    assert.ok((await sitemap.text()).includes('<loc>https://dropguard.pages.dev/trademark-checker/</loc>'));

    const missing = await fetch(`${base}/nonexistent-route`);
    assert.equal(missing.status, 404);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test('M4: docs/assets/tools.js Trademark/TRO Checker, 1688 Margin Calculator & Turnstile slot work end-to-end', async () => {
  // Start real Node HTTP bridge backed by Hono app.request()
  const apiServer = http.createServer(async (req, res) => {
    const chunks: Buffer[] = [];
    for await (const c of req) chunks.push(c as Buffer);
    const body = Buffer.concat(chunks);
    const url = `http://127.0.0.1${req.url || '/'}`;
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) {
      if (typeof v === 'string') headers.set(k, v);
    }
    const apiRes = await app.request(
      url,
      {
        method: req.method,
        headers,
        body: req.method === 'GET' || req.method === 'HEAD' ? undefined : body,
      },
      { FREE_MODE: 'true' }
    );
    const resHeaders: Record<string, string> = {};
    apiRes.headers.forEach((v, k) => {
      resHeaders[k] = v;
    });
    res.writeHead(apiRes.status, resHeaders);
    res.end(Buffer.from(await apiRes.arrayBuffer()));
  });

  await new Promise<void>((resolve) => apiServer.listen(0, '127.0.0.1', () => resolve()));
  const { port } = apiServer.address() as { port: number };
  const apiBase = `http://127.0.0.1:${port}`;

  try {
    // Minimal DOM harness for docs/assets/tools.js
    const elements = new Map<string, any>();
    const makeEl = (tag: string, id?: string, attrs: Record<string, string> = {}) => {
      const listeners: Record<string, Function[]> = {};
      const children: any[] = [];
      const elObj: any = {
        tagName: tag.toUpperCase(),
        id: id || '',
        value: '',
        href: '',
        disabled: false,
        textContent: '',
        className: '',
        attributes: { ...attrs },
        children,
        classList: {
          add: () => {},
          remove: () => {},
        },
        set innerHTML(_v: string) {
          children.length = 0;
        },
        get innerHTML() {
          return children.map((c) => c.textContent || '').join('\n');
        },
        getAttribute: (k: string) => elObj.attributes[k] ?? null,
        setAttribute: (k: string, v: string) => {
          elObj.attributes[k] = String(v);
        },
        appendChild: (c: any) => {
          children.push(c);
          return c;
        },
        addEventListener: (ev: string, fn: Function) => {
          (listeners[ev] ||= []).push(fn);
        },
        dispatchEvent: async (ev: any) => {
          for (const fn of listeners[ev.type] || []) {
            await fn(ev);
          }
        },
      };
      // Collect textContent across appended children
      Object.defineProperty(elObj, 'deepText', {
        get() {
          return [elObj.textContent, ...children.map((c) => c.deepText)].filter(Boolean).join(' ');
        },
      });
      if (id) elements.set(id, elObj);
      return elObj;
    };

    const form = makeEl('form', 'ip-check-form');
    const ipInput = makeEl('input', 'ip-title-input');
    const ipSubmit = makeEl('button', 'ip-submit-btn');
    const ipResult = makeEl('div', 'ip-result');
    const turnstileSlot = makeEl('div', 'turnstile-slot', { 'data-turnstile-sitekey': '' });

    const marginForm = makeEl('form', 'margin-calc-form');
    const marginTitle = makeEl('input', 'margin-title-input');
    marginTitle.value = 'Wireless Magnetic Car Charger';
    const marginPrice = makeEl('input', 'margin-price-input');
    marginPrice.value = '39.99';
    const marginCurrency = makeEl('select', 'margin-currency-select');
    marginCurrency.value = 'USD';

    const marginCostRange = makeEl('div', 'margin-cost-range');
    const marginShipping = makeEl('div', 'margin-shipping');
    const marginProfit = makeEl('div', 'margin-profit');
    const marginPct = makeEl('div', 'margin-pct');
    const marginCpa = makeEl('div', 'margin-cpa');
    const marginRoas = makeEl('div', 'margin-roas');
    const marginAdvice = makeEl('div', 'margin-advice');
    const marginKeywords = makeEl('strong', 'margin-keywords');
    const link1688 = makeEl('a', 'link-1688');
    const linkAli = makeEl('a', 'link-aliexpress');
    const linkTaobao = makeEl('a', 'link-taobao');

    const docListeners: Record<string, Function[]> = {};
    const storage = new Map<string, string>();
    const head = makeEl('head');

    const docObj: any = {
      head,
      documentElement: { getAttribute: () => null },
      getElementById: (id: string) => elements.get(id) || null,
      querySelectorAll: () => [],
      createElement: (tag: string) => makeEl(tag),
      addEventListener: (ev: string, fn: Function) => {
        (docListeners[ev] ||= []).push(fn);
      },
    };

    const winObj: any = {
      DROPGUARD_API_BASE: apiBase,
      crypto: globalThis.crypto,
      localStorage: {
        getItem: (k: string) => storage.get(k) ?? null,
        setItem: (k: string, v: string) => storage.set(k, v),
      },
    };

    const sandbox: any = {
      window: winObj,
      document: docObj,
      fetch: globalThis.fetch,
      URLSearchParams,
      encodeURIComponent,
      Number,
      String,
      Array,
      Set,
      Math,
      parseFloat,
    };
    winObj.window = winObj;

    const toolsCode = fs.readFileSync(path.join(ROOT, 'docs/assets/tools.js'), 'utf8');
    vm.runInNewContext(toolsCode, sandbox);

    // Trigger DOMContentLoaded
    for (const fn of docListeners['DOMContentLoaded'] || []) fn();

    // 1. Verify 1688 Margin Calculator initial USD & JPY update
    assert.ok(marginCostRange.textContent.includes('$'));
    assert.ok(marginCpa.textContent.includes('$'));
    assert.ok(link1688.href.includes('https://s.1688.com/selloffer/offer_search.htm?keywords='));
    assert.ok(linkAli.href.includes('https://www.aliexpress.com/wholesale?SearchText='));
    assert.ok(linkTaobao.href.includes('https://s.taobao.com/search?q='));

    marginTitle.value = 'Minimalist Ceramic Desk Lamp';
    marginPrice.value = '5980';
    marginCurrency.value = 'JPY';
    await marginCurrency.dispatchEvent({ type: 'change' });
    assert.ok(marginCostRange.textContent.includes('¥'), 'JPY cost range should format with ¥');
    assert.ok(marginCpa.textContent.includes('¥'), 'JPY break-even CPA should format with ¥');
    assert.ok(link1688.href.includes('Minimalist%20Ceramic%20Desk%20Lamp'));

    // 2. Verify Turnstile hook exists and loads api.js when sitekey rendered
    assert.equal(typeof winObj.dropguardTurnstile.getToken, 'function');
    assert.equal(typeof winObj.dropguardTurnstile.reset, 'function');
    assert.equal(typeof winObj.dropguardTurnstile.render, 'function');
    winObj.dropguardTurnstile.render('1x00000000000000000000AA');
    assert.equal(turnstileSlot.getAttribute('data-turnstile-sitekey'), '1x00000000000000000000AA');
    assert.ok(head.children.some((s: any) => String(s.src).includes('challenges.cloudflare.com/turnstile/v0/api.js')));

    // 3. Verify Trademark Checker against live Node API server
    ipInput.value = 'Kucci Bag';
    await form.dispatchEvent({ type: 'submit', preventDefault: () => {} });
    await new Promise((r) => setTimeout(r, 40));
    assert.ok(ipResult.deepText.includes('DANGER'), 'Kucci Bag should render DANGER');
    assert.ok(ipResult.deepText.includes('Gucci'), 'Kucci Bag should render Gucci entity');
    assert.ok(
      JSON.stringify(ipResult.children).includes('chromewebstore.google.com') ||
        ipResult.deepText.includes('Install Free Chrome Extension'),
      'Result card should include Chrome Extension CTA'
    );

    ipInput.value = 'Organic Fresh Apple Cider';
    await form.dispatchEvent({ type: 'submit', preventDefault: () => {} });
    await new Promise((r) => setTimeout(r, 40));
    assert.ok(ipResult.deepText.includes('SAFE'), 'Organic Fresh Apple Cider should render SAFE');
  } finally {
    await new Promise<void>((resolve) => apiServer.close(() => resolve()));
  }
});

// ---------------------------------------------------------------------------
// Phase 2 Acceptance Tests (SPEC §4.3 & §5: Bilingual EN/ZH, pSEO, Mobile Nav,
// Web Tools ?q= Auto-Scan, 19 Currencies, Offline Fallback & Positioning)
// ---------------------------------------------------------------------------

const EXPECTED_19_CURRENCIES = [
  'USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CNY', 'HKD', 'NZD', 'SGD',
  'CHF', 'SEK', 'NOK', 'DKK', 'INR', 'KRW', 'MXN', 'BRL', 'PLN',
] as const;

const EXPECTED_CWS_BASE = 'https://chromewebstore.google.com/detail/beonhmmcnpplhahoicndfabcimbbmjkm';

function walkHtmlFiles(dir: string, baseDir = dir): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkHtmlFiles(full, baseDir));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      results.push(path.relative(baseDir, full).split(path.sep).join('/'));
    }
  }
  return results.sort();
}

function htmlRelToUrlPath(rel: string): string {
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  return '/' + rel;
}

function urlPathToHtmlRel(urlPath: string): string {
  if (urlPath === '/') return 'index.html';
  const clean = urlPath.replace(/^\/+/, '');
  return clean.endsWith('/') ? `${clean}index.html` : clean;
}

function slugifyAscii(value: string): string {
  return value
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function createToolsDomHarness(opts: {
  lang?: string;
  search?: string;
  pathname?: string;
  sitekey?: string;
  apiBase?: string;
  fetchImpl?: typeof globalThis.fetch;
  loadTroFallback?: boolean;
}) {
  const elements = new Map<string, any>();
  const docListeners: Record<string, Function[]> = {};
  const storage = new Map<string, string>();
  const replaceStateCalls: Array<{ state: unknown; title: string; url: string }> = [];
  let copiedText = '';

  const makeClassList = (initial: string[] = []) => {
    const set = new Set<string>(initial);
    return {
      add: (...cls: string[]) => cls.forEach((c) => c && set.add(c)),
      remove: (...cls: string[]) => cls.forEach((c) => set.delete(c)),
      toggle: (c: string, force?: boolean) => {
        if (force === true) {
          set.add(c);
          return true;
        }
        if (force === false) {
          set.delete(c);
          return false;
        }
        if (set.has(c)) {
          set.delete(c);
          return false;
        }
        set.add(c);
        return true;
      },
      contains: (c: string) => set.has(c),
    };
  };

  const makeEl = (tag: string, id?: string, attrs: Record<string, string> = {}, initialClasses: string[] = []) => {
    const listeners: Record<string, Function[]> = {};
    const children: any[] = [];
    const elObj: any = {
      tagName: tag.toUpperCase(),
      id: id || '',
      value: '',
      href: '',
      disabled: false,
      textContent: '',
      className: initialClasses.join(' '),
      attributes: { ...attrs },
      children,
      classList: makeClassList(initialClasses),
      set innerHTML(_v: string) {
        children.length = 0;
      },
      get innerHTML() {
        return children.map((c) => c.textContent || '').join('\n');
      },
      getAttribute: (k: string) => (k in elObj.attributes ? elObj.attributes[k] : null),
      setAttribute: (k: string, v: string) => {
        elObj.attributes[k] = String(v);
      },
      appendChild: (c: any) => {
        children.push(c);
        return c;
      },
      addEventListener: (ev: string, fn: Function) => {
        (listeners[ev] ||= []).push(fn);
      },
      dispatchEvent: async (ev: any) => {
        for (const fn of listeners[ev.type] || []) {
          await fn(ev);
        }
      },
      click: async () => {
        await elObj.dispatchEvent({ type: 'click', preventDefault: () => {} });
      },
    };
    Object.defineProperty(elObj, 'deepText', {
      get() {
        return [elObj.textContent, ...children.map((c) => c.deepText)].filter(Boolean).join(' ');
      },
    });
    Object.defineProperty(elObj, 'allLinks', {
      get() {
        const links: any[] = [];
        if (elObj.tagName === 'A' && elObj.href) links.push(elObj);
        for (const c of children) links.push(...c.allLinks);
        return links;
      },
    });
    if (id) elements.set(id, elObj);
    return elObj;
  };

  // Navigation drawer elements
  const mobileMenuToggle = makeEl('button', 'mobile-menu-toggle', {
    'aria-expanded': 'false',
    'aria-controls': 'mobile-nav-drawer',
  });
  const mobileNavDrawer = makeEl('nav', 'mobile-nav-drawer', {}, ['hidden']);

  // Trademark checker elements
  const ipForm = makeEl('form', 'ip-check-form');
  const ipInput = makeEl('input', 'ip-title-input', { maxlength: '500' });
  const ipSubmit = makeEl('button', 'ip-submit-btn');
  ipSubmit.textContent = opts.lang?.startsWith('zh') ? '立即排查' : 'Check Risk';
  const ipResult = makeEl('div', 'ip-result', {}, ['hidden']);
  const turnstileSlot = makeEl('div', 'turnstile-slot', {
    'data-turnstile-sitekey': opts.sitekey ?? '',
  });

  // Margin calculator elements
  const marginForm = makeEl('form', 'margin-calc-form');
  const marginTitle = makeEl('input', 'margin-title-input');
  marginTitle.value = 'Wireless Magnetic Car Charger';
  const marginPrice = makeEl('input', 'margin-price-input');
  marginPrice.value = '39.99';
  const marginCurrency = makeEl('select', 'margin-currency-select');
  marginCurrency.value = 'USD';

  const marginCostRange = makeEl('div', 'margin-cost-range');
  const marginShipping = makeEl('div', 'margin-shipping');
  const marginProfit = makeEl('div', 'margin-profit');
  const marginPct = makeEl('div', 'margin-pct');
  const marginCpa = makeEl('div', 'margin-cpa');
  const marginRoas = makeEl('div', 'margin-roas');
  const marginAdvice = makeEl('div', 'margin-advice');
  const marginKeywords = makeEl('strong', 'margin-keywords');
  const link1688 = makeEl('a', 'link-1688');
  const linkAli = makeEl('a', 'link-aliexpress');
  const linkTaobao = makeEl('a', 'link-taobao');
  const checkTrademarkLink = makeEl('a', 'margin-check-trademark-link');

  const head = makeEl('head');
  const langVal = opts.lang ?? 'en';
  const docObj: any = {
    head,
    documentElement: {
      lang: langVal,
      getAttribute: (k: string) => (k === 'lang' ? langVal : null),
    },
    getElementById: (id: string) => elements.get(id) || null,
    querySelectorAll: () => [],
    createElement: (tag: string) => makeEl(tag),
    addEventListener: (ev: string, fn: Function) => {
      (docListeners[ev] ||= []).push(fn);
    },
  };

  let turnstileOpts: any = null;
  const winObj: any = {
    DROPGUARD_API_BASE: opts.apiBase || 'https://dropguard-api.dropguard.workers.dev',
    location: {
      origin: 'https://dropguard.pages.dev',
      pathname: opts.pathname ?? '/trademark-checker/',
      search: opts.search ?? '',
      href: `https://dropguard.pages.dev${opts.pathname ?? '/trademark-checker/'}${opts.search ?? ''}`,
    },
    history: {
      replaceState: (state: unknown, title: string, url: string) => {
        replaceStateCalls.push({ state, title, url });
      },
    },
    crypto: globalThis.crypto,
    localStorage: {
      getItem: (k: string) => storage.get(k) ?? null,
      setItem: (k: string, v: string) => storage.set(k, v),
    },
    turnstile: {
      render: (_slot: any, cfg: any) => {
        turnstileOpts = cfg;
        return 'widget-1';
      },
      reset: () => {},
    },
  };

  const sandbox: any = {
    window: winObj,
    document: docObj,
    navigator: {
      clipboard: {
        writeText: async (txt: string) => {
          copiedText = txt;
        },
      },
    },
    fetch: opts.fetchImpl || globalThis.fetch,
    URLSearchParams,
    encodeURIComponent,
    decodeURIComponent,
    Number,
    String,
    Array,
    Set,
    Map,
    Math,
    RegExp,
    JSON,
    Object,
    parseFloat,
    setTimeout,
    clearTimeout,
  };
  winObj.window = winObj;

  if (opts.loadTroFallback) {
    const fallbackCode = fs.readFileSync(path.join(ROOT, 'docs/assets/tro-fallback.js'), 'utf8');
    vm.runInNewContext(fallbackCode, sandbox);
  }
  const toolsCode = fs.readFileSync(path.join(ROOT, 'docs/assets/tools.js'), 'utf8');
  vm.runInNewContext(toolsCode, sandbox);

  for (const fn of docListeners['DOMContentLoaded'] || []) fn();

  return {
    win: winObj,
    elements: {
      mobileMenuToggle,
      mobileNavDrawer,
      ipForm,
      ipInput,
      ipSubmit,
      ipResult,
      turnstileSlot,
      marginForm,
      marginTitle,
      marginPrice,
      marginCurrency,
      marginCostRange,
      marginShipping,
      marginProfit,
      marginPct,
      marginCpa,
      marginRoas,
      marginAdvice,
      marginKeywords,
      link1688,
      linkAli,
      linkTaobao,
      checkTrademarkLink,
    },
    replaceStateCalls,
    getCopiedText: () => copiedText,
    triggerTurnstileToken: (tok: string) => {
      if (winObj.__dropguardTurnstileOnload) winObj.__dropguardTurnstileOnload();
      if (turnstileOpts?.callback) turnstileOpts.callback(tok);
    },
  };
}

test('Phase 2: Bilingual EN/ZH mirror routes, reciprocal hreflang, SEO bounds, mobile nav, UTM links & positioning', () => {
  const docsDir = path.join(ROOT, 'docs');
  const htmlFiles = walkHtmlFiles(docsDir);
  assert.ok(htmlFiles.length > 50, 'docs/ should contain core, /zh/, and pSEO HTML pages');

  const requiredMirrorPaths = [
    '/',
    '/trademark-checker/',
    '/margin-calculator/',
    '/privacy/',
    '/terms/',
    '/guides/',
    '/tro-law-firms/',
  ];
  for (const enPath of requiredMirrorPaths) {
    const zhPath = enPath === '/' ? '/zh/' : `/zh${enPath}`;
    assert.ok(fs.existsSync(path.join(docsDir, urlPathToHtmlRel(enPath))), `Missing EN route ${enPath}`);
    assert.ok(fs.existsSync(path.join(docsDir, urlPathToHtmlRel(zhPath))), `Missing ZH mirror route ${zhPath}`);
  }

  for (const rel of htmlFiles) {
    const html = fs.readFileSync(path.join(docsDir, rel), 'utf8');
    const isZh = rel.startsWith('zh/');
    const is404 = rel === '404.html';

    // 1. SEO title & meta description length bounds
    const titleMatch = html.match(/<title>([^<]+)<\/title>/);
    assert.ok(titleMatch, `${rel} missing <title>`);
    assert.ok(
      titleMatch![1].length <= 65,
      `${rel} <title> length ${titleMatch![1].length} exceeds 65: ${titleMatch![1]}`
    );

    const descMatch = html.match(/<meta name="description" content="([^"]+)"/);
    assert.ok(descMatch, `${rel} missing <meta name="description">`);
    assert.ok(
      descMatch![1].length <= 160,
      `${rel} meta description length ${descMatch![1].length} exceeds 160`
    );

    // 2. Positioning: no "Shopify Spy" in primary <title> or <h1>
    assert.ok(!/shopify\s*spy/i.test(titleMatch![1]), `${rel} <title> must not lead with "Shopify Spy"`);
    const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
    if (h1Match) {
      const h1Text = h1Match[1].replace(/<[^>]+>/g, ' ').trim();
      assert.ok(!/shopify\s*spy/i.test(h1Text), `${rel} <h1> must not lead with "Shopify Spy": ${h1Text}`);
    }

    // 3. Zero banned claims / drift
    assert.ok(
      !/1,200\+\s*TRO|35\+|installed apps|support@dropguard\.io|aggregateRating|cdn\.tailwindcss\.com/i.test(html),
      `${rel} contains banned text or drift`
    );

    // 4. Not Legal Advice disclaimer
    if (isZh) {
      assert.ok(
        /非法律意见|Not Legal Advice/i.test(html),
        `${rel} missing Chinese/English Not Legal Advice disclaimer`
      );
      assert.ok(html.includes('<html lang="zh-Hans"'), `${rel} must use lang="zh-Hans"`);
    } else {
      assert.ok(/Not Legal Advice/i.test(html), `${rel} missing "Not Legal Advice" disclaimer`);
      assert.ok(html.includes('<html lang="en"'), `${rel} must use lang="en"`);
    }

    // 5. Mobile navigation toggle & >=44px tap targets + tools.js loaded everywhere
    assert.ok(html.includes('id="mobile-menu-toggle"'), `${rel} missing #mobile-menu-toggle`);
    assert.ok(html.includes('id="mobile-nav-drawer"'), `${rel} missing #mobile-nav-drawer`);
    assert.ok(html.includes('min-h-[44px]'), `${rel} missing >=44px tap target class`);
    assert.ok(html.includes('src="/assets/tools.js"'), `${rel} must load /assets/tools.js for mobile drawer`);

    // 6. All CWS links include required UTM parameters
    const cwsHrefRegex = new RegExp(`href="(${EXPECTED_CWS_BASE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^"]*)"`, 'g');
    let match: RegExpExecArray | null;
    while ((match = cwsHrefRegex.exec(html)) !== null) {
      const parsed = new URL(match[1].replace(/&amp;/g, '&'));
      assert.equal(parsed.searchParams.get('utm_source'), 'dropguard_web', `${rel} CWS link missing utm_source`);
      assert.ok(parsed.searchParams.get('utm_medium'), `${rel} CWS link missing utm_medium`);
      assert.ok(parsed.searchParams.get('utm_campaign'), `${rel} CWS link missing utm_campaign`);
    }

    // 7. Reciprocal hreflang on all canonical pages (non-404)
    if (!is404) {
      const urlPath = htmlRelToUrlPath(rel);
      const enPath = isZh ? urlPath.replace(/^\/zh(?=\/|$)/, '') || '/' : urlPath;
      const zhPath = isZh ? urlPath : enPath === '/' ? '/zh/' : `/zh${enPath}`;

      assert.ok(
        html.includes(`<link rel="alternate" hreflang="en" href="https://dropguard.pages.dev${enPath}">`),
        `${rel} missing hreflang="en" -> ${enPath}`
      );
      assert.ok(
        html.includes(`<link rel="alternate" hreflang="zh-Hans" href="https://dropguard.pages.dev${zhPath}">`),
        `${rel} missing hreflang="zh-Hans" -> ${zhPath}`
      );
      assert.ok(
        html.includes(`<link rel="alternate" hreflang="x-default" href="https://dropguard.pages.dev${enPath}">`),
        `${rel} missing hreflang="x-default" -> ${enPath}`
      );
      assert.ok(
        fs.existsSync(path.join(docsDir, urlPathToHtmlRel(enPath))),
        `${rel} EN hreflang target missing on disk: ${enPath}`
      );
      assert.ok(
        fs.existsSync(path.join(docsDir, urlPathToHtmlRel(zhPath))),
        `${rel} ZH hreflang target missing on disk: ${zhPath}`
      );
    }
  }
});

test('Phase 2: Workbench HTML inputs (500-char limit, $16.89 static CPA, 19 currencies, cross-link) & pSEO dataset integrity', () => {
  const docsDir = path.join(ROOT, 'docs');

  // 1. Checker pages: maxlength="500"
  for (const rel of ['index.html', 'trademark-checker/index.html', 'zh/index.html', 'zh/trademark-checker/index.html']) {
    const html = fs.readFileSync(path.join(docsDir, rel), 'utf8');
    assert.ok(html.includes('maxlength="500"'), `${rel} #ip-title-input must have maxlength="500"`);
    assert.ok(!html.includes('maxlength="300"'), `${rel} must not retain maxlength="300"`);
    assert.ok(html.includes('src="/assets/tro-fallback.js"'), `${rel} must include /assets/tro-fallback.js`);
  }

  // 2. Margin calculator pages: $16.89 static CPA placeholder, 19 currencies, #margin-check-trademark-link
  for (const rel of ['index.html', 'margin-calculator/index.html', 'zh/index.html', 'zh/margin-calculator/index.html']) {
    const html = fs.readFileSync(path.join(docsDir, rel), 'utf8');
    assert.ok(!html.includes('$16.90'), `${rel} must not contain stale $16.90 placeholder`);
    assert.ok(html.includes('$16.89'), `${rel} must contain corrected $16.89 placeholder`);
    assert.ok(html.includes('id="margin-check-trademark-link"'), `${rel} missing #margin-check-trademark-link`);
    for (const code of EXPECTED_19_CURRENCIES) {
      assert.ok(html.includes(`value="${code}"`), `${rel} currency select missing ${code}`);
    }
  }

  // 3. Law-firm pSEO: GBC, Keith, AMS, Sullivan ONLY (zero TME)
  for (const firmSlug of ['gbc', 'keith', 'ams', 'sullivan']) {
    assert.ok(fs.existsSync(path.join(docsDir, `tro-law-firms/${firmSlug}/index.html`)), `Missing EN ${firmSlug}`);
    assert.ok(fs.existsSync(path.join(docsDir, `zh/tro-law-firms/${firmSlug}/index.html`)), `Missing ZH ${firmSlug}`);
  }
  assert.ok(!fs.existsSync(path.join(docsDir, 'tro-law-firms/tme/index.html')), 'TME law-firm page must NOT exist');
  assert.ok(!fs.existsSync(path.join(docsDir, 'zh/tro-law-firms/tme/index.html')), 'ZH TME law-firm page must NOT exist');

  // 4. Category & platform guides (EN + ZH)
  const expectedGuideSlugs = [
    'character-entertainment',
    'tech-gadget',
    'fashion-footwear',
    'luxury-lifestyle',
    'utility-patent',
    'amazon-tro-trademark-guide',
    'etsy-trademark-compliance-guide',
    'tiktok-shop-ip-guide',
    'shopify-1688-sourcing-guide',
  ];
  for (const slug of expectedGuideSlugs) {
    assert.ok(fs.existsSync(path.join(docsDir, `guides/${slug}/index.html`)), `Missing EN guide ${slug}`);
    assert.ok(fs.existsSync(path.join(docsDir, `zh/guides/${slug}/index.html`)), `Missing ZH guide ${slug}`);
  }

  // 5. Verified EXTREME brand pSEO pages derived strictly from TRADEMARK_BLACKLIST
  const extremeEntries = TRADEMARK_BLACKLIST.filter((e) => e.lawsuitRisk === 'EXTREME');
  assert.ok(extremeEntries.length >= 150, 'Expected verified EXTREME entries in TRADEMARK_BLACKLIST');
  for (const sampleTerm of ['Disney', 'Marvel', 'Pokemon', 'Nike', 'Gucci', 'Apple', 'Crocs', 'Stanley Cup']) {
    const slug = slugifyAscii(sampleTerm);
    assert.ok(fs.existsSync(path.join(docsDir, `trademark/${slug}/index.html`)), `Missing EN brand page ${slug}`);
    assert.ok(fs.existsSync(path.join(docsDir, `zh/trademark/${slug}/index.html`)), `Missing ZH brand page ${slug}`);
    const brandHtml = fs.readFileSync(path.join(docsDir, `trademark/${slug}/index.html`), 'utf8');
    assert.ok(brandHtml.includes(`?q=${encodeURIComponent(sampleTerm)}`), `Brand page ${slug} must link to ?q=${sampleTerm}`);
  }

  // 6. sitemap.xml & llms.txt wiring
  const sitemap = fs.readFileSync(path.join(docsDir, 'sitemap.xml'), 'utf8');
  assert.ok(sitemap.includes('<loc>https://dropguard.pages.dev/zh/</loc>'));
  assert.ok(sitemap.includes('<loc>https://dropguard.pages.dev/tro-law-firms/gbc/</loc>'));
  assert.ok(sitemap.includes('<loc>https://dropguard.pages.dev/guides/amazon-tro-trademark-guide/</loc>'));
  assert.ok(sitemap.includes('<loc>https://dropguard.pages.dev/trademark/disney/</loc>'));
  assert.ok(!sitemap.includes('tro-law-firms/tme'), 'sitemap.xml must not reference TME');

  const llms = fs.readFileSync(path.join(docsDir, 'llms.txt'), 'utf8');
  assert.ok(llms.includes('/zh/'));
  assert.ok(llms.includes('/guides/'));
  assert.ok(llms.includes('/tro-law-firms/'));
  assert.ok(!/1,200\+\s*TRO/i.test(llms));
  assert.ok(!/shopify\s*spy/i.test(llms.split('\n')[0] || ''), 'llms.txt title must not lead with Shopify Spy');
});

test('Phase 2: tools.js mobile drawer toggle, ?q= auto-scan, Turnstile race guard, DANGER CTA & 403 TURNSTILE_FAILED', async () => {
  const apiCalls: Array<{ title: string; token?: string }> = [];
  const mockFetch = async (_url: any, init: any) => {
    const body = JSON.parse(String(init?.body || '{}'));
    apiCalls.push({ title: body.product_title, token: body.cf_turnstile_response });

    if (body.product_title === 'Trigger Turnstile Error') {
      return new Response(
        JSON.stringify({ error: 'TURNSTILE_FAILED', message: 'Verification failed' }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (/kucci/i.test(body.product_title)) {
      return new Response(
        JSON.stringify({
          risk_level: 'DANGER',
          risk_score: 95,
          summary: 'High risk match against Gucci.',
          detected_terms: [{ term: 'Gucci', owner: 'Guccio Gucci S.p.A.', category: 'Luxury & Lifestyle', lawsuit_risk: 'EXTREME', similarity: 0.9 }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ risk_level: 'SAFE', risk_score: 0, detected_terms: [] }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };

  // A. Mobile drawer toggle + immediate ?q= auto-scan (no sitekey) + DANGER CTA + share URL
  const immediateHarness = createToolsDomHarness({
    lang: 'en',
    pathname: '/trademark-checker/',
    search: '?q=Kucci%20Bag',
    sitekey: '',
    fetchImpl: mockFetch as any,
  });

  // Mobile toggle opens/closes drawer and flips aria-expanded
  assert.equal(immediateHarness.elements.mobileNavDrawer.classList.contains('hidden'), true);
  await immediateHarness.elements.mobileMenuToggle.click();
  assert.equal(immediateHarness.elements.mobileNavDrawer.classList.contains('hidden'), false);
  assert.equal(immediateHarness.elements.mobileMenuToggle.getAttribute('aria-expanded'), 'true');
  await immediateHarness.elements.mobileMenuToggle.click();
  assert.equal(immediateHarness.elements.mobileNavDrawer.classList.contains('hidden'), true);
  assert.equal(immediateHarness.elements.mobileMenuToggle.getAttribute('aria-expanded'), 'false');

  await new Promise((r) => setTimeout(r, 40));
  assert.equal(immediateHarness.elements.ipInput.value, 'Kucci Bag');
  assert.equal(apiCalls.length, 1);
  assert.ok(immediateHarness.elements.ipResult.deepText.includes('DANGER'));
  assert.ok(immediateHarness.elements.ipResult.deepText.includes('Gucci'));

  // DANGER-escalated CTA with specific UTM params
  const dangerCwsLinks = immediateHarness.elements.ipResult.allLinks.filter((a: any) =>
    String(a.href).startsWith(EXPECTED_CWS_BASE)
  );
  assert.ok(dangerCwsLinks.length >= 1, 'DANGER result must render CWS CTA link');
  const dangerUrl = new URL(dangerCwsLinks[0].href);
  assert.equal(dangerUrl.searchParams.get('utm_source'), 'dropguard_web');
  assert.equal(dangerUrl.searchParams.get('utm_medium'), 'trademark_result_danger');
  assert.equal(dangerUrl.searchParams.get('utm_campaign'), 'danger_escalation');

  // 403 TURNSTILE_FAILED shows localized verification prompt
  immediateHarness.elements.ipInput.value = 'Trigger Turnstile Error';
  await immediateHarness.elements.ipForm.dispatchEvent({ type: 'submit', preventDefault: () => {} });
  await new Promise((r) => setTimeout(r, 40));
  assert.match(immediateHarness.elements.ipResult.deepText, /security|verification|turnstile|验证/i);

  // B. Turnstile-gated ?q= auto-scan waits for token before calling /api/v1/ip-check
  apiCalls.length = 0;
  const gatedHarness = createToolsDomHarness({
    lang: 'en',
    pathname: '/trademark-checker/',
    search: '?q=Kucci%20Bag',
    sitekey: '1x00000000000000000000AA',
    fetchImpl: mockFetch as any,
  });
  await new Promise((r) => setTimeout(r, 30));
  assert.equal(apiCalls.length, 0, 'Must NOT fire /api/v1/ip-check before Turnstile token is ready');
  assert.match(gatedHarness.elements.ipResult.deepText, /security|verification|turnstile/i);

  gatedHarness.triggerTurnstileToken('ts-test-token-123');
  await new Promise((r) => setTimeout(r, 40));
  assert.equal(apiCalls.length, 1, 'Pending ?q= scan must execute automatically once Turnstile callback fires');
  assert.equal(apiCalls[0].token, 'ts-test-token-123');
  assert.ok(gatedHarness.elements.ipResult.deepText.includes('DANGER'));
});

test('Phase 2: tools.js offline / 429 local TRO fallback matches disambiguation parity', async () => {
  const scenarios = [
    {
      name: 'Network failure',
      fetchImpl: async () => {
        throw new Error('ECONNREFUSED');
      },
    },
    {
      name: 'HTTP 429 rate limit',
      fetchImpl: async () =>
        new Response(JSON.stringify({ error: 'RATE_LIMITED', message: 'Slow down' }), {
          status: 429,
          headers: { 'Content-Type': 'application/json' },
        }),
    },
  ];

  const safeTitles = [
    'Vintage 1989 Retro Cotton T-Shirt',
    'Vintage 1989 Poster',
    'Garden Toad Ceramic Statue',
    'Solar Cell Phone Power Bank',
    'Men Classic Polo Shirt Short Sleeve',
    'Smart LED Ring Light for Streaming',
    'Jade Roller Gua Sha Facial Tool',
    'Organic Fresh Apple Cider',
  ];

  for (const scenario of scenarios) {
    const h = createToolsDomHarness({
      lang: 'en',
      loadTroFallback: true,
      fetchImpl: scenario.fetchImpl as any,
    });

    for (const title of safeTitles) {
      h.elements.ipInput.value = title;
      await h.elements.ipForm.dispatchEvent({ type: 'submit', preventDefault: () => {} });
      await new Promise((r) => setTimeout(r, 20));
      assert.ok(
        h.elements.ipResult.deepText.includes('SAFE'),
        `${scenario.name}: "${title}" should remain SAFE offline`
      );
    }

    // Intentional TRO matches trigger DANGER offline
    for (const risky of ['Disney Mickey Plush', 'Taylor Swift 1989 Eras Tour Hoodie']) {
      h.elements.ipInput.value = risky;
      await h.elements.ipForm.dispatchEvent({ type: 'submit', preventDefault: () => {} });
      await new Promise((r) => setTimeout(r, 20));
      assert.ok(
        h.elements.ipResult.deepText.includes('DANGER'),
        `${scenario.name}: "${risky}" should flag DANGER offline`
      );
    }

    // Apple Watch Charger Cable matches Apple ONLY (no Dodge/Fitbit false positive)
    h.elements.ipInput.value = 'Apple Watch Charger Cable';
    await h.elements.ipForm.dispatchEvent({ type: 'submit', preventDefault: () => {} });
    await new Promise((r) => setTimeout(r, 20));
    assert.ok(h.elements.ipResult.deepText.includes('DANGER'));
    assert.ok(h.elements.ipResult.deepText.includes('Apple'));
    assert.ok(!/Dodge|Fitbit/i.test(h.elements.ipResult.deepText), `${scenario.name}: Apple Watch Charger Cable must not hit Dodge/Fitbit`);
  }
});

test('Phase 2: tools.js Margin Calculator 19 currencies, 2-decimal JPY, USD cap, cross-link & ZH localization', async () => {
  // 1. EN Margin Calculator: 19 currencies, 2-decimal JPY, USD cap, cross-link
  const en = createToolsDomHarness({ lang: 'en', pathname: '/margin-calculator/' });
  for (const code of EXPECTED_19_CURRENCIES) {
    en.elements.marginTitle.value = 'Portable Espresso Maker';
    en.elements.marginPrice.value = code === 'KRW' ? '55000' : code === 'JPY' ? '5980' : '49.99';
    en.elements.marginCurrency.value = code;
    await en.elements.marginCurrency.dispatchEvent({ type: 'change' });
    assert.ok(!/NaN|Infinity/.test(en.elements.marginProfit.textContent), `${code} produced non-finite profit`);
    assert.ok(!/NaN|Infinity/.test(en.elements.marginCpa.textContent), `${code} produced non-finite CPA`);
  }

  // 2-decimal JPY parity (matching server/src/services/sourceFinder.ts)
  en.elements.marginTitle.value = 'Minimalist Ceramic Desk Lamp';
  en.elements.marginPrice.value = '5980';
  en.elements.marginCurrency.value = 'JPY';
  await en.elements.marginCurrency.dispatchEvent({ type: 'change' });
  assert.match(en.elements.marginCostRange.textContent, /¥\d+\.\d{2}/, 'JPY cost range must format with 2 decimals');
  assert.match(en.elements.marginCpa.textContent, /¥\d+\.\d{2}/, 'JPY CPA must format with 2 decimals');

  // Cross-link updates dynamically to /trademark-checker/?q=...
  assert.equal(
    en.elements.checkTrademarkLink.href,
    '/trademark-checker/?q=Minimalist%20Ceramic%20Desk%20Lamp'
  );

  // USD $1,000,000 cap guard
  en.elements.marginCurrency.value = 'USD';
  en.elements.marginPrice.value = '5000000';
  await en.elements.marginPrice.dispatchEvent({ type: 'input' });
  const numericProfit = parseFloat(en.elements.marginProfit.textContent.replace(/[^0-9.-]/g, ''));
  assert.ok(Number.isFinite(numericProfit) && numericProfit <= 1_000_000, 'Retail price above $1M USD cap must clamp or fall back safely');

  // 2. Chinese lang="zh-Hans" localization + /zh/trademark-checker/?q= cross-link
  const zh = createToolsDomHarness({
    lang: 'zh-Hans',
    pathname: '/zh/margin-calculator/',
    loadTroFallback: true,
    fetchImpl: (async () => {
      throw new Error('offline');
    }) as any,
  });
  zh.elements.marginTitle.value = '无线车载磁吸支架';
  zh.elements.marginPrice.value = '39.99';
  await zh.elements.marginTitle.dispatchEvent({ type: 'input' });
  assert.equal(
    zh.elements.checkTrademarkLink.href,
    '/zh/trademark-checker/?q=' + encodeURIComponent('无线车载磁吸支架')
  );
  assert.match(zh.elements.marginAdvice.textContent, /[\u4e00-\u9fff]/, 'ZH margin advice must render Chinese copy');

  zh.elements.ipInput.value = 'Nike Air Force';
  await zh.elements.ipForm.dispatchEvent({ type: 'submit', preventDefault: () => {} });
  await new Promise((r) => setTimeout(r, 20));
  assert.match(zh.elements.ipResult.deepText, /[\u4e00-\u9fff]/, 'ZH trademark result must localize to Chinese');
});
