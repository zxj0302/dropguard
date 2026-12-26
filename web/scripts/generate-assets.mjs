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

// Preserve extension icon in both /icon_128x128.png and /assets/icon_128x128.png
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

  // Studio backdrop #F5F5F7
  fillRect(0, 0, width, height, 245, 245, 247);

  if (variant === 'og') {
    // White main card with 1px #E5E7EB border
    fillRect(48, 48, width - 96, height - 96, 229, 231, 235);
    fillRect(49, 49, width - 98, height - 98, 255, 255, 255);
    // Cobalt brand square
    fillRect(96, 96, 48, 48, 37, 99, 235);
    // Headline & subtitle blocks (#111827 & #52525B)
    fillRect(96, 184, 740, 32, 17, 24, 39);
    fillRect(96, 232, 540, 32, 17, 24, 39);
    fillRect(96, 296, 620, 16, 82, 82, 91);
    // Bottom metric strip
    fillRect(49, height - 188, width - 98, 1, 229, 231, 235);
    fillRect(49, height - 187, width - 98, 138, 245, 245, 247);
    fillRect(96, height - 140, 260, 18, 17, 24, 39);
    fillRect(460, height - 140, 260, 18, 17, 24, 39);
    fillRect(824, height - 140, 260, 18, 17, 24, 39);
  } else {
    // Browser window (#FFFFFF + 1px #E5E7EB)
    fillRect(36, 36, width - 72, height - 72, 229, 231, 235);
    fillRect(37, 37, width - 74, height - 74, 255, 255, 255);
    // Top bar
    fillRect(37, 37, width - 74, 44, 250, 250, 250);
    fillRect(37, 81, width - 74, 1, 229, 231, 235);
    // Drawer container on right
    fillRect(width - 520, 100, 448, height - 156, 15, 23, 42);
    // Accent strip inside drawer
    const accent =
      variant === 'radar'
        ? [225, 29, 72]
        : variant === 'sourcing'
        ? [16, 185, 129]
        : [37, 99, 235];
    fillRect(width - 500, 220, 408, 92, accent[0], accent[1], accent[2]);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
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
// Clean HTML Templates for v1.0.7 Extension Previews (1280x800) & OG (1200x630)
// ---------------------------------------------------------------------------
const BASE_STYLE = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 100%;
    height: 100%;
    font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif;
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
  padding: 28px;
  background: #F5F5F7;
  display: flex;
  align-items: center;
  justify-content: center;
}
.browser {
  width: 100%;
  height: 100%;
  background: #FFFFFF;
  border: 1px solid #E5E7EB;
  border-radius: 18px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 12px 32px -12px rgba(17, 24, 39, 0.08);
}
.browser-bar {
  height: 44px;
  background: #FAFAFA;
  border-bottom: 1px solid #E5E7EB;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  flex-shrink: 0;
}
.dots { display: flex; gap: 7px; align-items: center; }
.dot { width: 10px; height: 10px; border-radius: 999px; background: #E5E7EB; border: 1px solid #D1D5DB; }
.url-pill {
  width: 480px;
  height: 28px;
  background: #FFFFFF;
  border: 1px solid #E5E7EB;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 11px;
  color: #52525B;
}
.toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}
.ext-toolbar-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 8px;
  border: 1px solid #E5E7EB;
  background: #FFFFFF;
  font-size: 11px;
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
  padding: 28px 32px;
  background: #FFFFFF;
  overflow: hidden;
}
.drawer-dock {
  width: 492px;
  padding: 18px 20px 18px 8px;
  display: flex;
  align-items: stretch;
  justify-content: flex-end;
  background: linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(245,245,247,0.65) 18%);
}
.drawer {
  width: 460px;
  height: 100%;
  border-radius: 16px;
  border: 1px solid #1E293B;
  background: #0B1120;
  color: #F8FAFC;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 20px 44px -14px rgba(17, 24, 39, 0.28);
}
.d-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: #0F172A;
  border-bottom: 1px solid #1E293B;
}
.d-brand { display: flex; align-items: center; gap: 9px; }
.d-logo {
  width: 28px; height: 28px; border-radius: 8px;
  background: linear-gradient(135deg, #0EA5E9, #2563EB);
  display: flex; align-items: center; justify-content: center;
  overflow: hidden;
}
.d-logo img { width: 22px; height: 22px; object-fit: contain; }
.d-title-row { display: flex; align-items: center; gap: 6px; }
.d-title { font-size: 12px; font-weight: 800; color: #FFFFFF; letter-spacing: 0.01em; }
.d-ver {
  font-size: 9px; font-weight: 700; color: #94A3B8;
  background: #1E293B; border: 1px solid #334155;
  border-radius: 4px; padding: 1px 5px;
}
.d-sub { font-size: 10px; color: #94A3B8; margin-top: 1px; }
.d-actions { display: flex; align-items: center; gap: 6px; }
.pill-free {
  display: flex; align-items: center; gap: 4px;
  padding: 3px 9px; border-radius: 999px;
  font-size: 10px; font-weight: 700;
  color: #6EE7B7; background: rgba(16, 185, 129, 0.12);
  border: 1px solid rgba(16, 185, 129, 0.35);
}
.pill-lang {
  padding: 3px 8px; border-radius: 6px;
  font-size: 10px; font-weight: 700;
  color: #E2E8F0; background: #1E293B;
  border: 1px solid #334155;
}
.d-close {
  width: 24px; height: 24px; border-radius: 6px;
  display: flex; align-items: center; justify-content: center;
  color: #94A3B8; font-size: 14px;
}
.d-tabs {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px;
  padding: 5px; background: #0F172A; border-bottom: 1px solid #1E293B;
}
.d-tab {
  display: flex; align-items: center; justify-content: center; gap: 6px;
  padding: 7px 6px; border-radius: 8px; font-size: 11px; font-weight: 600;
  color: #94A3B8;
}
.d-tab.active {
  background: #1E293B; color: #FFFFFF;
  box-shadow: inset 0 0 0 1px #334155;
}
.d-body {
  flex: 1; padding: 14px 16px; display: flex; flex-direction: column; gap: 12px; overflow: hidden;
}
.d-footer {
  display: flex; align-items: center; justify-content: space-between;
  padding: 8px 16px; background: #0F172A; border-top: 1px solid #1E293B;
  font-size: 10px; color: #94A3B8;
}
.dot-green { width: 6px; height: 6px; border-radius: 999px; background: #34D399; display: inline-block; }
</style>
</head>
<body>
<div class="studio">
  <div class="browser">
    <div class="browser-bar">
      <div class="dots"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div>
      <div class="url-pill">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#6B7280" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
        <span>${url}</span>
      </div>
      <div class="toolbar-right">
        <div class="ext-toolbar-btn">
          ${iconDataUri ? `<img src="${iconDataUri}" width="14" height="14" style="border-radius:3px" />` : ''}
          <span>DropGuard v1.0.7</span>
        </div>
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
  const subtitle = isZh ? '商标 TRO 侵权排查与 1688 利润测算' : 'Trademark & TRO Radar • 1688 Margin';
  const freeLabel = isZh ? '免费开放' : 'Free';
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
        { id: 'sourcing', label: 'Supply Sourcing', color: '#34D399' },
      ];
  const devLabel = isZh ? '设备: dg-8a3f9c12...' : 'Dev: dg-8a3f9c12...';
  const freeEdition = isZh ? '免费版' : 'Free Edition';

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
        <span class="pill-free">⚡ ${freeLabel}</span>
        <span class="pill-lang">${langToggle}</span>
        <span class="d-close">×</span>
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
      <div style="display:flex;align-items:center;gap:6px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">
        <span class="dot-green"></span>
        <span>${devLabel}</span>
      </div>
      <div style="font-weight:600;color:#34D399;">✦ ${freeEdition}</div>
    </div>
  </div>`;
}

// --- 1. IP Radar Screenshot (EN & ZH) ---
function buildRadarHtml(lang) {
  const isZh = lang === 'zh';
  const storefrontHtml = `
    <div style="display:flex;flex-direction:column;height:100%;justify-content:space-between;">
      <div>
        <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:16px;border-bottom:1px solid #E5E7EB;">
          <span style="font-size:14px;font-weight:700;letter-spacing:-0.02em;color:#111827;">ATELIER CRAFT</span>
          <div style="display:flex;gap:18px;font-size:11px;color:#52525B;">
            <span>New Arrivals</span><span>Bags</span><span>Accessories</span>
          </div>
        </div>
        <div style="font-size:11px;color:#71717A;margin-top:16px;">Home / Bags / Crossbody</div>
        <div style="margin-top:16px;background:#F5F5F7;border:1px solid #E5E7EB;border-radius:14px;height:250px;display:flex;align-items:center;justify-content:center;position:relative;">
          <svg width="132" height="132" viewBox="0 0 120 120" fill="none">
            <path d="M40 44V34C40 22.954 48.954 14 60 14C71.046 14 80 22.954 80 34V44" stroke="#374151" stroke-width="4" stroke-linecap="round"/>
            <rect x="24" y="42" width="72" height="58" rx="10" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
            <path d="M24 58H96" stroke="#E5E7EB" stroke-width="2"/>
            <rect x="53" y="54" width="14" height="10" rx="2" fill="#111827"/>
          </svg>
          <span style="position:absolute;top:12px;left:12px;background:#DC2626;color:#FFF;font-size:10px;font-weight:700;padding:4px 9px;border-radius:6px;">
            ${isZh ? 'DropGuard：高危商标词命中' : 'DropGuard: High IP Risk Detected'}
          </span>
        </div>
        <div style="margin-top:18px;">
          <div style="font-size:11px;font-weight:600;color:#52525B;text-transform:uppercase;letter-spacing:0.04em;">Atelier Craft</div>
          <h2 style="font-size:20px;font-weight:600;color:#111827;margin-top:4px;line-height:1.25;">Kucci Monogram Leather Crossbody Bag</h2>
          <div style="font-size:17px;font-weight:600;color:#111827;margin-top:8px;" class="tabular-nums">$89.00 USD</div>
          <p style="font-size:12px;color:#52525B;margin-top:8px;line-height:1.5;">
            Structured quilted leather silhouette with gold-tone hardware clasp and adjustable shoulder strap.
          </p>
        </div>
      </div>
      <div style="display:flex;gap:10px;padding-top:12px;">
        <div style="flex:1;height:40px;border-radius:10px;background:#111827;color:#FFF;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600;">Add to Cart</div>
        <div style="width:120px;height:40px;border-radius:10px;border:1px solid #E5E7EB;color:#111827;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:500;">Save Item</div>
      </div>
    </div>`;

  const bodyHtml = `
    <div>
      <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#94A3B8;margin-bottom:6px;">
        ${isZh ? '待排查商品标题' : 'PRODUCT TITLE TO SCAN'}
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;background:#0F172A;border:1px solid #1E293B;border-radius:11px;padding:6px 6px 6px 12px;">
        <span style="font-size:11.5px;color:#F8FAFC;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Kucci Monogram Leather Crossbody Bag</span>
        <span style="background:linear-gradient(90deg,#0EA5E9,#2563EB);color:#FFF;font-size:11px;font-weight:600;padding:6px 11px;border-radius:8px;flex-shrink:0;">
          ${isZh ? '排查侵权' : 'Scan IP'}
        </span>
      </div>
    </div>

    <div style="border-radius:14px;border:1px solid rgba(244,63,94,0.45);background:linear-gradient(135deg,rgba(136,19,55,0.35),rgba(15,23,42,0.96));padding:14px;">
      <div style="display:flex;align-items:center;justify-content:space-between;">
        <div style="display:flex;align-items:center;gap:11px;">
          <div style="width:42px;height:42px;border-radius:12px;background:#E11D48;display:flex;align-items:center;justify-content:center;color:#FFF;font-size:18px;font-weight:800;">!</div>
          <div>
            <div style="font-size:13px;font-weight:800;color:#FB7185;">
              ${isZh ? '极高侵权风险 (DANGER)' : 'CRITICAL RISK'}
            </div>
            <div style="font-size:11px;color:#94A3B8;margin-top:2px;" class="tabular-nums">
              ${isZh ? '侵权威胁指数: 95 / 100' : 'Threat Index: 95 / 100'}
            </div>
          </div>
        </div>
        <div style="position:relative;width:50px;height:50px;display:flex;align-items:center;justify-content:center;">
          <svg width="50" height="50" viewBox="0 0 36 36" style="transform:rotate(-90deg);">
            <circle cx="18" cy="18" r="15.9" fill="none" stroke="#1E293B" stroke-width="3.5"/>
            <circle cx="18" cy="18" r="15.9" fill="none" stroke="#F43F5E" stroke-width="3.5" stroke-dasharray="95 100" stroke-linecap="round"/>
          </svg>
          <span style="position:absolute;font-size:11px;font-weight:800;color:#FFF;" class="tabular-nums">95</span>
        </div>
      </div>
      <p style="margin-top:10px;font-size:11px;line-height:1.5;color:#CBD5E1;">
        ${
          isZh
            ? '检出高危侵权风险！命中 1 个已注册商标实体。刊登或投放该商品存在支付冻结及美国联邦法院 TRO 诉讼风险。'
            : 'Critical IP infringement risk! Matched 1 registered trademark entity from USPTO & TRO database. Listing carries TRO asset freeze risk.'
        }
      </p>
    </div>

    <div>
      <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#94A3B8;margin-bottom:8px;">
        ${isZh ? '命中侵权品牌与外观专利列表 (1)' : 'DETECTED TRADEMARK & PATENT ENTITIES (1)'}
      </div>
      <div style="border-radius:12px;border:1px solid #1E293B;background:#0F172A;padding:12px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
          <div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span style="font-size:12.5px;font-weight:700;color:#F8FAFC;">Gucci</span>
              <span style="font-size:9px;font-weight:800;color:#FDA4AF;background:rgba(244,63,94,0.18);border:1px solid rgba(244,63,94,0.35);padding:2px 6px;border-radius:4px;">
                ${isZh ? '极高危（高频跨国 TRO 诉讼打击目标）' : 'EXTREME (High-Frequency TRO Target)'}
              </span>
            </div>
            <div style="font-size:10px;color:#94A3B8;margin-top:4px;">
              Guccio Gucci S.p.A. • ${isZh ? '奢侈品与时尚箱包' : 'Luxury & Fashion'}
            </div>
          </div>
          <div style="text-align:right;flex-shrink:0;">
            <div style="font-size:12px;font-weight:700;color:#22D3EE;font-family:ui-monospace,monospace;" class="tabular-nums">94%</div>
            <div style="font-size:9px;color:#94A3B8;">${isZh ? '匹配相似度' : 'Similarity'}</div>
          </div>
        </div>
        <p style="margin-top:8px;font-size:11px;line-height:1.5;color:#CBD5E1;">
          ${
            isZh
              ? '语义近似与变形拼写命中（"kucci" → "Gucci"）。高频跨国 TRO 维权目标，常见原告代理律所包括 GBC。'
              : 'Fuzzy phonetic/typographic match ("kucci" → "Gucci"). High-frequency TRO plaintiff commonly enforced by GBC.'
          }
        </p>
      </div>
    </div>

    <div style="margin-top:auto;border-radius:10px;border:1px solid #1E293B;background:rgba(15,23,42,0.6);padding:9px 11px;font-size:10px;color:#94A3B8;">
      ${
        isZh
          ? '提示：信息仅供参考（非法律意见），上架前请向供应商核实品牌授权文件。'
          : 'Note: Pre-listing screening reference only (Not Legal Advice). Verify licensing before listing.'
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
        <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:16px;border-bottom:1px solid #E5E7EB;">
          <span style="font-size:14px;font-weight:700;letter-spacing:-0.02em;color:#111827;">VOLT DRIVE LAB</span>
          <div style="display:flex;gap:18px;font-size:11px;color:#52525B;">
            <span>Car Mounts</span><span>Chargers</span><span>Bundles</span>
          </div>
        </div>
        <div style="font-size:11px;color:#71717A;margin-top:16px;">Home / Auto Accessories / Wireless Chargers</div>
        <div style="margin-top:16px;background:#F5F5F7;border:1px solid #E5E7EB;border-radius:14px;height:250px;display:flex;align-items:center;justify-content:center;position:relative;">
          <svg width="132" height="132" viewBox="0 0 120 120" fill="none">
            <circle cx="60" cy="52" r="32" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
            <circle cx="60" cy="52" r="19" stroke="#2563EB" stroke-width="3" stroke-dasharray="6 4"/>
            <path d="M57 42L51 54H60L57 64L69 50H60L63 42H57Z" fill="#111827"/>
            <path d="M60 84V104M46 104H74" stroke="#374151" stroke-width="4" stroke-linecap="round"/>
          </svg>
          <span style="position:absolute;top:12px;left:12px;background:#047857;color:#FFF;font-size:10px;font-weight:700;padding:4px 9px;border-radius:6px;">
            ${isZh ? '✓ 商标排查安全 (SAFE)' : '✓ IP Status: SAFE'}
          </span>
        </div>
        <div style="margin-top:18px;">
          <div style="font-size:11px;font-weight:600;color:#52525B;text-transform:uppercase;letter-spacing:0.04em;">Volt Drive Lab</div>
          <h2 style="font-size:20px;font-weight:600;color:#111827;margin-top:4px;line-height:1.25;">Wireless Magnetic Car Charger</h2>
          <div style="font-size:17px;font-weight:600;color:#111827;margin-top:8px;" class="tabular-nums">$39.99 USD</div>
          <p style="font-size:12px;color:#52525B;margin-top:8px;line-height:1.5;">
            15W Qi magnetic air-vent car charger mount with 360-degree swivel ball joint and USB-C fast charging cable.
          </p>
        </div>
      </div>
      <div style="display:flex;gap:10px;padding-top:12px;">
        <div style="flex:1;height:40px;border-radius:10px;background:#111827;color:#FFF;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600;">Add to Cart</div>
        <div style="width:120px;height:40px;border-radius:10px;border:1px solid #E5E7EB;color:#111827;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:500;">Reviews</div>
      </div>
    </div>`;

  const bodyHtml = `
    <div style="border-radius:12px;border:1px solid #1E293B;background:#0F172A;padding:11px;">
      <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#94A3B8;margin-bottom:4px;">
        ${isZh ? '商品标题（用于货源反查）' : 'PRODUCT TITLE FOR SOURCING'}
      </div>
      <div style="background:#020617;border:1px solid #1E293B;border-radius:9px;padding:7px 10px;font-size:11.5px;color:#F8FAFC;margin-bottom:9px;">
        Wireless Magnetic Car Charger
      </div>
      <div style="display:flex;align-items:flex-end;gap:10px;">
        <div style="flex:1;">
          <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#94A3B8;margin-bottom:4px;">
            ${isZh ? '独立站售价' : 'RETAIL PRICE'}
          </div>
          <div style="background:#020617;border:1px solid #1E293B;border-radius:9px;padding:7px 10px;display:flex;align-items:center;gap:8px;font-size:11.5px;">
            <span style="color:#94A3B8;font-size:10px;">USD</span>
            <span style="color:#F8FAFC;font-weight:600;" class="tabular-nums">39.99</span>
          </div>
        </div>
        <div style="height:33px;padding:0 13px;border-radius:9px;background:linear-gradient(90deg,#10B981,#0D9488);color:#FFF;font-size:11px;font-weight:600;display:flex;align-items:center;">
          ${isZh ? '供应链反查' : 'Source & Margins'}
        </div>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;">
      <div style="border-radius:11px;border:1px solid #1E293B;background:#0F172A;padding:10px;">
        <div style="font-size:10px;color:#94A3B8;">${isZh ? '预估源头出厂成本 (18%-28%)' : 'Factory Ex-Works (18%-28%)'}</div>
        <div style="font-size:15px;font-weight:800;color:#67E8F9;margin-top:5px;" class="tabular-nums">$7.20 - $11.20</div>
        <div style="font-size:9.5px;color:#94A3B8;margin-top:2px;">${isZh ? '约占售价的 18%-28%' : '~18%-28% of Retail'}</div>
      </div>
      <div style="border-radius:11px;border:1px solid #1E293B;background:#0F172A;padding:10px;">
        <div style="font-size:10px;color:#94A3B8;">${isZh ? 'Meta/TikTok 广告保本 CPA' : 'Breakeven Ad CPA Limit'}</div>
        <div style="font-size:15px;font-weight:800;color:#34D399;margin-top:5px;" class="tabular-nums">$16.89</div>
        <div style="font-size:9.5px;color:#94A3B8;margin-top:2px;" class="tabular-nums">${isZh ? '保本 ROAS: 2.37x' : 'Breakeven ROAS: 2.37x'}</div>
      </div>
    </div>

    <div style="border-radius:11px;border:1px solid #1E293B;background:rgba(15,23,42,0.7);padding:11px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:7px;font-size:11.5px;">
        <span style="font-weight:600;color:#E2E8F0;">${isZh ? '单件毛利空间' : 'Gross Margin Space'}</span>
        <span style="font-weight:700;color:#34D399;font-family:ui-monospace,monospace;" class="tabular-nums">$25.99 (65.0%)</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:5px;font-size:10.5px;color:#94A3B8;">
        <div style="display:flex;justify-content:space-between;">
          <span>${isZh ? '独立站售价' : 'Retail Price'}</span>
          <span style="color:#E2E8F0;font-family:ui-monospace,monospace;" class="tabular-nums">$39.99</span>
        </div>
        <div style="display:flex;justify-content:space-between;">
          <span>${isZh ? '预估跨境小包/空运物流费' : 'Est. International Shipping'}</span>
          <span style="color:#E2E8F0;font-family:ui-monospace,monospace;" class="tabular-nums">$4.80</span>
        </div>
        <div style="display:flex;justify-content:space-between;">
          <span>${isZh ? '常规发货时效' : 'Typical Dispatch SLA'}</span>
          <span style="color:#67E8F9;font-family:ui-monospace,monospace;">24-48h</span>
        </div>
      </div>
    </div>

    <div>
      <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#94A3B8;margin-bottom:7px;">
        ${isZh ? '货源一键直达反查' : 'DIRECT FACTORY SOURCING DEEP LINKS'}
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;">
        <div style="display:flex;align-items:center;justify-content:space-between;border-radius:10px;border:1px solid rgba(245,158,11,0.35);background:rgba(245,158,11,0.12);padding:8px 10px;font-size:11px;font-weight:600;color:#FCD34D;">
          <span>1688 ${isZh ? '原厂批发' : '(Factory Direct)'}</span><span>↗</span>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;border-radius:10px;border:1px solid rgba(244,63,94,0.35);background:rgba(244,63,94,0.12);padding:8px 10px;font-size:11px;font-weight:600;color:#FDA4AF;">
          <span>${isZh ? '速卖通一件代发' : 'AliExpress'}</span><span>↗</span>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;border-radius:10px;border:1px solid rgba(249,115,22,0.35);background:rgba(249,115,22,0.12);padding:8px 10px;font-size:11px;font-weight:600;color:#FDBA74;">
          <span>${isZh ? '淘宝同款搜索' : 'Taobao Search'}</span><span>↗</span>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;border-radius:10px;border:1px solid rgba(59,130,246,0.35);background:rgba(59,130,246,0.12);padding:8px 10px;font-size:11px;font-weight:600;color:#93C5FD;">
          <span>${isZh ? 'Google Lens 图搜' : 'Google Lens'}</span><span>↗</span>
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
      title: 'Kucci Monogram Leather Tote',
      price: '$89.00',
      badge: '🚨 IP: Gucci',
      badgeBg: '#E11D48',
    },
    {
      title: 'Wireless Magnetic Car Charger',
      price: '$39.99',
      badge: '✓ Safe',
      badgeBg: '#10B981',
    },
    {
      title: 'Disney Mickey Silicone Case',
      price: '$24.99',
      badge: '🚨 IP: Disney',
      badgeBg: '#E11D48',
    },
    {
      title: 'Ergonomic Memory Foam Pillow',
      price: '$49.00',
      badge: '✓ Safe',
      badgeBg: '#10B981',
    },
  ];

  const storefrontHtml = `
    <div style="display:flex;flex-direction:column;height:100%;">
      <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:14px;border-bottom:1px solid #E5E7EB;">
        <span style="font-size:14px;font-weight:700;letter-spacing:-0.02em;color:#111827;">NORTHSIDE GOODS</span>
        <div style="display:flex;gap:16px;font-size:11px;color:#52525B;">
          <span>Catalog</span><span>Best Sellers</span><span>Track Order</span>
        </div>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin:16px 0 14px;">
        <div>
          <h2 style="font-size:18px;font-weight:600;color:#111827;">All Products</h2>
          <div style="font-size:11px;color:#52525B;margin-top:2px;">24 items · Dawn Theme · USD</div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;flex:1;">
        ${cards
          .map(
            (c) => `
          <div style="border:1px solid #E5E7EB;border-radius:12px;overflow:hidden;background:#FFFFFF;display:flex;flex-direction:column;">
            <div style="flex:1;background:#F5F5F7;position:relative;display:flex;align-items:center;justify-content:center;min-height:145px;">
              <div style="width:54px;height:54px;border-radius:12px;background:#FFFFFF;border:1px solid #E5E7EB;display:flex;align-items:center;justify-content:center;color:#9CA3AF;font-size:11px;font-weight:600;">SKU</div>
              <div style="position:absolute;top:8px;left:8px;background:${c.badgeBg};color:#FFFFFF;font-size:10px;font-weight:700;padding:3px 8px;border-radius:6px;box-shadow:0 2px 6px rgba(0,0,0,0.2);">
                ${c.badge}
              </div>
            </div>
            <div style="padding:10px 12px;">
              <div style="font-size:12px;font-weight:600;color:#111827;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${c.title}</div>
              <div style="font-size:11.5px;color:#52525B;margin-top:2px;" class="tabular-nums">${c.price} USD</div>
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
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
      <div style="border-radius:10px;border:1px solid #1E293B;background:#0F172A;padding:9px;">
        <div style="font-size:10px;color:#94A3B8;">${isZh ? '当前模板' : 'Active Theme'}</div>
        <div style="font-size:12px;font-weight:700;color:#F8FAFC;margin-top:4px;">Dawn</div>
      </div>
      <div style="border-radius:10px;border:1px solid #1E293B;background:#0F172A;padding:9px;">
        <div style="font-size:10px;color:#94A3B8;">${isZh ? '在售商品估算' : 'Catalog Items'}</div>
        <div style="font-size:12px;font-weight:700;color:#F8FAFC;margin-top:4px;" class="tabular-nums">${isZh ? '约 24 款在售' : '~24 Listed'}</div>
      </div>
      <div style="border-radius:10px;border:1px solid #1E293B;background:#0F172A;padding:9px;">
        <div style="font-size:10px;color:#94A3B8;">${isZh ? '结算币种' : 'Currency'}</div>
        <div style="font-size:12px;font-weight:700;color:#F8FAFC;margin-top:4px;">USD</div>
      </div>
    </div>

    <div style="border-radius:11px;border:1px solid rgba(6,182,212,0.35);background:linear-gradient(90deg,rgba(8,51,68,0.45),#0F172A);padding:10px 11px;">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <div>
          <div style="font-size:11.5px;font-weight:700;color:#67E8F9;">⚡ ${isZh ? '一键全店/全分类侵权排查' : 'Batch IP Radar Scan'}</div>
          <div style="font-size:10px;color:#94A3B8;margin-top:2px;">
            ${isZh ? '排查完成：检出 2 款高危侵权，22 款安全' : 'Batch Scan: 2 Infringing, 22 Safe'}
          </div>
        </div>
        <div style="background:linear-gradient(90deg,#0EA5E9,#2563EB);color:#FFF;font-size:10.5px;font-weight:700;padding:6px 10px;border-radius:8px;flex-shrink:0;">
          ${isZh ? '重新排查' : 'Rescan'}
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:5px;margin-top:8px;padding-top:8px;border-top:1px solid #1E293B;font-size:9.5px;">
        <span style="color:#94A3B8;">${isZh ? '筛选:' : 'Filter:'}</span>
        <span style="background:#334155;color:#FFF;padding:2px 6px;border-radius:4px;font-weight:600;">${isZh ? '全部 (24)' : 'All (24)'}</span>
        <span style="background:rgba(244,63,94,0.16);color:#FDA4AF;padding:2px 6px;border-radius:4px;font-weight:600;">🚨 2 ${isZh ? '高危' : 'Danger'}</span>
        <span style="background:rgba(16,185,129,0.16);color:#6EE7B7;padding:2px 6px;border-radius:4px;font-weight:600;">✓ 22 ${isZh ? '安全' : 'Safe'}</span>
      </div>
    </div>

    <div style="flex:1;border-radius:11px;border:1px solid #1E293B;background:#0F172A;padding:10px;display:flex;flex-direction:column;gap:7px;overflow:hidden;">
      <div style="font-size:11px;font-weight:700;color:#E2E8F0;margin-bottom:2px;">
        ✦ ${isZh ? '最新上架商品流 (24)' : 'Latest Product Drops (24)'}
      </div>
      ${rows
        .map((r) => {
          const isDanger = r.status === 'danger';
          return `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;border-radius:8px;padding:7px 9px;border:1px solid ${
          isDanger ? 'rgba(244,63,94,0.38)' : 'rgba(16,185,129,0.28)'
        };background:${isDanger ? 'rgba(76,5,25,0.25)' : 'rgba(6,78,59,0.16)'};">
          <div style="min-width:0;flex:1;">
            <div style="font-size:11px;font-weight:600;color:#F8FAFC;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${r.title}</div>
            <div style="display:flex;align-items:center;gap:6px;margin-top:3px;font-size:9.5px;">
              <span style="color:#34D399;font-weight:600;" class="tabular-nums">${r.price}</span>
              <span style="color:#64748B;">•</span>
              <span style="color:#94A3B8;">${r.vendor}</span>
              ${
                isDanger
                  ? `<span style="background:rgba(244,63,94,0.22);border:1px solid rgba(244,63,94,0.4);color:#FDA4AF;padding:1px 5px;border-radius:4px;font-weight:700;">🚨 ${r.term}</span>`
                  : `<span style="background:rgba(16,185,129,0.18);border:1px solid rgba(16,185,129,0.35);color:#6EE7B7;padding:1px 5px;border-radius:4px;font-weight:700;">✓ ${
                      isZh ? '安全' : 'SAFE'
                    }</span>`
              }
            </div>
          </div>
          <div style="display:flex;gap:4px;flex-shrink:0;">
            <span style="font-size:9.5px;font-weight:600;padding:4px 7px;border-radius:5px;border:1px solid rgba(244,63,94,0.35);background:rgba(244,63,94,0.14);color:#FDA4AF;">
              ${isZh ? '查侵权' : 'Radar'}
            </span>
            <span style="font-size:9.5px;font-weight:600;padding:4px 7px;border-radius:5px;border:1px solid rgba(6,182,212,0.35);background:rgba(6,182,212,0.14);color:#67E8F9;">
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

// --- 4. Light-Mode Open Graph Image (1200x630) ---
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
        <div class="m-title">19 Currencies • 1688 Margin</div>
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
