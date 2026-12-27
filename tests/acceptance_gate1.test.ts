import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import os from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createRequire } from 'node:module';
import puppeteer, { type Browser, type Page } from 'puppeteer-core';
import app from '../server/src/app.js';
import { TRADEMARK_BLACKLIST } from '../server/src/data/trademarkBlacklist.js';
import { runLocalTroFallback } from '../web/src/lib/ipFallback.js';
import {
  SUPPORTED_CURRENCIES,
  computeMarginMetrics,
  formatMoney,
  getMarginAdvice,
  getTrademarkCrossLink,
} from '../web/src/lib/marginCalc.js';
import { EXTREME_BRANDS, slugifyTerm } from '../web/src/data/trademarks.js';
import { VERIFIED_LAW_FIRMS } from '../web/src/data/lawFirms.js';
import { CATEGORY_GUIDES, PLATFORM_GUIDES } from '../web/src/data/guides.js';

const require = createRequire(import.meta.url);
const execFileAsync = promisify(execFile);
const ROOT = path.resolve(process.cwd());
const DOCS_DIR = path.join(ROOT, 'docs');
const WEB_DIR = path.join(ROOT, 'web');

const EXPECTED_CWS_BASE = 'https://chromewebstore.google.com/detail/beonhmmcnpplhahoicndfabcimbbmjkm';
const EXPECTED_19_CURRENCIES = [
  'USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CNY', 'HKD', 'NZD', 'SGD',
  'CHF', 'SEK', 'NOK', 'DKK', 'INR', 'KRW', 'MXN', 'BRL', 'PLN',
] as const;

const OFFICIAL_SHADCN_UI_FILES = [
  'accordion.tsx',
  'alert.tsx',
  'badge.tsx',
  'breadcrumb.tsx',
  'button.tsx',
  'card.tsx',
  'input.tsx',
  'progress.tsx',
  'select.tsx',
  'separator.tsx',
  'sheet.tsx',
  'table.tsx',
  'tabs.tsx',
  'tooltip.tsx',
] as const;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function walkFiles(dir: string, baseDir = dir): string[] {
  const results: string[] = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, baseDir));
    } else if (entry.isFile()) {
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

function readPngDimensions(filePath: string): { width: number; height: number } {
  const buf = fs.readFileSync(filePath);
  assert.equal(
    buf.subarray(0, 8).toString('hex'),
    '89504e470d0a1a0a',
    `${path.basename(filePath)} must have a valid PNG signature`
  );
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

function resolveChromeExecutable(): string {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean) as string[];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error(
    'Unable to locate Chrome/Chromium binary for puppeteer-core tests. Set CHROME_PATH env var.'
  );
}

function getMimeType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) {
    case '.html':
      return 'text/html; charset=utf-8';
    case '.txt':
      return 'text/plain; charset=utf-8';
    case '.xml':
      return 'application/xml; charset=utf-8';
    case '.css':
      return 'text/css; charset=utf-8';
    case '.js':
    case '.mjs':
      return 'application/javascript; charset=utf-8';
    case '.json':
      return 'application/json; charset=utf-8';
    case '.png':
      return 'image/png';
    case '.svg':
      return 'image/svg+xml';
    case '.woff2':
      return 'font/woff2';
    case '.woff':
      return 'font/woff';
    default:
      return 'application/octet-stream';
  }
}

async function startEphemeralStaticServer(rootDir: string): Promise<{
  server: http.Server;
  baseUrl: string;
}> {
  const server = http.createServer((req, res) => {
    const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
    let filePath = path.join(rootDir, reqPath === '/' ? 'index.html' : reqPath);
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }
    const resolvedRoot = path.resolve(rootDir);
    const resolvedTarget = path.resolve(filePath);
    if (
      !resolvedTarget.startsWith(resolvedRoot + path.sep) &&
      resolvedTarget !== resolvedRoot
    ) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }
    if (!fs.existsSync(resolvedTarget) || fs.statSync(resolvedTarget).isDirectory()) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(fs.readFileSync(path.join(rootDir, '404.html')));
      return;
    }
    res.writeHead(200, { 'Content-Type': getMimeType(resolvedTarget) });
    res.end(fs.readFileSync(resolvedTarget));
  });

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const { port } = server.address() as { port: number };
  return { server, baseUrl: `http://127.0.0.1:${port}` };
}

type ApiBridgeMode = 'normal' | '429' | '403_turnstile' | 'abort';
type ThemeDetectBridgeMode = 'passthrough' | 'detected' | 'blocked';

async function startEphemeralApiBridge(): Promise<{
  server: http.Server;
  baseUrl: string;
  setMode: (mode: ApiBridgeMode) => void;
  setThemeDetectMode: (mode: ThemeDetectBridgeMode) => void;
  getIpCheckCallCount: () => number;
  resetIpCheckCallCount: () => void;
}> {
  let mode: ApiBridgeMode = 'normal';
  let themeDetectMode: ThemeDetectBridgeMode = 'passthrough';
  let ipCheckCallCount = 0;

  const server = http.createServer(async (req, res) => {
    const reqUrl = req.url || '/';
    if (reqUrl.startsWith('/api/v1/theme-detect') && req.method === 'POST' && themeDetectMode !== 'passthrough') {
      const chunks: Buffer[] = [];
      for await (const c of req) chunks.push(c as Buffer);
      let reqUrlStr = 'gymshark.com';
      try {
        const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        if (typeof parsed?.url === 'string' && parsed.url.trim()) {
          reqUrlStr = parsed.url.trim();
        }
      } catch {
        // ignore
      }
      const cleanHost = reqUrlStr.replace(/^https?:\/\//i, '').split('/')[0] || 'gymshark.com';
      const corsHeaders = {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      };
      if (themeDetectMode === 'detected') {
        res.writeHead(200, corsHeaders);
        res.end(
          JSON.stringify({
            status: 'detected',
            url: `https://${cleanHost}/`,
            hostname: cleanHost,
            is_shopify: true,
            theme: {
              name: 'Impulse',
              id: '132456789012',
              theme_store_id: 857,
              is_official_theme_store: true,
              role: 'main',
              confidence: 'high',
            },
            currency: 'USD',
            shop_domain: `${cleanHost.replace(/\..*$/, '')}.myshopify.com`,
            signals: ['Shopify.theme', 'cdn.shopify.com'],
            http_status: 200,
            fallback_recommended: false,
            message: 'Detected Shopify storefront and theme.',
          })
        );
        return;
      }
      if (themeDetectMode === 'blocked') {
        res.writeHead(200, corsHeaders);
        res.end(
          JSON.stringify({
            status: 'blocked',
            url: `https://${cleanHost}/`,
            hostname: cleanHost,
            is_shopify: false,
            theme: null,
            currency: null,
            shop_domain: null,
            signals: ['cf-mitigated'],
            http_status: 403,
            fallback_recommended: true,
            message: 'Storefront blocked server-side fetch (HTTP 403).',
          })
        );
        return;
      }
    }

    if (reqUrl.startsWith('/api/v1/ip-check') && req.method === 'POST') {
      ipCheckCallCount += 1;

      if (mode === 'abort') {
        req.socket.destroy();
        return;
      }
      if (mode === '429') {
        res.writeHead(429, {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        });
        res.end(JSON.stringify({ error: 'RATE_LIMITED', message: 'Slow down' }));
        return;
      }
      if (mode === '403_turnstile') {
        res.writeHead(403, {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        });
        res.end(
          JSON.stringify({
            error: 'TURNSTILE_FAILED',
            message: 'Cloudflare Turnstile verification failed.',
          })
        );
        return;
      }
    }

    const chunks: Buffer[] = [];
    for await (const c of req) chunks.push(c as Buffer);
    const body = Buffer.concat(chunks);
    const url = `http://127.0.0.1${reqUrl}`;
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

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const { port } = server.address() as { port: number };
  return {
    server,
    baseUrl: `http://127.0.0.1:${port}`,
    setMode: (next) => {
      mode = next;
    },
    setThemeDetectMode: (next) => {
      themeDetectMode = next;
    },
    getIpCheckCallCount: () => ipCheckCallCount,
    resetIpCheckCallCount: () => {
      ipCheckCallCount = 0;
    },
  };
}

async function setupBrowserPage(
  browser: Browser,
  apiBase: string,
  options?: { viewport?: { width: number; height: number } }
): Promise<{
  page: Page;
  consoleErrors: string[];
  pageErrors: string[];
  loadedScripts: Array<{ url: string; body: string }>;
  clearTelemetry: () => void;
}> {
  const page = await browser.newPage();
  if (options?.viewport) {
    await page.setViewport(options.viewport);
  } else {
    await page.setViewport({ width: 1440, height: 900 });
  }

  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const loadedScripts: Array<{ url: string; body: string }> = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => {
    pageErrors.push(err instanceof Error ? err.message : String(err));
  });
  page.on('response', async (res) => {
    const req = res.request();
    const u = res.url();
    if (
      (req.resourceType() === 'script' || u.endsWith('.js') || u.endsWith('.mjs')) &&
      u.startsWith('http://127.0.0.1:')
    ) {
      try {
        const body = await res.text();
        loadedScripts.push({ url: u, body });
      } catch {
        // ignore if body unavailable
      }
    }
  });

  await page.setRequestInterception(true);
  page.on('request', (req) => {
    const u = req.url();
    if (u.startsWith('http://127.0.0.1:') || u.startsWith('data:') || u.startsWith('blob:')) {
      req.continue();
      return;
    }
    if (u.includes('youtube-nocookie.com')) {
      req.respond({
        status: 200,
        contentType: 'text/html; charset=utf-8',
        body: '<!doctype html><html><body></body></html>',
      });
      return;
    }
    if (u.includes('challenges.cloudflare.com/turnstile/v0/api.js')) {
      req.respond({
        status: 200,
        contentType: 'application/javascript; charset=utf-8',
        body: `
          window.turnstile = {
            render: function(_el, opts) {
              window.__turnstileLastOpts = opts;
              return 'mock-widget-1';
            },
            reset: function() {}
          };
          if (typeof window.__dropguardTurnstileOnload === 'function') {
            window.__dropguardTurnstileOnload();
          }
        `,
      });
      return;
    }
    if (
      u.includes('googletagmanager.com') ||
      u.includes('google-analytics.com') ||
      u.includes('clarity.ms')
    ) {
      req.respond({
        status: 200,
        contentType: 'application/javascript; charset=utf-8',
        body: '/* analytics stub */',
      });
      return;
    }
    req.abort();
  });

  await page.evaluateOnNewDocument((injectedApiBase: string) => {
    (window as any).__name = (window as any).__name || function (fn: any) { return fn; };
    (window as any).DROPGUARD_API_BASE = injectedApiBase;
  }, apiBase);

  return {
    page,
    consoleErrors,
    pageErrors,
    loadedScripts,
    clearTelemetry: () => {
      consoleErrors.length = 0;
      pageErrors.length = 0;
      loadedScripts.length = 0;
    },
  };
}

async function assertWorkbenchTablistNoOverlap(page: Page, label: string): Promise<void> {
  const layout = await page.evaluate(() => {
    const tablist = document.querySelector<HTMLElement>('[role="tablist"]');
    const form = document.getElementById('ip-check-form');
    if (!tablist || !form) return null;
    const tablistRect = tablist.getBoundingClientRect();
    const formRect = form.getBoundingClientRect();
    const tabs = Array.from(tablist.querySelectorAll<HTMLElement>('[role="tab"]')).map((el) => {
      const r = el.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom, height: r.height };
    });
    return {
      tablistRect: { top: tablistRect.top, bottom: tablistRect.bottom, height: tablistRect.height },
      formRect: { top: formRect.top, bottom: formRect.bottom },
      tabs,
    };
  });

  assert.ok(layout, `${label}: expected [role="tablist"] and #ip-check-form`);
  assert.ok(layout.tabs.length >= 2, `${label}: expected at least 2 [role="tab"] items`);
  assert.ok(
    layout.formRect.top >= layout.tablistRect.bottom,
    `${label}: #ip-check-form overlaps [role="tablist"] (formRect.top=${layout.formRect.top} < tablistRect.bottom=${layout.tablistRect.bottom})`
  );
  for (let i = 0; i < layout.tabs.length; i++) {
    const tab = layout.tabs[i];
    assert.ok(
      tab.top >= layout.tablistRect.top - 1 && tab.bottom <= layout.tablistRect.bottom + 1,
      `${label}: [role="tab"][${i}] overflows [role="tablist"] (tab=[${tab.top}, ${tab.bottom}], tablist=[${layout.tablistRect.top}, ${layout.tablistRect.bottom}])`
    );
  }
}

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
    const missingStateRes = await fetch(`${base}/oauth2callback?code=abc`);
    assert.equal(missingStateRes.status, 400);

    const badStateRes = await fetch(`${base}/oauth2callback?code=abc&state=wrongstate`);
    assert.equal(badStateRes.status, 400);

    const xssPayload = '<script>alert(1)</script>';
    const errRes = await fetch(
      `${base}/oauth2callback?state=${encodeURIComponent(expectedState)}&error=${encodeURIComponent(xssPayload)}`
    );
    assert.equal(errRes.status, 400);
    assert.ok((errRes.headers.get('content-type') || '').startsWith('text/plain'));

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

  await assert.rejects(
    () => execFileAsync('node', [path.join(ROOT, 'scripts/cws_deploy.js'), 'unknown_cmd']),
    (err: any) => err && err.code === 1
  );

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
// Gate 1 Part 1: Node Static, SEO/GEO, shadcn/ui & Asset Verification
// ---------------------------------------------------------------------------

test('Gate1 Static: 448 canonical pages, 404, GEO/SEO files, PNG assets, 14 shadcn components & zero legacy/duplicate files', () => {
  // 1. Official 14 shadcn/ui components exist in web/src/components/ui/*
  const uiDir = path.join(WEB_DIR, 'src/components/ui');
  for (const fileName of OFFICIAL_SHADCN_UI_FILES) {
    assert.ok(fs.existsSync(path.join(uiDir, fileName)), `Missing official shadcn/ui component: ${fileName}`);
  }

  // 2. Legacy/stale/duplicate files MUST NOT exist in docs/
  const forbiddenLegacyFiles = [
    'assets/tools.js',
    'assets/tro-fallback.js',
    'assets/styles.css',
    'assets/screenshot_1_1280x800.png',
    'assets/screenshot_2_1280x800.png',
    'assets/screenshot_3_1280x800.png',
    'tro-law-firms/tme/index.html',
    'zh/tro-law-firms/tme/index.html',
  ];
  for (const rel of forbiddenLegacyFiles) {
    assert.ok(!fs.existsSync(path.join(DOCS_DIR, rel)), `Forbidden legacy file still exists in docs/: ${rel}`);
  }

  const allDocsFiles = walkFiles(DOCS_DIR);
  const duplicateFiles = allDocsFiles.filter((f) => / (?:2|3)\.html$/i.test(f));
  assert.equal(
    duplicateFiles.length,
    0,
    `Duplicate macOS files found in docs/: ${duplicateFiles.slice(0, 5).join(', ')}`
  );

  // 3. Required root & GEO/SEO files in docs/
  const requiredFiles = [
    '_headers',
    'robots.txt',
    'sitemap.xml',
    'llms.txt',
    '119aaec9718a28fff72416bde18c9071.txt',
    '404.html',
    'icon_128x128.png',
    'assets/icon_128x128.png',
    'assets/og-image.png',
    'assets/ext-radar-en.png',
    'assets/ext-radar-zh.png',
    'assets/ext-sourcing-en.png',
    'assets/ext-sourcing-zh.png',
    'assets/ext-insights-en.png',
    'assets/ext-insights-zh.png',
    'assets/video-poster-en.png',
    'assets/video-poster-zh.png',
  ];
  for (const rel of requiredFiles) {
    assert.ok(fs.existsSync(path.join(DOCS_DIR, rel)), `Missing docs/${rel}`);
  }

  // 4. Verify PNG dimensions
  const ogDim = readPngDimensions(path.join(DOCS_DIR, 'assets/og-image.png'));
  assert.equal(ogDim.width, 1200, 'og-image.png width must be 1200');
  assert.equal(ogDim.height, 630, 'og-image.png height must be 630');

  for (const preview of [
    'assets/ext-radar-en.png',
    'assets/ext-radar-zh.png',
    'assets/ext-sourcing-en.png',
    'assets/ext-sourcing-zh.png',
    'assets/ext-insights-en.png',
    'assets/ext-insights-zh.png',
  ]) {
    const dim = readPngDimensions(path.join(DOCS_DIR, preview));
    assert.equal(dim.width, 1280, `${preview} width must be 1280`);
    assert.equal(dim.height, 800, `${preview} height must be 800`);
  }

  for (const poster of ['assets/video-poster-en.png', 'assets/video-poster-zh.png']) {
    const dim = readPngDimensions(path.join(DOCS_DIR, poster));
    assert.equal(dim.width, 1280, `${poster} width must be 1280`);
    assert.equal(dim.height, 720, `${poster} height must be 720`);
  }

  // 5. Verify exact 448 canonical EN/ZH URL inventory
  assert.equal(EXTREME_BRANDS.length, 200, 'Expected 200 EXTREME entries in TRADEMARK_BLACKLIST');
  const expectedCanonicalPaths = new Set<string>([
    '/',
    '/zh/',
    '/trademark-checker/',
    '/zh/trademark-checker/',
    '/margin-calculator/',
    '/zh/margin-calculator/',
    '/breakeven-roas-calculator/',
    '/zh/breakeven-roas-calculator/',
    '/shopify-theme-detector/',
    '/zh/shopify-theme-detector/',
    '/privacy/',
    '/zh/privacy/',
    '/terms/',
    '/zh/terms/',
    '/trademark/',
    '/zh/trademark/',
    '/tro-law-firms/',
    '/zh/tro-law-firms/',
    '/guides/',
    '/zh/guides/',
  ]);
  for (const b of EXTREME_BRANDS) {
    const s = slugifyTerm(b.term);
    expectedCanonicalPaths.add(`/trademark/${s}/`);
    expectedCanonicalPaths.add(`/zh/trademark/${s}/`);
  }
  for (const firm of VERIFIED_LAW_FIRMS) {
    expectedCanonicalPaths.add(`/tro-law-firms/${firm.slug}/`);
    expectedCanonicalPaths.add(`/zh/tro-law-firms/${firm.slug}/`);
  }
  for (const g of [...CATEGORY_GUIDES, ...PLATFORM_GUIDES]) {
    expectedCanonicalPaths.add(`/guides/${g.slug}/`);
    expectedCanonicalPaths.add(`/zh/guides/${g.slug}/`);
  }
  assert.equal(expectedCanonicalPaths.size, 448, 'Expected exact 448 canonical URL inventory');

  const htmlFiles = allDocsFiles.filter((f) => f.endsWith('.html'));
  assert.equal(htmlFiles.length, 449, `Expected 449 total HTML files in docs/ (including 404.html), got ${htmlFiles.length}`);
  const canonicalHtmlFiles = htmlFiles.filter((f) => f !== '404.html');
  assert.equal(canonicalHtmlFiles.length, 448, `Expected 448 canonical HTML files, got ${canonicalHtmlFiles.length}`);

  for (const p of expectedCanonicalPaths) {
    assert.ok(fs.existsSync(path.join(DOCS_DIR, urlPathToHtmlRel(p))), `Missing canonical page on disk: ${p}`);
  }

  // 6. Verify IndexNow, _headers, robots.txt, sitemap.xml, llms.txt & CSS dark-neon ban
  assert.equal(
    fs.readFileSync(path.join(DOCS_DIR, '119aaec9718a28fff72416bde18c9071.txt'), 'utf8').trim(),
    '119aaec9718a28fff72416bde18c9071'
  );

  const headersTxt = fs.readFileSync(path.join(DOCS_DIR, '_headers'), 'utf8');
  assert.ok(headersTxt.includes('Strict-Transport-Security: max-age=31536000; includeSubDomains; preload'));
  assert.ok(headersTxt.includes('X-Content-Type-Options: nosniff'));
  assert.ok(headersTxt.includes('/llms.txt'));
  assert.ok(headersTxt.includes('Content-Type: text/plain; charset=utf-8'));

  const robotsTxt = fs.readFileSync(path.join(DOCS_DIR, 'robots.txt'), 'utf8');
  assert.ok(robotsTxt.includes('OAI-SearchBot'));
  assert.ok(robotsTxt.includes('Sitemap: https://dropguard.pages.dev/sitemap.xml'));

  const sitemapXml = fs.readFileSync(path.join(DOCS_DIR, 'sitemap.xml'), 'utf8');
  const locMatches = [...sitemapXml.matchAll(/<loc>(https:\/\/dropguard\.pages\.dev[^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locMatches.length, 448, `sitemap.xml must contain exactly 448 <loc> URLs, got ${locMatches.length}`);
  assert.ok(!sitemapXml.includes('/tro-law-firms/tme'), 'sitemap.xml must not reference /tro-law-firms/tme');
  const sitemapPathSet = new Set(locMatches.map((loc) => new URL(loc).pathname));
  for (const reqNewPath of [
    '/breakeven-roas-calculator/',
    '/zh/breakeven-roas-calculator/',
    '/shopify-theme-detector/',
    '/zh/shopify-theme-detector/',
    '/guides/shopify-trademark-infringement-guide/',
    '/zh/guides/shopify-trademark-infringement-guide/',
  ]) {
    assert.ok(sitemapPathSet.has(reqNewPath), `sitemap.xml missing required URL: ${reqNewPath}`);
  }
  for (const loc of locMatches) {
    const pathname = new URL(loc).pathname;
    assert.ok(expectedCanonicalPaths.has(pathname), `Unexpected URL in sitemap.xml: ${pathname}`);
  }

  const llmsTxt = fs.readFileSync(path.join(DOCS_DIR, 'llms.txt'), 'utf8');
  assert.ok(llmsTxt.includes('v1.0.7') || llmsTxt.includes('1.0.7'), 'llms.txt must cite v1.0.7');
  assert.ok(llmsTxt.includes('/zh/'));
  assert.ok(llmsTxt.includes('/guides/'));
  assert.ok(llmsTxt.includes('/tro-law-firms/'));
  assert.ok(llmsTxt.includes('/breakeven-roas-calculator/'), 'llms.txt missing /breakeven-roas-calculator/');
  assert.ok(llmsTxt.includes('/zh/breakeven-roas-calculator/'), 'llms.txt missing /zh/breakeven-roas-calculator/');
  assert.ok(llmsTxt.includes('/shopify-theme-detector/'), 'llms.txt missing /shopify-theme-detector/');
  assert.ok(llmsTxt.includes('/zh/shopify-theme-detector/'), 'llms.txt missing /zh/shopify-theme-detector/');
  assert.ok(!/1,200\+\s*TRO|DropGuard Spy PRO|3\/3 Free Daily|support@dropguard\.io|\/tro-law-firms\/tme/i.test(llmsTxt));
  assert.ok(!/shopify\s*spy/i.test(llmsTxt.split('\n')[0] || ''), 'llms.txt title must not lead with Shopify Spy');

  // Verify Footer links include new tools in EN & ZH builds
  const enHomeHtml = fs.readFileSync(path.join(DOCS_DIR, 'index.html'), 'utf8');
  assert.ok(enHomeHtml.includes('href="/breakeven-roas-calculator/"'), 'EN footer missing /breakeven-roas-calculator/');
  assert.ok(enHomeHtml.includes('href="/shopify-theme-detector/"'), 'EN footer missing /shopify-theme-detector/');
  const zhHomeHtml = fs.readFileSync(path.join(DOCS_DIR, 'zh/index.html'), 'utf8');
  assert.ok(zhHomeHtml.includes('href="/zh/breakeven-roas-calculator/"'), 'ZH footer missing /zh/breakeven-roas-calculator/');
  assert.ok(zhHomeHtml.includes('href="/zh/shopify-theme-detector/"'), 'ZH footer missing /zh/shopify-theme-detector/');

  // Check generated CSS files have zero dark-neon #030712 or .glow-radial
  for (const cssRel of allDocsFiles.filter((f) => f.endsWith('.css'))) {
    const css = fs.readFileSync(path.join(DOCS_DIR, cssRel), 'utf8');
    assert.ok(!/#030712|\.glow-radial/i.test(css), `CSS file ${cssRel} contains banned dark-neon tokens`);
  }

  // 7. Per-page SEO, GEO, Hreflang, Telemetry, CWS UTM & JSON-LD checks across all 449 HTML files
  const bannedHtmlRegex =
    /1,200\+\s*TRO|35\+|installed apps|DropGuard Spy PRO|3\/3 Free Daily|support@dropguard\.io|aggregateRating|\/tro-law-firms\/tme|cdn\.tailwindcss\.com|#030712|\.glow-radial/i;
  const bannedAiVoiceRegex =
    /速赢|断层领先|阵营|沉淀|cutting-edge|seamless|delve into|game-changer|tapestry/i;
  const refreshedAndNewPages = new Set([
    'margin-calculator/index.html',
    'zh/margin-calculator/index.html',
    'breakeven-roas-calculator/index.html',
    'zh/breakeven-roas-calculator/index.html',
    'shopify-theme-detector/index.html',
    'zh/shopify-theme-detector/index.html',
    'trademark-checker/index.html',
    'zh/trademark-checker/index.html',
    'guides/amazon-tro-trademark-guide/index.html',
    'zh/guides/amazon-tro-trademark-guide/index.html',
    'guides/shopify-trademark-infringement-guide/index.html',
    'zh/guides/shopify-trademark-infringement-guide/index.html',
    'guides/shopify-1688-sourcing-guide/index.html',
    'zh/guides/shopify-1688-sourcing-guide/index.html',
    'guides/etsy-trademark-compliance-guide/index.html',
    'zh/guides/etsy-trademark-compliance-guide/index.html',
  ]);
  const toolSchemaPages = new Set([
    'margin-calculator/index.html',
    'zh/margin-calculator/index.html',
    'breakeven-roas-calculator/index.html',
    'zh/breakeven-roas-calculator/index.html',
    'shopify-theme-detector/index.html',
    'zh/shopify-theme-detector/index.html',
  ]);
  const guideFaqPages = new Set([
    'guides/amazon-tro-trademark-guide/index.html',
    'zh/guides/amazon-tro-trademark-guide/index.html',
    'guides/shopify-trademark-infringement-guide/index.html',
    'zh/guides/shopify-trademark-infringement-guide/index.html',
    'guides/shopify-1688-sourcing-guide/index.html',
    'zh/guides/shopify-1688-sourcing-guide/index.html',
    'guides/etsy-trademark-compliance-guide/index.html',
    'zh/guides/etsy-trademark-compliance-guide/index.html',
  ]);

  let pSeoDetailFaqCount = 0;

  for (const rel of htmlFiles) {
    const html = fs.readFileSync(path.join(DOCS_DIR, rel), 'utf8');
    const is404 = rel === '404.html';
    const isZh = rel.startsWith('zh/');

    assert.ok(!bannedHtmlRegex.test(html), `${rel} contains banned text, dark-neon token, or stale reference`);

    const titleMatch = html.match(/<title>([^<]+)<\/title>/);
    assert.ok(titleMatch, `${rel} missing <title>`);
    assert.ok(titleMatch![1].length <= 65, `${rel} <title> length ${titleMatch![1].length} exceeds 65`);
    assert.ok(!/shopify\s*spy/i.test(titleMatch![1]), `${rel} <title> must not lead with "Shopify Spy"`);

    const descMatch = html.match(/<meta name="description" content="([^"]+)"/);
    assert.ok(descMatch, `${rel} missing <meta name="description">`);
    assert.ok(descMatch![1].length <= 160, `${rel} meta description length ${descMatch![1].length} exceeds 160`);

    const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
    if (h1Match) {
      const h1Text = h1Match[1].replace(/<[^>]+>/g, ' ').trim();
      assert.ok(!/shopify\s*spy/i.test(h1Text), `${rel} <h1> must not lead with "Shopify Spy"`);
    }

    // GA4 & Microsoft Clarity telemetry
    assert.ok(html.includes('G-MZ74LXKWBL'), `${rel} missing GA4 measurement ID G-MZ74LXKWBL`);
    assert.ok(html.includes('zz7ofqlgsc'), `${rel} missing Clarity project ID zz7ofqlgsc`);
    assert.ok(html.includes('cws_install_click'), `${rel} missing delegated cws_install_click tracker`);

    // CWS links must include UTM parameters
    const cwsHrefRegex = new RegExp(
      `href="(${EXPECTED_CWS_BASE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^"]*)"`,
      'g'
    );
    let m: RegExpExecArray | null;
    while ((m = cwsHrefRegex.exec(html)) !== null) {
      const parsed = new URL(m[1].replace(/&amp;/g, '&'));
      assert.equal(parsed.searchParams.get('utm_source'), 'dropguard_web', `${rel} CWS link missing utm_source`);
      assert.ok(parsed.searchParams.get('utm_medium'), `${rel} CWS link missing utm_medium`);
      assert.ok(parsed.searchParams.get('utm_campaign'), `${rel} CWS link missing utm_campaign`);
    }

    if (is404) {
      assert.ok(html.includes('noindex, follow'), '404.html must include noindex, follow');
      continue;
    }

    // Canonical & Hreflang
    const urlPath = htmlRelToUrlPath(rel);
    const enPath = isZh ? urlPath.replace(/^\/zh(?=\/|$)/, '') || '/' : urlPath;
    const zhPath = isZh ? urlPath : enPath === '/' ? '/zh/' : `/zh${enPath}`;

    assert.ok(
      html.includes(`<link rel="canonical" href="https://dropguard.pages.dev${urlPath}">`),
      `${rel} missing self-referencing canonical for ${urlPath}`
    );
    assert.ok(
      html.includes(`<link rel="alternate" hreflang="en" href="https://dropguard.pages.dev${enPath}">`),
      `${rel} missing hreflang="en"`
    );
    assert.ok(
      html.includes(`<link rel="alternate" hreflang="zh-Hans" href="https://dropguard.pages.dev${zhPath}">`),
      `${rel} missing hreflang="zh-Hans"`
    );
    assert.ok(
      html.includes(`<link rel="alternate" hreflang="x-default" href="https://dropguard.pages.dev${enPath}">`),
      `${rel} missing hreflang="x-default"`
    );
    assert.ok(
      fs.existsSync(path.join(DOCS_DIR, urlPathToHtmlRel(enPath))),
      `${rel} EN hreflang target missing on disk`
    );
    assert.ok(
      fs.existsSync(path.join(DOCS_DIR, urlPathToHtmlRel(zhPath))),
      `${rel} ZH hreflang target missing on disk`
    );

    // Language & Not Legal Advice disclaimer
    if (isZh) {
      assert.ok(html.includes('<html lang="zh-Hans"'), `${rel} must use lang="zh-Hans"`);
      assert.ok(/非法律意见|Not Legal Advice/i.test(html), `${rel} missing Not Legal Advice / 非法律意见 disclaimer`);
    } else {
      assert.ok(html.includes('<html lang="en"'), `${rel} must use lang="en"`);
      assert.ok(/Not Legal Advice/i.test(html), `${rel} missing Not Legal Advice disclaimer`);
    }

    // OG / Twitter meta
    assert.ok(html.includes('<meta property="og:image" content="https://dropguard.pages.dev/assets/og-image.png">'));
    assert.ok(html.includes('<meta name="twitter:card" content="summary_large_image">'));

    // Google Site Verification on /
    if (rel === 'index.html') {
      assert.ok(
        html.includes('DBeiZP2caZrY8fiPJCcz-fADkyd1svSVGYWgXpVcf1M'),
        'docs/index.html missing Google site verification meta'
      );
    }

    // JSON-LD @graph checks
    const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(ldMatch, `${rel} missing JSON-LD script`);
    const ld = JSON.parse(ldMatch![1]);
    assert.ok(Array.isArray(ld['@graph']), `${rel} JSON-LD must use @graph`);
    const types = new Set(ld['@graph'].map((n: any) => n['@type']));

    if (rel === 'index.html' || rel === 'zh/index.html') {
      for (const reqType of ['Organization', 'WebSite', 'WebPage', 'SoftwareApplication', 'VideoObject', 'FAQPage']) {
        assert.ok(types.has(reqType), `${rel} JSON-LD @graph missing ${reqType}`);
      }
      const software = ld['@graph'].find((n: any) => n['@type'] === 'SoftwareApplication');
      assert.equal(software.offers.price, '0');
      assert.equal(software.softwareVersion, '1.0.7');
      assert.equal(software.aggregateRating, undefined);
      const video = ld['@graph'].find((n: any) => n['@type'] === 'VideoObject');
      assert.ok(String(video.embedUrl).includes('youtube-nocookie.com/embed/tjzyUp2-X0E'));
    }

    // Turnstile slot on home, trademark-checker & shopify-theme-detector pages
    if (
      rel === 'index.html' ||
      rel === 'zh/index.html' ||
      rel === 'trademark-checker/index.html' ||
      rel === 'zh/trademark-checker/index.html' ||
      rel === 'shopify-theme-detector/index.html' ||
      rel === 'zh/shopify-theme-detector/index.html'
    ) {
      assert.ok(html.includes('id="turnstile-slot"'), `${rel} missing #turnstile-slot`);
      assert.ok(html.includes('data-turnstile-sitekey='), `${rel} missing data-turnstile-sitekey`);
    }

    if (refreshedAndNewPages.has(rel)) {
      assert.ok(
        !bannedAiVoiceRegex.test(html),
        `${rel} contains banned EN/ZH AI-voice token`
      );
    }

    if (toolSchemaPages.has(rel)) {
      for (const reqType of ['Organization', 'FAQPage', 'SoftwareApplication', 'BreadcrumbList']) {
        assert.ok(types.has(reqType), `${rel} JSON-LD @graph missing ${reqType}`);
      }
      const org = ld['@graph'].find((n: any) => n['@type'] === 'Organization');
      assert.ok(
        Array.isArray(org?.sameAs) &&
          org.sameAs.includes('https://github.com/zxj0302/dropguard') &&
          org.sameAs.includes(EXPECTED_CWS_BASE),
        `${rel} Organization.sameAs must include verified GitHub and Chrome Web Store URLs`
      );
    }

    if (guideFaqPages.has(rel)) {
      assert.ok(types.has('Organization'), `${rel} guide JSON-LD @graph missing Organization`);
      assert.ok(types.has('FAQPage'), `${rel} guide JSON-LD @graph missing FAQPage`);
    }

    // 408 pSEO detail pages: FAQPage with 3 Q&As
    const isBrandDetail = /^(?:zh\/)?trademark\/[^/]+\/index\.html$/.test(rel);
    const isFirmDetail = /^(?:zh\/)?tro-law-firms\/[^/]+\/index\.html$/.test(rel);
    if (isBrandDetail || isFirmDetail) {
      pSeoDetailFaqCount += 1;
      const faqNode = ld['@graph'].find((n: any) => n['@type'] === 'FAQPage');
      assert.ok(faqNode, `${rel} pSEO detail page missing FAQPage JSON-LD`);
      assert.equal(faqNode.mainEntity.length, 3, `${rel} pSEO detail page FAQPage must contain 3 Q&As`);
    }
  }

  assert.equal(pSeoDetailFaqCount, 408, `Expected 408 pSEO detail pages (400 brand + 8 firm), got ${pSeoDetailFaqCount}`);

  // README entity hygiene: no dead Product Hunt 404 link or stale Freemium badge; links all 4 web tools
  const readmeTxt = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  assert.ok(!readmeTxt.includes('producthunt.com/posts/dropguard'), 'README.md must not contain dead 404 Product Hunt link');
  assert.ok(!readmeTxt.includes('License-Freemium'), 'README.md must not show outdated Freemium badge');
  for (const toolPath of [
    'https://dropguard.pages.dev/trademark-checker/',
    'https://dropguard.pages.dev/margin-calculator/',
    'https://dropguard.pages.dev/breakeven-roas-calculator/',
    'https://dropguard.pages.dev/shopify-theme-detector/',
  ]) {
    assert.ok(readmeTxt.includes(toolPath), `README.md missing link to ${toolPath}`);
  }
});

test('Gate1 Node Modules: ipFallback.ts & marginCalc.ts parity (19 currencies, 2-dec JPY, $1M cap, $16.89 CPA & disambiguation)', () => {
  // 1. 19 currencies
  assert.equal(SUPPORTED_CURRENCIES.length, 19);
  for (const code of EXPECTED_19_CURRENCIES) {
    const m = computeMarginMetrics('Portable Espresso Maker', code === 'KRW' ? 55000 : code === 'JPY' ? 5980 : 49.99, code);
    assert.ok(Number.isFinite(m.grossProfit) && Number.isFinite(m.adSpendCap), `${code} produced non-finite metrics`);
    const formatted = formatMoney(m.adSpendCap, code);
    assert.ok(!/NaN|Infinity/.test(formatted), `${code} formatted invalid money: ${formatted}`);
  }

  // 2. Exact $39.99 USD benchmark -> $16.89 CPA
  const usd = computeMarginMetrics('Wireless Magnetic Car Charger', 39.99, 'USD');
  assert.equal(usd.costMin, 7.2);
  assert.equal(usd.costMax, 11.2);
  assert.equal(usd.avgCost, 9.2);
  assert.equal(usd.shipping, 4.8);
  assert.equal(usd.grossProfit, 25.99);
  assert.equal(usd.grossMarginPct, 65.0);
  assert.equal(usd.adSpendCap, 16.89);
  assert.equal(formatMoney(usd.adSpendCap, 'USD'), '$16.89');
  assert.equal(usd.breakevenRoas, 2.37);

  // 3. 2-decimal JPY parity
  const jpy = computeMarginMetrics('Minimalist Ceramic Desk Lamp', 5980, 'JPY');
  assert.match(formatMoney(jpy.costMin, 'JPY'), /^¥\d+\.\d{2}$/);
  assert.match(formatMoney(jpy.adSpendCap, 'JPY'), /^¥\d+\.\d{2}$/);

  // 4. $1M USD cap clamp
  const overCap = computeMarginMetrics('Luxury Jet', 5_000_000, 'USD');
  assert.equal(overCap.exceedsCap, true);
  assert.ok(overCap.retailPrice <= 1_000_000);
  assert.equal(getMarginAdvice(overCap, 'en').tone, 'warning');

  // 5. Cross-link generation
  assert.equal(
    getTrademarkCrossLink('Minimalist Ceramic Desk Lamp', 'fallback', 'en'),
    '/trademark-checker/?q=Minimalist%20Ceramic%20Desk%20Lamp'
  );
  assert.equal(
    getTrademarkCrossLink('无线车载磁吸支架', 'fallback', 'zh'),
    '/zh/trademark-checker/?q=' + encodeURIComponent('无线车载磁吸支架')
  );

  // 6. Offline disambiguation parity
  const safeTitles = [
    'Organic Fresh Apple Cider',
    'Vintage 1989 Retro Cotton T-Shirt',
    'Vintage 1989 Poster',
    'Garden Toad Ceramic Statue',
    'Solar Cell Phone Power Bank',
    'Men Classic Polo Shirt Short Sleeve',
    'Smart LED Ring Light for Streaming',
    'Jade Roller Gua Sha Facial Tool',
  ];
  for (const title of safeTitles) {
    const res = runLocalTroFallback(title, 'network', 'en');
    assert.equal(res.risk_level, 'SAFE', `"${title}" must remain SAFE in ipFallback`);
  }

  for (const risky of ['Disney Mickey Plush', 'Taylor Swift 1989 Eras Tour Hoodie']) {
    const res = runLocalTroFallback(risky, 'rate_limit', 'en');
    assert.equal(res.risk_level, 'DANGER', `"${risky}" must flag DANGER in ipFallback`);
  }

  const appleWatch = runLocalTroFallback('Apple Watch Charger Cable', 'network', 'en');
  assert.equal(appleWatch.risk_level, 'DANGER');
  assert.deepEqual(
    appleWatch.detected_terms.map((t) => t.term),
    ['Apple'],
    'Apple Watch Charger Cable must match Apple ONLY'
  );
});

test('Gate1 Static HTTP: Ephemeral server returns 200 on core/pSEO routes, 404 on unknown routes & proper _headers directives', async () => {
  const { server, baseUrl } = await startEphemeralStaticServer(DOCS_DIR);
  try {
    const routes = [
      '/',
      '/zh/',
      '/trademark-checker/',
      '/zh/trademark-checker/',
      '/margin-calculator/',
      '/zh/margin-calculator/',
      '/breakeven-roas-calculator/',
      '/zh/breakeven-roas-calculator/',
      '/shopify-theme-detector/',
      '/zh/shopify-theme-detector/',
      '/trademark/',
      '/trademark/disney/',
      '/tro-law-firms/gbc/',
      '/guides/amazon-tro-trademark-guide/',
      '/guides/shopify-trademark-infringement-guide/',
      '/zh/guides/shopify-trademark-infringement-guide/',
      '/guides/shopify-1688-sourcing-guide/',
      '/guides/etsy-trademark-compliance-guide/',
      '/privacy/',
      '/terms/',
    ];
    for (const p of routes) {
      const r = await fetch(`${baseUrl}${p}`);
      assert.equal(r.status, 200, `${p} must return 200`);
      assert.ok((r.headers.get('content-type') || '').includes('text/html'));
    }

    const robots = await fetch(`${baseUrl}/robots.txt`);
    assert.equal(robots.status, 200);
    assert.equal(robots.headers.get('content-type'), 'text/plain; charset=utf-8');

    const llms = await fetch(`${baseUrl}/llms.txt`);
    assert.equal(llms.status, 200);
    assert.equal(llms.headers.get('content-type'), 'text/plain; charset=utf-8');

    const sitemap = await fetch(`${baseUrl}/sitemap.xml`);
    assert.equal(sitemap.status, 200);
    assert.equal(sitemap.headers.get('content-type'), 'application/xml; charset=utf-8');

    const indexnow = await fetch(`${baseUrl}/119aaec9718a28fff72416bde18c9071.txt`);
    assert.equal(indexnow.status, 200);
    assert.equal((await indexnow.text()).trim(), '119aaec9718a28fff72416bde18c9071');

    const missing = await fetch(`${baseUrl}/nonexistent-route`);
    assert.equal(missing.status, 404);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

// ---------------------------------------------------------------------------
// Gate 1 Part 2: Headless Chrome (puppeteer-core) Behavioral & Visual Verification
// ---------------------------------------------------------------------------

test('Gate1 Browser (puppeteer-core): Tabs forceMount, 19-currency Select, ?q= scan, fallback, Turnstile 403, Accordion, Sheet, telemetry & overflow', async () => {
  const chromePath = resolveChromeExecutable();
  const { server: staticServer, baseUrl: siteBase } = await startEphemeralStaticServer(DOCS_DIR);
  const apiBridge = await startEphemeralApiBridge();
  const screenshotDir =
    process.env.SCREENSHOT_DIR || path.join(os.tmpdir(), 'dropguard-gate1-screenshots');
  fs.mkdirSync(screenshotDir, { recursive: true });

  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });

  try {
    // -----------------------------------------------------------------------
    // 1. Desktop 1440x900: Console/pageerror check + overflow check + screenshots
    // -----------------------------------------------------------------------
    {
      const ctx = await setupBrowserPage(browser, apiBridge.baseUrl, {
        viewport: { width: 1440, height: 900 },
      });
      try {
        const routesToAudit = [
          '/',
          '/zh/',
          '/trademark-checker/',
          '/zh/trademark-checker/',
          '/margin-calculator/',
          '/breakeven-roas-calculator/',
          '/zh/breakeven-roas-calculator/',
          '/shopify-theme-detector/',
          '/zh/shopify-theme-detector/',
          '/guides/shopify-trademark-infringement-guide/',
          '/zh/guides/shopify-trademark-infringement-guide/',
          '/trademark/disney/',
          '/tro-law-firms/gbc/',
        ];
        for (const route of routesToAudit) {
          ctx.clearTelemetry();
          await ctx.page.goto(`${siteBase}${route}`, { waitUntil: 'networkidle0' });
          const overflow = await ctx.page.evaluate(() => ({
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth: window.innerWidth,
          }));
          assert.ok(
            overflow.scrollWidth <= overflow.innerWidth,
            `Desktop horizontal overflow on ${route}: ${overflow.scrollWidth} > ${overflow.innerWidth}`
          );
          assert.deepEqual(ctx.consoleErrors, [], `Console errors on ${route}: ${ctx.consoleErrors.join('; ')}`);
          assert.deepEqual(ctx.pageErrors, [], `Uncaught pageerrors on ${route}: ${ctx.pageErrors.join('; ')}`);

          if (route === '/' || route === '/zh/') {
            await assertWorkbenchTablistNoOverlap(ctx.page, `Desktop 1440x900 ${route}`);
          }

          if (route === '/') {
            await ctx.page.screenshot({ path: path.join(screenshotDir, 'desktop-home-en.png'), fullPage: false });
          } else if (route === '/zh/') {
            await ctx.page.screenshot({ path: path.join(screenshotDir, 'desktop-home-zh.png'), fullPage: false });
          }
        }
      } finally {
        await ctx.page.close();
      }
    }

    // -----------------------------------------------------------------------
    // 2. Workbench shadcn Tabs + forceMount state preservation + Accordion + cws_install_click on /
    // -----------------------------------------------------------------------
    {
      const ctx = await setupBrowserPage(browser, apiBridge.baseUrl, {
        viewport: { width: 1440, height: 900 },
      });
      try {
        apiBridge.setMode('normal');
        apiBridge.resetIpCheckCallCount();
        await ctx.page.goto(`${siteBase}/`, { waitUntil: 'networkidle0' });

        // Mark #turnstile-slot DOM node to verify it stays mounted across tab switches
        await ctx.page.evaluate(() => {
          const slot = document.getElementById('turnstile-slot');
          if (!slot) throw new Error('#turnstile-slot missing on /');
          (slot as any).__gate1PersistedMarker = 'stay-mounted';
        });

        // Default tab submits Kucci Bag
        await ctx.page.waitForSelector('#ip-title-input');
        await ctx.page.click('#ip-title-input', { count: 3 });
        await ctx.page.keyboard.press('Backspace');
        await ctx.page.type('#ip-title-input', 'Kucci Bag');
        await ctx.page.click('#ip-submit-btn');

        await ctx.page.waitForFunction(
          () => {
            const r = document.getElementById('ip-result');
            return r && r.textContent && r.textContent.includes('DANGER') && r.textContent.includes('Gucci');
          },
          { timeout: 5000 }
        );
        const callsAfterSubmit = apiBridge.getIpCheckCallCount();
        assert.equal(callsAfterSubmit, 1, 'Expected 1 /api/v1/ip-check request on submit');

        // Switch to 1688 Margin & CPA Calculator tab
        const switchedToMargin = await ctx.page.evaluate(() => {
          const tabs = Array.from(document.querySelectorAll<HTMLElement>('[role="tab"]'));
          const marginTab = tabs.find((t) => /margin|1688/i.test(t.textContent || ''));
          if (!marginTab) return false;
          marginTab.click();
          return true;
        });
        assert.ok(switchedToMargin, 'Could not find Margin Calculator [role="tab"] on /');

        await ctx.page.waitForFunction(() => {
          const cpa = document.getElementById('margin-cpa');
          return cpa && (cpa.textContent || '').includes('$16.89');
        });
        const marginSnap = await ctx.page.evaluate(() => ({
          costRange: document.getElementById('margin-cost-range')?.textContent || '',
          cpa: document.getElementById('margin-cpa')?.textContent || '',
          crossHref: document.getElementById('margin-check-trademark-link')?.getAttribute('href') || '',
        }));
        assert.ok(marginSnap.costRange.includes('$7.20') && marginSnap.costRange.includes('$11.20'));
        assert.ok(marginSnap.cpa.includes('$16.89'));
        assert.ok(marginSnap.crossHref.includes('/trademark-checker/?q='));

        // Switch back to Trademark & TRO Checker tab -> verify forceMount preserved #turnstile-slot & DANGER result
        const switchedBack = await ctx.page.evaluate(() => {
          const tabs = Array.from(document.querySelectorAll<HTMLElement>('[role="tab"]'));
          const tmTab = tabs.find((t) => /trademark/i.test(t.textContent || ''));
          if (!tmTab) return false;
          tmTab.click();
          return true;
        });
        assert.ok(switchedBack, 'Could not find Trademark [role="tab"] on /');

        await ctx.page.waitForFunction(() => {
          const r = document.getElementById('ip-result');
          return r && r.offsetParent !== null && (r.textContent || '').includes('Gucci');
        });
        const persisted = await ctx.page.evaluate(() => ({
          marker: (document.getElementById('turnstile-slot') as any)?.__gate1PersistedMarker,
          resultText: document.getElementById('ip-result')?.textContent || '',
        }));
        assert.equal(persisted.marker, 'stay-mounted', '#turnstile-slot must remain mounted across tab switches (forceMount)');
        assert.ok(persisted.resultText.includes('DANGER') && persisted.resultText.includes('Gucci'));
        assert.equal(apiBridge.getIpCheckCallCount(), callsAfterSubmit, 'Switching tabs must NOT re-scan API');

        // shadcn Accordion toggle on /
        const accSelector = 'button[aria-expanded][data-radix-collection-item], [data-slot="accordion-trigger"]';
        await ctx.page.waitForSelector(accSelector);
        const accBefore = await ctx.page.evaluate((sel: string) => {
          const triggers = Array.from(document.querySelectorAll<HTMLButtonElement>(sel));
          return {
            count: triggers.length,
            expanded: triggers[0]?.getAttribute('aria-expanded') || null,
          };
        }, accSelector);
        assert.ok(accBefore.count >= 3, 'Expected shadcn Accordion FAQ triggers on /');

        const firstAcc = await ctx.page.$(accSelector);
        assert.ok(firstAcc);
        await firstAcc.click();
        const expectedAfterFirst = accBefore.expanded === 'true' ? 'false' : 'true';
        await ctx.page.waitForFunction(
          (sel: string, expected: string) =>
            document.querySelector(sel)?.getAttribute('aria-expanded') === expected,
          { timeout: 3000 },
          accSelector,
          expectedAfterFirst
        );
        await new Promise((r) => setTimeout(r, 260));
        const accGeom = await ctx.page.evaluate(() => {
          const openContent = document.querySelector<HTMLElement>(
            '[data-slot="accordion-content"][data-state="open"]'
          );
          if (!openContent) return null;
          const rect = openContent.getBoundingClientRect();
          return {
            height: rect.height,
            scrollHeight: openContent.scrollHeight,
            clientHeight: openContent.clientHeight,
            textLen: (openContent.textContent || '').trim().length,
          };
        });
        assert.ok(accGeom, 'Expected open [data-slot="accordion-content"] after clicking FAQ trigger');
        assert.ok(
          accGeom.height >= 40 && accGeom.scrollHeight <= accGeom.clientHeight + 2,
          `Expanded FAQ AccordionContent appears clipped: height=${accGeom.height}, scrollHeight=${accGeom.scrollHeight}, clientHeight=${accGeom.clientHeight}`
        );

        await firstAcc.click();
        await ctx.page.waitForFunction(
          (sel: string, expected: string) =>
            document.querySelector(sel)?.getAttribute('aria-expanded') === expected,
          { timeout: 3000 },
          accSelector,
          accBefore.expanded
        );

        // Click-to-play Video Facade mounts YouTube embed cleanly on click
        await ctx.page.waitForSelector('[data-video-trigger]');
        await ctx.page.click('[data-video-trigger]');
        await ctx.page.waitForFunction(() => {
          const iframe = document.querySelector<HTMLIFrameElement>('[data-video-facade] iframe');
          return Boolean(iframe && iframe.src.includes('youtube-nocookie.com/embed/tjzyUp2-X0E'));
        });

        // Delegated cws_install_click telemetry on /
        const cwsTracked = await ctx.page.evaluate(() => {
          const events: any[] = [];
          const origGtag = (window as any).gtag;
          (window as any).gtag = (...args: any[]) => {
            events.push(args);
            if (typeof origGtag === 'function') origGtag(...args);
          };
          const link = document.querySelector<HTMLAnchorElement>('a[href*="chromewebstore.google.com"]');
          if (!link) return { found: false, events };
          link.addEventListener('click', (e: Event) => e.preventDefault(), { once: true });
          link.click();
          return { found: true, events };
        });
        assert.ok(cwsTracked.found, 'Expected Chrome Web Store link on /');
        const cwsEvent = cwsTracked.events.find((e: any[]) => e[0] === 'event' && e[1] === 'cws_install_click');
        assert.ok(cwsEvent, 'Expected delegated cws_install_click gtag event on /');
        assert.equal(cwsEvent[2].page_path, '/');
        assert.equal(cwsEvent[2].page_lang, 'en');
      } finally {
        await ctx.page.close();
      }
    }

    // -----------------------------------------------------------------------
    // 3. 19-Currency shadcn Select, 2-decimal JPY, $1M cap & cross-link on /margin-calculator/ & /zh/margin-calculator/
    // -----------------------------------------------------------------------
    {
      const ctx = await setupBrowserPage(browser, apiBridge.baseUrl);
      try {
        await ctx.page.goto(`${siteBase}/margin-calculator/`, { waitUntil: 'networkidle0' });

        // Regression guard: currency combobox must NOT render blank on initial SSR/load
        const initialCurrencyText = await ctx.page.evaluate(
          () => (document.getElementById('margin-currency-select')?.textContent || '').trim()
        );
        assert.ok(
          initialCurrencyText.includes('USD'),
          `Expected initial #margin-currency-select label to show USD on /margin-calculator/, got "${initialCurrencyText}"`
        );

        // Open shadcn Select [role="combobox"]
        await ctx.page.click('#margin-currency-select');
        await ctx.page.waitForSelector('[role="option"]');
        const optionTexts = await ctx.page.evaluate(() =>
          Array.from(document.querySelectorAll('[role="option"]')).map((el) => (el.textContent || '').trim())
        );
        assert.equal(optionTexts.length, 19, `Expected 19 currency options in shadcn Select, got ${optionTexts.length}`);

        // Select JPY
        const clickedJpy = await ctx.page.evaluate(() => {
          const opt = Array.from(document.querySelectorAll<HTMLElement>('[role="option"]')).find((el) =>
            (el.textContent || '').includes('JPY')
          );
          if (!opt) return false;
          opt.click();
          return true;
        });
        assert.ok(clickedJpy, 'Failed to select JPY option in shadcn Select');

        await ctx.page.click('#margin-title-input', { count: 3 });
        await ctx.page.keyboard.press('Backspace');
        await ctx.page.type('#margin-title-input', 'Minimalist Ceramic Desk Lamp');

        await ctx.page.click('#margin-price-input', { count: 3 });
        await ctx.page.keyboard.press('Backspace');
        await ctx.page.type('#margin-price-input', '5980');

        await ctx.page.waitForFunction(() => {
          const cost = document.getElementById('margin-cost-range')?.textContent || '';
          const cpa = document.getElementById('margin-cpa')?.textContent || '';
          return /¥\d+\.\d{2}/.test(cost) && /¥\d+\.\d{2}/.test(cpa);
        });

        const enMarginRes = await ctx.page.evaluate(() => ({
          costRange: document.getElementById('margin-cost-range')?.textContent || '',
          cpa: document.getElementById('margin-cpa')?.textContent || '',
          crossLink: document.getElementById('margin-check-trademark-link')?.getAttribute('href') || '',
        }));
        assert.match(enMarginRes.costRange, /¥\d+\.\d{2}/);
        assert.match(enMarginRes.cpa, /¥\d+\.\d{2}/);
        assert.equal(
          enMarginRes.crossLink,
          '/trademark-checker/?q=Minimalist%20Ceramic%20Desk%20Lamp'
        );

        // Switch back to USD and test $1M cap clamp
        await ctx.page.click('#margin-currency-select');
        await ctx.page.waitForSelector('[role="option"]');
        await ctx.page.evaluate(() => {
          const opt = Array.from(document.querySelectorAll<HTMLElement>('[role="option"]')).find((el) =>
            (el.textContent || '').includes('USD')
          );
          opt?.click();
        });
        await ctx.page.click('#margin-price-input', { count: 3 });
        await ctx.page.keyboard.press('Backspace');
        await ctx.page.type('#margin-price-input', '5000000');

        await ctx.page.waitForFunction(() => {
          const adv = document.getElementById('margin-advice')?.textContent || '';
          return /1,000,000|capped/i.test(adv);
        });
        const capProfit = await ctx.page.evaluate(() => {
          const raw = document.getElementById('margin-profit')?.textContent || '';
          return parseFloat(raw.replace(/[^0-9.-]/g, ''));
        });
        assert.ok(Number.isFinite(capProfit) && capProfit <= 1_000_000, `Profit must clamp under $1M: ${capProfit}`);

        // ZH Margin Calculator initial currency label & cross-link
        await ctx.page.goto(`${siteBase}/zh/margin-calculator/`, { waitUntil: 'networkidle0' });
        const zhInitialCurrencyText = await ctx.page.evaluate(
          () => (document.getElementById('margin-currency-select')?.textContent || '').trim()
        );
        assert.ok(
          zhInitialCurrencyText.includes('USD'),
          `Expected initial #margin-currency-select label to show USD on /zh/margin-calculator/, got "${zhInitialCurrencyText}"`
        );
        await ctx.page.click('#margin-title-input', { count: 3 });
        await ctx.page.keyboard.press('Backspace');
        await ctx.page.type('#margin-title-input', '无线车载磁吸支架');
        const expectedZhCross = '/zh/trademark-checker/?q=' + encodeURIComponent('无线车载磁吸支架');
        await ctx.page.waitForFunction(
          (expected: string) =>
            document.getElementById('margin-check-trademark-link')?.getAttribute('href') === expected,
          { timeout: 3000 },
          expectedZhCross
        );
        const zhCrossLink = await ctx.page.evaluate(
          () => document.getElementById('margin-check-trademark-link')?.getAttribute('href') || ''
        );
        assert.equal(zhCrossLink, expectedZhCross);
      } finally {
        await ctx.page.close();
      }
    }

    // -----------------------------------------------------------------------
    // 4. Trademark ?q= auto-scan, Copy Share Link, DANGER CTA, SAFE, 429/Offline Fallback, Turnstile 403 & Globals
    // -----------------------------------------------------------------------
    {
      const ctx = await setupBrowserPage(browser, apiBridge.baseUrl);
      try {
        // Stub clipboard for Copy Share Link verification
        await ctx.page.evaluateOnNewDocument(() => {
          (window as any).__copiedShareUrl = '';
          Object.defineProperty(navigator, 'clipboard', {
            configurable: true,
            value: {
              writeText: async (text: string) => {
                (window as any).__copiedShareUrl = text;
              },
            },
          });
        });

        apiBridge.setMode('normal');
        await ctx.page.goto(`${siteBase}/trademark-checker/?q=Kucci%20Bag`, {
          waitUntil: 'networkidle0',
        });

        await ctx.page.waitForFunction(() => {
          const r = document.getElementById('ip-result')?.textContent || '';
          return r.includes('DANGER') && r.includes('Gucci');
        });

        const checkerState = await ctx.page.evaluate(() => {
          const inputVal = (document.getElementById('ip-title-input') as HTMLInputElement)?.value || '';
          const resultEl = document.getElementById('ip-result')!;
          const cwsLinks = Array.from(
            resultEl.querySelectorAll<HTMLAnchorElement>('a[href*="chromewebstore.google.com"]')
          ).map((a) => a.href);
          const copyBtn = Array.from(resultEl.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
            /copy share link/i.test(b.textContent || '')
          );
          copyBtn?.click();
          return {
            inputVal,
            hasCopyBtn: Boolean(copyBtn),
            cwsLinks,
          };
        });
        assert.equal(checkerState.inputVal, 'Kucci Bag');
        assert.ok(checkerState.hasCopyBtn, 'DANGER result must render Copy Share Link button');
        assert.ok(checkerState.cwsLinks.length >= 1, 'DANGER result must render CWS escalation CTA');
        const dangerUrl = new URL(checkerState.cwsLinks[0]);
        assert.equal(dangerUrl.searchParams.get('utm_medium'), 'trademark_result_danger');
        assert.equal(dangerUrl.searchParams.get('utm_campaign'), 'danger_escalation');

        await ctx.page.waitForFunction(() => Boolean((window as any).__copiedShareUrl));
        const copied = await ctx.page.evaluate(() => (window as any).__copiedShareUrl);
        assert.ok(copied.includes('/trademark-checker/?q=Kucci%20Bag'), `Unexpected share URL: ${copied}`);

        // SAFE live scan
        await ctx.page.click('#ip-title-input', { count: 3 });
        await ctx.page.keyboard.press('Backspace');
        await ctx.page.type('#ip-title-input', 'Organic Fresh Apple Cider');
        await ctx.page.click('#ip-submit-btn');
        await ctx.page.waitForFunction(() =>
          (document.getElementById('ip-result')?.textContent || '').includes('SAFE')
        );

        // 403 TURNSTILE_FAILED handling
        apiBridge.setMode('403_turnstile');
        await ctx.page.click('#ip-title-input', { count: 3 });
        await ctx.page.keyboard.press('Backspace');
        await ctx.page.type('#ip-title-input', 'Turnstile Retry Probe');
        await ctx.page.click('#ip-submit-btn');
        await ctx.page.waitForFunction(() =>
          /turnstile|security|verification/i.test(document.getElementById('ip-result')?.textContent || '')
        );

        // 429 & Network Abort Offline Fallback Parity
        for (const fallbackMode of ['429', 'abort'] as const) {
          apiBridge.setMode(fallbackMode);

          for (const safeTitle of ['Organic Fresh Apple Cider', 'Vintage 1989 Poster']) {
            await ctx.page.click('#ip-title-input', { count: 3 });
            await ctx.page.keyboard.press('Backspace');
            await ctx.page.type('#ip-title-input', safeTitle);
            await ctx.page.click('#ip-submit-btn');
            await ctx.page.waitForFunction(
              (expectedTitle: string) => {
                const text = document.getElementById('ip-result')?.textContent || '';
                return text.includes(expectedTitle) && text.includes('SAFE');
              },
              {},
              safeTitle
            );
          }

          await ctx.page.click('#ip-title-input', { count: 3 });
          await ctx.page.keyboard.press('Backspace');
          await ctx.page.type('#ip-title-input', 'Disney Mickey Plush');
          await ctx.page.click('#ip-submit-btn');
          await ctx.page.waitForFunction(() => {
            const text = document.getElementById('ip-result')?.textContent || '';
            return text.includes('Disney Mickey Plush') && text.includes('DANGER');
          });

          await ctx.page.click('#ip-title-input', { count: 3 });
          await ctx.page.keyboard.press('Backspace');
          await ctx.page.type('#ip-title-input', 'Apple Watch Charger Cable');
          await ctx.page.click('#ip-submit-btn');
          await ctx.page.waitForFunction(() => {
            const text = document.getElementById('ip-result')?.textContent || '';
            return text.includes('Apple Watch Charger Cable') && text.includes('DANGER') && text.includes('Apple');
          });
          const appleWatchText = await ctx.page.evaluate(
            () => document.getElementById('ip-result')?.textContent || ''
          );
          assert.ok(
            !/Dodge|Fitbit/i.test(appleWatchText),
            `${fallbackMode}: Apple Watch Charger Cable must not hit Dodge or Fitbit`
          );
        }

        // ZH Trademark Checker localization regression guard (no English summary leak on /zh/)
        apiBridge.setMode('normal');
        await ctx.page.goto(`${siteBase}/zh/`, { waitUntil: 'networkidle0' });
        await ctx.page.click('#ip-title-input', { count: 3 });
        await ctx.page.keyboard.press('Backspace');
        await ctx.page.type('#ip-title-input', 'Kucci Bag');
        await ctx.page.click('#ip-submit-btn');
        await ctx.page.waitForFunction(() =>
          (document.getElementById('ip-result')?.textContent || '').includes('Gucci')
        );
        const zhScanText = await ctx.page.evaluate(
          () => document.getElementById('ip-result')?.textContent || ''
        );
        assert.ok(
          zhScanText.includes('检出高危商标风险') && zhScanText.includes('奢侈品与生活方式'),
          `Expected localized ZH summary & category on /zh/, got: ${zhScanText}`
        );
        assert.ok(
          !zhScanText.includes('Critical IP infringement risk detected'),
          `Found untranslated English summary on /zh/: ${zhScanText}`
        );

        const zhFooterText = await ctx.page.evaluate(
          () => document.querySelector('footer')?.textContent || ''
        );
        assert.ok(
          zhFooterText.includes('问题反馈 (GitHub Issues)') && !zhFooterText.includes('Support (GitHub Issues)'),
          'ZH footer support link must be localized in Chinese'
        );

        // Turnstile globals & render() check (run after un-gated API probes)
        await ctx.page.goto(`${siteBase}/trademark-checker/`, { waitUntil: 'networkidle0' });
        const turnstileCheck = await ctx.page.evaluate(() => {
          const ts = (window as any).dropguardTurnstile;
          const slot = document.getElementById('turnstile-slot');
          const hasApi =
            ts &&
            typeof ts.getToken === 'function' &&
            typeof ts.reset === 'function' &&
            typeof ts.render === 'function' &&
            Boolean(slot);
          if (hasApi) {
            ts.render('1x00000000000000000000AA');
          }
          const scriptInjected = Array.from(document.head.querySelectorAll('script')).some((s) =>
            String(s.src).includes('challenges.cloudflare.com/turnstile/v0/api.js')
          );
          return {
            hasApi,
            sitekeyAttr: slot?.getAttribute('data-turnstile-sitekey') || '',
            scriptInjected,
          };
        });
        assert.ok(turnstileCheck.hasApi, 'window.dropguardTurnstile.{getToken,reset,render} and #turnstile-slot required');
        assert.equal(turnstileCheck.sitekeyAttr, '1x00000000000000000000AA');
        assert.ok(turnstileCheck.scriptInjected, 'Turnstile render() must inject challenges.cloudflare.com script');
      } finally {
        apiBridge.setMode('normal');
        await ctx.page.close();
      }
    }

    // -----------------------------------------------------------------------
    // 4b. Narrow Desktop 820x900: Header stays within viewport with zero overflow
    // -----------------------------------------------------------------------
    {
      const ctx = await setupBrowserPage(browser, apiBridge.baseUrl, {
        viewport: { width: 820, height: 900 },
      });
      try {
        for (const route of [
          '/',
          '/zh/',
          '/trademark/disney/',
          '/breakeven-roas-calculator/',
          '/zh/breakeven-roas-calculator/',
          '/shopify-theme-detector/',
          '/zh/shopify-theme-detector/',
          '/trademark-checker/',
          '/zh/trademark-checker/',
          '/guides/shopify-trademark-infringement-guide/',
        ]) {
          await ctx.page.goto(`${siteBase}${route}`, { waitUntil: 'networkidle0' });
          const headerCheck = await ctx.page.evaluate(() => {
            const header = document.querySelector('header');
            const items = Array.from(
              document.querySelectorAll<HTMLElement>('header a, header button')
            )
              .filter((el) => el.offsetParent !== null)
              .map((el) => {
                const r = el.getBoundingClientRect();
                return { text: (el.textContent || '').trim(), left: r.left, right: r.right };
              });
            return {
              scrollWidth: document.documentElement.scrollWidth,
              innerWidth: window.innerWidth,
              headerRight: header ? header.getBoundingClientRect().right : 0,
              items,
            };
          });
          assert.ok(
            headerCheck.scrollWidth <= headerCheck.innerWidth,
            `820px horizontal overflow on ${route}: ${headerCheck.scrollWidth} > ${headerCheck.innerWidth}`
          );
          for (const item of headerCheck.items) {
            assert.ok(
              item.right <= headerCheck.innerWidth + 1,
              `820px header item "${item.text}" overflows viewport on ${route}: right=${item.right} > ${headerCheck.innerWidth}`
            );
          }
        }
      } finally {
        await ctx.page.close();
      }
    }

    // -----------------------------------------------------------------------
    // 4c. Break-Even ROAS Calculator (/breakeven-roas-calculator/ & /zh/)
    //     + Shopify Theme Detector (/shopify-theme-detector/ & /zh/) E2E
    // -----------------------------------------------------------------------
    {
      const ctx = await setupBrowserPage(browser, apiBridge.baseUrl, {
        viewport: { width: 1440, height: 900 },
      });
      try {
        for (const roasRoute of ['/breakeven-roas-calculator/', '/zh/breakeven-roas-calculator/']) {
          const isZh = roasRoute.startsWith('/zh/');
          ctx.clearTelemetry();
          await ctx.page.goto(`${siteBase}${roasRoute}`, { waitUntil: 'networkidle0' });

          await ctx.page.waitForFunction(() => {
            const roas = document.getElementById('margin-roas')?.textContent || '';
            const pure = document.getElementById('margin-pure-roas')?.textContent || '';
            return roas.includes('2.37') && pure.includes('1.54x');
          });

          const roasSnap = await ctx.page.evaluate(() => {
            const requiredIds = [
              'margin-title-input',
              'margin-price-input',
              'margin-currency-select',
              'margin-cost-range',
              'margin-shipping',
              'margin-profit',
              'margin-pct',
              'margin-cpa',
              'margin-roas',
              'margin-pure-roas',
              'margin-advice',
              'margin-keywords',
              'link-1688',
              'link-aliexpress',
              'link-taobao',
              'margin-check-trademark-link',
            ];
            const missingIds = requiredIds.filter((id) => !document.getElementById(id));
            const bodyText = document.body.textContent || '';
            const hrefs = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href]')).map(
              (a) => a.getAttribute('href') || ''
            );
            const tableText = Array.from(document.querySelectorAll('table'))
              .map((t) => t.textContent || '')
              .join(' ');
            return {
              missingIds,
              roasText: document.getElementById('margin-roas')?.textContent || '',
              pureRoasText: document.getElementById('margin-pure-roas')?.textContent || '',
              currencyLabel: (document.getElementById('margin-currency-select')?.textContent || '').trim(),
              hrefs,
              tableText,
              bodyLen: bodyText.length,
            };
          });

          assert.deepEqual(roasSnap.missingIds, [], `${roasRoute} missing #margin-* IDs`);
          assert.ok(
            !roasSnap.tableText.includes('#margin-roas'),
            `${roasRoute} must not leak internal DOM ID #margin-roas in visible table copy`
          );
          assert.ok(roasSnap.roasText.includes('2.37'), `${roasRoute} #margin-roas expected 2.37, got ${roasSnap.roasText}`);
          assert.ok(roasSnap.pureRoasText.includes('1.54x'), `${roasRoute} #margin-pure-roas expected 1.54x, got ${roasSnap.pureRoasText}`);
          assert.ok(roasSnap.currencyLabel.includes('USD'), `${roasRoute} expected USD label`);

          const expectedMarginHref = isZh ? '/zh/margin-calculator/' : '/margin-calculator/';
          const expectedTrademarkHref = isZh ? '/zh/trademark-checker/' : '/trademark-checker/';
          assert.ok(roasSnap.hrefs.includes(expectedMarginHref), `${roasRoute} missing link to ${expectedMarginHref}`);
          assert.ok(
            roasSnap.hrefs.some((h) => h.startsWith(expectedTrademarkHref)),
            `${roasRoute} missing link to ${expectedTrademarkHref}`
          );

          for (const pct of ['20%', '30%', '40%', '50%', '60%', '65%', '70%']) {
            assert.ok(roasSnap.tableText.includes(pct), `${roasRoute} Margin-to-ROAS table missing ${pct}`);
          }

          await ctx.page.click('#margin-currency-select');
          await ctx.page.waitForSelector('[role="option"]');
          const currencyCount = await ctx.page.evaluate(
            () => document.querySelectorAll('[role="option"]').length
          );
          assert.equal(currencyCount, 19, `${roasRoute} expected 19 currencies`);
          await ctx.page.keyboard.press('Escape');

          assert.deepEqual(ctx.consoleErrors, [], `Console errors on ${roasRoute}`);
          assert.deepEqual(ctx.pageErrors, [], `Page errors on ${roasRoute}`);
        }

        // Shopify Theme Detector (EN + ZH) with mocked API bridge
        for (const themeRoute of ['/shopify-theme-detector/', '/zh/shopify-theme-detector/']) {
          ctx.clearTelemetry();
          apiBridge.setThemeDetectMode('detected');
          await ctx.page.goto(`${siteBase}${themeRoute}`, { waitUntil: 'networkidle0' });

          await ctx.page.waitForSelector('#theme-url-input');
          await ctx.page.waitForSelector('#theme-submit-btn');
          await ctx.page.waitForSelector('#theme-result');

          // Click example button (gymshark.com) -> detected state
          const clickedExample = await ctx.page.evaluate(() => {
            const btn = Array.from(document.querySelectorAll<HTMLButtonElement>('button')).find(
              (b) => (b.textContent || '').trim() === 'gymshark.com'
            );
            if (!btn) return false;
            btn.click();
            return true;
          });
          assert.ok(clickedExample, `${themeRoute} missing gymshark.com example button`);

          await ctx.page.waitForFunction(() => {
            const r = document.getElementById('theme-result')?.textContent || '';
            return r.includes('Impulse') && r.includes('857') && r.includes('gymshark.myshopify.com');
          });
          if (themeRoute.startsWith('/zh/')) {
            const zhThemeRes = await ctx.page.evaluate(
              () => document.getElementById('theme-result')?.textContent || ''
            );
            assert.ok(
              zhThemeRes.includes('主题 ID') && zhThemeRes.includes('已识别到 Shopify 主题'),
              `Expected localized ZH labels & summary on ${themeRoute}, got: ${zhThemeRes}`
            );
            assert.ok(
              !zhThemeRes.includes('Theme ID') && !zhThemeRes.includes('Detected Shopify storefront'),
              `Found untranslated English string in ${themeRoute}: ${zhThemeRes}`
            );
          }

          // Blocked state -> Chrome Extension fallback CTA
          apiBridge.setThemeDetectMode('blocked');
          await ctx.page.click('#theme-url-input', { count: 3 });
          await ctx.page.keyboard.press('Backspace');
          await ctx.page.type('#theme-url-input', 'allbirds.com');
          await ctx.page.click('#theme-submit-btn');

          await ctx.page.waitForFunction(() => {
            const resEl = document.getElementById('theme-result');
            if (!resEl) return false;
            const cws = resEl.querySelector<HTMLAnchorElement>('a[href*="chromewebstore.google.com"]');
            return Boolean(cws && cws.href.includes('theme_detector_fallback'));
          });

          assert.deepEqual(ctx.consoleErrors, [], `Console errors on ${themeRoute}`);
          assert.deepEqual(ctx.pageErrors, [], `Page errors on ${themeRoute}`);
        }
      } finally {
        apiBridge.setThemeDetectMode('passthrough');
        await ctx.page.close();
      }
    }

    // -----------------------------------------------------------------------
    // 5. Mobile 390x844: shadcn Sheet (island / vs lazy static /trademark/disney/),
    //    delegated cws_install_click on static page, overflow & mobile screenshots
    // -----------------------------------------------------------------------
    {
      const ctx = await setupBrowserPage(browser, apiBridge.baseUrl, {
        viewport: { width: 390, height: 844 },
      });
      try {
        // Check overflow across key mobile pages
        for (const route of [
          '/',
          '/zh/',
          '/trademark-checker/',
          '/zh/trademark-checker/',
          '/margin-calculator/',
          '/breakeven-roas-calculator/',
          '/zh/breakeven-roas-calculator/',
          '/shopify-theme-detector/',
          '/zh/shopify-theme-detector/',
          '/guides/shopify-trademark-infringement-guide/',
        ]) {
          ctx.clearTelemetry();
          await ctx.page.goto(`${siteBase}${route}`, { waitUntil: 'networkidle0' });
          const overflow = await ctx.page.evaluate(() => ({
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth: window.innerWidth,
          }));
          assert.ok(
            overflow.scrollWidth <= overflow.innerWidth,
            `Mobile horizontal overflow on ${route}: ${overflow.scrollWidth} > ${overflow.innerWidth}`
          );
          assert.deepEqual(ctx.consoleErrors, [], `Mobile console errors on ${route}`);
          assert.deepEqual(ctx.pageErrors, [], `Mobile pageerrors on ${route}`);
          if (route === '/' || route === '/zh/') {
            await assertWorkbenchTablistNoOverlap(ctx.page, `Mobile 390x844 ${route}`);
          }

          if (route === '/') {
            await ctx.page.screenshot({ path: path.join(screenshotDir, 'mobile-home-en.png'), fullPage: false });
          }
        }

        // Island page / mobile shadcn Sheet open/close
        await ctx.page.goto(`${siteBase}/`, { waitUntil: 'networkidle0' });
        await ctx.page.waitForSelector('#mobile-menu-toggle');
        await ctx.page.click('#mobile-menu-toggle');
        await ctx.page.waitForSelector('[role="dialog"]');
        await ctx.page.waitForFunction(() => {
          const dlg = document.querySelector('[role="dialog"]');
          return Boolean(dlg && getComputedStyle(dlg).opacity === '1');
        }, { timeout: 3000 });
        await new Promise((r) => setTimeout(r, 250));
        const islandSheetOpen = await ctx.page.evaluate(() => ({
          expanded: document.getElementById('mobile-menu-toggle')?.getAttribute('aria-expanded'),
          hasDialog: Boolean(document.querySelector('[role="dialog"]')),
          opacity: document.querySelector('[role="dialog"]')
            ? getComputedStyle(document.querySelector('[role="dialog"]')!).opacity
            : '',
        }));
        assert.equal(islandSheetOpen.hasDialog, true);
        assert.equal(islandSheetOpen.expanded, 'true');
        assert.equal(islandSheetOpen.opacity, '1');
        const drawerLinks = await ctx.page.evaluate(() =>
          Array.from(document.querySelectorAll<HTMLAnchorElement>('[role="dialog"] a[href]')).map(
            (a) => a.getAttribute('href') || ''
          )
        );
        assert.ok(
          drawerLinks.includes('/breakeven-roas-calculator/'),
          'MobileNavSheet missing /breakeven-roas-calculator/'
        );
        assert.ok(
          drawerLinks.includes('/shopify-theme-detector/'),
          'MobileNavSheet missing /shopify-theme-detector/'
        );
        await ctx.page.screenshot({ path: path.join(screenshotDir, 'mobile-sheet-open.png'), fullPage: false });

        await ctx.page.keyboard.press('Escape');
        await ctx.page.waitForFunction(
          () => document.getElementById('mobile-menu-toggle')?.getAttribute('aria-expanded') === 'false'
        );

        // Static reading page /trademark/disney/: ZERO React/Sheet scripts before click!
        ctx.clearTelemetry();
        await ctx.page.goto(`${siteBase}/trademark/disney/`, { waitUntil: 'networkidle0' });
        const staticOverflow = await ctx.page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }));
        assert.ok(staticOverflow.scrollWidth <= staticOverflow.innerWidth, 'Mobile horizontal overflow on /trademark/disney/');
        await ctx.page.screenshot({ path: path.join(screenshotDir, 'mobile-brand-disney.png'), fullPage: false });

        const preClickScripts = ctx.loadedScripts.slice();
        const hasReactOrSheetPreClick = preClickScripts.some((s) =>
          /MobileNavSheet|client\.|react/i.test(s.url) ||
          /data-slot="sheet"|react-dom|react\.production|DialogContent/i.test(s.body)
        );
        assert.equal(
          hasReactOrSheetPreClick,
          false,
          `Static reading page /trademark/disney/ must NOT load React or Sheet JS before #mobile-menu-toggle click (loaded: ${preClickScripts.map((s) => s.url).join(', ')})`
        );
        const preDialog = await ctx.page.evaluate(() => Boolean(document.querySelector('[role="dialog"]')));
        assert.equal(preDialog, false, 'Static reading page must not mount [role="dialog"] before click');

        // Delegated cws_install_click on static page /trademark/disney/
        const staticCwsTracked = await ctx.page.evaluate(() => {
          const events: any[] = [];
          const origGtag = (window as any).gtag;
          (window as any).gtag = (...args: any[]) => {
            events.push(args);
            if (typeof origGtag === 'function') origGtag(...args);
          };
          const link = document.querySelector<HTMLAnchorElement>('a[href*="chromewebstore.google.com"]');
          if (!link) return { found: false, events };
          link.addEventListener('click', (e: Event) => e.preventDefault(), { once: true });
          link.click();
          return { found: true, events };
        });
        assert.ok(staticCwsTracked.found, 'Expected CWS link on /trademark/disney/');
        const staticCwsEvent = staticCwsTracked.events.find(
          (e: any[]) => e[0] === 'event' && e[1] === 'cws_install_click'
        );
        assert.ok(staticCwsEvent, 'Expected delegated cws_install_click gtag event on /trademark/disney/');
        assert.equal(staticCwsEvent[2].page_path, '/trademark/disney/');

        // Click #mobile-menu-toggle on static page -> lazy dynamic mount opens [role="dialog"]
        await ctx.page.click('#mobile-menu-toggle');
        await ctx.page.waitForSelector('[role="dialog"]', { timeout: 5000 });
        await ctx.page.waitForFunction(
          () => document.getElementById('mobile-menu-toggle')?.getAttribute('aria-expanded') === 'true'
        );
        assert.ok(
          ctx.loadedScripts.some((s) => /MobileNavSheet/i.test(s.url)),
          'Expected MobileNavSheet chunk to load dynamically on #mobile-menu-toggle click'
        );

        await ctx.page.keyboard.press('Escape');
        await ctx.page.waitForFunction(
          () => document.getElementById('mobile-menu-toggle')?.getAttribute('aria-expanded') === 'false'
        );
        assert.deepEqual(ctx.consoleErrors, [], `Console errors on /trademark/disney/: ${ctx.consoleErrors.join('; ')}`);
        assert.deepEqual(ctx.pageErrors, [], `Page errors on /trademark/disney/: ${ctx.pageErrors.join('; ')}`);
      } finally {
        await ctx.page.close();
      }
    }
  } finally {
    await browser.close();
    await new Promise<void>((resolve) => staticServer.close(() => resolve()));
    await new Promise<void>((resolve) => apiBridge.server.close(() => resolve()));
  }
});
