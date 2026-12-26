import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WEB_DIR = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(WEB_DIR, '..');
const PUBLIC_DIR = path.join(WEB_DIR, 'public');
const ASSETS_DIR = path.join(PUBLIC_DIR, 'assets');
const ICON_SRC = path.join(REPO_ROOT, 'store_assets', 'icon_128x128.png');

fs.mkdirSync(ASSETS_DIR, { recursive: true });

if (fs.existsSync(ICON_SRC)) {
  fs.copyFileSync(ICON_SRC, path.join(PUBLIC_DIR, 'icon_128x128.png'));
  fs.copyFileSync(ICON_SRC, path.join(ASSETS_DIR, 'icon_128x128.png'));
}

const iconDataUri = fs.existsSync(ICON_SRC)
  ? `data:image/png;base64,${fs.readFileSync(ICON_SRC).toString('base64')}`
  : '';

function findChromeExecutable() {
  const candidates = [
    process.env.PUPPETEER_EXECUTABLE_PATH,
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Pure-Node Deterministic PNG Fallback (used only if Chrome is unavailable)
// ---------------------------------------------------------------------------
const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function writeFallbackPng(outPath, width, height, variant) {
  const stride = 1 + width * 4;
  const raw = Buffer.alloc(stride * height);

  const setPixel = (x, y, r, g, b, a = 255) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const idx = y * stride + 1 + x * 4;
    raw[idx] = r;
    raw[idx + 1] = g;
    raw[idx + 2] = b;
    raw[idx + 3] = a;
  };

  const fillRect = (rx, ry, rw, rh, r, g, b) => {
    const x0 = Math.max(0, Math.floor(rx));
    const y0 = Math.max(0, Math.floor(ry));
    const x1 = Math.min(width, Math.floor(rx + rw));
    const y1 = Math.min(height, Math.floor(ry + rh));
    for (let y = y0; y < y1; y++) {
      raw[y * stride] = 0;
      for (let x = x0; x < x1; x++) {
        setPixel(x, y, r, g, b, 255);
      }
    }
  };

  fillRect(0, 0, width, height, 245, 245, 247);

  if (variant === 'og') {
    fillRect(48, 48, width - 96, height - 96, 229, 231, 235);
    fillRect(49, 49, width - 98, height - 98, 255, 255, 255);
    fillRect(96, 96, 48, 48, 37, 99, 235);
    fillRect(96, 184, 740, 32, 17, 24, 39);
    fillRect(96, 232, 540, 32, 17, 24, 39);
    fillRect(96, 296, 620, 16, 82, 82, 91);
  } else {
    fillRect(36, 36, width - 72, height - 72, 229, 231, 235);
    fillRect(37, 37, width - 74, height - 74, 255, 255, 255);
    fillRect(37, 37, width - 74, 44, 250, 250, 250);
    fillRect(width - 570, 96, 510, height - 148, 11, 17, 32);
    const accent =
      variant === 'radar'
        ? [225, 29, 72]
        : variant === 'sourcing'
          ? [16, 185, 129]
          : [37, 99, 235];
    fillRect(width - 548, 210, 466, 92, accent[0], accent[1], accent[2]);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = zlib.deflateSync(raw, { level: 6 });
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
  fs.writeFileSync(outPath, png);
}

// ---------------------------------------------------------------------------
// Studio Product Artwork Helpers (Dimensional Studio Lighting, Zero Wireframes)
// ---------------------------------------------------------------------------
const ART_BAG = `
<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" style="display:block;" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="bagStage" cx="48%" cy="32%" r="72%">
      <stop offset="0%" stop-color="#FDFBF7"/>
      <stop offset="65%" stop-color="#F2ECE2"/>
      <stop offset="100%" stop-color="#E6DDD0"/>
    </radialGradient>
    <linearGradient id="leatherBody" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#3B2A24"/>
      <stop offset="48%" stop-color="#271B17"/>
      <stop offset="100%" stop-color="#19100E"/>
    </linearGradient>
    <linearGradient id="leatherFlap" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#4A352D"/>
      <stop offset="100%" stop-color="#261A16"/>
    </linearGradient>
    <linearGradient id="goldHw" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FDE68A"/>
      <stop offset="45%" stop-color="#D9A84E"/>
      <stop offset="100%" stop-color="#9A6B22"/>
    </linearGradient>
    <filter id="softDrop" x="-20%" y="-20%" width="140%" height="150%">
      <feDropShadow dx="0" dy="14" stdDeviation="12" flood-color="#3D2B1F" flood-opacity="0.22"/>
    </filter>
    <pattern id="quilt" width="24" height="24" patternUnits="userSpaceOnUse">
      <path d="M 0 12 L 12 0 L 24 12 L 12 24 Z" fill="none" stroke="rgba(255,255,255,0.065)" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="320" height="220" fill="url(#bagStage)"/>
  <ellipse cx="160" cy="186" rx="84" ry="13" fill="rgba(45,30,20,0.16)"/>
  <!-- Handle & Gold Rings -->
  <path d="M122 86 C122 44, 198 44, 198 86" fill="none" stroke="#2D1F1A" stroke-width="9" stroke-linecap="round"/>
  <path d="M124 85 C124 47, 196 47, 196 85" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="1.5" stroke-linecap="round"/>
  <circle cx="122" cy="86" r="6" fill="none" stroke="url(#goldHw)" stroke-width="3.5"/>
  <circle cx="198" cy="86" r="6" fill="none" stroke="url(#goldHw)" stroke-width="3.5"/>
  <!-- Bag Body -->
  <g filter="url(#softDrop)">
    <rect x="82" y="84" width="156" height="98" rx="16" fill="url(#leatherBody)"/>
    <rect x="82" y="84" width="156" height="98" rx="16" fill="url(#quilt)"/>
    <path d="M84 96 C84 87, 92 84, 102 84 H218 C228 84, 236 87, 236 96 L232 132 C231 140, 224 144, 214 144 H106 C96 144, 89 140, 88 132 Z" fill="url(#leatherFlap)"/>
    <path d="M88 132 C89 140, 96 144, 106 144 H214 C224 144, 231 140, 232 132" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1.2"/>
    <!-- Gold Clasp -->
    <rect x="145" y="131" width="30" height="22" rx="5" fill="url(#goldHw)"/>
    <rect x="150" y="136" width="20" height="12" rx="2.5" fill="#271B17"/>
    <rect x="156" y="139" width="8" height="6" rx="1.5" fill="url(#goldHw)"/>
  </g>
</svg>`;

const ART_CHARGER = `
<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" style="display:block;" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="techStage" cx="50%" cy="34%" r="74%">
      <stop offset="0%" stop-color="#F8FAFC"/>
      <stop offset="62%" stop-color="#EDF2F7"/>
      <stop offset="100%" stop-color="#DCE4EE"/>
    </radialGradient>
    <linearGradient id="metalRim" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#64748B"/>
      <stop offset="40%" stop-color="#1E293B"/>
      <stop offset="100%" stop-color="#0F172A"/>
    </linearGradient>
    <radialGradient id="padFace" cx="38%" cy="32%" r="70%">
      <stop offset="0%" stop-color="#334155"/>
      <stop offset="60%" stop-color="#1E293B"/>
      <stop offset="100%" stop-color="#0B1120"/>
    </radialGradient>
    <linearGradient id="standMetal" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#334155"/>
      <stop offset="50%" stop-color="#94A3B8"/>
      <stop offset="100%" stop-color="#1E293B"/>
    </linearGradient>
    <filter id="techShadow" x="-25%" y="-20%" width="150%" height="150%">
      <feDropShadow dx="0" dy="14" stdDeviation="12" flood-color="#0F172A" flood-opacity="0.22"/>
    </filter>
  </defs>
  <rect width="320" height="220" fill="url(#techStage)"/>
  <ellipse cx="160" cy="190" rx="68" ry="11" fill="rgba(15,23,42,0.16)"/>
  <!-- Aluminum Mount Stem & Base -->
  <rect x="151" y="130" width="18" height="48" rx="6" fill="url(#standMetal)"/>
  <ellipse cx="160" cy="180" rx="46" ry="10" fill="#1E293B"/>
  <ellipse cx="160" cy="178" rx="44" ry="8.5" fill="#334155"/>
  <!-- Magnetic Wireless Pad -->
  <g filter="url(#techShadow)">
    <circle cx="160" cy="96" r="56" fill="url(#metalRim)"/>
    <circle cx="160" cy="96" r="51" fill="url(#padFace)"/>
    <circle cx="160" cy="96" r="32" fill="none" stroke="#38BDF8" stroke-width="3.5" stroke-opacity="0.88"/>
    <circle cx="160" cy="96" r="37" fill="none" stroke="#38BDF8" stroke-width="1" stroke-opacity="0.28"/>
    <rect x="157.5" y="131" width="5" height="12" rx="2.5" fill="#38BDF8" fill-opacity="0.85"/>
    <path d="M161 78 L149 98 H159 L156 114 L171 93 H161 L164 78 Z" fill="#F8FAFC"/>
  </g>
</svg>`;

const ART_CASE = `
<svg viewBox="0 0 240 160" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" style="display:block;" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="caseStage" cx="50%" cy="35%" r="75%">
      <stop offset="0%" stop-color="#FFF5F5"/>
      <stop offset="100%" stop-color="#FDE2E4"/>
    </radialGradient>
    <linearGradient id="siliconeRed" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#EF4444"/>
      <stop offset="100%" stop-color="#B91C1C"/>
    </linearGradient>
    <filter id="caseDrop" x="-25%" y="-25%" width="150%" height="150%">
      <feDropShadow dx="0" dy="10" stdDeviation="8" flood-color="#7F1D1D" flood-opacity="0.22"/>
    </filter>
  </defs>
  <rect width="240" height="160" fill="url(#caseStage)"/>
  <g filter="url(#caseDrop)">
    <rect x="86" y="22" width="68" height="118" rx="16" fill="url(#siliconeRed)"/>
    <rect x="92" y="28" width="26" height="28" rx="8" fill="#7F1D1D"/>
    <circle cx="100" cy="36" r="4.5" fill="#111827" stroke="#FCA5A5" stroke-width="1"/>
    <circle cx="110" cy="48" r="4.5" fill="#111827" stroke="#FCA5A5" stroke-width="1"/>
    <circle cx="110" cy="36" r="3" fill="#FCA5A5" fill-opacity="0.6"/>
    <!-- Cartoon Ear Motif -->
    <circle cx="120" cy="96" r="15" fill="#111827"/>
    <circle cx="105" cy="80" r="8.5" fill="#111827"/>
    <circle cx="135" cy="80" r="8.5" fill="#111827"/>
  </g>
</svg>`;

const ART_PILLOW = `
<svg viewBox="0 0 240 160" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" style="display:block;" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="pillowStage" cx="50%" cy="35%" r="75%">
      <stop offset="0%" stop-color="#F8FAFC"/>
      <stop offset="100%" stop-color="#E2E8F0"/>
    </radialGradient>
    <linearGradient id="foamTop" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="#E2E8F0"/>
    </linearGradient>
    <filter id="pillowDrop" x="-20%" y="-20%" width="140%" height="150%">
      <feDropShadow dx="0" dy="10" stdDeviation="9" flood-color="#334155" flood-opacity="0.16"/>
    </filter>
  </defs>
  <rect width="240" height="160" fill="url(#pillowStage)"/>
  <g filter="url(#pillowDrop)">
    <path d="M48 92 C48 64, 72 52, 96 58 C114 62, 126 62, 144 58 C168 52, 192 64, 192 92 C192 110, 178 118, 158 118 H82 C62 118, 48 110, 48 92 Z" fill="url(#foamTop)"/>
    <path d="M62 86 C82 96, 158 96, 178 86" fill="none" stroke="#CBD5E1" stroke-width="2" stroke-linecap="round"/>
    <path d="M74 72 C98 78, 142 78, 166 72" fill="none" stroke="#E2E8F0" stroke-width="1.5" stroke-linecap="round"/>
  </g>
</svg>`;

// ---------------------------------------------------------------------------
// Clean High-Readability Extension Previews (1280x800) & Video Posters (1280x720)
// ---------------------------------------------------------------------------
const BASE_STYLE = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 100%;
    height: 100%;
    font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
    background: #F5F5F7;
    color: #111827;
    overflow: hidden;
  }
  .tabular-nums { font-variant-numeric: tabular-nums; }
`;

function renderBrowserShell({ url, storefrontHtml, drawerHtml, lang }) {
  return `<!doctype html>
<html lang="${lang === 'zh' ? 'zh-Hans' : 'en'}">
<head>
<meta charset="utf-8" />
<style>
${BASE_STYLE}
.studio {
  width: 1280px;
  height: 800px;
  padding: 20px;
  background: linear-gradient(160deg, #F8FAFC 0%, #EFEFF2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}
.browser {
  width: 100%;
  height: 100%;
  background: #FFFFFF;
  border: 1px solid #E2E8F0;
  border-radius: 18px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 22px 48px -22px rgba(15, 23, 42, 0.16);
}
.browser-bar {
  height: 46px;
  background: #FAFAFB;
  border-bottom: 1px solid #E5E7EB;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 18px;
  flex-shrink: 0;
}
.dots { display: flex; gap: 7px; align-items: center; }
.dot { width: 11px; height: 11px; border-radius: 999px; background: #E5E7EB; border: 1px solid #D1D5DB; }
.url-pill {
  width: 500px;
  height: 30px;
  background: #FFFFFF;
  border: 1px solid #E5E7EB;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  font-size: 12.5px;
  color: #52525B;
}
.ext-toolbar-btn {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 5px 11px;
  border-radius: 8px;
  border: 1px solid #E5E7EB;
  background: #FFFFFF;
  font-size: 12px;
  font-weight: 600;
  color: #111827;
}
.viewport {
  flex: 1;
  position: relative;
  display: flex;
  background: #FFFFFF;
  overflow: hidden;
}
.storefront {
  flex: 1;
  padding: 24px 26px;
  background: #FFFFFF;
  overflow: hidden;
}
.drawer-dock {
  width: 576px;
  padding: 16px 18px 16px 10px;
  display: flex;
  align-items: stretch;
  justify-content: flex-end;
  background: linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(244,244,246,0.75) 14%);
}
.drawer {
  width: 548px;
  height: 100%;
  border-radius: 16px;
  border: 1px solid #1E293B;
  background: #0B1120;
  color: #F8FAFC;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 24px 52px -18px rgba(15, 23, 42, 0.36);
}
.d-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 18px;
  background: #0F172A;
  border-bottom: 1px solid #1E293B;
}
.d-brand { display: flex; align-items: center; gap: 11px; }
.d-logo {
  width: 32px; height: 32px; border-radius: 9px;
  background: linear-gradient(135deg, #0EA5E9, #2563EB);
  display: flex; align-items: center; justify-content: center;
  overflow: hidden;
}
.d-logo img { width: 25px; height: 25px; object-fit: contain; }
.d-title-row { display: flex; align-items: center; gap: 7px; }
.d-title { font-size: 14.5px; font-weight: 700; color: #FFFFFF; letter-spacing: -0.01em; }
.d-ver {
  font-size: 10.5px; font-weight: 700; color: #94A3B8;
  background: #1E293B; border: 1px solid #334155;
  border-radius: 5px; padding: 1.5px 6px;
}
.d-sub { font-size: 11.5px; color: #94A3B8; margin-top: 2px; }
.d-actions { display: flex; align-items: center; gap: 7px; }
.pill-free {
  display: flex; align-items: center; gap: 4px;
  padding: 4px 10px; border-radius: 999px;
  font-size: 11.5px; font-weight: 700;
  color: #6EE7B7; background: rgba(16, 185, 129, 0.14);
  border: 1px solid rgba(16, 185, 129, 0.38);
}
.pill-lang {
  padding: 4px 9px; border-radius: 7px;
  font-size: 11.5px; font-weight: 700;
  color: #E2E8F0; background: #1E293B;
  border: 1px solid #334155;
}
.d-tabs {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px;
  padding: 6px; background: #0F172A; border-bottom: 1px solid #1E293B;
}
.d-tab {
  display: flex; align-items: center; justify-content: center; gap: 7px;
  padding: 8.5px 8px; border-radius: 9px; font-size: 12.5px; font-weight: 600;
  color: #94A3B8;
}
.d-tab.active {
  background: #1E293B; color: #FFFFFF;
  box-shadow: inset 0 0 0 1px #334155;
}
.d-body {
  flex: 1; padding: 16px 18px; display: flex; flex-direction: column; gap: 14px; overflow: hidden;
}
.d-footer {
  display: flex; align-items: center; justify-content: space-between;
  padding: 10px 18px; background: #0F172A; border-top: 1px solid #1E293B;
  font-size: 11.5px; color: #94A3B8;
}
.dot-green { width: 7px; height: 7px; border-radius: 999px; background: #34D399; display: inline-block; }
</style>
</head>
<body>
<div class="studio">
  <div class="browser">
    <div class="browser-bar">
      <div class="dots"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div>
      <div class="url-pill">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#6B7280" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
        <span>${url}</span>
      </div>
      <div class="ext-toolbar-btn">
        ${iconDataUri ? `<img src="${iconDataUri}" width="16" height="16" style="border-radius:4px" />` : ''}
        <span>DropGuard v1.0.7</span>
      </div>
    </div>
    <div class="viewport">
      <div class="storefront">${storefrontHtml}</div>
      <div class="drawer-dock">${drawerHtml}</div>
    </div>
  </div>
</div>
</body>
</html>`;
}

function renderDrawerShell({ lang, activeTab, bodyHtml }) {
  const isZh = lang === 'zh';
  const appName = isZh ? 'DropGuard 侵权雷达' : 'DropGuard';
  const subtitle = isZh ? '商标 TRO 排查与 1688 利润测算' : 'Trademark & TRO Radar • 1688 Margin';
  const freeLabel = isZh ? '免费模式' : 'Free Mode';
  const langToggle = isZh ? 'EN' : '中文';
  const tabs = isZh
    ? [
        { id: 'insights', label: '店铺洞察', color: '#22D3EE' },
        { id: 'radar', label: '侵权雷达', color: '#FB7185' },
        { id: 'sourcing', label: '货源利润', color: '#34D399' },
      ]
    : [
        { id: 'insights', label: 'Store Insights', color: '#22D3EE' },
        { id: 'radar', label: 'IP Radar', color: '#FB7185' },
        { id: 'sourcing', label: '1688 Sourcing', color: '#34D399' },
      ];
  const devLabel = isZh ? 'Free Mode · 实时引擎已连接' : 'Free Mode · Live engine ready';
  const freeEdition = isZh ? 'v1.0.7 免费开放' : 'v1.0.7 Free Edition';

  return `
  <div class="drawer">
    <div class="d-header">
      <div class="d-brand">
        <div class="d-logo">
          ${iconDataUri ? `<img src="${iconDataUri}" alt="DropGuard" />` : ''}
        </div>
        <div>
          <div class="d-title-row">
            <span class="d-title">${appName}</span>
            <span class="d-ver">v1.0.7</span>
          </div>
          <div class="d-sub">${subtitle}</div>
        </div>
      </div>
      <div class="d-actions">
        <span class="pill-free">${freeLabel}</span>
        <span class="pill-lang">${langToggle}</span>
      </div>
    </div>
    <div class="d-tabs">
      ${tabs
        .map(
          (tab) => `
        <div class="d-tab ${tab.id === activeTab ? 'active' : ''}">
          <span style="width:7px;height:7px;border-radius:999px;background:${tab.color};display:inline-block;"></span>
          <span>${tab.label}</span>
        </div>`
        )
        .join('')}
    </div>
    <div class="d-body">${bodyHtml}</div>
    <div class="d-footer">
      <div style="display:flex;align-items:center;gap:7px;">
        <span class="dot-green"></span>
        <span>${devLabel}</span>
      </div>
      <div style="font-weight:600;color:#6EE7B7;">${freeEdition}</div>
    </div>
  </div>`;
}

// --- 1. IP Radar Screenshot (EN & ZH) ---
function buildRadarHtml(lang) {
  const isZh = lang === 'zh';
  const storefrontHtml = `
    <div style="display:flex;flex-direction:column;height:100%;justify-content:space-between;">
      <div>
        <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:14px;border-bottom:1px solid #E5E7EB;">
          <span style="font-size:15px;font-weight:700;letter-spacing:-0.02em;color:#111827;">ATELIER CRAFT</span>
          <div style="display:flex;gap:18px;font-size:12px;color:#52525B;">
            <span>New In</span><span>Leather Bags</span><span>Journal</span>
          </div>
        </div>
        <div style="margin-top:16px;border-radius:16px;border:1px solid #E5E7EB;overflow:hidden;height:290px;position:relative;">
          ${ART_BAG}
          <span style="position:absolute;top:14px;left:14px;background:#DC2626;color:#FFF;font-size:12px;font-weight:700;padding:6px 12px;border-radius:8px;box-shadow:0 6px 16px rgba(220,38,38,0.32);">
            ${isZh ? 'DropGuard 预警：Gucci 近似词 (94%)' : 'DropGuard Alert: Gucci match (94%)'}
          </span>
        </div>
        <div style="margin-top:20px;">
          <div style="font-size:12px;font-weight:600;color:#71717A;">Atelier Craft Studio</div>
          <h2 style="font-size:23px;font-weight:600;color:#111827;margin-top:5px;line-height:1.25;letter-spacing:-0.02em;">Kucci Monogram Leather Crossbody Bag</h2>
          <div style="display:flex;align-items:baseline;gap:10px;margin-top:10px;">
            <span style="font-size:20px;font-weight:700;color:#111827;" class="tabular-nums">$89.00 USD</span>
            <span style="font-size:12.5px;color:#71717A;">In stock · Ships in 24h</span>
          </div>
          <p style="font-size:13.5px;color:#52525B;margin-top:10px;line-height:1.55;">
            Structured quilted leather silhouette with brushed gold clasp and adjustable shoulder strap.
          </p>
        </div>
      </div>
      <div style="display:flex;gap:12px;padding-top:14px;">
        <div style="flex:1;height:44px;border-radius:10px;background:#111827;color:#FFF;display:flex;align-items:center;justify-content:center;font-size:13.5px;font-weight:600;">Add to Cart</div>
        <div style="width:124px;height:44px;border-radius:10px;border:1px solid #E5E7EB;color:#111827;display:flex;align-items:center;justify-content:center;font-size:13.5px;font-weight:500;">Save Item</div>
      </div>
    </div>`;

  const bodyHtml = `
    <div>
      <div style="font-size:11.5px;font-weight:600;color:#94A3B8;margin-bottom:7px;">
        ${isZh ? '当前排查商品标题' : 'Scanned product title'}
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;background:#0F172A;border:1px solid #1E293B;border-radius:12px;padding:7px 7px 7px 14px;gap:10px;">
        <span style="font-size:13.5px;color:#F8FAFC;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Kucci Monogram Leather Crossbody Bag</span>
        <span style="background:#2563EB;color:#FFF;font-size:12.5px;font-weight:600;padding:7px 14px;border-radius:8px;flex-shrink:0;">
          ${isZh ? '立即排查' : 'Scan IP'}
        </span>
      </div>
    </div>

    <div style="border-radius:14px;border:1px solid rgba(244,63,94,0.48);background:linear-gradient(135deg,rgba(136,19,55,0.42),rgba(15,23,42,0.96));padding:16px;">
      <div style="display:flex;align-items:center;justify-content:space-between;">
        <div style="display:flex;align-items:center;gap:13px;">
          <div style="width:46px;height:46px;border-radius:12px;background:#E11D48;display:flex;align-items:center;justify-content:center;color:#FFF;font-size:21px;font-weight:800;">!</div>
          <div>
            <div style="font-size:15.5px;font-weight:800;color:#FDA4AF;">
              ${isZh ? '高危侵权预警 (DANGER)' : 'DANGER · High TRO Risk'}
            </div>
            <div style="font-size:12.5px;color:#CBD5E1;margin-top:3px;" class="tabular-nums">
              ${isZh ? '综合风险指数：95 / 100' : 'Threat Index: 95 / 100'}
            </div>
          </div>
        </div>
        <div style="position:relative;width:56px;height:56px;display:flex;align-items:center;justify-content:center;">
          <svg width="56" height="56" viewBox="0 0 36 36" style="transform:rotate(-90deg);">
            <circle cx="18" cy="18" r="15.9" fill="none" stroke="#1E293B" stroke-width="3.4"/>
            <circle cx="18" cy="18" r="15.9" fill="none" stroke="#F43F5E" stroke-width="3.4" stroke-dasharray="95 100" stroke-linecap="round"/>
          </svg>
          <span style="position:absolute;font-size:14px;font-weight:800;color:#FFF;" class="tabular-nums">95</span>
        </div>
      </div>
      <p style="margin-top:11px;font-size:12.5px;line-height:1.55;color:#E2E8F0;">
        ${
          isZh
            ? '命中 1 个已注册高危商标实体。直接上架或投放该商品存在平台下架及美国联邦法院 TRO 冻结风险。'
            : 'Matched 1 high-risk trademark from USPTO & TRO records. Listing or running ads carries account suspension and TRO freeze risk.'
        }
      </p>
    </div>

    <div>
      <div style="font-size:11.5px;font-weight:600;color:#94A3B8;margin-bottom:8px;">
        ${isZh ? '命中商标实体 (1)' : 'Matched trademark entity (1)'}
      </div>
      <div style="border-radius:13px;border:1px solid #1E293B;background:#0F172A;padding:15px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span style="font-size:16px;font-weight:700;color:#F8FAFC;">Gucci</span>
              <span style="font-size:11px;font-weight:700;color:#FDA4AF;background:rgba(244,63,94,0.18);border:1px solid rgba(244,63,94,0.38);padding:2.5px 8px;border-radius:6px;">
                ${isZh ? '极高危 · 模糊变体' : 'Extreme · Fuzzy spelling'}
              </span>
            </div>
            <div style="font-size:12px;color:#94A3B8;margin-top:5px;">
              Guccio Gucci S.p.A. · ${isZh ? '奢侈品与时尚箱包' : 'Luxury & Fashion'}
            </div>
          </div>
          <div style="text-align:right;flex-shrink:0;">
            <div style="font-size:16px;font-weight:800;color:#38BDF8;" class="tabular-nums">94%</div>
            <div style="font-size:11px;color:#94A3B8;">${isZh ? '相似度' : 'Match'}</div>
          </div>
        </div>
        <p style="margin-top:10px;font-size:12.5px;line-height:1.55;color:#CBD5E1;">
          ${
            isZh
              ? '检测到变形拼写命中（"kucci" → "Gucci"）。高频 TRO 维权权利人，参考库中关联律所包括 GBC。'
              : 'Detected spelling variant ("kucci" → "Gucci"). High-frequency TRO plaintiff commonly enforced by GBC.'
          }
        </p>
      </div>
    </div>

    <div style="margin-top:auto;border-radius:10px;border:1px solid #1E293B;background:rgba(15,23,42,0.7);padding:10px 13px;font-size:11.5px;color:#94A3B8;">
      ${
        isZh
          ? '非法律意见：结果基于 10 万+ 公开词库检索，上架前请核实供应链授权文件。'
          : 'Not Legal Advice: Automated research signal from 100,000+ USPTO & TRO records.'
      }
    </div>`;

  return renderBrowserShell({
    lang,
    url: 'https://atelier-craft-demo.myshopify.com/products/kucci-monogram-bag',
    storefrontHtml,
    drawerHtml: renderDrawerShell({ lang, activeTab: 'radar', bodyHtml }),
  });
}

// --- 2. Supply Sourcing Screenshot (EN & ZH) ---
function buildSourcingHtml(lang) {
  const isZh = lang === 'zh';
  const storefrontHtml = `
    <div style="display:flex;flex-direction:column;height:100%;justify-content:space-between;">
      <div>
        <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:14px;border-bottom:1px solid #E5E7EB;">
          <span style="font-size:15px;font-weight:700;letter-spacing:-0.02em;color:#111827;">VOLT DRIVE LAB</span>
          <div style="display:flex;gap:18px;font-size:12px;color:#52525B;">
            <span>Car Mounts</span><span>Chargers</span><span>Bundles</span>
          </div>
        </div>
        <div style="margin-top:16px;border-radius:16px;border:1px solid #E5E7EB;overflow:hidden;height:290px;position:relative;">
          ${ART_CHARGER}
          <span style="position:absolute;top:14px;left:14px;background:#047857;color:#FFF;font-size:12px;font-weight:700;padding:6px 12px;border-radius:8px;box-shadow:0 6px 16px rgba(4,120,87,0.28);">
            ${isZh ? '✓ 商标排查通过 (SAFE)' : '✓ IP Check: SAFE'}
          </span>
        </div>
        <div style="margin-top:20px;">
          <div style="font-size:12px;font-weight:600;color:#71717A;">Volt Drive Lab</div>
          <h2 style="font-size:23px;font-weight:600;color:#111827;margin-top:5px;line-height:1.25;letter-spacing:-0.02em;">Wireless Magnetic Car Charger</h2>
          <div style="display:flex;align-items:baseline;gap:10px;margin-top:10px;">
            <span style="font-size:20px;font-weight:700;color:#111827;" class="tabular-nums">$39.99 USD</span>
            <span style="font-size:12.5px;color:#047857;font-weight:600;">65.0% est. gross margin</span>
          </div>
          <p style="font-size:13.5px;color:#52525B;margin-top:10px;line-height:1.55;">
            15W Qi magnetic air-vent car charger mount with CNC aluminum body and USB-C fast charging cable.
          </p>
        </div>
      </div>
      <div style="display:flex;gap:12px;padding-top:14px;">
        <div style="flex:1;height:44px;border-radius:10px;background:#111827;color:#FFF;display:flex;align-items:center;justify-content:center;font-size:13.5px;font-weight:600;">Add to Cart</div>
        <div style="width:124px;height:44px;border-radius:10px;border:1px solid #E5E7EB;color:#111827;display:flex;align-items:center;justify-content:center;font-size:13.5px;font-weight:500;">Reviews</div>
      </div>
    </div>`;

  const bodyHtml = `
    <div style="border-radius:13px;border:1px solid #1E293B;background:#0F172A;padding:13px 14px;">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
        <div style="min-width:0;flex:1;">
          <div style="font-size:11px;font-weight:600;color:#94A3B8;">${isZh ? '已自动提取商品标题与标价' : 'Auto-detected product & retail price'}</div>
          <div style="font-size:14px;font-weight:600;color:#F8FAFC;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Wireless Magnetic Car Charger</div>
        </div>
        <div style="background:#020617;border:1px solid #334155;border-radius:9px;padding:7px 12px;text-align:right;flex-shrink:0;">
          <div style="font-size:10.5px;color:#94A3B8;">USD</div>
          <div style="font-size:15px;font-weight:700;color:#F8FAFC;" class="tabular-nums">$39.99</div>
        </div>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:11px;">
      <div style="border-radius:13px;border:1px solid #1E293B;background:#0F172A;padding:13px 14px;">
        <div style="font-size:11.5px;color:#94A3B8;">${isZh ? '1688 预估出厂价 (18%–28%)' : '1688 Ex-Works (18%–28%)'}</div>
        <div style="font-size:20px;font-weight:800;color:#67E8F9;margin-top:6px;" class="tabular-nums">$7.20 – $11.20</div>
        <div style="font-size:11px;color:#94A3B8;margin-top:3px;">${isZh ? '19 种币种美元基准折算' : 'USD-normalized factory range'}</div>
      </div>
      <div style="border-radius:13px;border:1px solid #1E293B;background:#0F172A;padding:13px 14px;">
        <div style="font-size:11.5px;color:#94A3B8;">${isZh ? 'Meta / TikTok 保本 CPA' : 'Break-even Ad CPA Cap'}</div>
        <div style="font-size:20px;font-weight:800;color:#34D399;margin-top:6px;" class="tabular-nums">$16.89</div>
        <div style="font-size:11px;color:#94A3B8;margin-top:3px;" class="tabular-nums">${isZh ? '保本 ROAS 下限：2.37x' : 'Breakeven ROAS floor: 2.37x'}</div>
      </div>
    </div>

    <div style="border-radius:13px;border:1px solid #1E293B;background:rgba(15,23,42,0.8);padding:14px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;font-size:13.5px;">
        <span style="font-weight:600;color:#E2E8F0;">${isZh ? '预估单件毛利空间' : 'Estimated Gross Profit'}</span>
        <span style="font-weight:800;color:#34D399;" class="tabular-nums">$25.99 (65.0%)</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:7px;font-size:12.5px;color:#94A3B8;">
        <div style="display:flex;justify-content:space-between;">
          <span>${isZh ? '独立站零售价' : 'Store retail price'}</span>
          <span style="color:#F8FAFC;font-weight:600;" class="tabular-nums">$39.99</span>
        </div>
        <div style="display:flex;justify-content:space-between;">
          <span>${isZh ? '预估跨境小包空运费' : 'Packet air shipping est.'}</span>
          <span style="color:#F8FAFC;font-weight:600;" class="tabular-nums">$4.80</span>
        </div>
        <div style="display:flex;justify-content:space-between;">
          <span>${isZh ? '常规发货时效参考' : 'Typical dispatch SLA'}</span>
          <span style="color:#67E8F9;font-weight:600;">24–48h</span>
        </div>
      </div>
    </div>

    <div style="margin-top:auto;">
      <div style="font-size:11.5px;font-weight:600;color:#94A3B8;margin-bottom:8px;">
        ${isZh ? '一键直达源头搜款' : 'Direct supplier & visual search'}
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;">
        <div style="display:flex;align-items:center;justify-content:space-between;border-radius:10px;border:1px solid rgba(245,158,11,0.38);background:rgba(245,158,11,0.14);padding:10px 12px;font-size:12.5px;font-weight:600;color:#FCD34D;">
          <span>1688 ${isZh ? '原厂同款' : 'Factory Direct'}</span><span>↗</span>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;border-radius:10px;border:1px solid rgba(244,63,94,0.38);background:rgba(244,63,94,0.14);padding:10px 12px;font-size:12.5px;font-weight:600;color:#FDA4AF;">
          <span>${isZh ? '速卖通比价' : 'AliExpress'}</span><span>↗</span>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;border-radius:10px;border:1px solid rgba(249,115,22,0.38);background:rgba(249,115,22,0.14);padding:10px 12px;font-size:12.5px;font-weight:600;color:#FDBA74;">
          <span>${isZh ? '淘宝搜款' : 'Taobao Search'}</span><span>↗</span>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;border-radius:10px;border:1px solid rgba(59,130,246,0.38);background:rgba(59,130,246,0.14);padding:10px 12px;font-size:12.5px;font-weight:600;color:#93C5FD;">
          <span>Google Lens</span><span>↗</span>
        </div>
      </div>
    </div>`;

  return renderBrowserShell({
    lang,
    url: 'https://voltdrive-demo.myshopify.com/products/wireless-magnetic-car-charger',
    storefrontHtml,
    drawerHtml: renderDrawerShell({ lang, activeTab: 'sourcing', bodyHtml }),
  });
}

// --- 3. Store Insights Screenshot (EN & ZH) ---
function buildInsightsHtml(lang) {
  const isZh = lang === 'zh';
  const cards = [
    {
      title: 'Kucci Monogram Tote',
      price: '$89.00',
      badge: isZh ? '高危 · Gucci' : 'IP: Gucci',
      badgeBg: '#DC2626',
      art: ART_BAG,
    },
    {
      title: 'Magnetic Car Charger',
      price: '$39.99',
      badge: isZh ? '✓ 安全' : '✓ Safe',
      badgeBg: '#047857',
      art: ART_CHARGER,
    },
    {
      title: 'Mickey Silicone Case',
      price: '$24.99',
      badge: isZh ? '高危 · Disney' : 'IP: Disney',
      badgeBg: '#DC2626',
      art: ART_CASE,
    },
    {
      title: 'Ergonomic Foam Pillow',
      price: '$49.00',
      badge: isZh ? '✓ 安全' : '✓ Safe',
      badgeBg: '#047857',
      art: ART_PILLOW,
    },
  ];

  const storefrontHtml = `
    <div style="display:flex;flex-direction:column;height:100%;">
      <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:14px;border-bottom:1px solid #E5E7EB;">
        <span style="font-size:15px;font-weight:700;letter-spacing:-0.02em;color:#111827;">NORTHSIDE GOODS</span>
        <div style="display:flex;gap:16px;font-size:12px;color:#52525B;">
          <span>Catalog</span><span>Best Sellers</span><span>Track</span>
        </div>
      </div>
      <div style="display:flex;align-items:baseline;justify-content:space-between;margin:16px 0 14px;">
        <div>
          <h2 style="font-size:20px;font-weight:600;color:#111827;letter-spacing:-0.02em;">All Products</h2>
          <div style="font-size:12px;color:#52525B;margin-top:2px;">24 items · Dawn Theme · USD</div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;flex:1;">
        ${cards
          .map(
            (c) => `
          <div style="border:1px solid #E5E7EB;border-radius:14px;overflow:hidden;background:#FFFFFF;display:flex;flex-direction:column;">
            <div style="flex:1;position:relative;overflow:hidden;min-height:175px;">
              ${c.art}
              <div style="position:absolute;top:10px;left:10px;background:${c.badgeBg};color:#FFFFFF;font-size:11px;font-weight:700;padding:4px 9px;border-radius:6px;box-shadow:0 4px 10px rgba(0,0,0,0.22);">
                ${c.badge}
              </div>
            </div>
            <div style="padding:11px 13px;border-top:1px solid #F1F5F9;">
              <div style="font-size:13px;font-weight:600;color:#111827;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${c.title}</div>
              <div style="font-size:12.5px;color:#52525B;margin-top:2px;" class="tabular-nums">${c.price} USD</div>
            </div>
          </div>`
          )
          .join('')}
      </div>
    </div>`;

  const rows = [
    {
      title: 'Kucci Monogram Leather Tote',
      price: '$89.00',
      vendor: 'Atelier',
      status: 'danger',
      term: 'Gucci',
    },
    {
      title: 'Wireless Magnetic Car Charger',
      price: '$39.99',
      vendor: 'VoltLab',
      status: 'safe',
    },
    {
      title: 'Disney Mickey Silicone Case',
      price: '$24.99',
      vendor: 'CaseCraft',
      status: 'danger',
      term: 'Disney',
    },
    {
      title: 'Ergonomic Memory Foam Pillow',
      price: '$49.00',
      vendor: 'RestCo',
      status: 'safe',
    },
  ];

  const bodyHtml = `
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">
      <div style="border-radius:11px;border:1px solid #1E293B;background:#0F172A;padding:11px 12px;">
        <div style="font-size:11px;color:#94A3B8;">${isZh ? '当前主题' : 'Active theme'}</div>
        <div style="font-size:14.5px;font-weight:700;color:#F8FAFC;margin-top:4px;">Dawn</div>
      </div>
      <div style="border-radius:11px;border:1px solid #1E293B;background:#0F172A;padding:11px 12px;">
        <div style="font-size:11px;color:#94A3B8;">${isZh ? '在售商品数' : 'Catalog items'}</div>
        <div style="font-size:14.5px;font-weight:700;color:#F8FAFC;margin-top:4px;" class="tabular-nums">${isZh ? '24 款' : '24 Listed'}</div>
      </div>
      <div style="border-radius:11px;border:1px solid #1E293B;background:#0F172A;padding:11px 12px;">
        <div style="font-size:11px;color:#94A3B8;">${isZh ? '结算币种' : 'Currency'}</div>
        <div style="font-size:14.5px;font-weight:700;color:#F8FAFC;margin-top:4px;">USD</div>
      </div>
    </div>

    <div style="border-radius:12px;border:1px solid rgba(56,189,248,0.35);background:linear-gradient(90deg,rgba(12,74,110,0.42),#0F172A);padding:12px 14px;">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
        <div>
          <div style="font-size:13.5px;font-weight:700;color:#7DD3FC;">${isZh ? '整店批量侵权扫描已完成' : 'Batch IP Radar Scan Complete'}</div>
          <div style="font-size:12px;color:#CBD5E1;margin-top:3px;">
            ${isZh ? '检出 2 款高危商标风险，22 款未命中高危词' : 'Flagged 2 infringing items · 22 items clear'}
          </div>
        </div>
        <div style="background:#2563EB;color:#FFF;font-size:12px;font-weight:600;padding:7px 13px;border-radius:8px;flex-shrink:0;">
          ${isZh ? '重新扫描' : 'Rescan'}
        </div>
      </div>
    </div>

    <div style="flex:1;border-radius:12px;border:1px solid #1E293B;background:#0F172A;padding:12px;display:flex;flex-direction:column;gap:9px;overflow:hidden;">
      <div style="display:flex;align-items:center;justify-content:space-between;">
        <span style="font-size:12.5px;font-weight:700;color:#E2E8F0;">${isZh ? '最新上架商品流 (24)' : 'Latest product drops (24)'}</span>
        <span style="font-size:11px;color:#94A3B8;">${isZh ? '全部 · 2 高危 · 22 安全' : 'All · 2 Danger · 22 Safe'}</span>
      </div>
      ${rows
        .map((r) => {
          const isDanger = r.status === 'danger';
          return `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;border-radius:10px;padding:9px 11px;border:1px solid ${
          isDanger ? 'rgba(244,63,94,0.42)' : 'rgba(16,185,129,0.32)'
        };background:${isDanger ? 'rgba(76,5,25,0.28)' : 'rgba(6,78,59,0.18)'};">
          <div style="min-width:0;flex:1;">
            <div style="font-size:13px;font-weight:600;color:#F8FAFC;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${r.title}</div>
            <div style="display:flex;align-items:center;gap:8px;margin-top:4px;font-size:11.5px;">
              <span style="color:#34D399;font-weight:600;" class="tabular-nums">${r.price}</span>
              <span style="color:#64748B;">·</span>
              <span style="color:#94A3B8;">${r.vendor}</span>
              ${
                isDanger
                  ? `<span style="background:rgba(244,63,94,0.24);border:1px solid rgba(244,63,94,0.42);color:#FDA4AF;padding:1px 7px;border-radius:5px;font-weight:700;">${r.term}</span>`
                  : `<span style="background:rgba(16,185,129,0.20);border:1px solid rgba(16,185,129,0.38);color:#6EE7B7;padding:1px 7px;border-radius:5px;font-weight:700;">${
                      isZh ? '安全' : 'SAFE'
                    }</span>`
              }
            </div>
          </div>
          <div style="display:flex;gap:6px;flex-shrink:0;">
            <span style="font-size:11px;font-weight:600;padding:5px 9px;border-radius:6px;border:1px solid rgba(244,63,94,0.38);background:rgba(244,63,94,0.14);color:#FDA4AF;">
              ${isZh ? '查侵权' : 'Radar'}
            </span>
            <span style="font-size:11px;font-weight:600;padding:5px 9px;border-radius:6px;border:1px solid rgba(56,189,248,0.38);background:rgba(56,189,248,0.14);color:#7DD3FC;">
              ${isZh ? '查货源' : 'Supply'}
            </span>
          </div>
        </div>`;
        })
        .join('')}
    </div>`;

  return renderBrowserShell({
    lang,
    url: 'https://northside-demo.myshopify.com/collections/all',
    storefrontHtml,
    drawerHtml: renderDrawerShell({ lang, activeTab: 'insights', bodyHtml }),
  });
}

// --- 4. Click-to-Play Video Poster (1280x720, EN & ZH) ---
function buildVideoPosterHtml(lang) {
  const isZh = lang === 'zh';
  return `<!doctype html>
<html lang="${isZh ? 'zh-Hans' : 'en'}">
<head>
<meta charset="utf-8" />
<style>
${BASE_STYLE}
.stage {
  width: 1280px;
  height: 720px;
  background: radial-gradient(circle at 22% 18%, #FFFFFF 0%, #F1F5F9 58%, #E2E8F0 100%);
  position: relative;
  overflow: hidden;
  padding: 44px 52px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.brand {
  display: flex;
  align-items: center;
  gap: 12px;
}
.brand span {
  font-size: 20px;
  font-weight: 700;
  color: #111827;
  letter-spacing: -0.02em;
}
.pill {
  padding: 7px 14px;
  border-radius: 999px;
  background: rgba(255,255,255,0.88);
  border: 1px solid #E2E8F0;
  font-size: 13.5px;
  font-weight: 600;
  color: #334155;
}
.cards-row {
  display: grid;
  grid-template-columns: 1.08fr 0.92fr;
  gap: 28px;
  align-items: center;
  flex: 1;
  padding: 24px 0;
}
.left-card {
  background: #FFFFFF;
  border: 1px solid #E2E8F0;
  border-radius: 20px;
  padding: 26px;
  box-shadow: 0 24px 50px -24px rgba(15,23,42,0.16);
}
.right-card {
  background: #0B1120;
  border: 1px solid #1E293B;
  border-radius: 20px;
  padding: 24px;
  color: #F8FAFC;
  box-shadow: 0 28px 56px -22px rgba(15,23,42,0.34);
}
.bottom-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  color: #52525B;
}
.step-pills {
  display: flex;
  gap: 10px;
}
.step-pill {
  padding: 7px 14px;
  border-radius: 10px;
  background: rgba(255,255,255,0.9);
  border: 1px solid #E2E8F0;
  font-size: 13px;
  font-weight: 600;
  color: #111827;
}
</style>
</head>
<body>
<div class="stage">
  <div class="top-bar">
    <div class="brand">
      ${iconDataUri ? `<img src="${iconDataUri}" width="36" height="36" style="border-radius:9px;" />` : ''}
      <span>DropGuard</span>
    </div>
    <div class="pill">${isZh ? 'Chrome 扩展 v1.0.7 · 30 秒实机演示' : 'Chrome Extension v1.0.7 · 30s Walkthrough'}</div>
  </div>

  <div class="cards-row">
    <div class="left-card">
      <div style="font-size:13px;font-weight:600;color:#2563EB;">${isZh ? '选品上架前快速核验' : 'Pre-listing workflow'}</div>
      <div style="font-size:28px;font-weight:700;color:#111827;letter-spacing:-0.025em;line-height:1.18;margin-top:8px;">
        ${isZh ? '商标排查、1688 算账与整店扫描一次完成' : 'Trademark radar, 1688 margins & batch scan'}
      </div>
      <div style="margin-top:20px;display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        <div style="border-radius:12px;background:#FEF2F2;border:1px solid #FECACA;padding:14px;">
          <div style="font-size:12px;font-weight:700;color:#DC2626;">${isZh ? '变体拼写预警' : 'Fuzzy IP Match'}</div>
          <div style="font-size:18px;font-weight:700;color:#111827;margin-top:4px;">Kucci → Gucci</div>
          <div style="font-size:12px;color:#52525B;margin-top:2px;">95/100 · Extreme</div>
        </div>
        <div style="border-radius:12px;background:#ECFDF5;border:1px solid #A7F3D0;padding:14px;">
          <div style="font-size:12px;font-weight:700;color:#047857;">${isZh ? '保本广告出价' : 'Break-even CPA'}</div>
          <div style="font-size:18px;font-weight:700;color:#111827;margin-top:4px;" class="tabular-nums">$16.89</div>
          <div style="font-size:12px;color:#52525B;margin-top:2px;">2.37x ROAS · 65%</div>
        </div>
      </div>
    </div>

    <div class="right-card">
      <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:14px;border-bottom:1px solid #1E293B;">
        <span style="font-size:14px;font-weight:700;color:#F8FAFC;">${isZh ? '实时扫描结果示例' : 'Live scan preview'}</span>
        <span style="font-size:11.5px;font-weight:700;color:#6EE7B7;background:rgba(16,185,129,0.16);border:1px solid rgba(16,185,129,0.35);padding:3px 9px;border-radius:999px;">Free Mode</span>
      </div>
      <div style="margin-top:16px;display:flex;flex-direction:column;gap:11px;">
        <div style="display:flex;align-items:center;justify-content:space-between;border-radius:11px;padding:12px 14px;background:rgba(136,19,55,0.32);border:1px solid rgba(244,63,94,0.42);">
          <div>
            <div style="font-size:14px;font-weight:700;color:#FFF;">Kucci Monogram Bag</div>
            <div style="font-size:12px;color:#FDA4AF;margin-top:2px;">Guccio Gucci S.p.A. · 94%</div>
          </div>
          <span style="font-size:12px;font-weight:800;color:#FDA4AF;">DANGER</span>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;border-radius:11px;padding:12px 14px;background:rgba(6,78,59,0.28);border:1px solid rgba(16,185,129,0.35);">
          <div>
            <div style="font-size:14px;font-weight:700;color:#FFF;">Wireless Car Charger</div>
            <div style="font-size:12px;color:#6EE7B7;margin-top:2px;">$7.20–$11.20 ex-works · $16.89 CPA</div>
          </div>
          <span style="font-size:12px;font-weight:800;color:#6EE7B7;">SAFE</span>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;border-radius:11px;padding:12px 14px;background:#0F172A;border:1px solid #1E293B;">
          <div>
            <div style="font-size:14px;font-weight:700;color:#FFF;">${isZh ? 'Shopify 全店批量排查' : 'Shopify Catalog Batch Scan'}</div>
            <div style="font-size:12px;color:#94A3B8;margin-top:2px;">${isZh ? 'Dawn 主题 · 30+ 商品一键体检' : 'Dawn Theme · 30+ items screened in 1 click'}</div>
          </div>
          <span style="font-size:12px;font-weight:700;color:#7DD3FC;">30+</span>
        </div>
      </div>
    </div>
  </div>

  <div class="bottom-strip">
    <div class="step-pills">
      <span class="step-pill">100,000+ USPTO &amp; TRO</span>
      <span class="step-pill">${isZh ? '19 种币种 1688 利润模型' : '19 Currencies · 1688 Margin'}</span>
      <span class="step-pill">${isZh ? '整店 30+ 批量扫店' : '30+ Catalog Batch Scan'}</span>
    </div>
  </div>
</div>
</body>
</html>`;
}

// --- 5. Light-Mode Open Graph Image (1200x630) ---
function buildOgHtml() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
${BASE_STYLE}
.og-canvas {
  width: 1200px;
  height: 630px;
  background: #F5F5F7;
  padding: 40px;
  display: flex;
  align-items: stretch;
  justify-content: center;
}
.og-card {
  width: 100%;
  height: 100%;
  background: #FFFFFF;
  border: 1px solid #E5E7EB;
  border-radius: 24px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.og-top {
  padding: 48px 56px 32px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  flex: 1;
}
.brand-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.brand-left {
  display: flex;
  align-items: center;
  gap: 14px;
}
.brand-name {
  font-size: 24px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: #111827;
}
.ver-pill {
  padding: 6px 14px;
  border-radius: 999px;
  background: #F5F5F7;
  border: 1px solid #E5E7EB;
  font-size: 14px;
  font-weight: 500;
  color: #52525B;
}
.hero-copy {
  max-width: 920px;
}
h1 {
  font-size: 50px;
  font-weight: 600;
  line-height: 1.1;
  letter-spacing: -0.035em;
  color: #111827;
}
.sub {
  margin-top: 20px;
  font-size: 22px;
  line-height: 1.45;
  color: #52525B;
  max-width: 820px;
}
.metric-strip {
  background: #F5F5F7;
  border-top: 1px solid #E5E7EB;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
}
.metric-cell {
  padding: 26px 36px;
}
.metric-cell + .metric-cell {
  border-left: 1px solid #E5E7EB;
}
.m-title {
  font-size: 19px;
  font-weight: 600;
  color: #111827;
  letter-spacing: -0.015em;
}
.m-desc {
  margin-top: 6px;
  font-size: 14px;
  color: #52525B;
}
</style>
</head>
<body>
<div class="og-canvas">
  <div class="og-card">
    <div class="og-top">
      <div class="brand-row">
        <div class="brand-left">
          ${iconDataUri ? `<img src="${iconDataUri}" width="48" height="48" style="border-radius:11px;" alt="DropGuard" />` : ''}
          <span class="brand-name">DropGuard</span>
        </div>
        <span class="ver-pill">v1.0.7 · Free Workbench</span>
      </div>
      <div class="hero-copy">
        <h1>Free Trademark &amp; TRO Checker + 1688 Margin Workbench</h1>
        <p class="sub">Screen 100,000+ USPTO &amp; TRO records before you list and model factory unit economics across 19 currencies.</p>
      </div>
      <div style="font-size:15px;font-weight:500;color:#2563EB;">dropguard.pages.dev</div>
    </div>
    <div class="metric-strip">
      <div class="metric-cell">
        <div class="m-title">100,000+ USPTO &amp; TRO Records</div>
        <div class="m-desc">Pre-listing trademark &amp; alias screening</div>
      </div>
      <div class="metric-cell">
        <div class="m-title">19 Currencies · 1688 Margin</div>
        <div class="m-desc">Ex-works cost bracket &amp; breakeven CPA</div>
      </div>
      <div class="metric-cell">
        <div class="m-title">Free Chrome Extension v1.0.7</div>
        <div class="m-desc">Live Shopify catalog &amp; IP clearance</div>
      </div>
    </div>
  </div>
</div>
</body>
</html>`;
}

const JOBS = [
  { file: 'ext-radar-en.png', width: 1280, height: 800, variant: 'radar', html: () => buildRadarHtml('en') },
  { file: 'ext-sourcing-en.png', width: 1280, height: 800, variant: 'sourcing', html: () => buildSourcingHtml('en') },
  { file: 'ext-insights-en.png', width: 1280, height: 800, variant: 'insights', html: () => buildInsightsHtml('en') },
  { file: 'ext-radar-zh.png', width: 1280, height: 800, variant: 'radar', html: () => buildRadarHtml('zh') },
  { file: 'ext-sourcing-zh.png', width: 1280, height: 800, variant: 'sourcing', html: () => buildSourcingHtml('zh') },
  { file: 'ext-insights-zh.png', width: 1280, height: 800, variant: 'insights', html: () => buildInsightsHtml('zh') },
  { file: 'video-poster-en.png', width: 1280, height: 720, variant: 'insights', html: () => buildVideoPosterHtml('en') },
  { file: 'video-poster-zh.png', width: 1280, height: 720, variant: 'insights', html: () => buildVideoPosterHtml('zh') },
  { file: 'og-image.png', width: 1200, height: 630, variant: 'og', html: () => buildOgHtml() },
];

async function main() {
  const chromePath = findChromeExecutable();
  let puppeteerMod = null;
  if (chromePath) {
    try {
      puppeteerMod = await import('puppeteer-core');
    } catch {
      puppeteerMod = null;
    }
  }

  if (chromePath && puppeteerMod?.default) {
    const browser = await puppeteerMod.default.launch({
      executablePath: chromePath,
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
    });
    try {
      const page = await browser.newPage();
      for (const job of JOBS) {
        await page.setViewport({ width: job.width, height: job.height, deviceScaleFactor: 1 });
        await page.setContent(job.html(), { waitUntil: 'load' });
        const outPath = path.join(ASSETS_DIR, job.file);
        await page.screenshot({ path: outPath, type: 'png' });
        console.log(`[assets] rendered ${job.file} (${job.width}x${job.height}) via Chrome`);
      }
    } finally {
      await browser.close();
    }
    return;
  }

  console.warn('[assets] Chrome or puppeteer-core unavailable; writing deterministic fallback PNGs.');
  for (const job of JOBS) {
    const outPath = path.join(ASSETS_DIR, job.file);
    writeFallbackPng(outPath, job.width, job.height, job.variant);
    console.log(`[assets] wrote fallback ${job.file} (${job.width}x${job.height})`);
  }
}

main().catch((err) => {
  console.error('[assets] failed:', err);
  process.exit(1);
});
