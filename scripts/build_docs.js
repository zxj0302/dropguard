#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const zlib = require('node:zlib');
const { execFileSync } = require('node:child_process');

const ROOT_DIR = path.resolve(__dirname, '..');
const DOCS_DIR = path.join(ROOT_DIR, 'docs');
const ASSETS_DIR = path.join(DOCS_DIR, 'assets');
const STORE_ASSETS_DIR = path.join(ROOT_DIR, 'store_assets');
const BLACKLIST_TS_PATH = path.join(ROOT_DIR, 'server', 'src', 'data', 'trademarkBlacklist.ts');
const TAILWIND_BIN = path.join(ROOT_DIR, 'extension', 'node_modules', '.bin', 'tailwindcss');

const SITE_ORIGIN = 'https://dropguard.pages.dev';
const API_ORIGIN = 'https://dropguard-api.dropguard.workers.dev';
const CWS_BASE_URL = 'https://chromewebstore.google.com/detail/beonhmmcnpplhahoicndfabcimbbmjkm';
const GITHUB_URL = 'https://github.com/zxj0302/dropguard';
const SUPPORT_ISSUES_URL = 'https://github.com/zxj0302/dropguard/issues';
const YOUTUBE_EMBED_URL = 'https://www.youtube-nocookie.com/embed/tjzyUp2-X0E?rel=0&modestbranding=1';
const YOUTUBE_WATCH_URL = 'https://www.youtube.com/watch?v=tjzyUp2-X0E';
const LAST_MOD = '2026-12-26';

const TURNSTILE_SITE_KEY = (process.env.TURNSTILE_SITE_KEY || '').trim();
const INDEXNOW_KEY = (process.env.INDEXNOW_KEY || '').trim();
const GA4_MEASUREMENT_ID = (process.env.GA4_MEASUREMENT_ID || 'G-MZ74LXKWBL').trim();
const CLARITY_PROJECT_ID = (process.env.CLARITY_PROJECT_ID || 'zz7ofqlgsc').trim();

const SUPPORTED_CURRENCIES = [
  ['USD', 'USD ($)'],
  ['EUR', 'EUR (€)'],
  ['GBP', 'GBP (£)'],
  ['CAD', 'CAD (CA$)'],
  ['AUD', 'AUD (A$)'],
  ['JPY', 'JPY (¥)'],
  ['CNY', 'CNY (¥)'],
  ['HKD', 'HKD (HK$)'],
  ['NZD', 'NZD (NZ$)'],
  ['SGD', 'SGD (S$)'],
  ['CHF', 'CHF (CHF)'],
  ['SEK', 'SEK (kr)'],
  ['NOK', 'NOK (kr)'],
  ['DKK', 'DKK (kr)'],
  ['INR', 'INR (₹)'],
  ['KRW', 'KRW (₩)'],
  ['MXN', 'MXN (MX$)'],
  ['BRL', 'BRL (R$)'],
  ['PLN', 'PLN (zł)']
];

function buildCwsUrl(medium, campaign) {
  return (
    `${CWS_BASE_URL}?utm_source=dropguard_web` +
    `&utm_medium=${encodeURIComponent(medium || 'web')}` +
    `&utm_campaign=${encodeURIComponent(campaign || 'free_extension')}`
  );
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function serializeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function fitTitle(raw, maxLen = 65) {
  let s = String(raw || '').replace(/\s+/g, ' ').trim();
  if (escapeHtml(s).length <= maxLen) return s;
  const suffix = ' | DropGuard';
  if (s.endsWith(suffix)) {
    let base = s.slice(0, s.length - suffix.length).trim();
    while (base.length > 1 && escapeHtml(`${base}…${suffix}`).length > maxLen) {
      base = base.slice(0, -1).trim();
    }
    return `${base}…${suffix}`;
  }
  while (s.length > 1 && escapeHtml(`${s}…`).length > maxLen) {
    s = s.slice(0, -1).trim();
  }
  return `${s}…`;
}

function fitDescription(raw, maxLen = 160) {
  let s = String(raw || '').replace(/\s+/g, ' ').trim();
  if (escapeHtml(s).length <= maxLen) return s;
  while (s.length > 1 && escapeHtml(`${s}…`).length > maxLen) {
    s = s.slice(0, -1).trim();
  }
  return `${s}…`;
}

function slugifyTerm(term) {
  return String(term || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function loadTrademarkData() {
  const src = fs.readFileSync(BLACKLIST_TS_PATH, 'utf8');
  const marker = 'TRADEMARK_BLACKLIST: TrademarkEntry[] =';
  const idx = src.indexOf(marker);
  if (idx === -1) {
    throw new Error('Could not locate TRADEMARK_BLACKLIST array in server/src/data/trademarkBlacklist.ts');
  }
  const jsonText = src.slice(idx + marker.length).trim().replace(/;\s*$/, '');
  const allEntries = JSON.parse(jsonText);
  const extremeEntries = allEntries.filter((e) => e.lawsuitRisk === 'EXTREME');
  return { allEntries, extremeEntries };
}

function writeTroFallbackScript(extremeEntries) {
  ensureDir(ASSETS_DIR);
  const payload = extremeEntries.map((e) => ({
    term: e.term,
    aliases: Array.isArray(e.aliases) ? e.aliases : [],
    owner: e.owner,
    category: e.category,
    lawsuitRisk: e.lawsuitRisk,
    description: e.description
  }));
  const content = `/* Generated from server/src/data/trademarkBlacklist.ts (strictly EXTREME entries) */
window.DROPGUARD_LOCAL_TRO_ENTRIES = ${JSON.stringify(payload).replace(/</g, '\\u003c')};
`;
  fs.writeFileSync(path.join(ASSETS_DIR, 'tro-fallback.js'), content, 'utf8');
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i];
    for (let k = 0; k < 8; k += 1) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function createSolidPng(width, height, rgb, accentRgb) {
  const rowSize = 1 + width * 3;
  const raw = Buffer.alloc(rowSize * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * rowSize;
    raw[rowStart] = 0;
    const isBand = y >= Math.floor(height * 0.88) && y < Math.floor(height * 0.90);
    const color = isBand ? accentRgb : rgb;
    for (let x = 0; x < width; x += 1) {
      const px = rowStart + 1 + x * 3;
      raw[px] = color[0];
      raw[px + 1] = color[1];
      raw[px + 2] = color[2];
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = zlib.deflateSync(raw, { level: 6 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0))
  ]);
}

function findChromeExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser'
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

async function generateOgImageWithChrome(ogDest, iconPath) {
  const chromePath = findChromeExecutable();
  if (!chromePath) return false;
  let puppeteer;
  try {
    puppeteer = require('puppeteer-core');
  } catch (_err) {
    return false;
  }

  let iconDataUrl = '';
  if (fs.existsSync(iconPath)) {
    iconDataUrl = `data:image/png;base64,${fs.readFileSync(iconPath).toString('base64')}`;
  }

  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px;
    height: 630px;
    background: radial-gradient(circle at 22% 18%, rgba(14, 165, 233, 0.25) 0%, rgba(3, 7, 18, 0) 55%),
                radial-gradient(circle at 82% 85%, rgba(16, 185, 129, 0.16) 0%, rgba(3, 7, 18, 0) 50%),
                #030712;
    color: #f8fafc;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 56px 64px;
    border: 1px solid #1e293b;
  }
  .top { display: flex; align-items: center; justify-content: space-between; }
  .brand { display: flex; align-items: center; gap: 18px; }
  .brand img { width: 64px; height: 64px; border-radius: 14px; }
  .brand-name { font-size: 34px; font-weight: 800; letter-spacing: -0.02em; }
  .pill {
    padding: 10px 20px;
    border-radius: 999px;
    background: rgba(16, 185, 129, 0.16);
    border: 1px solid rgba(16, 185, 129, 0.45);
    color: #6ee7b7;
    font-size: 20px;
    font-weight: 700;
  }
  .hero h1 {
    font-size: 56px;
    line-height: 1.12;
    font-weight: 900;
    letter-spacing: -0.03em;
    margin-bottom: 20px;
    color: #ffffff;
  }
  .hero h1 span { color: #38bdf8; }
  .hero p {
    font-size: 25px;
    line-height: 1.45;
    color: #cbd5e1;
    max-width: 960px;
  }
  .metrics {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
  }
  .card {
    background: rgba(15, 23, 42, 0.85);
    border: 1px solid rgba(56, 189, 248, 0.25);
    border-radius: 16px;
    padding: 20px 24px;
  }
  .card-title { font-size: 20px; font-weight: 800; color: #38bdf8; margin-bottom: 6px; white-space: nowrap; }
  .card-sub { font-size: 16px; color: #94a3b8; font-weight: 500; }
</style>
</head>
<body>
  <div class="top">
    <div class="brand">
      ${iconDataUrl ? `<img src="${iconDataUrl}" alt="DropGuard">` : ''}
      <div class="brand-name">DropGuard</div>
    </div>
    <div class="pill">100% Free Mode • Web + Chrome</div>
  </div>
  <div class="hero">
    <h1>Free <span>Trademark &amp; TRO</span><br>Infringement Checker</h1>
    <p>Screen Amazon, Etsy, TikTok Shop &amp; Shopify titles against 100,000+ USPTO &amp; TRO records and estimate 1688 margins + break-even CPA.</p>
  </div>
  <div class="metrics">
    <div class="card">
      <div class="card-title">100,000+ USPTO &amp; TRO Records</div>
      <div class="card-sub">Fuzzy &amp; context-aware IP screening</div>
    </div>
    <div class="card">
      <div class="card-title">19 Currencies • 1688 Margin</div>
      <div class="card-sub">Ex-works cost &amp; 65% CPA ceiling</div>
    </div>
    <div class="card">
      <div class="card-title">Free Shopify Spy Bonus</div>
      <div class="card-sub">30+ catalog batch scan extension</div>
    </div>
  </div>
</body>
</html>`;

  let browser;
  try {
    browser = await puppeteer.launch({
      executablePath: chromePath,
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
    });
    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
    await page.setContent(html, { waitUntil: 'load' });
    await page.screenshot({ path: ogDest, type: 'png' });
    return fs.existsSync(ogDest);
  } catch (_err) {
    return false;
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
  }
}

async function copyAssetsAndOgImage() {
  ensureDir(ASSETS_DIR);

  const rootIcon = path.join(DOCS_DIR, 'icon_128x128.png');
  const storeIcon = path.join(STORE_ASSETS_DIR, 'icon_128x128.png');
  const destIcon = path.join(ASSETS_DIR, 'icon_128x128.png');
  if (fs.existsSync(rootIcon)) {
    fs.copyFileSync(rootIcon, destIcon);
  } else if (fs.existsSync(storeIcon)) {
    fs.copyFileSync(storeIcon, rootIcon);
    fs.copyFileSync(storeIcon, destIcon);
  }

  const screenshots = [
    'screenshot_1_1280x800.png',
    'screenshot_2_1280x800.png',
    'screenshot_3_1280x800.png'
  ];
  for (const name of screenshots) {
    const src = path.join(STORE_ASSETS_DIR, 'en', name);
    const dst = path.join(ASSETS_DIR, name);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, dst);
    }
  }

  const ogDest = path.join(ASSETS_DIR, 'og-image.png');
  const generatedWithChrome = await generateOgImageWithChrome(ogDest, destIcon);
  if (!generatedWithChrome) {
    const fallbackPng = createSolidPng(1200, 630, [11, 17, 32], [14, 165, 233]);
    fs.writeFileSync(ogDest, fallbackPng);
  }

  if (!fs.existsSync(ogDest)) {
    throw new Error('Failed to generate docs/assets/og-image.png (1200x630).');
  }
}

function renderTrademarkWorkbench(opts = {}) {
  const headingTag = opts.headingTag || 'h2';
  const compact = Boolean(opts.compact);
  const isZh = opts.lang === 'zh';
  const cwsWorkbenchUrl = buildCwsUrl(isZh ? 'trademark_workbench_zh' : 'trademark_workbench', 'workbench_cta');

  if (isZh) {
    return `
    <section id="trademark-workbench" class="panel-surface rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between gap-2 mb-3">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-red-500/15 text-red-300 border border-red-500/30">
            IP 侵权雷达
          </span>
          <span class="text-xs text-slate-400">10万+ USPTO &amp; TRO 商标库</span>
        </div>
        <${headingTag} class="${compact ? 'text-xl' : 'text-2xl'} font-bold text-white tracking-tight mb-2">
          免费美国商标与 TRO 侵权排查
        </${headingTag}>
        <p class="text-sm text-slate-300 leading-relaxed mb-4">
          上架 Amazon、Etsy、TikTok Shop 或 Shopify 独立站或投放广告前，快速排查商品标题中的已注册商标、拼写变体及高危联邦 TRO 权利词。
        </p>

        <form id="ip-check-form" class="space-y-3" novalidate>
          <div>
            <label for="ip-title-input" class="block text-xs font-medium text-slate-300 mb-1.5">
              输入商品标题或品牌关键词（最多 500 字符）
            </label>
            <div class="flex flex-col sm:flex-row gap-2">
              <input
                id="ip-title-input"
                type="text"
                maxlength="500"
                autocomplete="off"
                placeholder="例如：Kucci Bag 或 Apple Watch Band Storage Organizer Case"
                value="Kucci Bag"
                class="flex-1 min-h-[44px] rounded-xl bg-slate-950/90 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400"
              />
              <button
                id="ip-submit-btn"
                type="submit"
                class="shrink-0 min-h-[44px] rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-60 px-4 py-2.5 text-sm font-semibold text-white transition"
              >
                立即排查
              </button>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 text-xs">
            <span class="text-slate-400">示例测试：</span>
            <button type="button" data-ip-sample="Kucci Bag" class="min-h-[44px] inline-flex items-center px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 transition">
              Kucci Bag
            </button>
            <button type="button" data-ip-sample="Apple Watch Band Storage Organizer Case" class="min-h-[44px] inline-flex items-center px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 transition">
              Apple Watch 表带收纳盒
            </button>
            <button type="button" data-ip-sample="Organic Fresh Apple Cider" class="min-h-[44px] inline-flex items-center px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 transition">
              Organic Fresh Apple Cider
            </button>
          </div>

          <div id="turnstile-slot" class="cf-turnstile-slot" data-turnstile-sitekey="${escapeHtml(TURNSTILE_SITE_KEY)}"></div>
        </form>

        <div id="ip-result" class="mt-4 hidden" aria-live="polite"></div>
      </div>

      <div class="mt-5 pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-400">
        <span>想直接扫描竞品独立站整店目录？</span>
        <a href="${escapeHtml(cwsWorkbenchUrl)}" target="_blank" rel="noopener noreferrer" class="min-h-[44px] inline-flex items-center font-semibold text-brand-400 hover:text-brand-300">
          免费安装 Chrome 扩展一键批量扫 30+ 商品
        </a>
      </div>
    </section>
    `;
  }

  return `
    <section id="trademark-workbench" class="panel-surface rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between gap-2 mb-3">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-red-500/15 text-red-300 border border-red-500/30">
            IP Radar
          </span>
          <span class="text-xs text-slate-400">100,000+ USPTO &amp; TRO records</span>
        </div>
        <${headingTag} class="${compact ? 'text-xl' : 'text-2xl'} font-bold text-white tracking-tight mb-2">
          Free Trademark &amp; TRO Checker
        </${headingTag}>
        <p class="text-sm text-slate-300 leading-relaxed mb-4">
          Screen Amazon, Etsy, TikTok Shop, and Shopify product titles for registered brands, fuzzy spelling variants, and active Illinois TRO targets before publishing listings or launching ads.
        </p>

        <form id="ip-check-form" class="space-y-3" novalidate>
          <div>
            <label for="ip-title-input" class="block text-xs font-medium text-slate-300 mb-1.5">
              Product title or brand phrase (up to 500 chars)
            </label>
            <div class="flex flex-col sm:flex-row gap-2">
              <input
                id="ip-title-input"
                type="text"
                maxlength="500"
                autocomplete="off"
                placeholder="e.g., Kucci Bag or Apple Watch Band Storage Organizer Case"
                value="Kucci Bag"
                class="flex-1 min-h-[44px] rounded-xl bg-slate-950/90 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400"
              />
              <button
                id="ip-submit-btn"
                type="submit"
                class="shrink-0 min-h-[44px] rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-60 px-4 py-2.5 text-sm font-semibold text-white transition"
              >
                Check Risk
              </button>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 text-xs">
            <span class="text-slate-400">Try sample:</span>
            <button type="button" data-ip-sample="Kucci Bag" class="min-h-[44px] inline-flex items-center px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 transition">
              Kucci Bag
            </button>
            <button type="button" data-ip-sample="Apple Watch Band Storage Organizer Case" class="min-h-[44px] inline-flex items-center px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 transition">
              Apple Watch Band Storage Organizer Case
            </button>
            <button type="button" data-ip-sample="Organic Fresh Apple Cider" class="min-h-[44px] inline-flex items-center px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 transition">
              Organic Fresh Apple Cider
            </button>
          </div>

          <div id="turnstile-slot" class="cf-turnstile-slot" data-turnstile-sitekey="${escapeHtml(TURNSTILE_SITE_KEY)}"></div>
        </form>

        <div id="ip-result" class="mt-4 hidden" aria-live="polite"></div>
      </div>

      <div class="mt-5 pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-400">
        <span>Scanning a full Shopify competitor store?</span>
        <a href="${escapeHtml(cwsWorkbenchUrl)}" target="_blank" rel="noopener noreferrer" class="min-h-[44px] inline-flex items-center font-semibold text-brand-400 hover:text-brand-300">
          Batch-scan 30+ items with free Chrome Extension
        </a>
      </div>
    </section>
  `;
}

function renderMarginWorkbench(opts = {}) {
  const headingTag = opts.headingTag || 'h2';
  const compact = Boolean(opts.compact);
  const isZh = opts.lang === 'zh';
  const cwsMarginUrl = buildCwsUrl(isZh ? 'margin_workbench_zh' : 'margin_workbench', 'workbench_cta');
  const currencyOptions = SUPPORTED_CURRENCIES.map(
    ([code, label]) => `<option value="${code}"${code === 'USD' ? ' selected' : ''}>${escapeHtml(label)}</option>`
  ).join('\n                ');
  const trademarkHref = `${isZh ? '/zh/trademark-checker/' : '/trademark-checker/'}?q=Wireless%20Magnetic%20Car%20Charger`;

  if (isZh) {
    return `
    <section id="margin-workbench" class="panel-surface rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between gap-2 mb-3">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
            1688 货源与单位利润
          </span>
          <span class="text-xs text-slate-400">18%–28% 出厂价基准</span>
        </div>
        <${headingTag} class="${compact ? 'text-xl' : 'text-2xl'} font-bold text-white tracking-tight mb-2">
          免费 1688 利润与保本 CPA 计算器
        </${headingTag}>
        <p class="text-sm text-slate-300 leading-relaxed mb-4">
          支持 19 种跨境货币，自动换算 1688 出厂成本、跨境小包运费、预估毛利及 Meta / TikTok 投放保本 CPA 上限。
        </p>

        <form id="margin-calc-form" class="space-y-3" novalidate>
          <div>
            <label for="margin-title-input" class="block text-xs font-medium text-slate-300 mb-1.5">
              商品关键词或店铺标题
            </label>
            <input
              id="margin-title-input"
              type="text"
              maxlength="240"
              value="Wireless Magnetic Car Charger"
              placeholder="例如：Wireless Magnetic Car Charger"
              class="w-full min-h-[44px] rounded-xl bg-slate-950/90 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400"
            />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label for="margin-price-input" class="block text-xs font-medium text-slate-300 mb-1.5">
                零售标价
              </label>
              <input
                id="margin-price-input"
                type="number"
                step="0.01"
                min="0"
                max="100000000"
                value="39.99"
                class="w-full min-h-[44px] rounded-xl bg-slate-950/90 border border-slate-700 px-3.5 py-2.5 text-sm text-white tabular-nums focus:outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400"
              />
            </div>
            <div>
              <label for="margin-currency-select" class="block text-xs font-medium text-slate-300 mb-1.5">
                站点币种（19 种）
              </label>
              <select
                id="margin-currency-select"
                class="w-full min-h-[44px] rounded-xl bg-slate-950/90 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400"
              >
                ${currencyOptions}
              </select>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 text-xs">
            <span class="text-slate-400">快捷预设：</span>
            <button type="button" data-margin-sample data-margin-title="Wireless Magnetic Car Charger" data-margin-price="39.99" data-margin-currency="USD" class="min-h-[44px] inline-flex items-center px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 transition">
              $39.99 USD
            </button>
            <button type="button" data-margin-sample data-margin-title="Stainless Steel Insulated Tumbler" data-margin-price="49.00" data-margin-currency="EUR" class="min-h-[44px] inline-flex items-center px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 transition">
              €49.00 EUR
            </button>
            <button type="button" data-margin-sample data-margin-title="Minimalist Ceramic Desk Lamp" data-margin-price="5980" data-margin-currency="JPY" class="min-h-[44px] inline-flex items-center px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 transition">
              ¥5,980 JPY
            </button>
          </div>
        </form>

        <div class="mt-4 grid grid-cols-2 gap-2.5">
          <div class="rounded-xl bg-slate-950/80 border border-slate-800 p-3">
            <div class="text-xs text-slate-400">1688 预估出厂价</div>
            <div id="margin-cost-range" class="text-base font-bold text-white tabular-nums mt-0.5">$7.20 – $11.20</div>
            <div class="text-xs text-slate-500">18%–28% 区间估算</div>
          </div>
          <div class="rounded-xl bg-slate-950/80 border border-slate-800 p-3">
            <div class="text-xs text-slate-400">广告保本 CPA 上限</div>
            <div id="margin-cpa" class="text-base font-bold text-brand-400 tabular-nums mt-0.5">$16.89</div>
            <div id="margin-roas" class="text-xs text-slate-500 tabular-nums">2.37x 保本 ROAS</div>
          </div>
          <div class="rounded-xl bg-slate-950/80 border border-slate-800 p-3">
            <div class="text-xs text-slate-400">预估单件毛利</div>
            <div id="margin-profit" class="text-xl font-bold text-emerald-400 tabular-nums mt-0.5">$25.99</div>
            <div id="margin-pct" class="text-xs text-emerald-300/90 tabular-nums">65.0% 毛利率</div>
          </div>
          <div class="rounded-xl bg-slate-950/80 border border-slate-800 p-3">
            <div class="text-xs text-slate-400">跨境小包运费</div>
            <div id="margin-shipping" class="text-base font-bold text-white tabular-nums mt-0.5">$4.80</div>
            <div class="text-xs text-slate-500">24–48h 发货参考</div>
          </div>
        </div>

        <div id="margin-advice" class="mt-3 text-xs text-slate-300 bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2"></div>

        <div class="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span class="text-slate-400">搜款关键词：<strong id="margin-keywords" class="text-slate-200 font-medium">Wireless Magnetic Car Charger</strong></span>
        </div>
        <div class="mt-2.5 grid grid-cols-3 gap-2">
          <a id="link-1688" href="https://s.1688.com/selloffer/offer_search.htm?keywords=Wireless%20Magnetic%20Car%20Charger" target="_blank" rel="noopener noreferrer" class="min-h-[44px] flex items-center justify-center text-center rounded-lg bg-orange-600/90 hover:bg-orange-500 px-2.5 py-2 text-xs font-semibold text-white transition">
            1688 同款
          </a>
          <a id="link-aliexpress" href="https://www.aliexpress.com/wholesale?SearchText=Wireless%20Magnetic%20Car%20Charger" target="_blank" rel="noopener noreferrer" class="min-h-[44px] flex items-center justify-center text-center rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2.5 py-2 text-xs font-semibold text-slate-100 transition">
            速卖通比价
          </a>
          <a id="link-taobao" href="https://s.taobao.com/search?q=Wireless%20Magnetic%20Car%20Charger" target="_blank" rel="noopener noreferrer" class="min-h-[44px] flex items-center justify-center text-center rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2.5 py-2 text-xs font-semibold text-slate-100 transition">
            淘宝搜款
          </a>
        </div>
        <div class="mt-2.5">
          <a id="margin-check-trademark-link" href="${escapeHtml(trademarkHref)}" class="min-h-[44px] w-full flex items-center justify-center rounded-lg bg-brand-600/20 hover:bg-brand-600/30 border border-brand-500/40 px-3 py-2 text-xs font-semibold text-brand-300 transition">
            一键排查该商品商标 / TRO 风险
          </a>
        </div>
      </div>

      <div class="mt-5 pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-400">
        <span>想自动抓取独立站售价与 Google Lens 搜图？</span>
        <a href="${escapeHtml(cwsMarginUrl)}" target="_blank" rel="noopener noreferrer" class="min-h-[44px] inline-flex items-center font-semibold text-brand-400 hover:text-brand-300">
          安装免费 Chrome 扩展一键提取
        </a>
      </div>
    </section>
    `;
  }

  return `
    <section id="margin-workbench" class="panel-surface rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between gap-2 mb-3">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
            Supply &amp; Unit Economics
          </span>
          <span class="text-xs text-slate-400">18%–28% factory benchmark</span>
        </div>
        <${headingTag} class="${compact ? 'text-xl' : 'text-2xl'} font-bold text-white tracking-tight mb-2">
          Free 1688 Margin &amp; Break-even CPA Calculator
        </${headingTag}>
        <p class="text-sm text-slate-300 leading-relaxed mb-4">
          Estimate 1688 ex-works manufacturing cost, international packet shipping, gross profit margin, and maximum Meta or TikTok break-even CPA across 19 currencies.
        </p>

        <form id="margin-calc-form" class="space-y-3" novalidate>
          <div>
            <label for="margin-title-input" class="block text-xs font-medium text-slate-300 mb-1.5">
              Product keyword or store title
            </label>
            <input
              id="margin-title-input"
              type="text"
              maxlength="240"
              value="Wireless Magnetic Car Charger"
              placeholder="e.g., Wireless Magnetic Car Charger"
              class="w-full min-h-[44px] rounded-xl bg-slate-950/90 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400"
            />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label for="margin-price-input" class="block text-xs font-medium text-slate-300 mb-1.5">
                Retail price
              </label>
              <input
                id="margin-price-input"
                type="number"
                step="0.01"
                min="0"
                max="100000000"
                value="39.99"
                class="w-full min-h-[44px] rounded-xl bg-slate-950/90 border border-slate-700 px-3.5 py-2.5 text-sm text-white tabular-nums focus:outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400"
              />
            </div>
            <div>
              <label for="margin-currency-select" class="block text-xs font-medium text-slate-300 mb-1.5">
                Store currency (19)
              </label>
              <select
                id="margin-currency-select"
                class="w-full min-h-[44px] rounded-xl bg-slate-950/90 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400"
              >
                ${currencyOptions}
              </select>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 text-xs">
            <span class="text-slate-400">Presets:</span>
            <button type="button" data-margin-sample data-margin-title="Wireless Magnetic Car Charger" data-margin-price="39.99" data-margin-currency="USD" class="min-h-[44px] inline-flex items-center px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 transition">
              $39.99 USD
            </button>
            <button type="button" data-margin-sample data-margin-title="Stainless Steel Insulated Tumbler" data-margin-price="49.00" data-margin-currency="EUR" class="min-h-[44px] inline-flex items-center px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 transition">
              €49.00 EUR
            </button>
            <button type="button" data-margin-sample data-margin-title="Minimalist Ceramic Desk Lamp" data-margin-price="5980" data-margin-currency="JPY" class="min-h-[44px] inline-flex items-center px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 transition">
              ¥5,980 JPY
            </button>
          </div>
        </form>

        <div class="mt-4 grid grid-cols-2 gap-2.5">
          <div class="rounded-xl bg-slate-950/80 border border-slate-800 p-3">
            <div class="text-xs text-slate-400">1688 Ex-Works Cost</div>
            <div id="margin-cost-range" class="text-base font-bold text-white tabular-nums mt-0.5">$7.20 – $11.20</div>
            <div class="text-xs text-slate-500">18%–28% estimate</div>
          </div>
          <div class="rounded-xl bg-slate-950/80 border border-slate-800 p-3">
            <div class="text-xs text-slate-400">Break-even CPA Cap</div>
            <div id="margin-cpa" class="text-base font-bold text-brand-400 tabular-nums mt-0.5">$16.89</div>
            <div id="margin-roas" class="text-xs text-slate-500 tabular-nums">2.37x ROAS floor</div>
          </div>
          <div class="rounded-xl bg-slate-950/80 border border-slate-800 p-3">
            <div class="text-xs text-slate-400">Est. Gross Profit</div>
            <div id="margin-profit" class="text-xl font-bold text-emerald-400 tabular-nums mt-0.5">$25.99</div>
            <div id="margin-pct" class="text-xs text-emerald-300/90 tabular-nums">65.0% margin</div>
          </div>
          <div class="rounded-xl bg-slate-950/80 border border-slate-800 p-3">
            <div class="text-xs text-slate-400">Packet Shipping</div>
            <div id="margin-shipping" class="text-base font-bold text-white tabular-nums mt-0.5">$4.80</div>
            <div class="text-xs text-slate-500">24–48h dispatch est.</div>
          </div>
        </div>

        <div id="margin-advice" class="mt-3 text-xs text-slate-300 bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2"></div>

        <div class="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span class="text-slate-400">Query: <strong id="margin-keywords" class="text-slate-200 font-medium">Wireless Magnetic Car Charger</strong></span>
        </div>
        <div class="mt-2.5 grid grid-cols-3 gap-2">
          <a id="link-1688" href="https://s.1688.com/selloffer/offer_search.htm?keywords=Wireless%20Magnetic%20Car%20Charger" target="_blank" rel="noopener noreferrer" class="min-h-[44px] flex items-center justify-center text-center rounded-lg bg-orange-600/90 hover:bg-orange-500 px-2.5 py-2 text-xs font-semibold text-white transition">
            1688 Direct
          </a>
          <a id="link-aliexpress" href="https://www.aliexpress.com/wholesale?SearchText=Wireless%20Magnetic%20Car%20Charger" target="_blank" rel="noopener noreferrer" class="min-h-[44px] flex items-center justify-center text-center rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2.5 py-2 text-xs font-semibold text-slate-100 transition">
            AliExpress
          </a>
          <a id="link-taobao" href="https://s.taobao.com/search?q=Wireless%20Magnetic%20Car%20Charger" target="_blank" rel="noopener noreferrer" class="min-h-[44px] flex items-center justify-center text-center rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2.5 py-2 text-xs font-semibold text-slate-100 transition">
            Taobao
          </a>
        </div>
        <div class="mt-2.5">
          <a id="margin-check-trademark-link" href="${escapeHtml(trademarkHref)}" class="min-h-[44px] w-full flex items-center justify-center rounded-lg bg-brand-600/20 hover:bg-brand-600/30 border border-brand-500/40 px-3 py-2 text-xs font-semibold text-brand-300 transition">
            Check Trademark Risk for This Product
          </a>
        </div>
      </div>

      <div class="mt-5 pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-400">
        <span>Want auto-scraped Shopify prices &amp; Google Lens lookup?</span>
        <a href="${escapeHtml(cwsMarginUrl)}" target="_blank" rel="noopener noreferrer" class="min-h-[44px] inline-flex items-center font-semibold text-brand-400 hover:text-brand-300">
          Open on Shopify via free Extension
        </a>
      </div>
    </section>
  `;
}

function renderLayout({
  lang = 'en',
  title,
  description,
  canonicalPath,
  mirrorPath,
  activeNav,
  bodyHtml,
  jsonLd,
  extraHead = '',
  includeCanonical = true,
  includeFallbackScript = false
}) {
  const isZh = lang === 'zh';
  const safeTitle = fitTitle(title);
  const safeDesc = fitDescription(description);
  const canonicalUrl = `${SITE_ORIGIN}${canonicalPath}`;
  const enUrl = `${SITE_ORIGIN}${isZh ? (mirrorPath || '/') : canonicalPath}`;
  const zhUrl = `${SITE_ORIGIN}${isZh ? canonicalPath : (mirrorPath || '/zh/')}`;
  const ogImageUrl = `${SITE_ORIGIN}/assets/og-image.png`;

  const navLinks = isZh
    ? [
        { href: '/zh/', label: '概览', key: 'home' },
        { href: '/zh/trademark-checker/', label: '商标排查', key: 'trademark' },
        { href: '/zh/margin-calculator/', label: '利润计算器', key: 'margin' },
        { href: '/zh/guides/', label: '合规指南', key: 'guides' },
        { href: '/zh/tro-law-firms/', label: 'TRO 律所', key: 'firms' }
      ]
    : [
        { href: '/', label: 'Overview', key: 'home' },
        { href: '/trademark-checker/', label: 'Trademark Checker', key: 'trademark' },
        { href: '/margin-calculator/', label: 'Margin Calculator', key: 'margin' },
        { href: '/guides/', label: 'Guides', key: 'guides' },
        { href: '/tro-law-firms/', label: 'TRO Law Firms', key: 'firms' }
      ];

  const navItem = (item) => {
    const isActive = activeNav === item.key;
    return `<a href="${item.href}" class="text-sm font-medium whitespace-nowrap transition ${
      isActive ? 'text-brand-400' : 'text-slate-300 hover:text-white'
    }">${escapeHtml(item.label)}</a>`;
  };

  const mobileNavItem = (item) => {
    const isActive = activeNav === item.key;
    return `<a href="${item.href}" class="min-h-[44px] flex items-center px-3 rounded-lg text-sm font-medium transition ${
      isActive ? 'bg-brand-500/15 text-brand-300' : 'text-slate-200 hover:bg-slate-900 hover:text-white'
    }">${escapeHtml(item.label)}</a>`;
  };

  const switchHref = mirrorPath || (isZh ? '/' : '/zh/');
  const switchLabel = isZh ? 'English' : '中文';
  const cwsHeaderUrl = buildCwsUrl(isZh ? 'header_zh' : 'header', 'header_cta');
  const cwsFooterUrl = buildCwsUrl(isZh ? 'footer_zh' : 'footer', 'footer_cta');

  const hreflangHtml =
    includeCanonical && mirrorPath
      ? `\n  <link rel="alternate" hreflang="en" href="${escapeHtml(enUrl)}">\n  <link rel="alternate" hreflang="zh-Hans" href="${escapeHtml(zhUrl)}">\n  <link rel="alternate" hreflang="x-default" href="${escapeHtml(enUrl)}">`
      : '';

  const analyticsHeadHtml = [
    GA4_MEASUREMENT_ID && GA4_MEASUREMENT_ID !== 'off'
      ? `  <script async src="https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4_MEASUREMENT_ID)}"></script>\n  <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config',${JSON.stringify(GA4_MEASUREMENT_ID)});</script>`
      : '',
    CLARITY_PROJECT_ID && CLARITY_PROJECT_ID !== 'off'
      ? `  <script>(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script",${JSON.stringify(CLARITY_PROJECT_ID)});</script>`
      : ''
  ]
    .filter(Boolean)
    .join('\n');

  return `<!DOCTYPE html>
<html lang="${isZh ? 'zh-Hans' : 'en'}" class="scroll-smooth">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(safeTitle)}</title>
  <meta name="description" content="${escapeHtml(safeDesc)}">
  ${includeCanonical ? `<link rel="canonical" href="${escapeHtml(canonicalUrl)}">` : ''}${hreflangHtml}
  ${extraHead}
${analyticsHeadHtml}
  <meta property="og:site_name" content="DropGuard">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapeHtml(safeTitle)}">
  <meta property="og:description" content="${escapeHtml(safeDesc)}">
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
  <meta property="og:image" content="${ogImageUrl}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="DropGuard Free Trademark and TRO Infringement Checker and 1688 Margin Workbench">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(safeTitle)}">
  <meta name="twitter:description" content="${escapeHtml(safeDesc)}">
  <meta name="twitter:image" content="${ogImageUrl}">
  <meta name="twitter:image:alt" content="DropGuard Free Trademark and TRO Infringement Checker and 1688 Margin Workbench">
  <link rel="icon" type="image/png" href="/assets/icon_128x128.png">
  <link rel="stylesheet" href="/assets/styles.css">
  ${includeFallbackScript ? '<script defer src="/assets/tro-fallback.js"></script>\n  ' : ''}<script defer src="/assets/tools.js"></script>
  ${jsonLd ? `<script type="application/ld+json">${serializeJsonLd(jsonLd)}</script>` : ''}
</head>
<body class="min-h-screen flex flex-col bg-[#030712] text-slate-100 antialiased overflow-x-hidden selection:bg-brand-500 selection:text-white">
  <header class="sticky top-0 z-50 backdrop-blur-md bg-slate-950/90 border-b border-slate-800/80">
    <div class="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
      <a href="${isZh ? '/zh/' : '/'}" class="flex items-center gap-2.5 shrink-0">
        <img src="/assets/icon_128x128.png" alt="DropGuard Logo" width="36" height="36" class="w-9 h-9 rounded-lg">
        <span class="font-bold text-lg tracking-tight text-white">DropGuard</span>
        <span class="hidden sm:inline-block text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 font-medium border border-emerald-500/30">${isZh ? '免费模式' : 'Free Mode'}</span>
      </a>
      <nav aria-label="${isZh ? '主导航' : 'Primary navigation'}" class="hidden md:flex items-center gap-5">
        ${navLinks.map(navItem).join('\n        ')}
      </nav>
      <div class="flex items-center gap-2">
        <a href="${escapeHtml(switchHref)}" class="hidden sm:inline-flex items-center justify-center min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-medium text-slate-200 transition">
          ${switchLabel}
        </a>
        <a href="${escapeHtml(cwsHeaderUrl)}" target="_blank" rel="noopener noreferrer"
           class="min-h-[44px] inline-flex items-center px-3.5 sm:px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs sm:text-sm shadow-lg shadow-brand-500/20 whitespace-nowrap transition">
          ${isZh ? '安装扩展 — 免费' : 'Add to Chrome — Free'}
        </a>
        <button
          id="mobile-menu-toggle"
          type="button"
          aria-expanded="false"
          aria-controls="mobile-nav-drawer"
          aria-label="${isZh ? '打开导航菜单' : 'Toggle navigation menu'}"
          class="md:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl border border-slate-700 bg-slate-900 text-slate-200 hover:text-white transition"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>
    </div>
    <nav id="mobile-nav-drawer" aria-label="${isZh ? '移动端导航' : 'Mobile navigation'}" class="hidden md:hidden border-t border-slate-800/80 bg-slate-950/95 px-4 py-3 space-y-1">
      ${navLinks.map(mobileNavItem).join('\n      ')}
      <a href="${isZh ? '/zh/trademark/' : '/trademark/'}" class="min-h-[44px] flex items-center px-3 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-900 hover:text-white transition">${isZh ? '高危商标库索引' : 'TRO Brand Index'}</a>
      <a href="${isZh ? '/zh/privacy/' : '/privacy/'}" class="min-h-[44px] flex items-center px-3 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-900 hover:text-white transition">${isZh ? '隐私政策' : 'Privacy'}</a>
      <a href="${isZh ? '/zh/terms/' : '/terms/'}" class="min-h-[44px] flex items-center px-3 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-900 hover:text-white transition">${isZh ? '服务条款' : 'Terms'}</a>
      <a href="${escapeHtml(switchHref)}" class="min-h-[44px] flex items-center justify-between px-3 rounded-lg text-sm font-semibold text-brand-300 bg-slate-900/80 border border-slate-800 transition">
        <span>${isZh ? '切换语言 / Language' : 'Language / 切换中文'}</span>
        <span>${switchLabel}</span>
      </a>
    </nav>
  </header>

  <main class="flex-1">
    ${bodyHtml}
  </main>

  <footer class="border-t border-slate-900 bg-slate-950 text-slate-400 text-xs">
    <div class="max-w-6xl mx-auto px-4 py-10 space-y-6">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div class="flex items-center gap-2.5">
          <img src="/assets/icon_128x128.png" alt="DropGuard Icon" width="24" height="24" class="w-6 h-6 opacity-90">
          <span class="text-slate-300 font-medium">&copy; 2026 DropGuard. ${isZh ? '面向跨境卖家的免费商标排查与选品算账工具。' : 'Open-access trademark compliance &amp; 1688 sourcing tools.'}</span>
        </div>
        <div class="flex flex-wrap items-center gap-4 sm:gap-5">
          <a href="${isZh ? '/zh/trademark-checker/' : '/trademark-checker/'}" class="hover:text-white transition">${isZh ? '商标排查' : 'Trademark Checker'}</a>
          <a href="${isZh ? '/zh/margin-calculator/' : '/margin-calculator/'}" class="hover:text-white transition">${isZh ? '利润计算器' : 'Margin Calculator'}</a>
          <a href="${isZh ? '/zh/trademark/' : '/trademark/'}" class="hover:text-white transition">${isZh ? '高危商标库' : 'Brand Index'}</a>
          <a href="${isZh ? '/zh/guides/' : '/guides/'}" class="hover:text-white transition">${isZh ? '合规指南' : 'Guides'}</a>
          <a href="${isZh ? '/zh/tro-law-firms/' : '/tro-law-firms/'}" class="hover:text-white transition">${isZh ? 'TRO 律所' : 'TRO Law Firms'}</a>
          <a href="${isZh ? '/zh/privacy/' : '/privacy/'}" class="hover:text-white transition">${isZh ? '隐私政策' : 'Privacy Policy'}</a>
          <a href="${isZh ? '/zh/terms/' : '/terms/'}" class="hover:text-white transition">${isZh ? '服务条款' : 'Terms of Service'}</a>
          <a href="${escapeHtml(switchHref)}" class="text-brand-400 hover:text-brand-300 transition">${switchLabel}</a>
          <a href="${escapeHtml(cwsFooterUrl)}" target="_blank" rel="noopener noreferrer" class="hover:text-white transition">Chrome Web Store</a>
          <a href="${SUPPORT_ISSUES_URL}" target="_blank" rel="noopener noreferrer" class="hover:text-white transition">Support (GitHub Issues)</a>
        </div>
      </div>
      <p class="text-slate-500 leading-relaxed max-w-4xl">
        ${isZh
          ? '<strong>非法律意见声明（Not Legal Advice）：</strong>DropGuard 仅基于公开 USPTO 与 TRO 权利参考数据进行自动化关键词检索，并按经验参数估算 1688 成本与保本 CPA，所有结果仅供跨境选品研究参考，不构成正式法律检索结论或财务建议。'
          : '<strong>Not Legal Advice:</strong> DropGuard provides automated trademark keyword screening against 100,000+ USPTO and TRO reference records and estimated unit-economics benchmarks for research purposes only. Outputs do not constitute formal legal clearance or financial advice.'}
      </p>
    </div>
  </footer>
</body>
</html>`;
}

function buildHomePage(lang = 'en') {
  const isZh = lang === 'zh';
  const canonicalPath = isZh ? '/zh/' : '/';
  const mirrorPath = isZh ? '/' : '/zh/';
  const title = isZh
    ? 'DropGuard: 免费美国商标 TRO 侵权排查与 1688 利润计算器'
    : 'DropGuard: Free Trademark & TRO Checker + 1688 Margin Tool';
  const description = isZh
    ? '免费检索 10万+ USPTO 与 TRO 商标库，支持 Amazon/Etsy/TikTok/Shopify，附带 1688 利润与保本 CPA 测算。'
    : 'Free trademark & TRO infringement checker for Amazon, Etsy, TikTok Shop & Shopify sellers, plus 1688 margin & CPA tools.';

  const faqs = isZh
    ? [
        {
          q: 'DropGuard 目前是否完全免费？',
          a: '是的。网页端商标排查、1688 利润与保本 CPA 计算器以及 Chrome 浏览器扩展目前均在免费模式（Free Mode）下开放使用，无需绑定信用卡。'
        },
        {
          q: '网页工具和 Chrome 扩展插件有什么区别？',
          a: '网页端适合在任何设备随时粘贴标题单次排查或计算利润；免费 Chrome 扩展则在独立站场景额外赠送一键店铺主题识别、30+ 商品批量侵权扫描，以及自动抓取售价和 Google Lens 搜图。'
        },
        {
          q: 'USPTO 与美国联邦 TRO 排查准确吗？',
          a: 'DropGuard 对照 10万+ USPTO 与高危 TRO 记录执行防绕过解码、Damerau-Levenshtein 模糊拼写比对及上下文消歧，例如放行 Organic Fresh Apple Cider 而拦截 Apple Watch 配件。排查结果仅供参考，不替代律师意见。'
        },
        {
          q: '1688 利润与保本 CPA 是如何估算的？',
          a: '工具支持 19 种货币换算至美元，按零售价的 18%–28% 估算 1688 出厂成本，结合 1.80–4.80 美元跨境小包运费算出预估毛利，并以毛利的 65% 作为广告保本 CPA 上限。'
        }
      ]
    : [
        {
          q: 'Is DropGuard free to use right now?',
          a: 'Yes. Both the web Trademark & TRO Checker, the 1688 Margin & Break-even CPA Calculator, and the Chrome Extension run in Free Mode with zero paywalls or credit card required.'
        },
        {
          q: 'Which platforms is DropGuard built for?',
          a: 'Cross-border sellers on Amazon, Etsy, TikTok Shop, Shopify, and 1688 sourcing workflows can use the web tools for any product title. The free Chrome Extension also adds Shopify Store Spy and 30+ catalog batch scanning as free bonuses.'
        },
        {
          q: 'How does the USPTO and Illinois TRO trademark check work?',
          a: 'DropGuard screens product titles against 100,000+ USPTO and TRO trademark records using anti-evasion decoding, Damerau-Levenshtein fuzzy matching, and contextual disambiguation. Results are research signals rather than formal legal advice.'
        },
        {
          q: 'How does DropGuard calculate break-even CPA across 19 currencies?',
          a: 'The calculator converts your retail price into USD, estimates 18%–28% ex-works factory cost plus $1.80–$4.80 packet shipping, computes gross profit, and sets a conservative break-even CPA cap at 65% of gross profit.'
        }
      ];

  const cwsHomeUrl = buildCwsUrl(isZh ? 'home_hero_zh' : 'home_hero', 'homepage');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_ORIGIN}/#organization`,
        name: 'DropGuard',
        description: 'Open-access trademark & TRO compliance screening and 1688 unit-economics research tools for cross-border sellers.',
        url: `${SITE_ORIGIN}/`,
        logo: `${SITE_ORIGIN}/assets/icon_128x128.png`,
        sameAs: [GITHUB_URL, CWS_BASE_URL]
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_ORIGIN}/#website`,
        url: `${SITE_ORIGIN}/`,
        name: 'DropGuard',
        inLanguage: isZh ? 'zh-Hans' : 'en',
        publisher: { '@id': `${SITE_ORIGIN}/#organization` }
      },
      {
        '@type': 'WebPage',
        '@id': `${SITE_ORIGIN}${canonicalPath}#webpage`,
        url: `${SITE_ORIGIN}${canonicalPath}`,
        name: fitTitle(title),
        description: fitDescription(description),
        inLanguage: isZh ? 'zh-Hans' : 'en',
        isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
        about: { '@id': `${SITE_ORIGIN}/#software` }
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${SITE_ORIGIN}/#software`,
        name: 'DropGuard: Free Trademark & TRO IP Checker',
        description: 'Free trademark & TRO infringement checker for cross-border sellers, plus 1-click Shopify store spy, batch scan & 1688 margin tools.',
        operatingSystem: 'Chrome, Web',
        applicationCategory: 'BusinessApplication',
        softwareVersion: '1.0.8',
        url: CWS_BASE_URL,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD'
        },
        publisher: { '@id': `${SITE_ORIGIN}/#organization` }
      },
      {
        '@type': 'VideoObject',
        '@id': `${SITE_ORIGIN}/#demo-video`,
        name: isZh ? 'DropGuard 扩展功能演示' : 'DropGuard Chrome Extension Walkthrough',
        description: '30-second product walkthrough showing trademark TRO scanning, 1688 factory margin analysis, and Shopify storefront insights.',
        thumbnailUrl: `${SITE_ORIGIN}/assets/og-image.png`,
        uploadDate: '2026-10-29T00:00:00Z',
        embedUrl: YOUTUBE_EMBED_URL,
        contentUrl: YOUTUBE_WATCH_URL
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE_ORIGIN}${canonicalPath}#faq`,
        mainEntity: faqs.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a }
        }))
      }
    ]
  };

  const bodyHtml = isZh
    ? `
    <section class="glow-radial pt-10 pb-14 px-4">
      <div class="max-w-6xl mx-auto">
        <div class="max-w-3xl mb-8">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/90 border border-brand-400/30 text-brand-400 text-xs font-medium mb-4">
            Amazon • Etsy • TikTok Shop • Shopify • 1688 免费工具台
          </div>
          <h1 class="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight mb-4">
            跨境卖家免费商标与 TRO 侵权排查工作台
          </h1>
          <p class="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
            在网页端直接对照 10万+ USPTO 与美国联邦 TRO 商标记录排查产品标题，并按 19 种币种估算 1688 出厂成本与保本 CPA；安装免费 Chrome 扩展还能额外获得独立站主题识别与 30+ 商品批量扫词功能。
          </p>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          ${renderTrademarkWorkbench({ headingTag: 'h2', compact: true, lang: 'zh' })}
          ${renderMarginWorkbench({ headingTag: 'h2', compact: true, lang: 'zh' })}
        </div>

        <div class="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-slate-800/80">
          <div>
            <div class="text-xl sm:text-2xl font-bold text-white tabular-nums">100,000+</div>
            <div class="text-xs text-slate-400">USPTO &amp; TRO 商标记录</div>
          </div>
          <div>
            <div class="text-xl sm:text-2xl font-bold text-brand-400 tabular-nums">19 种币种</div>
            <div class="text-xs text-slate-400">1688 出厂成本与运费折算</div>
          </div>
          <div>
            <div class="text-xl sm:text-2xl font-bold text-emerald-400 tabular-nums">65% 毛利上限</div>
            <div class="text-xs text-slate-400">Meta / TikTok 保本 CPA 测算</div>
          </div>
          <div>
            <div class="text-xl sm:text-2xl font-bold text-white tabular-nums">30+ 批量扫描</div>
            <div class="text-xs text-slate-400">免费扩展附赠独立站整店透视</div>
          </div>
        </div>
      </div>
    </section>

    <section class="py-14 px-4 border-t border-slate-900 bg-slate-950/60">
      <div class="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
        <article class="panel-surface rounded-2xl p-6 space-y-3">
          <h2 class="text-lg font-bold text-white">TRO 律所与高危品牌参考库</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            汇总 200 个极高诉讼风险（EXTREME）品牌及在参考库中有明确引用的 TRO 律所（GBC、Keith、AMS、Sullivan），支持一键带入排查。
          </p>
          <div class="flex flex-wrap gap-3 text-xs font-semibold">
            <a href="/zh/trademark/" class="text-brand-400 hover:text-brand-300">浏览高危商标库 →</a>
            <a href="/zh/tro-law-firms/" class="text-brand-400 hover:text-brand-300">查看 TRO 律所名录 →</a>
          </div>
        </article>
        <article class="panel-surface rounded-2xl p-6 space-y-3">
          <h2 class="text-lg font-bold text-white">多平台合规与类目排查指南</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            涵盖 Amazon、Etsy、TikTok Shop、Shopify 与 1688 选品避坑指南，以及动漫角色、消费电子、鞋服、奢侈品、实用专利 5 大类目解析。
          </p>
          <a href="/zh/guides/" class="inline-block text-xs font-semibold text-brand-400 hover:text-brand-300">查看全部合规指南 →</a>
        </article>
        <article class="panel-surface rounded-2xl p-6 space-y-3">
          <h2 class="text-lg font-bold text-white">免费 Chrome 扩展附赠独立站洞察</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            在浏览任意 Shopify 独立站时自动识别主题、币种与新品上架，并支持 30+ 商品批量侵权扫描及 Google Lens 一键图搜。
          </p>
          <a href="${escapeHtml(cwsHomeUrl)}" target="_blank" rel="noopener noreferrer" class="inline-block text-xs font-semibold text-brand-400 hover:text-brand-300">前往 Chrome 商店免费安装 →</a>
        </article>
      </div>
    </section>

    <section class="py-14 px-4 max-w-6xl mx-auto">
      <div class="max-w-3xl mb-8">
        <h2 class="text-2xl sm:text-3xl font-bold text-white mb-2">网页工作台 vs. 免费 Chrome 扩展</h2>
        <p class="text-sm text-slate-400 leading-relaxed">
          网页端与 Chrome 扩展当前均处于开放免费模式（Free Mode），方便多平台卖家零门槛排查商标风险与核算毛利。
        </p>
      </div>
      <div class="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950/70">
        <table class="w-full text-left border-collapse text-sm">
          <thead>
            <tr class="border-b border-slate-800 text-xs text-slate-400 bg-slate-900/70">
              <th class="py-3.5 px-4 font-semibold">核心能力</th>
              <th class="py-3.5 px-4 font-semibold">免费网页端</th>
              <th class="py-3.5 px-4 font-semibold text-brand-400">免费 Chrome 扩展 (v1.0.8)</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/80 text-slate-300">
            <tr>
              <td class="py-3 px-4 font-medium text-white">当前费用</td>
              <td class="py-3 px-4 text-emerald-400 font-semibold">$0（免费模式）</td>
              <td class="py-3 px-4 text-emerald-400 font-semibold">$0（免费模式）</td>
            </tr>
            <tr>
              <td class="py-3 px-4 font-medium text-white">USPTO &amp; TRO 商标排查</td>
              <td class="py-3 px-4">任意平台商品标题单次检索 + ?q= 分享链接</td>
              <td class="py-3 px-4">单品即时排查 + 30+ 商品批量扫描</td>
            </tr>
            <tr>
              <td class="py-3 px-4 font-medium text-white">独立站选品洞察（附赠）</td>
              <td class="py-3 px-4 text-slate-400">手动输入标题核查</td>
              <td class="py-3 px-4">自动识别 Shopify 主题、币种与最新上架商品</td>
            </tr>
            <tr>
              <td class="py-3 px-4 font-medium text-white">1688 利润与保本 CPA</td>
              <td class="py-3 px-4">19 种币种利润算账 + 一键转跳商标核查</td>
              <td class="py-3 px-4">自动读取商品标价与图片并打开 1688 / Google Lens</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section id="faq" class="py-14 px-4 border-t border-slate-900 bg-slate-950/60">
      <div class="max-w-4xl mx-auto">
        <h2 class="text-2xl sm:text-3xl font-bold text-white mb-6">常见问题解答</h2>
        <div class="space-y-4">
          ${faqs
            .map(
              (item) => `
            <div class="panel-surface rounded-2xl p-5">
              <h3 class="text-base font-semibold text-white mb-2">${escapeHtml(item.q)}</h3>
              <p class="text-sm text-slate-300 leading-relaxed">${escapeHtml(item.a)}</p>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </section>
  `
    : `
    <section class="glow-radial pt-10 pb-14 px-4">
      <div class="max-w-6xl mx-auto">
        <div class="max-w-3xl mb-8">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/90 border border-brand-400/30 text-brand-400 text-xs font-medium mb-4">
            Free Trademark &amp; TRO Checker • Amazon, Etsy, TikTok Shop, Shopify &amp; 1688
          </div>
          <h1 class="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight mb-4">
            Free Trademark &amp; TRO Infringement Checker for Cross-Border Sellers
          </h1>
          <p class="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
            Screen product titles against 100,000+ USPTO and Illinois TRO records and model 1688 factory costs and break-even Meta/TikTok CPA caps in your browser. Install the free Chrome Extension for bonus 1-click Shopify Store Spy and 30+ catalog batch scans.
          </p>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          ${renderTrademarkWorkbench({ headingTag: 'h2', compact: true, lang: 'en' })}
          ${renderMarginWorkbench({ headingTag: 'h2', compact: true, lang: 'en' })}
        </div>

        <div class="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-slate-800/80">
          <div>
            <div class="text-xl sm:text-2xl font-bold text-white tabular-nums">100,000+</div>
            <div class="text-xs text-slate-400">USPTO &amp; TRO trademark records</div>
          </div>
          <div>
            <div class="text-xl sm:text-2xl font-bold text-brand-400 tabular-nums">19 Currencies</div>
            <div class="text-xs text-slate-400">18%–28% 1688 cost benchmark</div>
          </div>
          <div>
            <div class="text-xl sm:text-2xl font-bold text-emerald-400 tabular-nums">65% Profit</div>
            <div class="text-xs text-slate-400">Break-even ad CPA ceiling</div>
          </div>
          <div>
            <div class="text-xl sm:text-2xl font-bold text-white tabular-nums">Bonus Spy</div>
            <div class="text-xs text-slate-400">30+ Shopify batch scan in Chrome</div>
          </div>
        </div>
      </div>
    </section>

    <section class="py-14 px-4 border-t border-slate-900 bg-slate-950/60">
      <div class="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
        <article class="panel-surface rounded-2xl p-6 space-y-3">
          <h2 class="text-lg font-bold text-white">Verified TRO Brand &amp; Law-Firm Guides</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            Browse 200 verified EXTREME-risk trademarks and reference pages for law firms cited in our dataset (GBC, Keith, AMS, Sullivan), each linked to instant title scanning.
          </p>
          <div class="flex flex-wrap gap-3 text-xs font-semibold">
            <a href="/trademark/" class="text-brand-400 hover:text-brand-300">Brand Risk Index →</a>
            <a href="/tro-law-firms/" class="text-brand-400 hover:text-brand-300">TRO Law Firms →</a>
          </div>
        </article>

        <article class="panel-surface rounded-2xl p-6 space-y-3">
          <h2 class="text-lg font-bold text-white">Platform &amp; Category IP Guides</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            Practical pre-listing checklists for Amazon, Etsy, TikTok Shop, and Shopify + 1688 sourcing, plus five core risk categories with contextual disambiguation examples.
          </p>
          <a href="/guides/" class="inline-block text-xs font-semibold text-brand-400 hover:text-brand-300">
            Explore Compliance Guides →
          </a>
        </article>

        <article class="panel-surface rounded-2xl p-6 space-y-3">
          <h2 class="text-lg font-bold text-white">Bonus Chrome Extension: Shopify Spy</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            Need to inspect live Shopify storefronts? Our free extension detects themes, extracts retail prices into 1688 &amp; Google Lens, and batch-scans 30+ listings in one click.
          </p>
          <a href="${escapeHtml(cwsHomeUrl)}" target="_blank" rel="noopener noreferrer" class="inline-block text-xs font-semibold text-brand-400 hover:text-brand-300">
            Add Free Extension to Chrome →
          </a>
        </article>
      </div>
    </section>

    <section class="py-14 px-4 max-w-6xl mx-auto">
      <div class="max-w-3xl mb-8">
        <h2 class="text-2xl sm:text-3xl font-bold text-white mb-2">Web Workbench vs. Free Chrome Extension</h2>
        <p class="text-sm text-slate-400 leading-relaxed">
          DropGuard runs in Free Mode across both the web workbench and Chrome Extension so sellers on any marketplace can check IP risk and margins first.
        </p>
      </div>

      <div class="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950/70">
        <table class="w-full text-left border-collapse text-sm">
          <thead>
            <tr class="border-b border-slate-800 text-xs text-slate-400 bg-slate-900/70">
              <th class="py-3.5 px-4 font-semibold">Capability</th>
              <th class="py-3.5 px-4 font-semibold">Free Web Workbench</th>
              <th class="py-3.5 px-4 font-semibold text-brand-400">Free Chrome Extension (v1.0.8)</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/80 text-slate-300">
            <tr>
              <td class="py-3 px-4 font-medium text-white">Price today</td>
              <td class="py-3 px-4 text-emerald-400 font-semibold">$0 (Free Mode)</td>
              <td class="py-3 px-4 text-emerald-400 font-semibold">$0 (Free Mode)</td>
            </tr>
            <tr>
              <td class="py-3 px-4 font-medium text-white">USPTO &amp; TRO IP screening</td>
              <td class="py-3 px-4">Any marketplace title + shareable ?q= URLs</td>
              <td class="py-3 px-4">Single item + 30+ Shopify catalog batch scan</td>
            </tr>
            <tr>
              <td class="py-3 px-4 font-medium text-white">Shopify storefront spy (bonus)</td>
              <td class="py-3 px-4 text-slate-400">Manual title entry</td>
              <td class="py-3 px-4">Auto-detects theme, currency &amp; newest drops</td>
            </tr>
            <tr>
              <td class="py-3 px-4 font-medium text-white">1688 margin &amp; break-even CPA</td>
              <td class="py-3 px-4">19 currencies + 1-click Trademark Risk cross-link</td>
              <td class="py-3 px-4">Auto-fills store price, currency &amp; Google Lens</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="py-14 px-4 border-t border-slate-900 bg-slate-950/60">
      <div class="max-w-6xl mx-auto">
        <div class="max-w-2xl mb-8">
          <h2 class="text-2xl sm:text-3xl font-bold text-white mb-2">Inside the DropGuard Chrome Extension</h2>
          <p class="text-sm text-slate-400 leading-relaxed">
            Real extension views captured from v1.0.8 showing Pre-Listing Legal IP Radar, Shopify Store Insights, and 1688 Supply Sourcing.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <figure class="panel-surface rounded-2xl overflow-hidden">
            <img src="/assets/screenshot_2_1280x800.png" alt="DropGuard Legal IP Radar showing threat score and matched trademark owner" width="1280" height="800" loading="lazy" class="w-full h-auto block border-b border-slate-800">
            <figcaption class="p-4 text-xs text-slate-300 leading-relaxed">
              <strong class="text-white block mb-1">1. Legal IP Radar</strong>
              Scores product titles from 0 to 100 against 100,000+ USPTO &amp; TRO records, displaying matched owners and risk severity.
            </figcaption>
          </figure>
          <figure class="panel-surface rounded-2xl overflow-hidden">
            <img src="/assets/screenshot_1_1280x800.png" alt="DropGuard Store Insights tab detecting Shopify theme, currency, and live product drops" width="1280" height="800" loading="lazy" class="w-full h-auto block border-b border-slate-800">
            <figcaption class="p-4 text-xs text-slate-300 leading-relaxed">
              <strong class="text-white block mb-1">2. Bonus: Shopify Store Insights</strong>
              Identifies active themes (Dawn, Impulse, Prestige), store currency, and newest drops with 30+ batch IP scanning.
            </figcaption>
          </figure>
          <figure class="panel-surface rounded-2xl overflow-hidden">
            <img src="/assets/screenshot_3_1280x800.png" alt="DropGuard Supply Sourcing tab showing 1688 ex-works cost and break-even CPA" width="1280" height="800" loading="lazy" class="w-full h-auto block border-b border-slate-800">
            <figcaption class="p-4 text-xs text-slate-300 leading-relaxed">
              <strong class="text-white block mb-1">3. 1688 Supply Sourcing</strong>
              Computes 18%–28% factory cost ranges, gross margin space, break-even CPA limits, and direct 1688/Taobao links.
            </figcaption>
          </figure>
        </div>
      </div>
    </section>

    <section id="video-demo" class="py-14 px-4 max-w-5xl mx-auto">
      <div class="text-center mb-8">
        <h2 class="text-2xl sm:text-3xl font-bold text-white mb-2">30-Second Walkthrough</h2>
        <p class="text-sm text-slate-400 max-w-xl mx-auto">
          Watch how DropGuard flags trademark risks, opens 1688 supplier matches, and inspects live Shopify catalogs.
        </p>
      </div>
      <div class="relative rounded-2xl overflow-hidden border border-slate-800 bg-black aspect-video max-w-4xl mx-auto shadow-2xl shadow-brand-500/10">
        <iframe
          class="w-full h-full"
          src="${YOUTUBE_EMBED_URL}"
          title="DropGuard Chrome Extension Walkthrough"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowfullscreen
        ></iframe>
      </div>
    </section>

    <section id="faq" class="py-14 px-4 border-t border-slate-900 bg-slate-950/60">
      <div class="max-w-4xl mx-auto">
        <h2 class="text-2xl sm:text-3xl font-bold text-white mb-6">Frequently Asked Questions</h2>
        <div class="space-y-4">
          ${faqs
            .map(
              (item) => `
            <div class="panel-surface rounded-2xl p-5">
              <h3 class="text-base font-semibold text-white mb-2">${escapeHtml(item.q)}</h3>
              <p class="text-sm text-slate-300 leading-relaxed">${escapeHtml(item.a)}</p>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </section>
  `;

  return renderLayout({
    lang,
    title,
    description,
    canonicalPath,
    mirrorPath,
    activeNav: 'home',
    bodyHtml,
    jsonLd,
    includeFallbackScript: true,
    extraHead: isZh ? '' : '<meta name="google-site-verification" content="DBeiZP2caZrY8fiPJCcz-fADkyd1svSVGYWgXpVcf1M" />'
  });
}

function buildTrademarkCheckerPage(lang = 'en') {
  const isZh = lang === 'zh';
  const canonicalPath = isZh ? '/zh/trademark-checker/' : '/trademark-checker/';
  const mirrorPath = isZh ? '/trademark-checker/' : '/zh/trademark-checker/';
  const title = isZh
    ? '免费美国商标与 TRO 侵权排查工具 | DropGuard'
    : 'Free Trademark & TRO Infringement Checker | DropGuard';
  const description = isZh
    ? '支持 Amazon/Etsy/TikTok/Shopify 标题在线检索 10万+ USPTO 与 TRO 商标库，支持 ?q= 分享链接与模糊变体比对。'
    : 'Check product titles against 100,000+ USPTO and Illinois TRO records with fuzzy matching and ?q= shareable links free.';

  const faqs = isZh
    ? [
        {
          q: '为什么支持模糊匹配与防绕过解码？',
          a: '部分供应链标题会通过换位或数字替代来规避检测（如 Nkie、Kucci Bag 或 P0kemon）。DropGuard 使用 Damerau-Levenshtein 与字符还原识别这类变体，同时避免误伤正常日用词。'
        },
        {
          q: '上下文消歧如何降低误报？',
          a: '像 Apple、Ring、1989、Toad 这类词在不同品类中含义不同。系统会结合周边词判定语境：例如 Organic Fresh Apple Cider、Vintage 1989 Poster、Garden Toad Ceramic Statue 会保持 SAFE，而 Apple Watch 配件或 Mario Toad 周边会触发提醒。'
        },
        {
          q: '如何一键批量排查 Shopify 独立站多个商品？',
          a: '安装免费 DropGuard Chrome 扩展后，在任意 Shopify 店铺页面点击 Batch Scan 即可一次性扫描 30+ 商品标题。'
        }
      ]
    : [
        {
          q: 'Why does DropGuard use fuzzy matching on trademark checks?',
          a: 'Suppliers frequently alter brand names by one transposed letter or substitution such as Nkie or Kucci Bag. Damerau-Levenshtein matching catches adjacent transpositions and single-character typos without flagging unrelated everyday words.'
        },
        {
          q: 'How does contextual disambiguation avoid false positives?',
          a: 'Everyday words like Apple, Ring, 1989, or Toad can be harmless or protected depending on product category. DropGuard checks surrounding context so Vintage 1989 Poster and Organic Fresh Apple Cider stay SAFE while Apple Watch accessories trigger a warning.'
        },
        {
          q: 'How can I scan an entire Shopify store catalog at once?',
          a: 'Install the free DropGuard Chrome Extension, open any Shopify storefront, and click Batch Scan in Store Insights to screen 30+ listed product titles in one request.'
        }
      ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${SITE_ORIGIN}${canonicalPath}#webpage`,
        url: `${SITE_ORIGIN}${canonicalPath}`,
        name: fitTitle(title),
        description: fitDescription(description),
        inLanguage: isZh ? 'zh-Hans' : 'en'
      },
      {
        '@type': 'SoftwareApplication',
        name: 'DropGuard Trademark & TRO Checker',
        operatingSystem: 'Web, Chrome',
        applicationCategory: 'BusinessApplication',
        url: `${SITE_ORIGIN}${canonicalPath}`,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: isZh ? '首页' : 'Home', item: `${SITE_ORIGIN}${isZh ? '/zh/' : '/'}` },
          { '@type': 'ListItem', position: 2, name: isZh ? '商标排查' : 'Trademark Checker', item: `${SITE_ORIGIN}${canonicalPath}` }
        ]
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqs.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a }
        }))
      }
    ]
  };

  const bodyHtml = isZh
    ? `
    <section class="glow-radial pt-10 pb-14 px-4">
      <div class="max-w-4xl mx-auto space-y-6">
        <nav aria-label="Breadcrumb" class="text-xs text-slate-400">
          <a href="/zh/" class="hover:text-white">首页</a> / <span class="text-slate-200">商标与 TRO 排查</span>
        </nav>

        <div>
          <h1 class="text-3xl sm:text-4xl font-black text-white tracking-tight mb-3">
            免费跨境商标与美国 TRO 侵权排查工具
          </h1>
          <p class="text-base text-slate-300 leading-relaxed">
            支持通过 URL 参数 <code>?q=</code> 直接带入排查词并生成可分享的核查链接，覆盖 Amazon、Etsy、TikTok Shop 与 Shopify 商品标题。
          </p>
        </div>

        ${renderTrademarkWorkbench({ headingTag: 'h2', compact: false, lang: 'zh' })}

        <article class="panel-surface rounded-2xl p-6 space-y-3">
          <h2 class="text-xl font-bold text-white">如何解读风险等级？</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            SAFE 表示未命中已知 USPTO 或 TRO 词库；WARNING 表示存在近似拼写或需要结合类目语境人工复核；DANGER 表示命中高危注册商标或活跃 TRO 品牌，建议立即核查授权链路后再上架。
          </p>
        </article>

        <div class="space-y-4">
          <h2 class="text-2xl font-bold text-white">常见问题</h2>
          ${faqs
            .map(
              (item) => `
            <div class="panel-surface rounded-2xl p-5">
              <h3 class="text-base font-semibold text-white mb-2">${escapeHtml(item.q)}</h3>
              <p class="text-sm text-slate-300 leading-relaxed">${escapeHtml(item.a)}</p>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </section>
    `
    : `
    <section class="glow-radial pt-10 pb-14 px-4">
      <div class="max-w-4xl mx-auto space-y-6">
        <nav aria-label="Breadcrumb" class="text-xs text-slate-400">
          <a href="/" class="hover:text-white">Home</a> / <span class="text-slate-200">Trademark Checker</span>
        </nav>

        <div>
          <h1 class="text-3xl sm:text-4xl font-black text-white tracking-tight mb-3">
            Free Trademark &amp; Illinois TRO Checker
          </h1>
          <p class="text-base text-slate-300 leading-relaxed">
            Verify Amazon, Etsy, TikTok Shop, and Shopify product titles against 100,000+ USPTO and TRO trademark records in seconds. Share any scan via <code>?q=</code> URLs.
          </p>
        </div>

        ${renderTrademarkWorkbench({ headingTag: 'h2', compact: false, lang: 'en' })}

        <article class="panel-surface rounded-2xl p-6 space-y-3">
          <h2 class="text-xl font-bold text-white">What does each risk level mean?</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            SAFE indicates no USPTO or TRO keyword match was found in the submitted title. WARNING signals a medium-risk or contextual match that requires inspecting packaging and brand imagery. DANGER indicates a direct or fuzzy match against a heavily enforced trademark or TRO target.
          </p>
        </article>

        <div class="space-y-4">
          <h2 class="text-2xl font-bold text-white">Trademark Checker FAQ</h2>
          ${faqs
            .map(
              (item) => `
            <div class="panel-surface rounded-2xl p-5">
              <h3 class="text-base font-semibold text-white mb-2">${escapeHtml(item.q)}</h3>
              <p class="text-sm text-slate-300 leading-relaxed">${escapeHtml(item.a)}</p>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </section>
    `;

  return renderLayout({
    lang,
    title,
    description,
    canonicalPath,
    mirrorPath,
    activeNav: 'trademark',
    bodyHtml,
    jsonLd,
    includeFallbackScript: true
  });
}

function buildMarginCalculatorPage(lang = 'en') {
  const isZh = lang === 'zh';
  const canonicalPath = isZh ? '/zh/margin-calculator/' : '/margin-calculator/';
  const mirrorPath = isZh ? '/margin-calculator/' : '/zh/margin-calculator/';
  const title = isZh
    ? '免费 1688 利润与保本 CPA 计算器 | DropGuard'
    : 'Free 1688 Margin & CPA Calculator | DropGuard';
  const description = isZh
    ? '支持 19 种币种，估算 1688 出厂成本、运费、毛利率与 Meta/TikTok 保本 CPA 上限，并支持一键排查商标风险。'
    : 'Estimate 1688 factory costs, packet shipping, gross margin, and break-even CPA across 19 currencies with 1-click IP check.';

  const faqs = isZh
    ? [
        {
          q: '为什么非美元售价要先按汇率换算成美元再计算？',
          a: '如果直接对 5,980 日元或韩元套用 $1.80–$4.80 的美元固定运费区间，会导致利润率严重失真。DropGuard 会先将 19 种币种折算为美元，套用出厂价与运费规则后再折算回目标币种并保留两位小数。'
        },
        {
          q: '为什么将保本 CPA 上限设为毛利的 65%？',
          a: '预留 35% 的毛利空间可用于对冲支付通道手续费、常规退换货损耗与汇兑点差，避免广告放量时出现账面保本却实际亏损的情况。'
        },
        {
          q: '测算完利润后如何检查产品是否侵权？',
          a: '点击计算器下方的「一键排查该商品商标 / TRO 风险」按钮，即可把当前商品标题直接带入 DropGuard 商标排查页面。'
        }
      ]
    : [
        {
          q: 'Why does the calculator normalize non-USD prices first?',
          a: 'Applying a fixed $1.80–$4.80 shipping floor directly to 5,980 JPY without FX conversion would distort margins. DropGuard converts all 19 supported currencies to USD before applying cost and shipping floors, then converts outputs back to 2 decimals.'
        },
        {
          q: 'Why is the break-even CPA cap set to 65% of gross profit?',
          a: 'Reserving 35% of gross profit helps absorb payment processing fees, minor return rates, and currency conversion spread so Meta or TikTok ad campaigns do not lose money at scale.'
        },
        {
          q: 'Can DropGuard pull product prices automatically from Shopify?',
          a: 'Yes. The free Chrome Extension reads the active Shopify product title, store currency, retail price, and image directly from the page and opens 1688, Taobao, AliExpress, and Google Lens searches in one click.'
        }
      ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${SITE_ORIGIN}${canonicalPath}#webpage`,
        url: `${SITE_ORIGIN}${canonicalPath}`,
        name: fitTitle(title),
        description: fitDescription(description),
        inLanguage: isZh ? 'zh-Hans' : 'en'
      },
      {
        '@type': 'SoftwareApplication',
        name: 'DropGuard 1688 Margin & Break-even CPA Calculator',
        operatingSystem: 'Web, Chrome',
        applicationCategory: 'BusinessApplication',
        url: `${SITE_ORIGIN}${canonicalPath}`,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: isZh ? '首页' : 'Home', item: `${SITE_ORIGIN}${isZh ? '/zh/' : '/'}` },
          { '@type': 'ListItem', position: 2, name: isZh ? '利润计算器' : '1688 Margin Calculator', item: `${SITE_ORIGIN}${canonicalPath}` }
        ]
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqs.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a }
        }))
      }
    ]
  };

  const bodyHtml = isZh
    ? `
    <section class="glow-radial pt-10 pb-14 px-4">
      <div class="max-w-4xl mx-auto space-y-6">
        <nav aria-label="Breadcrumb" class="text-xs text-slate-400">
          <a href="/zh/" class="hover:text-white">首页</a> / <span class="text-slate-200">1688 利润计算器</span>
        </nav>

        <div>
          <h1 class="text-3xl sm:text-4xl font-black text-white tracking-tight mb-3">
            免费 1688 利润与保本 CPA 计算器
          </h1>
          <p class="text-base text-slate-300 leading-relaxed">
            覆盖 19 种跨境货币，按零售价估算 1688 出厂成本区间、小包运费、毛利率与 Meta/TikTok 保本广告出价上限。
          </p>
        </div>

        ${renderMarginWorkbench({ headingTag: 'h2', compact: false, lang: 'zh' })}

        <div class="panel-surface rounded-2xl p-6 space-y-4">
          <h2 class="text-xl font-bold text-white">计算规则说明</h2>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-sm">
              <thead>
                <tr class="border-b border-slate-800 text-xs text-slate-400">
                  <th class="py-2.5 pr-4 font-semibold">指标</th>
                  <th class="py-2.5 font-semibold">DropGuard 计算口径（美元基准折算）</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/80 text-slate-300">
                <tr>
                  <td class="py-2.5 pr-4 font-medium text-white">1688 出厂成本</td>
                  <td class="py-2.5">零售价的 18%–28%（低客单按比例应用最低工费门槛）</td>
                </tr>
                <tr>
                  <td class="py-2.5 pr-4 font-medium text-white">跨境小包运费</td>
                  <td class="py-2.5">零售价的 30%，区间限定在等值 $1.80 – $4.80 美元</td>
                </tr>
                <tr>
                  <td class="py-2.5 pr-4 font-medium text-white">预估毛利</td>
                  <td class="py-2.5">零售价减去出厂成本均值与运费，全部币种保留两位小数</td>
                </tr>
                <tr>
                  <td class="py-2.5 pr-4 font-medium text-white">保本 CPA 上限</td>
                  <td class="py-2.5">单件毛利的 65%（毛利为负时归零）</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="space-y-4">
          <h2 class="text-2xl font-bold text-white">常见问题</h2>
          ${faqs
            .map(
              (item) => `
            <div class="panel-surface rounded-2xl p-5">
              <h3 class="text-base font-semibold text-white mb-2">${escapeHtml(item.q)}</h3>
              <p class="text-sm text-slate-300 leading-relaxed">${escapeHtml(item.a)}</p>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </section>
    `
    : `
    <section class="glow-radial pt-10 pb-14 px-4">
      <div class="max-w-4xl mx-auto space-y-6">
        <nav aria-label="Breadcrumb" class="text-xs text-slate-400">
          <a href="/" class="hover:text-white">Home</a> / <span class="text-slate-200">Margin Calculator</span>
        </nav>

        <div>
          <h1 class="text-3xl sm:text-4xl font-black text-white tracking-tight mb-3">
            Free 1688 Margin &amp; Break-even CPA Calculator
          </h1>
          <p class="text-base text-slate-300 leading-relaxed">
            Model factory ex-works cost (18%–28% of retail), packet air shipping, gross profit percentage, and maximum Meta/TikTok CPA across 19 currencies before sourcing inventory on 1688 or AliExpress.
          </p>
        </div>

        ${renderMarginWorkbench({ headingTag: 'h2', compact: false, lang: 'en' })}

        <div class="panel-surface rounded-2xl p-6 space-y-4">
          <h2 class="text-xl font-bold text-white">Formula Breakdown</h2>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-sm">
              <thead>
                <tr class="border-b border-slate-800 text-xs text-slate-400">
                  <th class="py-2.5 pr-4 font-semibold">Metric</th>
                  <th class="py-2.5 font-semibold">DropGuard Rule (USD-Normalized)</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/80 text-slate-300">
                <tr>
                  <td class="py-2.5 pr-4 font-medium text-white">Ex-works factory cost</td>
                  <td class="py-2.5">18%–28% of retail price (with scaled low-ticket floors)</td>
                </tr>
                <tr>
                  <td class="py-2.5 pr-4 font-medium text-white">Cross-border shipping</td>
                  <td class="py-2.5">30% of retail clamped between $1.80 and $4.80 USD equivalent</td>
                </tr>
                <tr>
                  <td class="py-2.5 pr-4 font-medium text-white">Estimated gross profit</td>
                  <td class="py-2.5">Retail price minus midpoint factory cost and shipping (2-decimal parity)</td>
                </tr>
                <tr>
                  <td class="py-2.5 pr-4 font-medium text-white">Break-even CPA cap</td>
                  <td class="py-2.5">65% of gross profit (0 if gross profit is negative)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="space-y-4">
          <h2 class="text-2xl font-bold text-white">Margin Calculator FAQ</h2>
          ${faqs
            .map(
              (item) => `
            <div class="panel-surface rounded-2xl p-5">
              <h3 class="text-base font-semibold text-white mb-2">${escapeHtml(item.q)}</h3>
              <p class="text-sm text-slate-300 leading-relaxed">${escapeHtml(item.a)}</p>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </section>
    `;

  return renderLayout({
    lang,
    title,
    description,
    canonicalPath,
    mirrorPath,
    activeNav: 'margin',
    bodyHtml,
    jsonLd
  });
}

function buildPrivacyPage(lang = 'en') {
  const isZh = lang === 'zh';
  const canonicalPath = isZh ? '/zh/privacy/' : '/privacy/';
  const mirrorPath = isZh ? '/privacy/' : '/zh/privacy/';
  const title = isZh ? '隐私政策 | DropGuard' : 'Privacy Policy | DropGuard';
  const description = isZh
    ? 'DropGuard 如何处理商标排查标题、本地设备标识符以及 Chrome 浏览器扩展权限说明。'
    : 'How DropGuard handles product title checks, local device IDs, and Chrome extension permissions.';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        url: `${SITE_ORIGIN}${canonicalPath}`,
        name: fitTitle(title),
        description: fitDescription(description)
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: isZh ? '首页' : 'Home', item: `${SITE_ORIGIN}${isZh ? '/zh/' : '/'}` },
          { '@type': 'ListItem', position: 2, name: isZh ? '隐私政策' : 'Privacy Policy', item: `${SITE_ORIGIN}${canonicalPath}` }
        ]
      }
    ]
  };

  const bodyHtml = isZh
    ? `
    <section class="py-12 px-4">
      <div class="max-w-3xl mx-auto space-y-6">
        <nav aria-label="Breadcrumb" class="text-xs text-slate-400">
          <a href="/zh/" class="hover:text-white">首页</a> / <span class="text-slate-200">隐私政策</span>
        </nav>

        <h1 class="text-3xl sm:text-4xl font-black text-white">隐私政策</h1>
        <p class="text-xs text-slate-400">最后更新：2026 年 12 月 26 日</p>

        <div class="panel-surface rounded-2xl p-6 space-y-5 text-sm text-slate-300 leading-relaxed">
          <section class="space-y-2">
            <h2 class="text-lg font-bold text-white">1. 处理的数据范围</h2>
            <p>当您提交商品标题进行商标与 TRO 排查时，DropGuard 会将您输入的标题文本与保存在本地的匿名设备标识符（<code>X-Device-Id</code>）发送至 <code>${API_ORIGIN}</code>，仅用于接口调用与限流防护。1688 利润计算器完全在本地浏览器运行。</p>
          </section>
          <section class="space-y-2">
            <h2 class="text-lg font-bold text-white">2. Chrome 扩展权限说明</h2>
            <p>由于独立站使用自定义域名，扩展内容脚本声明 <code>&lt;all_urls&gt;</code> 仅用于识别当前标签页是否为 Shopify 店铺；网络请求主机权限严格限定于 <code>${API_ORIGIN}/*</code>。仅当您在 Shopify 页面打开抽屉面板时才会读取公开商品列表（<code>/products.json</code>）。</p>
          </section>
          <section class="space-y-2">
            <h2 class="text-lg font-bold text-white">3. 网站分析与数据承诺</h2>
            <p>DropGuard 官方网站（<code>${SITE_ORIGIN}</code>）接入 Google Analytics 4 与 Microsoft Clarity，用于统计匿名访问量、页面性能与功能使用趋势；Chrome 浏览器扩展本身不加载任何第三方统计或广告追踪脚本，也不出售个人数据或记录非 Shopify 网页的浏览历史。</p>
          </section>
          <section class="space-y-2">
            <h2 class="text-lg font-bold text-white">4. 联系与反馈</h2>
            <p>如有隐私问题或缺陷反馈，请通过 GitHub Issues 提交：<a href="${SUPPORT_ISSUES_URL}" target="_blank" rel="noopener noreferrer" class="text-brand-400 hover:text-brand-300 underline underline-offset-2">${SUPPORT_ISSUES_URL}</a>。</p>
          </section>
        </div>
      </div>
    </section>
    `
    : `
    <section class="py-12 px-4">
      <div class="max-w-3xl mx-auto space-y-6">
        <nav aria-label="Breadcrumb" class="text-xs text-slate-400">
          <a href="/" class="hover:text-white">Home</a> / <span class="text-slate-200">Privacy Policy</span>
        </nav>

        <h1 class="text-3xl sm:text-4xl font-black text-white">Privacy Policy</h1>
        <p class="text-xs text-slate-400">Last updated: December 26, 2026</p>

        <div class="panel-surface rounded-2xl p-6 space-y-5 text-sm text-slate-300 leading-relaxed">
          <section class="space-y-2">
            <h2 class="text-lg font-bold text-white">1. Data We Process</h2>
            <p>
              When you submit a product title to the Trademark &amp; TRO Checker, DropGuard sends the submitted title string and an anonymous browser-generated device identifier (<code>X-Device-Id</code>, stored locally in <code>localStorage</code> or Chrome extension storage) to <code>${API_ORIGIN}</code> for abuse prevention and rate limiting. The 1688 Margin Calculator runs locally inside your browser.
            </p>
          </section>

          <section class="space-y-2">
            <h2 class="text-lg font-bold text-white">2. Chrome Extension Permissions</h2>
            <p>
              Because independent Shopify stores operate on arbitrary custom domains, DropGuard's content script matches <code>&lt;all_urls&gt;</code> solely to detect Shopify storefront markers on the tab you are viewing. Network host permissions are narrowed to <code>${API_ORIGIN}/*</code>. Store catalog reads (<code>/products.json</code>) run only when you open the extension drawer on a Shopify site.
            </p>
          </section>

          <section class="space-y-2">
            <h2 class="text-lg font-bold text-white">3. Website Analytics &amp; No Sale of Personal Data</h2>
            <p>
              The DropGuard website (<code>${SITE_ORIGIN}</code>) uses Google Analytics 4 and Microsoft Clarity for aggregate traffic, usability, and performance analytics. The Chrome extension itself loads zero third-party analytics or ad trackers, and DropGuard never sells personal data or logs non-Shopify browsing history. If paid plans are enabled in a future release, checkout and billing are handled directly by Stripe.
            </p>
          </section>

          <section class="space-y-2">
            <h2 class="text-lg font-bold text-white">4. Support &amp; Privacy Requests</h2>
            <p>
              For privacy questions, data inquiries, or bug reports, open an issue on our official repository:
              <a href="${SUPPORT_ISSUES_URL}" target="_blank" rel="noopener noreferrer" class="text-brand-400 hover:text-brand-300 underline underline-offset-2">${SUPPORT_ISSUES_URL}</a>.
            </p>
          </section>
        </div>
      </div>
    </section>
    `;

  return renderLayout({
    lang,
    title,
    description,
    canonicalPath,
    mirrorPath,
    activeNav: 'privacy',
    bodyHtml,
    jsonLd
  });
}

function buildTermsPage(lang = 'en') {
  const isZh = lang === 'zh';
  const canonicalPath = isZh ? '/zh/terms/' : '/terms/';
  const mirrorPath = isZh ? '/terms/' : '/zh/terms/';
  const title = isZh ? '服务条款与免责声明 | DropGuard' : 'Terms of Service | DropGuard';
  const description = isZh
    ? 'DropGuard 服务条款、非法律意见声明以及公共 API 合理使用规范。'
    : 'Terms of service, Not Legal Advice disclaimer, and usage rules for DropGuard web and Chrome tools.';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        url: `${SITE_ORIGIN}${canonicalPath}`,
        name: fitTitle(title),
        description: fitDescription(description)
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: isZh ? '首页' : 'Home', item: `${SITE_ORIGIN}${isZh ? '/zh/' : '/'}` },
          { '@type': 'ListItem', position: 2, name: isZh ? '服务条款' : 'Terms of Service', item: `${SITE_ORIGIN}${canonicalPath}` }
        ]
      }
    ]
  };

  const bodyHtml = isZh
    ? `
    <section class="py-12 px-4">
      <div class="max-w-3xl mx-auto space-y-6">
        <nav aria-label="Breadcrumb" class="text-xs text-slate-400">
          <a href="/zh/" class="hover:text-white">首页</a> / <span class="text-slate-200">服务条款</span>
        </nav>

        <h1 class="text-3xl sm:text-4xl font-black text-white">服务条款</h1>
        <p class="text-xs text-slate-400">最后更新：2026 年 12 月 26 日</p>

        <div class="panel-surface rounded-2xl p-6 space-y-5 text-sm text-slate-300 leading-relaxed">
          <section class="space-y-2">
            <h2 class="text-lg font-bold text-white">1. 非法律与财务意见声明</h2>
            <p>DropGuard 依据 10万+ USPTO 与 TRO 参考数据库进行自动关键词检索，并按经验参数模拟 1688 成本与保本广告出价。所有输出结果仅作为自动化选品研究参考，不构成正式法律意见、商标可注册性结论或供应链报价承诺。</p>
          </section>
          <section class="space-y-2">
            <h2 class="text-lg font-bold text-white">2. 免费访问与合理限流</h2>
            <p>DropGuard 当前处于开放免费模式。针对 <code>${API_ORIGIN}</code> 的高频自动化抓取或异常请求可能会触发限流（HTTP 429）或 Cloudflare Turnstile 人机验证。</p>
          </section>
          <section class="space-y-2">
            <h2 class="text-lg font-bold text-white">3. 第三方平台链接</h2>
            <p>跳转至 1688、AliExpress、Taobao 或 Google Lens 的外部链接受第三方网站条款约束，DropGuard 不对第三方报价或履约时效承担担保责任。</p>
          </section>
          <section class="space-y-2">
            <h2 class="text-lg font-bold text-white">4. 联系方式</h2>
            <p>如需反馈问题，请访问 GitHub Issues：<a href="${SUPPORT_ISSUES_URL}" target="_blank" rel="noopener noreferrer" class="text-brand-400 hover:text-brand-300 underline underline-offset-2">${SUPPORT_ISSUES_URL}</a>。</p>
          </section>
        </div>
      </div>
    </section>
    `
    : `
    <section class="py-12 px-4">
      <div class="max-w-3xl mx-auto space-y-6">
        <nav aria-label="Breadcrumb" class="text-xs text-slate-400">
          <a href="/" class="hover:text-white">Home</a> / <span class="text-slate-200">Terms of Service</span>
        </nav>

        <h1 class="text-3xl sm:text-4xl font-black text-white">Terms of Service</h1>
        <p class="text-xs text-slate-400">Last updated: December 26, 2026</p>

        <div class="panel-surface rounded-2xl p-6 space-y-5 text-sm text-slate-300 leading-relaxed">
          <section class="space-y-2">
            <h2 class="text-lg font-bold text-white">1. Not Legal or Financial Advice</h2>
            <p>
              DropGuard screens product titles against 100,000+ USPTO and TRO reference records and models estimated 1688 unit economics. All outputs are automated informational research aids and do not constitute legal advice, trademark clearance opinions, or guaranteed supplier quotes. Consult qualified IP counsel before relying on any trademark assessment.
            </p>
          </section>

          <section class="space-y-2">
            <h2 class="text-lg font-bold text-white">2. Free Access &amp; Fair Rate Limits</h2>
            <p>
              DropGuard currently operates in Free Mode without paywalls. Automated scraping, credential abuse, or excessive high-rate requests against <code>${API_ORIGIN}</code> may be throttled (HTTP 429) or gated by Cloudflare Turnstile verification to keep the public service reliable.
            </p>
          </section>

          <section class="space-y-2">
            <h2 class="text-lg font-bold text-white">3. Third-Party Sites</h2>
            <p>
              Sourcing links to 1688, AliExpress, Taobao, and Google Lens open third-party platforms governed by their own terms and pricing. DropGuard makes no warranty regarding third-party supplier reliability or shipping times.
            </p>
          </section>

          <section class="space-y-2">
            <h2 class="text-lg font-bold text-white">4. Contact</h2>
            <p>
              Questions or abuse reports can be submitted via GitHub Issues at
              <a href="${SUPPORT_ISSUES_URL}" target="_blank" rel="noopener noreferrer" class="text-brand-400 hover:text-brand-300 underline underline-offset-2">${SUPPORT_ISSUES_URL}</a>.
            </p>
          </section>
        </div>
      </div>
    </section>
    `;

  return renderLayout({
    lang,
    title,
    description,
    canonicalPath,
    mirrorPath,
    activeNav: 'terms',
    bodyHtml,
    jsonLd
  });
}

function build404Page() {
  const title = 'Page Not Found | DropGuard';
  const description = 'The requested page could not be found on DropGuard.';
  const bodyHtml = `
    <section class="py-20 px-4 text-center">
      <div class="max-w-xl mx-auto panel-surface rounded-2xl p-8 space-y-4">
        <div class="text-sm font-semibold text-brand-400">HTTP 404</div>
        <h1 class="text-3xl font-black text-white">Page Not Found</h1>
        <p class="text-sm text-slate-300 leading-relaxed">
          That URL does not exist on DropGuard. Jump back to one of our free tools below.
        </p>
        <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
          <a href="/" class="min-h-[44px] inline-flex items-center px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition">Home</a>
          <a href="/trademark-checker/" class="min-h-[44px] inline-flex items-center px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-semibold transition">Trademark Checker</a>
          <a href="/margin-calculator/" class="min-h-[44px] inline-flex items-center px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-semibold transition">Margin Calculator</a>
        </div>
      </div>
    </section>
  `;

  return renderLayout({
    lang: 'en',
    title,
    description,
    canonicalPath: '/404.html',
    mirrorPath: '/zh/',
    activeNav: '',
    bodyHtml,
    extraHead: '<meta name="robots" content="noindex, follow">',
    includeCanonical: false
  });
}

// ---------------------------------------------------------------------------
// pSEO Builders (Zero-Hallucination, Strictly Sourced from trademarkBlacklist.ts)
// ---------------------------------------------------------------------------

const VERIFIED_LAW_FIRMS = [
  {
    slug: 'gbc',
    queryToken: 'GBC',
    nameEn: 'GBC (Cited in DropGuard Reference Dataset)',
    nameZh: 'GBC 律所（DropGuard 参考数据集引用）',
    shortEn: 'GBC',
    shortZh: 'GBC',
    summaryEn: 'Brand entries in DropGuard’s verified blacklist dataset whose notes explicitly cite GBC TRO enforcement.',
    summaryZh: 'DropGuard 已验证高危参考库中明确提及 GBC 律所 TRO 维权记录的品牌条目汇总。'
  },
  {
    slug: 'keith',
    queryToken: 'Keith',
    nameEn: 'Keith (Cited in DropGuard Reference Dataset)',
    nameZh: 'Keith 律所（DropGuard 参考数据集引用）',
    shortEn: 'Keith',
    shortZh: 'Keith',
    summaryEn: 'Brand entries in DropGuard’s verified blacklist dataset whose notes explicitly cite Keith TRO filings.',
    summaryZh: 'DropGuard 已验证高危参考库中明确提及 Keith 律所 TRO 维权记录的品牌条目汇总。'
  },
  {
    slug: 'ams',
    queryToken: 'AMS',
    nameEn: 'AMS (Cited in DropGuard Reference Dataset)',
    nameZh: 'AMS 律所（DropGuard 参考数据集引用）',
    shortEn: 'AMS',
    shortZh: 'AMS',
    summaryEn: 'Brand entries in DropGuard’s verified blacklist dataset whose notes explicitly cite AMS TRO enforcement.',
    summaryZh: 'DropGuard 已验证高危参考库中明确提及 AMS 律所 TRO 维权记录的品牌条目汇总。'
  },
  {
    slug: 'sullivan',
    queryToken: 'Sullivan',
    nameEn: 'Sullivan (Cited in DropGuard Reference Dataset)',
    nameZh: 'Sullivan 律所（DropGuard 参考数据集引用）',
    shortEn: 'Sullivan',
    shortZh: 'Sullivan',
    summaryEn: 'Brand entries in DropGuard’s verified blacklist dataset whose notes explicitly cite Sullivan & Worcester TRO enforcement.',
    summaryZh: 'DropGuard 已验证高危参考库中明确提及 Sullivan & Worcester 律所 TRO 维权记录的品牌条目汇总。'
  }
];

const CATEGORY_GUIDES = [
  {
    slug: 'character-entertainment',
    category: 'Character / Entertainment',
    titleEn: 'Character & Entertainment Trademark & TRO Guide',
    titleZh: '动漫角色与影视 IP 商标及 TRO 排查指南',
    descEn: 'Verified EXTREME-risk character, anime, and toy trademarks from DropGuard’s dataset with live title checks.',
    descZh: '基于 DropGuard 已验证数据的动漫、游戏与影视周边高危商标排查指南。',
    disambigNoteEn: 'Everyday words such as "Link", "Cell", "Power", "Toad", "Jade", "Anna", "Ken", and "Ace" only match protected IP when paired with their corresponding franchise context.',
    disambigNoteZh: '诸如 Link、Cell、Power、Toad、Jade、Anna、Ken、Ace 等常见词，仅在标题出现对应作品语境时才命中侵权风险，常规商品不会被误报。'
  },
  {
    slug: 'tech-gadget',
    category: 'Tech / Gadget',
    titleEn: 'Tech & Gadget Trademark & TRO Compliance Guide',
    titleZh: '3C 消费电子与配件商标 TRO 合规指南',
    descEn: 'Verified EXTREME-risk electronics & gadget trademarks in DropGuard’s dataset, plus Apple/Beats/Ring disambiguation.',
    descZh: '针对 3C 配件、智能家居与音频产品的高危商标排查要点及 Apple/Beats/Ring 语境区分。',
    disambigNoteEn: 'DropGuard distinguishes "Ring Video Doorbell" from "LED Ring Light", "Beats Studio" from "Heart Beats Necklace", and "Apple Watch Charger Cable" from "Organic Fresh Apple Cider".',
    disambigNoteZh: '系统会自动区分智能门铃 Ring 与直播环形灯、Beats 耳机与心形项链，以及苹果手表充电线与苹果水果类商品。'
  },
  {
    slug: 'fashion-footwear',
    category: 'Fashion / Footwear',
    titleEn: 'Fashion & Footwear Trademark & TRO Guide',
    titleZh: '服装鞋靴高危商标与 TRO 合规排查指南',
    descEn: 'Verified EXTREME-risk footwear and apparel trademarks in DropGuard’s dataset, plus Polo & Crocs context rules.',
    descZh: '服装、运动鞋与配饰类目高危品牌排查参考，涵盖 Polo、Crocs 等常见词消歧规则。',
    disambigNoteEn: 'Generic "Men Classic Polo Shirt" stays SAFE unless Ralph Lauren markers appear, while "Kucci Bag" is caught via fuzzy matching against Gucci.',
    disambigNoteZh: '常规款 Polo 衫标题保持安全，仅在出现 Ralph Lauren 等关联标识时触发预警；同时支持识别 Kucci Bag 等拼写变体。'
  },
  {
    slug: 'luxury-lifestyle',
    category: 'Luxury & Lifestyle',
    titleEn: 'Luxury & Lifestyle Trademark & TRO Risk Guide',
    titleZh: '奢品与生活方式类目商标 TRO 排查指南',
    descEn: 'Verified EXTREME-risk luxury and lifestyle trademarks from DropGuard’s reference dataset with live screening.',
    descZh: '奢品包袋、香氛与生活方式类高危商标合集与在线标题排查入口。',
    disambigNoteEn: 'Terms like "Chanel" or "Queen" apply contextual checks so unrelated satin evening dresses or generic home goods do not trigger false alarms.',
    disambigNoteZh: '针对 Chanel、Queen 等词启用类目语境校验，避免将普通晚礼服或床品尺寸词误判为高危侵权。'
  },
  {
    slug: 'utility-patent',
    category: 'Utility Patent',
    titleEn: 'Utility Patent & As-Seen-On-TV TRO Risk Guide',
    titleZh: '实用专利与爆款工具 TRO 侵权排查指南',
    descEn: 'Verified EXTREME-risk utility patent and heavily enforced consumer product entries in DropGuard’s dataset.',
    descZh: '基于 DropGuard 参考库的实用专利与高维权爆品排查清单，支持一键在线核查。',
    disambigNoteEn: 'Appliance marks such as "Ninja" and "Shark" require kitchen or vacuum context so Halloween ninja costumes and shark plush toys remain SAFE.',
    disambigNoteZh: '对 Ninja、Shark 等品牌要求具备厨电或吸尘器语境，确保万圣节忍者服或鲨鱼拖鞋保持安全。'
  }
];

const PLATFORM_GUIDES = [
  {
    slug: 'amazon-tro-trademark-guide',
    titleEn: 'Amazon Seller Trademark & TRO Pre-Listing Guide',
    titleZh: 'Amazon 亚马逊卖家商标与 TRO 上架前排查指南',
    descEn: 'Screen Amazon product titles and brand compatibility phrasing against 100,000+ USPTO and TRO records before FBA.',
    descZh: '亚马逊 FBA 选品上架前如何排查标题商标词与兼容配件表述，降低账户冻结风险。',
    checklistEn: [
      'Screen full product titles (up to 500 characters) before creating FBA listings or PPC campaigns.',
      'Check accessory compatibility phrasing (e.g., Apple Watch bands or Dodge Charger auto parts) carefully.',
      'Verify both exact trademarks and transposed supplier spellings before sending inventory.'
    ],
    checklistZh: [
      '创建 FBA Listing 或开启站内广告前，先将完整 500 字符标题提交检索。',
      '重点核对兼容类配件表述（如 Apple Watch 表带或车型配件词）是否包含高危品牌词。',
      '备货发货前同时核查准确商标名与供应商常见拼写变体。'
    ],
    sampleCategories: ['Character / Entertainment', 'Tech / Gadget', 'Utility Patent']
  },
  {
    slug: 'etsy-trademark-compliance-guide',
    titleEn: 'Etsy Handmade & POD Trademark Compliance Guide',
    titleZh: 'Etsy 手工与 POD 定制卖家商标合规排查指南',
    descEn: 'Avoid character, band, and lifestyle TRO hits in Etsy POD, stickers, apparel, and custom gift titles.',
    descZh: 'Etsy 定制礼品、POD 印花与贴纸卖家如何规避动漫角色、乐队与潮流词汇侵权。',
    checklistEn: [
      'Avoid character names, house crests, or tour slogans in POD apparel, mug, and sticker tags.',
      'Check ambiguous vintage or theme words like "1989" or "Queen" with DropGuard’s context-aware scanner.',
      'Review packaging mockups and listing tags separately from title screening.'
    ],
    checklistZh: [
      '在 POD 卫衣、马克杯与贴纸标签中避免使用受保护角色名、徽章或巡演口号。',
      '使用支持语境识别的工具区分常规年份/尺码词（如 Vintage 1989 Poster）与艺人周边词。',
      '标题排查通过后，仍需单独核查产品包装图案与图片版权。'
    ],
    sampleCategories: ['Character / Entertainment', 'Luxury & Lifestyle', 'Fashion / Footwear']
  },
  {
    slug: 'tiktok-shop-ip-guide',
    titleEn: 'TikTok Shop IP & Trademark Screening Guide',
    titleZh: 'TikTok Shop 达人带货与小店侵权排查指南',
    descEn: 'Verify viral TikTok Shop gadget and beauty titles against USPTO & TRO records and model 65% CPA caps.',
    descZh: 'TikTok Shop 爆品投流前快速排查商标与实用专利风险，并测算 65% 毛利保本 CPA。',
    checklistEn: [
      'Run every viral product title through DropGuard before launching Spark Ads or creator samples.',
      'Pair trademark screening with the 1688 Margin Calculator to confirm break-even CPA stays profitable.',
      'Do not rely on supplier white-label claims without checking brand and utility-patent names.'
    ],
    checklistZh: [
      '在投放 Spark Ads 或寄送达人样品前，先对爆款标题执行 USPTO 与 TRO 关键词检索。',
      '结合 1688 利润计算器确认扣除货源成本与运费后的保本 CPA 空间是否充足。',
      '即使供应商声称公模白牌，也需排查标题中是否夹带专利品牌词。'
    ],
    sampleCategories: ['Utility Patent', 'Tech / Gadget', 'Fashion / Footwear']
  },
  {
    slug: 'shopify-1688-sourcing-guide',
    titleEn: 'Shopify & 1688 Sourcing IP and Margin Guide',
    titleZh: 'Shopify 独立站与 1688 选品防侵权及算账指南',
    descEn: 'Combine 1-click Shopify catalog scanning with 1688 ex-works margin modeling and trademark screening.',
    descZh: '将 1688 出厂成本核算、独立站整店选品排查与商标检测整合到统一选品流程。',
    checklistEn: [
      'Calculate 1688 ex-works cost (18%–28%) and 65% gross-profit CPA cap across 19 store currencies.',
      'Use the 1-click "Check Trademark Risk" link inside the Margin Calculator before importing any SKU.',
      'Install the free Chrome Extension to batch-scan 30+ Shopify store listings and open 1688 / Google Lens.'
    ],
    checklistZh: [
      '支持按 19 种独立站币种估算 1688 出厂价（18%–28%）与 65% 毛利保本 CPA。',
      '在利润计算器内直接点击「一键排查商标风险」，导入 SKU 前完成风险筛选。',
      '安装免费 Chrome 扩展可一键批量扫描竞品独立站 30+ 商品并直达 1688 与 Google Lens 搜图。'
    ],
    sampleCategories: ['Fashion / Footwear', 'Tech / Gadget', 'Luxury & Lifestyle']
  }
];

function buildBrandIndexPage(extremeEntries, lang = 'en') {
  const isZh = lang === 'zh';
  const canonicalPath = isZh ? '/zh/trademark/' : '/trademark/';
  const mirrorPath = isZh ? '/trademark/' : '/zh/trademark/';
  const title = isZh
    ? '高危 TRO 与 EXTREME 级商标风险索引 | DropGuard'
    : 'EXTREME TRO & Trademark Risk Index | DropGuard';
  const description = isZh
    ? `收录 DropGuard 参考库中 ${extremeEntries.length} 个 EXTREME 级高诉讼风险商标，支持按分类检索并一键排查。`
    : `Browse all ${extremeEntries.length} verified EXTREME-risk trademark and TRO targets from DropGuard’s reference dataset.`;

  const grouped = new Map();
  for (const entry of extremeEntries) {
    if (!grouped.has(entry.category)) grouped.set(entry.category, []);
    grouped.get(entry.category).push(entry);
  }

  const sectionsHtml = Array.from(grouped.entries())
    .map(([category, items]) => {
      const cards = items
        .map((e) => {
          const slug = slugifyTerm(e.term);
          const href = isZh ? `/zh/trademark/${slug}/` : `/trademark/${slug}/`;
          return `
            <a href="${href}" class="panel-surface rounded-xl p-4 block hover:border-brand-400/50 transition">
              <div class="flex items-center justify-between gap-2 mb-1">
                <span class="font-bold text-white text-sm">${escapeHtml(e.term)}</span>
                <span class="text-[11px] px-2 py-0.5 rounded bg-red-500/15 text-red-300 border border-red-500/30">${escapeHtml(e.lawsuitRisk)}</span>
              </div>
              <div class="text-xs text-slate-400 truncate">${escapeHtml(e.owner)}</div>
            </a>
          `;
        })
        .join('\n');
      return `
        <section class="space-y-4">
          <h2 class="text-xl font-bold text-white">${escapeHtml(category)} (${items.length})</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            ${cards}
          </div>
        </section>
      `;
    })
    .join('\n');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        url: `${SITE_ORIGIN}${canonicalPath}`,
        name: fitTitle(title),
        description: fitDescription(description),
        inLanguage: isZh ? 'zh-Hans' : 'en'
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: isZh ? '首页' : 'Home', item: `${SITE_ORIGIN}${isZh ? '/zh/' : '/'}` },
          { '@type': 'ListItem', position: 2, name: isZh ? '高危商标库' : 'TRO Brand Index', item: `${SITE_ORIGIN}${canonicalPath}` }
        ]
      }
    ]
  };

  const bodyHtml = `
    <section class="glow-radial pt-10 pb-14 px-4">
      <div class="max-w-6xl mx-auto space-y-8">
        <nav aria-label="Breadcrumb" class="text-xs text-slate-400">
          <a href="${isZh ? '/zh/' : '/'}" class="hover:text-white">${isZh ? '首页' : 'Home'}</a> / <span class="text-slate-200">${isZh ? '高危商标库索引' : 'TRO Brand Index'}</span>
        </nav>

        <div class="max-w-3xl space-y-3">
          <h1 class="text-3xl sm:text-4xl font-black text-white tracking-tight">
            ${isZh ? `EXTREME 级高危商标与 TRO 参考库（${extremeEntries.length} 项）` : `Verified EXTREME Trademark &amp; TRO Risk Index (${extremeEntries.length})`}
          </h1>
          <p class="text-sm sm:text-base text-slate-300 leading-relaxed">
            ${isZh
              ? '以下所有品牌、权利人与说明均严格来自 DropGuard 参考数据集（trademarkBlacklist.ts）中标注为 EXTREME 的记录。点击任意条目查看详情与别名，或直接带入在线排查。'
              : 'Every brand, rights owner, and note below derives strictly from verified EXTREME-risk entries in DropGuard’s reference dataset. Open any guide to inspect aliases and run a live check.'}
          </p>
        </div>

        <div class="space-y-10">
          ${sectionsHtml}
        </div>
      </div>
    </section>
  `;

  return renderLayout({
    lang,
    title,
    description,
    canonicalPath,
    mirrorPath,
    activeNav: 'trademark',
    bodyHtml,
    jsonLd
  });
}

function buildBrandDetailPage(entry, sameCategoryEntries, lang = 'en') {
  const isZh = lang === 'zh';
  const slug = slugifyTerm(entry.term);
  const canonicalPath = isZh ? `/zh/trademark/${slug}/` : `/trademark/${slug}/`;
  const mirrorPath = isZh ? `/trademark/${slug}/` : `/zh/trademark/${slug}/`;
  const checkerHref = `${isZh ? '/zh/trademark-checker/' : '/trademark-checker/'}?q=${encodeURIComponent(entry.term)}`;
  const cwsUrl = buildCwsUrl(isZh ? 'pseo_brand_zh' : 'pseo_brand', `brand_${slug}`);

  const title = isZh
    ? `${entry.term} 商标与 TRO 风险参考 | DropGuard`
    : `${entry.term} Trademark & TRO Risk Guide | DropGuard`;
  const description = isZh
    ? `${entry.term}（权利人：${entry.owner}）属于 ${entry.category} 类高危 TRO 参考词条，支持一键在线排查商品标题。`
    : `${entry.term} (${entry.owner}) is an EXTREME-risk ${entry.category} entry in DropGuard’s dataset. Screen product titles free.`;

  const aliases = Array.isArray(entry.aliases) ? entry.aliases : [];
  const related = sameCategoryEntries.filter((e) => e.term !== entry.term).slice(0, 6);

  const faqs = isZh
    ? [
        {
          q: `为什么商品标题包含「${entry.term}」会触发 EXTREME 级提醒？`,
          a: `DropGuard 参考数据集将 ${entry.term}（权利人：${entry.owner}）归类为 ${entry.category} 类 EXTREME 级风险词条：${entry.description}`
        },
        {
          q: `「${entry.term}」常见的关联别名有哪些？`,
          a: aliases.length > 0
            ? `参考记录中收录的关联词与别名包括：${aliases.slice(0, 12).join('、')}${aliases.length > 12 ? ' 等' : ''}。`
            : `当前词条以核心权利词「${entry.term}」为主，建议同时核查常见拼写变体。`
        },
        {
          q: '这是否构成正式法律意见或起诉记录？',
          a: '不是。本页面仅展示 DropGuard 参考数据库中的关键词与公开分类说明，不包含法院案号或诉讼统计，也不构成法律意见。'
        }
      ]
    : [
        {
          q: `Why is "${entry.term}" flagged as EXTREME risk in DropGuard?`,
          a: `DropGuard’s verified reference dataset lists ${entry.term} (Owner: ${entry.owner}) under ${entry.category} with EXTREME risk: ${entry.description}`
        },
        {
          q: `Which aliases are monitored alongside "${entry.term}"?`,
          a: aliases.length > 0
            ? `Verified aliases tracked with ${entry.term} include ${aliases.slice(0, 12).join(', ')}${aliases.length > 12 ? ', and more' : ''}.`
            : `DropGuard screens for "${entry.term}" and common fuzzy spelling variations.`
        },
        {
          q: 'Does this page provide legal clearance or court docket records?',
          a: 'No. DropGuard lists verified keyword metadata for product research only and does not replace qualified trademark counsel. Not Legal Advice.'
        }
      ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${SITE_ORIGIN}${canonicalPath}#webpage`,
        url: `${SITE_ORIGIN}${canonicalPath}`,
        name: fitTitle(title),
        description: fitDescription(description),
        inLanguage: isZh ? 'zh-Hans' : 'en'
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: isZh ? '首页' : 'Home', item: `${SITE_ORIGIN}${isZh ? '/zh/' : '/'}` },
          { '@type': 'ListItem', position: 2, name: isZh ? '高危商标库' : 'TRO Brand Index', item: `${SITE_ORIGIN}${isZh ? '/zh/trademark/' : '/trademark/'}` },
          { '@type': 'ListItem', position: 3, name: entry.term, item: `${SITE_ORIGIN}${canonicalPath}` }
        ]
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqs.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a }
        }))
      }
    ]
  };

  const bodyHtml = `
    <section class="glow-radial pt-10 pb-14 px-4">
      <div class="max-w-4xl mx-auto space-y-6">
        <nav aria-label="Breadcrumb" class="text-xs text-slate-400">
          <a href="${isZh ? '/zh/' : '/'}" class="hover:text-white">${isZh ? '首页' : 'Home'}</a> /
          <a href="${isZh ? '/zh/trademark/' : '/trademark/'}" class="hover:text-white">${isZh ? '高危商标库' : 'TRO Brand Index'}</a> /
          <span class="text-slate-200">${escapeHtml(entry.term)}</span>
        </nav>

        <div class="panel-surface rounded-2xl p-6 space-y-5">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <span class="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-red-500/20 text-red-300 border border-red-500/40">
              ${isZh ? '诉讼风险等级：' : 'Lawsuit Risk: '}${escapeHtml(entry.lawsuitRisk)}
            </span>
            <span class="text-xs text-slate-400">${escapeHtml(entry.category)}</span>
          </div>

          <h1 class="text-3xl sm:text-4xl font-black text-white tracking-tight">
            ${escapeHtml(entry.term)} — ${isZh ? '商标与 TRO 侵权风险参考' : 'Trademark &amp; TRO Risk Guide'}
          </h1>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div class="rounded-xl bg-slate-950/80 border border-slate-800 p-3.5">
              <div class="text-xs text-slate-400 mb-1">${isZh ? '权利人 / 品牌方' : 'Verified Rights Owner'}</div>
              <div class="font-semibold text-white">${escapeHtml(entry.owner)}</div>
            </div>
            <div class="rounded-xl bg-slate-950/80 border border-slate-800 p-3.5">
              <div class="text-xs text-slate-400 mb-1">${isZh ? '所属类目' : 'Dataset Category'}</div>
              <div class="font-semibold text-white">${escapeHtml(entry.category)}</div>
            </div>
          </div>

          <div class="space-y-2">
            <h2 class="text-base font-bold text-white">${isZh ? '参考说明' : 'Verified Risk Note'}</h2>
            <p class="text-sm text-slate-300 leading-relaxed">${escapeHtml(entry.description)}</p>
          </div>

          ${aliases.length > 0
            ? `
          <div class="space-y-2">
            <h2 class="text-base font-bold text-white">${isZh ? '收录别名与关联词' : 'Tracked Aliases &amp; Related Terms'} (${aliases.length})</h2>
            <div class="flex flex-wrap gap-2">
              ${aliases
                .map(
                  (a) => `<a href="${isZh ? '/zh/trademark-checker/' : '/trademark-checker/'}?q=${encodeURIComponent(a)}" class="text-xs px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 transition">${escapeHtml(a)}</a>`
                )
                .join('\n              ')}
            </div>
          </div>`
            : ''}

          <div class="pt-2 flex flex-col sm:flex-row gap-3">
            <a href="${escapeHtml(checkerHref)}" class="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition">
              ${isZh ? `立即排查「${escapeHtml(entry.term)}」标题风险` : `Scan "${escapeHtml(entry.term)}" in Live Checker`}
            </a>
            <a href="${escapeHtml(cwsUrl)}" target="_blank" rel="noopener noreferrer" class="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-sm font-semibold transition">
              ${isZh ? '免费安装 Chrome 扩展批量扫店' : 'Install Free Chrome Extension'}
            </a>
          </div>

          <p class="text-xs text-slate-400 pt-2 border-t border-slate-800/80">
            ${isZh
              ? '<strong>非法律意见（Not Legal Advice）：</strong>本页面仅展示 DropGuard 参考数据库收录的品牌元数据，不构成正式法律意见或法院诉讼记录。'
              : '<strong>Not Legal Advice:</strong> Information on this page comes from DropGuard’s verified trademark keyword dataset for research only and is not legal advice.'}
          </p>
        </div>

        ${related.length > 0
          ? `
        <div class="space-y-3">
          <h2 class="text-xl font-bold text-white">${isZh ? `同类目高危词条（${escapeHtml(entry.category)}）` : `Related ${escapeHtml(entry.category)} Trademarks`}</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            ${related
              .map((rel) => {
                const relSlug = slugifyTerm(rel.term);
                const relHref = isZh ? `/zh/trademark/${relSlug}/` : `/trademark/${relSlug}/`;
                return `
              <a href="${relHref}" class="panel-surface rounded-xl p-3.5 block hover:border-brand-400/50 transition">
                <div class="font-semibold text-sm text-white">${escapeHtml(rel.term)}</div>
                <div class="text-xs text-slate-400 truncate mt-0.5">${escapeHtml(rel.owner)}</div>
              </a>`;
              })
              .join('')}
          </div>
        </div>`
          : ''}

        <div class="space-y-4">
          <h2 class="text-xl font-bold text-white">${isZh ? '常见问题' : 'FAQ'}</h2>
          ${faqs
            .map(
              (item) => `
            <div class="panel-surface rounded-2xl p-5">
              <h3 class="text-base font-semibold text-white mb-2">${escapeHtml(item.q)}</h3>
              <p class="text-sm text-slate-300 leading-relaxed">${escapeHtml(item.a)}</p>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </section>
  `;

  return renderLayout({
    lang,
    title,
    description,
    canonicalPath,
    mirrorPath,
    activeNav: 'trademark',
    bodyHtml,
    jsonLd
  });
}

function getFirmMatches(allEntries, queryToken) {
  const re = new RegExp(`\\b${queryToken}\\b`, 'i');
  return allEntries.filter((e) => re.test(e.description || ''));
}

function buildLawFirmIndexPage(allEntries, lang = 'en') {
  const isZh = lang === 'zh';
  const canonicalPath = isZh ? '/zh/tro-law-firms/' : '/tro-law-firms/';
  const mirrorPath = isZh ? '/tro-law-firms/' : '/zh/tro-law-firms/';
  const title = isZh
    ? '美国 TRO 维权律所参考名录 | DropGuard'
    : 'TRO Law Firms Reference Guide | DropGuard';
  const description = isZh
    ? '汇总 DropGuard 已验证商标参考库中明确引用的 TRO 律所（GBC、Keith、AMS、Sullivan）及其关联高危品牌。'
    : 'Verified TRO law-firm reference index covering GBC, Keith, AMS, and Sullivan based strictly on DropGuard’s dataset.';

  const cards = VERIFIED_LAW_FIRMS.map((firm) => {
    const matched = getFirmMatches(allEntries, firm.queryToken);
    const href = isZh ? `/zh/tro-law-firms/${firm.slug}/` : `/tro-law-firms/${firm.slug}/`;
    return `
      <a href="${href}" class="panel-surface rounded-2xl p-6 block hover:border-brand-400/50 transition space-y-2">
        <div class="flex items-center justify-between gap-2">
          <h2 class="text-xl font-bold text-white">${escapeHtml(isZh ? firm.nameZh : firm.nameEn)}</h2>
          <span class="text-xs px-2.5 py-1 rounded-full bg-brand-500/15 text-brand-300 border border-brand-500/30">${matched.length} ${isZh ? '条引用品牌' : 'cited brands'}</span>
        </div>
        <p class="text-sm text-slate-300 leading-relaxed">${escapeHtml(isZh ? firm.summaryZh : firm.summaryEn)}</p>
        <div class="text-xs text-slate-400 pt-1">
          ${matched.map((m) => escapeHtml(m.term)).join(' • ')}
        </div>
      </a>
    `;
  }).join('\n');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        url: `${SITE_ORIGIN}${canonicalPath}`,
        name: fitTitle(title),
        description: fitDescription(description),
        inLanguage: isZh ? 'zh-Hans' : 'en'
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: isZh ? '首页' : 'Home', item: `${SITE_ORIGIN}${isZh ? '/zh/' : '/'}` },
          { '@type': 'ListItem', position: 2, name: isZh ? 'TRO 律所名录' : 'TRO Law Firms', item: `${SITE_ORIGIN}${canonicalPath}` }
        ]
      }
    ]
  };

  const bodyHtml = `
    <section class="glow-radial pt-10 pb-14 px-4">
      <div class="max-w-4xl mx-auto space-y-6">
        <nav aria-label="Breadcrumb" class="text-xs text-slate-400">
          <a href="${isZh ? '/zh/' : '/'}" class="hover:text-white">${isZh ? '首页' : 'Home'}</a> / <span class="text-slate-200">${isZh ? 'TRO 律所名录' : 'TRO Law Firms'}</span>
        </nav>

        <div class="space-y-3">
          <h1 class="text-3xl sm:text-4xl font-black text-white tracking-tight">
            ${isZh ? 'TRO 维权律所参考指南' : 'TRO Law Firms Reference Guide'}
          </h1>
          <p class="text-base text-slate-300 leading-relaxed">
            ${isZh
              ? '以下律所条目严格筛选自在 DropGuard 参考数据集（trademarkBlacklist.ts）中有明确单词边界引用记录的律所，仅用于电商标题风控参考，不代表完整法院立案名录。'
              : 'Each firm page below lists strictly the verified brands in DropGuard’s reference dataset (trademarkBlacklist.ts) whose notes cite that firm. This is a dataset reference rather than an exhaustive federal court docket.'}
          </p>
        </div>

        <div class="grid grid-cols-1 gap-4">
          ${cards}
        </div>
      </div>
    </section>
  `;

  return renderLayout({
    lang,
    title,
    description,
    canonicalPath,
    mirrorPath,
    activeNav: 'firms',
    bodyHtml,
    jsonLd
  });
}

function buildLawFirmDetailPage(firm, allEntries, lang = 'en') {
  const isZh = lang === 'zh';
  const matched = getFirmMatches(allEntries, firm.queryToken);
  const canonicalPath = isZh ? `/zh/tro-law-firms/${firm.slug}/` : `/tro-law-firms/${firm.slug}/`;
  const mirrorPath = isZh ? `/tro-law-firms/${firm.slug}/` : `/zh/tro-law-firms/${firm.slug}/`;
  const title = isZh
    ? `${firm.shortZh} TRO 维权关联品牌参考 | DropGuard`
    : `${firm.shortEn} TRO Law Firm Reference Guide | DropGuard`;
  const description = isZh
    ? `查看 DropGuard 参考库中提及 ${firm.shortZh} 的品牌条目（${matched.map((m) => m.term).join('、')}）与标题排查入口。`
    : `Verified brands citing ${firm.shortEn} in DropGuard’s dataset (${matched.map((m) => m.term).join(', ')}) plus general U.S. TRO screening steps.`;
  const cwsUrl = buildCwsUrl(isZh ? 'pseo_firm_zh' : 'pseo_firm', `firm_${firm.slug}`);

  const faqs = isZh
    ? [
        {
          q: `这里列出的品牌是 ${firm.shortZh} 代理的全部案件吗？`,
          a: '不是。列表仅反映 DropGuard 参考数据集（trademarkBlacklist.ts）中描述字段明确引用该律所的品牌词条，并非完整的美国联邦法院诉讼案卷。'
        },
        {
          q: '什么是跨境电商常见的美国联邦 TRO（临时限制令）？',
          a: '在跨境电商维权场景中，权利人有时会在美国联邦地区法院申请针对多家在线店铺的临时限制令（TRO），平台或支付渠道接到法院通知后可能冻结相关账户资金或下架商品。'
        },
        {
          q: '本页是否提供法律代理或诉讼统计？',
          a: '不提供。DropGuard 不提供法律代理，也不编造案号、和解金额或胜诉率统计。如已收到法院文件，请咨询执业知识产权律师。'
        }
      ]
    : [
        {
          q: `Is this an exhaustive list of every case involving ${firm.shortEn}?`,
          a: 'No. Listed brands come strictly from DropGuard’s verified reference dataset (trademarkBlacklist.ts) where that firm is cited, not an exhaustive U.S. federal court docket.'
        },
        {
          q: 'How do U.S. federal TRO filings affect e-commerce sellers in general?',
          a: 'Rights holders may seek temporary restraining orders (TROs) in U.S. federal court against allegedly infringing online listings, which can lead platforms or payment processors to pause payouts or remove listings pending court resolution.'
        },
        {
          q: 'Does DropGuard offer legal representation or docket analytics?',
          a: 'No. DropGuard offers automated pre-listing keyword screening for research purposes only. Not Legal Advice.'
        }
      ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        url: `${SITE_ORIGIN}${canonicalPath}`,
        name: fitTitle(title),
        description: fitDescription(description),
        inLanguage: isZh ? 'zh-Hans' : 'en'
      },
      {
        '@type': 'ItemList',
        name: isZh ? `${firm.shortZh} 引用品牌参考列表` : `Verified Brands Citing ${firm.shortEn} in DropGuard Dataset`,
        itemListElement: matched.map((m, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: m.term,
          url: `${SITE_ORIGIN}${isZh ? '/zh/trademark-checker/' : '/trademark-checker/'}?q=${encodeURIComponent(m.term)}`
        }))
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: isZh ? '首页' : 'Home', item: `${SITE_ORIGIN}${isZh ? '/zh/' : '/'}` },
          { '@type': 'ListItem', position: 2, name: isZh ? 'TRO 律所名录' : 'TRO Law Firms', item: `${SITE_ORIGIN}${isZh ? '/zh/tro-law-firms/' : '/tro-law-firms/'}` },
          { '@type': 'ListItem', position: 3, name: firm.shortEn, item: `${SITE_ORIGIN}${canonicalPath}` }
        ]
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqs.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a }
        }))
      }
    ]
  };

  const brandRows = matched
    .map((m) => {
      const brandSlug = slugifyTerm(m.term);
      const checkerUrl = `${isZh ? '/zh/trademark-checker/' : '/trademark-checker/'}?q=${encodeURIComponent(m.term)}`;
      const brandPageUrl = m.lawsuitRisk === 'EXTREME' ? `${isZh ? '/zh/trademark/' : '/trademark/'}${brandSlug}/` : '';
      return `
        <div class="rounded-xl bg-slate-950/80 border border-slate-800 p-4 space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span class="font-bold text-white text-base">${escapeHtml(m.term)}</span>
              <span class="text-xs text-slate-400 ml-2">${escapeHtml(m.owner)}</span>
            </div>
            <span class="text-xs px-2 py-0.5 rounded bg-red-500/15 text-red-300 border border-red-500/30">${escapeHtml(m.lawsuitRisk)}</span>
          </div>
          <p class="text-xs text-slate-300 leading-relaxed">${escapeHtml(m.description)}</p>
          <div class="flex flex-wrap items-center gap-3 pt-1 text-xs font-semibold">
            <a href="${escapeHtml(checkerUrl)}" class="text-brand-400 hover:text-brand-300">${isZh ? `排查 "${escapeHtml(m.term)}" →` : `Check "${escapeHtml(m.term)}" →`}</a>
            ${brandPageUrl ? `<a href="${brandPageUrl}" class="text-slate-300 hover:text-white">${isZh ? '查看品牌详情 →' : 'Brand Guide →'}</a>` : ''}
          </div>
        </div>
      `;
    })
    .join('\n');

  const bodyHtml = `
    <section class="glow-radial pt-10 pb-14 px-4">
      <div class="max-w-4xl mx-auto space-y-6">
        <nav aria-label="Breadcrumb" class="text-xs text-slate-400">
          <a href="${isZh ? '/zh/' : '/'}" class="hover:text-white">${isZh ? '首页' : 'Home'}</a> /
          <a href="${isZh ? '/zh/tro-law-firms/' : '/tro-law-firms/'}" class="hover:text-white">${isZh ? 'TRO 律所名录' : 'TRO Law Firms'}</a> /
          <span class="text-slate-200">${escapeHtml(isZh ? firm.shortZh : firm.shortEn)}</span>
        </nav>

        <div class="space-y-3">
          <h1 class="text-3xl sm:text-4xl font-black text-white tracking-tight">
            ${escapeHtml(isZh ? firm.nameZh : firm.nameEn)}
          </h1>
          <p class="text-base text-slate-300 leading-relaxed">
            ${escapeHtml(isZh ? firm.summaryZh : firm.summaryEn)}
          </p>
        </div>

        <div class="rounded-xl border border-amber-500/35 bg-amber-950/25 p-4 text-xs text-amber-100 leading-relaxed">
          ${isZh
            ? '<strong>数据集说明（非法律意见）：</strong>下方列出的品牌仅代表 DropGuard 参考数据集中描述字段明确出现该律所名称的条目，不构成完整的美国联邦法院立案或和解统计。'
            : '<strong>Dataset Scope (Not Legal Advice):</strong> Listed brands come strictly from DropGuard’s verified reference dataset where this firm is cited; this is not an exhaustive court docket or litigation statistic.'}
        </div>

        <div class="space-y-3">
          <h2 class="text-xl font-bold text-white">${isZh ? '参考数据集关联品牌' : 'Cited Brands in DropGuard Reference Dataset'} (${matched.length})</h2>
          ${brandRows}
        </div>

        <div class="panel-surface rounded-2xl p-6 space-y-3">
          <h2 class="text-lg font-bold text-white">${isZh ? '上架前常规自查步骤' : 'General Pre-Listing Screening Mechanics'}</h2>
          <p class="text-sm text-slate-300 leading-relaxed">
            ${isZh
              ? '在刊登商品或投放广告前，使用 DropGuard 排查标题与变体拼写，并单独复核包装照片及品牌授权文件，可降低触发平台知识产权下架或支付渠道冻结的概率。'
              : 'Screening product titles and fuzzy spelling variations before launching listings or ads helps spot high-risk brand phrases early. Always verify imagery, packaging, and supplier authorization separately.'}
          </p>
          <div class="pt-2">
            <a href="${escapeHtml(cwsUrl)}" target="_blank" rel="noopener noreferrer" class="min-h-[44px] inline-flex items-center px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition">
              ${isZh ? '免费安装 Chrome 扩展扫描整店商品' : 'Install Free Chrome Extension to Batch-Scan Stores'}
            </a>
          </div>
        </div>

        <div class="space-y-4">
          <h2 class="text-xl font-bold text-white">${isZh ? '常见问题' : 'FAQ'}</h2>
          ${faqs
            .map(
              (item) => `
            <div class="panel-surface rounded-2xl p-5">
              <h3 class="text-base font-semibold text-white mb-2">${escapeHtml(item.q)}</h3>
              <p class="text-sm text-slate-300 leading-relaxed">${escapeHtml(item.a)}</p>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </section>
  `;

  return renderLayout({
    lang,
    title,
    description,
    canonicalPath,
    mirrorPath,
    activeNav: 'firms',
    bodyHtml,
    jsonLd
  });
}

function buildGuidesIndexPage(extremeEntries, lang = 'en') {
  const isZh = lang === 'zh';
  const canonicalPath = isZh ? '/zh/guides/' : '/guides/';
  const mirrorPath = isZh ? '/guides/' : '/zh/guides/';
  const title = isZh
    ? '跨境电商类目与平台商标合规指南 | DropGuard'
    : 'E-Commerce Category & Platform IP Guides | DropGuard';
  const description = isZh
    ? '涵盖 Amazon、Etsy、TikTok Shop、Shopify 与 1688 选品指南及 5 大高危类目合规排查解析。'
    : 'Platform checklists for Amazon, Etsy, TikTok Shop, Shopify & 1688 plus 5 verified trademark category guides.';

  const platformCards = PLATFORM_GUIDES.map((g) => {
    const href = isZh ? `/zh/guides/${g.slug}/` : `/guides/${g.slug}/`;
    return `
      <a href="${href}" class="panel-surface rounded-2xl p-5 block hover:border-brand-400/50 transition space-y-2">
        <div class="text-xs font-semibold text-brand-400">${isZh ? '平台合规指南' : 'Platform Guide'}</div>
        <h3 class="text-lg font-bold text-white">${escapeHtml(isZh ? g.titleZh : g.titleEn)}</h3>
        <p class="text-sm text-slate-300 leading-relaxed">${escapeHtml(isZh ? g.descZh : g.descEn)}</p>
      </a>
    `;
  }).join('\n');

  const categoryCards = CATEGORY_GUIDES.map((c) => {
    const count = extremeEntries.filter((e) => e.category === c.category).length;
    const href = isZh ? `/zh/guides/${c.slug}/` : `/guides/${c.slug}/`;
    return `
      <a href="${href}" class="panel-surface rounded-2xl p-5 block hover:border-brand-400/50 transition space-y-2">
        <div class="flex items-center justify-between text-xs">
          <span class="font-semibold text-emerald-300">${escapeHtml(c.category)}</span>
          <span class="text-slate-400">${count} EXTREME</span>
        </div>
        <h3 class="text-lg font-bold text-white">${escapeHtml(isZh ? c.titleZh : c.titleEn)}</h3>
        <p class="text-sm text-slate-300 leading-relaxed">${escapeHtml(isZh ? c.descZh : c.descEn)}</p>
      </a>
    `;
  }).join('\n');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        url: `${SITE_ORIGIN}${canonicalPath}`,
        name: fitTitle(title),
        description: fitDescription(description),
        inLanguage: isZh ? 'zh-Hans' : 'en'
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: isZh ? '首页' : 'Home', item: `${SITE_ORIGIN}${isZh ? '/zh/' : '/'}` },
          { '@type': 'ListItem', position: 2, name: isZh ? '合规指南' : 'Guides', item: `${SITE_ORIGIN}${canonicalPath}` }
        ]
      }
    ]
  };

  const bodyHtml = `
    <section class="glow-radial pt-10 pb-14 px-4">
      <div class="max-w-5xl mx-auto space-y-10">
        <nav aria-label="Breadcrumb" class="text-xs text-slate-400">
          <a href="${isZh ? '/zh/' : '/'}" class="hover:text-white">${isZh ? '首页' : 'Home'}</a> / <span class="text-slate-200">${isZh ? '合规指南' : 'Guides'}</span>
        </nav>

        <div class="max-w-3xl space-y-3">
          <h1 class="text-3xl sm:text-4xl font-black text-white tracking-tight">
            ${isZh ? '多平台跨境电商商标与选品合规指南' : 'E-Commerce Category &amp; Platform IP Compliance Guides'}
          </h1>
          <p class="text-base text-slate-300 leading-relaxed">
            ${isZh
              ? '结合 DropGuard 已验证商标库与语境消歧规则，整理四大跨境渠道自查清单与五大高危商品类目参考。'
              : 'Actionable pre-listing checklists for major cross-border marketplaces alongside category breakdowns backed strictly by verified DropGuard dataset entries.'}
          </p>
        </div>

        <div class="space-y-4">
          <h2 class="text-2xl font-bold text-white">${isZh ? '跨境电商平台自查指南（4 篇）' : 'Cross-Border Platform Guides (4)'}</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${platformCards}
          </div>
        </div>

        <div class="space-y-4">
          <h2 class="text-2xl font-bold text-white">${isZh ? '高危类目风控指南（5 大类）' : 'Verified Risk Category Guides (5)'}</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${categoryCards}
          </div>
        </div>
      </div>
    </section>
  `;

  return renderLayout({
    lang,
    title,
    description,
    canonicalPath,
    mirrorPath,
    activeNav: 'guides',
    bodyHtml,
    jsonLd
  });
}

function buildCategoryGuidePage(guide, extremeEntries, lang = 'en') {
  const isZh = lang === 'zh';
  const items = extremeEntries.filter((e) => e.category === guide.category);
  const canonicalPath = isZh ? `/zh/guides/${guide.slug}/` : `/guides/${guide.slug}/`;
  const mirrorPath = isZh ? `/guides/${guide.slug}/` : `/zh/guides/${guide.slug}/`;
  const title = `${isZh ? guide.titleZh : guide.titleEn} | DropGuard`;
  const description = isZh ? guide.descZh : guide.descEn;
  const cwsUrl = buildCwsUrl(isZh ? 'pseo_cat_zh' : 'pseo_cat', `guide_${guide.slug}`);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        url: `${SITE_ORIGIN}${canonicalPath}`,
        name: fitTitle(title),
        description: fitDescription(description),
        inLanguage: isZh ? 'zh-Hans' : 'en'
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: isZh ? '首页' : 'Home', item: `${SITE_ORIGIN}${isZh ? '/zh/' : '/'}` },
          { '@type': 'ListItem', position: 2, name: isZh ? '合规指南' : 'Guides', item: `${SITE_ORIGIN}${isZh ? '/zh/guides/' : '/guides/'}` },
          { '@type': 'ListItem', position: 3, name: guide.category, item: `${SITE_ORIGIN}${canonicalPath}` }
        ]
      }
    ]
  };

  const cards = items
    .map((e) => {
      const slug = slugifyTerm(e.term);
      const detailUrl = `${isZh ? '/zh/trademark/' : '/trademark/'}${slug}/`;
      const checkUrl = `${isZh ? '/zh/trademark-checker/' : '/trademark-checker/'}?q=${encodeURIComponent(e.term)}`;
      return `
        <div class="panel-surface rounded-xl p-4 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <a href="${detailUrl}" class="font-bold text-white hover:text-brand-300 text-sm">${escapeHtml(e.term)}</a>
            <span class="text-[11px] px-2 py-0.5 rounded bg-red-500/15 text-red-300 border border-red-500/30">${escapeHtml(e.lawsuitRisk)}</span>
          </div>
          <div class="text-xs text-slate-400">${escapeHtml(e.owner)}</div>
          <p class="text-xs text-slate-300 leading-relaxed">${escapeHtml(e.description)}</p>
          <div class="pt-1 text-xs font-semibold">
            <a href="${escapeHtml(checkUrl)}" class="text-brand-400 hover:text-brand-300">${isZh ? '带入排查器 →' : 'Scan in Checker →'}</a>
          </div>
        </div>
      `;
    })
    .join('\n');

  const bodyHtml = `
    <section class="glow-radial pt-10 pb-14 px-4">
      <div class="max-w-5xl mx-auto space-y-6">
        <nav aria-label="Breadcrumb" class="text-xs text-slate-400">
          <a href="${isZh ? '/zh/' : '/'}" class="hover:text-white">${isZh ? '首页' : 'Home'}</a> /
          <a href="${isZh ? '/zh/guides/' : '/guides/'}" class="hover:text-white">${isZh ? '合规指南' : 'Guides'}</a> /
          <span class="text-slate-200">${escapeHtml(guide.category)}</span>
        </nav>

        <div class="space-y-3">
          <h1 class="text-3xl sm:text-4xl font-black text-white tracking-tight">
            ${escapeHtml(isZh ? guide.titleZh : guide.titleEn)}
          </h1>
          <p class="text-base text-slate-300 leading-relaxed">${escapeHtml(description)}</p>
        </div>

        <div class="panel-surface rounded-2xl p-5 space-y-2">
          <h2 class="text-lg font-bold text-white">${isZh ? '上下文消歧与防误报说明' : 'Contextual Disambiguation Rules'}</h2>
          <p class="text-sm text-slate-300 leading-relaxed">${escapeHtml(isZh ? guide.disambigNoteZh : guide.disambigNoteEn)}</p>
        </div>

        <div class="space-y-4">
          <h2 class="text-xl font-bold text-white">${isZh ? `已验证 ${escapeHtml(guide.category)} 高危词条（${items.length}）` : `Verified ${escapeHtml(guide.category)} EXTREME Entries (${items.length})`}</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            ${cards}
          </div>
        </div>

        <div class="panel-surface rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div class="text-sm text-slate-300">
            ${isZh ? '需要一次性核查整个独立站商品列表？' : 'Need to screen 30+ product titles in one click?'}
          </div>
          <a href="${escapeHtml(cwsUrl)}" target="_blank" rel="noopener noreferrer" class="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition">
            ${isZh ? '安装免费 Chrome 扩展' : 'Install Free Chrome Extension'}
          </a>
        </div>
      </div>
    </section>
  `;

  return renderLayout({
    lang,
    title,
    description,
    canonicalPath,
    mirrorPath,
    activeNav: 'guides',
    bodyHtml,
    jsonLd
  });
}

function buildPlatformGuidePage(guide, extremeEntries, lang = 'en') {
  const isZh = lang === 'zh';
  const canonicalPath = isZh ? `/zh/guides/${guide.slug}/` : `/guides/${guide.slug}/`;
  const mirrorPath = isZh ? `/guides/${guide.slug}/` : `/zh/guides/${guide.slug}/`;
  const title = `${isZh ? guide.titleZh : guide.titleEn} | DropGuard`;
  const description = isZh ? guide.descZh : guide.descEn;
  const cwsUrl = buildCwsUrl(isZh ? 'pseo_platform_zh' : 'pseo_platform', `guide_${guide.slug}`);

  const featured = [];
  for (const cat of guide.sampleCategories) {
    const picked = extremeEntries.filter((e) => e.category === cat).slice(0, 4);
    featured.push(...picked);
  }

  const checklist = isZh ? guide.checklistZh : guide.checklistEn;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        url: `${SITE_ORIGIN}${canonicalPath}`,
        name: fitTitle(title),
        description: fitDescription(description),
        inLanguage: isZh ? 'zh-Hans' : 'en'
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: isZh ? '首页' : 'Home', item: `${SITE_ORIGIN}${isZh ? '/zh/' : '/'}` },
          { '@type': 'ListItem', position: 2, name: isZh ? '合规指南' : 'Guides', item: `${SITE_ORIGIN}${isZh ? '/zh/guides/' : '/guides/'}` },
          { '@type': 'ListItem', position: 3, name: isZh ? guide.titleZh : guide.titleEn, item: `${SITE_ORIGIN}${canonicalPath}` }
        ]
      }
    ]
  };

  const bodyHtml = `
    <section class="glow-radial pt-10 pb-14 px-4">
      <div class="max-w-4xl mx-auto space-y-6">
        <nav aria-label="Breadcrumb" class="text-xs text-slate-400">
          <a href="${isZh ? '/zh/' : '/'}" class="hover:text-white">${isZh ? '首页' : 'Home'}</a> /
          <a href="${isZh ? '/zh/guides/' : '/guides/'}" class="hover:text-white">${isZh ? '合规指南' : 'Guides'}</a> /
          <span class="text-slate-200">${escapeHtml(isZh ? guide.titleZh : guide.titleEn)}</span>
        </nav>

        <div class="space-y-3">
          <h1 class="text-3xl sm:text-4xl font-black text-white tracking-tight">
            ${escapeHtml(isZh ? guide.titleZh : guide.titleEn)}
          </h1>
          <p class="text-base text-slate-300 leading-relaxed">${escapeHtml(description)}</p>
        </div>

        <div class="panel-surface rounded-2xl p-6 space-y-3">
          <h2 class="text-xl font-bold text-white">${isZh ? '上架前自查清单' : 'Pre-Listing Compliance Checklist'}</h2>
          <ul class="list-disc pl-5 space-y-2 text-sm text-slate-300 leading-relaxed">
            ${checklist.map((item) => `<li>${escapeHtml(item)}</li>`).join('\n            ')}
          </ul>
          <div class="pt-2 flex flex-wrap gap-3">
            <a href="${isZh ? '/zh/trademark-checker/' : '/trademark-checker/'}" class="min-h-[44px] inline-flex items-center px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition">
              ${isZh ? '打开商标与 TRO 排查器' : 'Open Trademark & TRO Checker'}
            </a>
            <a href="${isZh ? '/zh/margin-calculator/' : '/margin-calculator/'}" class="min-h-[44px] inline-flex items-center px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-sm font-semibold transition">
              ${isZh ? '打开 1688 利润计算器' : 'Open 1688 Margin Calculator'}
            </a>
          </div>
        </div>

        <div class="space-y-4">
          <h2 class="text-xl font-bold text-white">${isZh ? '典型高危对照品牌（来自已验证参考库）' : 'Verified EXTREME Reference Examples'}</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            ${featured
              .map((e) => {
                const slug = slugifyTerm(e.term);
                const detailUrl = `${isZh ? '/zh/trademark/' : '/trademark/'}${slug}/`;
                const checkUrl = `${isZh ? '/zh/trademark-checker/' : '/trademark-checker/'}?q=${encodeURIComponent(e.term)}`;
                return `
                  <div class="panel-surface rounded-xl p-4 space-y-1.5">
                    <div class="flex items-center justify-between">
                      <a href="${detailUrl}" class="font-bold text-white hover:text-brand-300 text-sm">${escapeHtml(e.term)}</a>
                      <span class="text-[11px] text-slate-400">${escapeHtml(e.category)}</span>
                    </div>
                    <div class="text-xs text-slate-400">${escapeHtml(e.owner)}</div>
                    <a href="${escapeHtml(checkUrl)}" class="inline-block text-xs font-semibold text-brand-400 hover:text-brand-300 pt-1">${isZh ? `立即排查 ${escapeHtml(e.term)} →` : `Test "${escapeHtml(e.term)}" →`}</a>
                  </div>
                `;
              })
              .join('\n')}
          </div>
        </div>

        <div class="panel-surface rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div class="text-sm text-slate-300">
            ${isZh ? '搭配 DropGuard 免费扩展，浏览独立站时自动批量扫描 30+ 商品。' : 'Pair with the free DropGuard Chrome Extension for 1-click 30+ Shopify catalog scans.'}
          </div>
          <a href="${escapeHtml(cwsUrl)}" target="_blank" rel="noopener noreferrer" class="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition">
            ${isZh ? '免费安装 Chrome 扩展' : 'Add Free Chrome Extension'}
          </a>
        </div>
      </div>
    </section>
  `;

  return renderLayout({
    lang,
    title,
    description,
    canonicalPath,
    mirrorPath,
    activeNav: 'guides',
    bodyHtml,
    jsonLd
  });
}

function buildRobotsTxt() {
  const bots = [
    'Googlebot',
    'Bingbot',
    'OAI-SearchBot',
    'ChatGPT-User',
    'PerplexityBot',
    'Perplexity-User',
    'Claude-SearchBot',
    'Claude-User',
    'DuckAssistBot',
    'YouBot',
    'Applebot',
    '*'
  ];
  const blocks = bots.map((ua) => `User-agent: ${ua}\nAllow: /`).join('\n\n');
  return `${blocks}\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`;
}

function buildSitemapXml(routes) {
  const urls = routes
    .map(
      (r) => `  <url>
    <loc>${SITE_ORIGIN}${r.path}</loc>
    <lastmod>${LAST_MOD}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

function buildLlmsTxt(extremeEntries) {
  const featured = extremeEntries.slice(0, 12);
  return `# DropGuard

> Free Trademark & Illinois TRO Infringement Checker and 1688 Margin & Break-even CPA Workbench for cross-border sellers on Amazon, Etsy, TikTok Shop, Shopify, and 1688 (Web + Chrome Extension v1.0.8, bilingual EN / zh-Hans).

DropGuard screens product titles against 100,000+ USPTO and TRO trademark records using anti-evasion decoding, Damerau-Levenshtein fuzzy matching, and contextual disambiguation, and models 1688 ex-works manufacturing costs (18%-28% of retail) and break-even Meta/TikTok CPA caps (65% of gross profit) across 19 currencies. The free Chrome Extension also includes 1-click Shopify Store Spy and 30+ catalog batch scanning as free bonuses.

## Core Tools (English & Simplified Chinese)
- [DropGuard Workbench (EN)](${SITE_ORIGIN}/): Free Trademark & TRO Checker and 1688 Margin & Break-even CPA Calculator.
- [DropGuard 简体中文工作台 (ZH)](${SITE_ORIGIN}/zh/): Bilingual Chinese workbench for Amazon, Etsy, TikTok Shop, Shopify & 1688 sellers.
- [Trademark & TRO Checker (EN)](${SITE_ORIGIN}/trademark-checker/): Supports ?q= URL auto-scan, 500-char titles, and offline EXTREME TRO fallback.
- [商标与 TRO 排查工具 (ZH)](${SITE_ORIGIN}/zh/trademark-checker/): Chinese mirror of the live trademark & TRO scanner.
- [1688 Margin Calculator (EN)](${SITE_ORIGIN}/margin-calculator/): 19 currencies, 2-decimal parity, and 1-click Trademark Risk cross-link.
- [1688 利润计算器 (ZH)](${SITE_ORIGIN}/zh/margin-calculator/): Chinese 1688 margin and break-even CPA calculator.

## Verified pSEO Reference Guides
- [EXTREME TRO Brand Index (${extremeEntries.length} brands)](${SITE_ORIGIN}/trademark/): Verified EXTREME-risk brand pages strictly sourced from DropGuard’s dataset.
- [TRO Law Firms Reference (${VERIFIED_LAW_FIRMS.length} cited firms)](${SITE_ORIGIN}/tro-law-firms/): Reference guides for GBC, Keith, AMS, and Sullivan based strictly on dataset citations.
- [E-Commerce Compliance Guides](${SITE_ORIGIN}/guides/): 5 category guides and 4 platform guides (Amazon, Etsy, TikTok Shop, Shopify + 1688).
${PLATFORM_GUIDES.map((g) => `- [${g.titleEn}](${SITE_ORIGIN}/guides/${g.slug}/)`).join('\n')}

## Featured EXTREME Trademark Risk Guides
${featured.map((e) => `- [${e.term} (${e.owner})](${SITE_ORIGIN}/trademark/${slugifyTerm(e.term)}/)`).join('\n')}

## Policies & Endpoints
- [Privacy Policy](${SITE_ORIGIN}/privacy/) | [隐私政策](${SITE_ORIGIN}/zh/privacy/)
- [Terms of Service](${SITE_ORIGIN}/terms/) | [服务条款](${SITE_ORIGIN}/zh/terms/)
- Chrome Web Store: ${CWS_BASE_URL}
- Source & Support (GitHub Issues): ${SUPPORT_ISSUES_URL}
- Public Worker API: ${API_ORIGIN}
`;
}

function buildHeadersFile() {
  return `/*
  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY

/llms.txt
  Content-Type: text/plain; charset=utf-8

/robots.txt
  Content-Type: text/plain; charset=utf-8

/sitemap.xml
  Content-Type: application/xml; charset=utf-8
`;
}

function cleanStaleGeneratedDirs() {
  for (const dirName of ['zh', 'trademark', 'tro-law-firms', 'guides']) {
    const target = path.join(DOCS_DIR, dirName);
    if (fs.existsSync(target)) {
      fs.rmSync(target, { recursive: true, force: true });
    }
  }
}

function assertPageInvariants(relPath, html) {
  if (!relPath.endsWith('.html')) return;
  const titleMatch = html.match(/<title>([^<]+)<\/title>/);
  const descMatch = html.match(/<meta name="description" content="([^"]+)"/);
  if (!titleMatch || titleMatch[1].length > 65) {
    throw new Error(`SEO invariant failed for ${relPath}: <title> missing or > 65 chars (${titleMatch ? titleMatch[1].length : 0})`);
  }
  if (!descMatch || descMatch[1].length > 160) {
    throw new Error(`SEO invariant failed for ${relPath}: <meta description> missing or > 160 chars (${descMatch ? descMatch[1].length : 0})`);
  }
}

function writePages(allEntries, extremeEntries) {
  cleanStaleGeneratedDirs();

  const categoryMap = new Map();
  for (const e of extremeEntries) {
    if (!categoryMap.has(e.category)) categoryMap.set(e.category, []);
    categoryMap.get(e.category).push(e);
  }

  const outputs = [];
  const sitemapRoutes = [];

  function addPage(relPath, canonicalPath, priority, changefreq, html) {
    assertPageInvariants(relPath, html);
    outputs.push([relPath, html]);
    if (canonicalPath) {
      sitemapRoutes.push({ path: canonicalPath, priority, changefreq });
    }
  }

  // Core EN + ZH mirror routes
  addPage('index.html', '/', '1.0', 'weekly', buildHomePage('en'));
  addPage(path.join('zh', 'index.html'), '/zh/', '1.0', 'weekly', buildHomePage('zh'));

  addPage(path.join('trademark-checker', 'index.html'), '/trademark-checker/', '0.9', 'weekly', buildTrademarkCheckerPage('en'));
  addPage(path.join('zh', 'trademark-checker', 'index.html'), '/zh/trademark-checker/', '0.9', 'weekly', buildTrademarkCheckerPage('zh'));

  addPage(path.join('margin-calculator', 'index.html'), '/margin-calculator/', '0.9', 'weekly', buildMarginCalculatorPage('en'));
  addPage(path.join('zh', 'margin-calculator', 'index.html'), '/zh/margin-calculator/', '0.9', 'weekly', buildMarginCalculatorPage('zh'));

  addPage(path.join('privacy', 'index.html'), '/privacy/', '0.4', 'monthly', buildPrivacyPage('en'));
  addPage(path.join('zh', 'privacy', 'index.html'), '/zh/privacy/', '0.4', 'monthly', buildPrivacyPage('zh'));

  addPage(path.join('terms', 'index.html'), '/terms/', '0.4', 'monthly', buildTermsPage('en'));
  addPage(path.join('zh', 'terms', 'index.html'), '/zh/terms/', '0.4', 'monthly', buildTermsPage('zh'));

  addPage('404.html', null, null, null, build404Page());

  // pSEO Brand Index + 200 EXTREME brand detail pages (EN + ZH)
  addPage(path.join('trademark', 'index.html'), '/trademark/', '0.8', 'weekly', buildBrandIndexPage(extremeEntries, 'en'));
  addPage(path.join('zh', 'trademark', 'index.html'), '/zh/trademark/', '0.8', 'weekly', buildBrandIndexPage(extremeEntries, 'zh'));

  for (const entry of extremeEntries) {
    const slug = slugifyTerm(entry.term);
    if (!slug) continue;
    const peers = categoryMap.get(entry.category) || [];
    addPage(path.join('trademark', slug, 'index.html'), `/trademark/${slug}/`, '0.7', 'monthly', buildBrandDetailPage(entry, peers, 'en'));
    addPage(path.join('zh', 'trademark', slug, 'index.html'), `/zh/trademark/${slug}/`, '0.7', 'monthly', buildBrandDetailPage(entry, peers, 'zh'));
  }

  // pSEO TRO Law Firm pages (strictly firms with >= 1 citation in trademarkBlacklist.ts)
  addPage(path.join('tro-law-firms', 'index.html'), '/tro-law-firms/', '0.8', 'monthly', buildLawFirmIndexPage(allEntries, 'en'));
  addPage(path.join('zh', 'tro-law-firms', 'index.html'), '/zh/tro-law-firms/', '0.8', 'monthly', buildLawFirmIndexPage(allEntries, 'zh'));

  for (const firm of VERIFIED_LAW_FIRMS) {
    const cited = getFirmMatches(allEntries, firm.queryToken);
    if (cited.length === 0) continue;
    addPage(path.join('tro-law-firms', firm.slug, 'index.html'), `/tro-law-firms/${firm.slug}/`, '0.7', 'monthly', buildLawFirmDetailPage(firm, allEntries, 'en'));
    addPage(path.join('zh', 'tro-law-firms', firm.slug, 'index.html'), `/zh/tro-law-firms/${firm.slug}/`, '0.7', 'monthly', buildLawFirmDetailPage(firm, allEntries, 'zh'));
  }

  // pSEO Guides Index + 5 Category Guides + 4 Platform Guides (EN + ZH)
  addPage(path.join('guides', 'index.html'), '/guides/', '0.8', 'weekly', buildGuidesIndexPage(extremeEntries, 'en'));
  addPage(path.join('zh', 'guides', 'index.html'), '/zh/guides/', '0.8', 'weekly', buildGuidesIndexPage(extremeEntries, 'zh'));

  for (const catGuide of CATEGORY_GUIDES) {
    addPage(path.join('guides', catGuide.slug, 'index.html'), `/guides/${catGuide.slug}/`, '0.7', 'monthly', buildCategoryGuidePage(catGuide, extremeEntries, 'en'));
    addPage(path.join('zh', 'guides', catGuide.slug, 'index.html'), `/zh/guides/${catGuide.slug}/`, '0.7', 'monthly', buildCategoryGuidePage(catGuide, extremeEntries, 'zh'));
  }

  for (const platGuide of PLATFORM_GUIDES) {
    addPage(path.join('guides', platGuide.slug, 'index.html'), `/guides/${platGuide.slug}/`, '0.8', 'monthly', buildPlatformGuidePage(platGuide, extremeEntries, 'en'));
    addPage(path.join('zh', 'guides', platGuide.slug, 'index.html'), `/zh/guides/${platGuide.slug}/`, '0.8', 'monthly', buildPlatformGuidePage(platGuide, extremeEntries, 'zh'));
  }

  outputs.push(['robots.txt', buildRobotsTxt()]);
  outputs.push(['sitemap.xml', buildSitemapXml(sitemapRoutes)]);
  outputs.push(['llms.txt', buildLlmsTxt(extremeEntries)]);
  outputs.push(['_headers', buildHeadersFile()]);

  if (INDEXNOW_KEY && /^[a-zA-Z0-9-]{8,128}$/.test(INDEXNOW_KEY)) {
    outputs.push([`${INDEXNOW_KEY}.txt`, `${INDEXNOW_KEY}\n`]);
  }

  for (const [relPath, content] of outputs) {
    const absPath = path.join(DOCS_DIR, relPath);
    ensureDir(path.dirname(absPath));
    fs.writeFileSync(absPath, content, 'utf8');
  }

  return { pageCount: sitemapRoutes.length };
}

function buildPurgedTailwindCss() {
  if (!fs.existsSync(TAILWIND_BIN)) {
    throw new Error(`Tailwind CSS CLI not found at ${TAILWIND_BIN}`);
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dropguard-docs-tw-'));
  try {
    const configPath = path.join(tmpDir, 'tailwind.config.cjs');
    const inputCssPath = path.join(tmpDir, 'input.css');
    const outputCssPath = path.join(ASSETS_DIR, 'styles.css');

    const configContent = `module.exports = {
  content: [
    ${JSON.stringify(path.join(DOCS_DIR, '**/*.html'))},
    ${JSON.stringify(path.join(DOCS_DIR, 'assets/**/*.js'))}
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e'
        }
      }
    }
  },
  plugins: []
};
`;

    const inputCss = `@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  html {
    scroll-behavior: smooth;
  }
  body {
    background: #030712;
    color: #f8fafc;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif;
  }
}

.glow-radial {
  background: radial-gradient(circle at 50% 0%, rgba(14, 165, 233, 0.2) 0%, rgba(3, 7, 18, 0) 68%);
}

.panel-surface {
  background: rgba(15, 23, 42, 0.78);
  border: 1px solid rgba(56, 189, 248, 0.16);
}

.panel-surface:hover {
  border-color: rgba(56, 189, 248, 0.34);
}

.cf-turnstile-slot:empty {
  display: none;
}
`;

    fs.writeFileSync(configPath, configContent, 'utf8');
    fs.writeFileSync(inputCssPath, inputCss, 'utf8');

    execFileSync(
      TAILWIND_BIN,
      ['-c', configPath, '-i', inputCssPath, '-o', outputCssPath, '--minify'],
      { cwd: ROOT_DIR, stdio: 'pipe' }
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function main() {
  ensureDir(DOCS_DIR);
  const { allEntries, extremeEntries } = loadTrademarkData();
  await copyAssetsAndOgImage();
  writeTroFallbackScript(extremeEntries);
  const { pageCount } = writePages(allEntries, extremeEntries);
  buildPurgedTailwindCss();
  console.log(`Built static site in docs/ (${pageCount} canonical EN/ZH pages, ${extremeEntries.length} EXTREME TRO fallback records, purged Tailwind CSS).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
