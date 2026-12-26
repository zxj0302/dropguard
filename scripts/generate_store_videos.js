import puppeteer from 'puppeteer-core';
import path from 'node:path';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

function getDuration(filePath) {
  try {
    const out = execSync(`afinfo "${filePath}"`).toString();
    const m = out.match(/estimated duration: ([0-9.]+) sec/);
    return m ? parseFloat(m[1]) : 0;
  } catch (e) {
    console.error('Failed to get duration for', filePath, e);
    return 0;
  }
}

function formatSrtTime(seconds) {
  const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
  const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
  const s = Math.floor(seconds % 60).toString().padStart(2, '0');
  const ms = Math.floor((seconds % 1) * 1000).toString().padStart(3, '0');
  return `${h}:${m}:${s},${ms}`;
}

async function renderVideoForLanguage(lang = 'zh') {
  const isEn = lang === 'en';
  console.log(`\n========================================`);
  console.log(`🎬 Generating Vector 1080p Video: [${lang.toUpperCase()}]`);
  console.log(`========================================`);

  const voice = isEn ? 'Samantha' : 'Tingting';
  const rate = isEn ? 190 : 210;

  // Spoken text: "一六八八" for Chinese TTS; "sixteen eighty-eight" for English TTS
  // Subtitle text: "1688" for clean visual branding
  const scriptItems = isEn ? [
    {
      scene: 1,
      spoken: "Worried about trademark lawsuits freezing your payouts? Meet DropGuard, your Shopify intelligence radar.",
      subtitle: "Worried about trademark lawsuits freezing your payouts? Meet DropGuard."
    },
    {
      scene: 2,
      spoken: "Instant IP radar matches against 35+ high-risk trademarks, shielding you from aggressive TRO lawsuits.",
      subtitle: "Instant IP radar matches 35+ trademarks to shield you from TRO lawsuits."
    },
    {
      scene: 3,
      spoken: "Reverse-engineer factory direct unit costs and breakeven ad spend, with 1-click sixteen eighty-eight sourcing.",
      subtitle: "Reverse-engineer factory costs & breakeven CPA with 1-click 1688 sourcing."
    },
    {
      scene: 4,
      spoken: "The essential toolkit for dropshippers and DTC brands. Add to Chrome for free today!",
      subtitle: "The essential toolkit for DTC brands. Add to Chrome for free today!"
    }
  ] : [
    {
      scene: 1,
      spoken: "还在担心跨境独立站选品侵权被冻结资金？DropGuard 助你一键洞察同行与潜在风险。",
      subtitle: "还在担心跨境选品侵权被冻结资金？DropGuard 助你一键洞察同行与风险"
    },
    {
      scene: 2,
      spoken: "内置侵权雷达，秒级匹配高危商标与律所维权目标，彻底远离封店与诉讼危机。",
      subtitle: "内置侵权雷达，秒级匹配高危商标与律所目标，远离封店诉讼危机"
    },
    {
      scene: 3,
      spoken: "独家反推工厂出厂底价与保本广告成本，一键直达一六八八源头货源。",
      subtitle: "独家反推工厂底价与保本广告成本，一键直达 1688 源头货源"
    },
    {
      scene: 4,
      spoken: "出海独立站必备神器，立即前往 Chrome 商店免费安装体验！",
      subtitle: "出海独立站必备神器，立即前往 Chrome 商店免费安装体验！"
    }
  ];

  const tempDir = path.resolve('store_assets', '_tmp_audio');
  fs.mkdirSync(tempDir, { recursive: true });

  const audioClips = [];
  let currentTime = 0.6; // initial lead-in buffer

  for (let i = 0; i < scriptItems.length; i++) {
    const item = scriptItems[i];
    const aiffPath = path.join(tempDir, `${lang}_clip_${i}.aiff`);
    const wavPath = path.join(tempDir, `${lang}_clip_${i}.wav`);

    const safeText = item.spoken.replace(/"/g, '\\"');
    execSync(`say -r ${rate} -v ${voice} "${safeText}" -o "${aiffPath}"`);
    execSync(`afconvert -f WAVE -d UI8 "${aiffPath}" "${wavPath}"`);

    const dur = getDuration(wavPath);
    const wavBase64 = fs.readFileSync(wavPath).toString('base64');

    const clipStart = currentTime;
    const clipEnd = clipStart + dur;

    audioClips.push({
      index: i,
      scene: item.scene,
      spoken: item.spoken,
      subtitle: item.subtitle,
      start: clipStart,
      end: clipEnd,
      duration: dur,
      dataUrl: `data:audio/wav;base64,${wavBase64}`
    });

    currentTime = clipEnd + 0.8; // pause between clips
  }

  const totalDuration = currentTime + 1.2;
  console.log(`⏱️ Total Video Timeline: ${totalDuration.toFixed(2)} seconds`);

  // Generate SRT Subtitles
  const srtLines = [];
  audioClips.forEach((clip, idx) => {
    srtLines.push((idx + 1).toString());
    srtLines.push(`${formatSrtTime(clip.start)} --> ${formatSrtTime(clip.end)}`);
    srtLines.push(clip.subtitle);
    srtLines.push('');
  });
  const srtContent = srtLines.join('\n');
  const srtFilePath = path.resolve('store_assets', lang, `subtitles_${lang}.srt`);
  fs.writeFileSync(srtFilePath, srtContent, 'utf-8');

  // Load DropGuard Shield Logo
  const iconB64 = `data:image/png;base64,${fs.readFileSync(`store_assets/icon_512x512.png`).toString('base64')}`;

  // Launch Puppeteer with Chrome
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: CHROME_PATH,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--autoplay-policy=no-user-gesture-required',
      '--window-size=1920,1080',
      '--enable-font-antialiasing'
    ]
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });

  let videoBase64Resolve;
  const videoPromise = new Promise(res => { videoBase64Resolve = res; });
  await page.exposeFunction('onVideoRecorded', (b64) => {
    videoBase64Resolve(b64);
  });

  const htmlContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      width: 1920px;
      height: 1080px;
      background: #030712;
      overflow: hidden;
      font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      -webkit-font-smoothing: antialiased;
      text-rendering: optimizeLegibility;
    }
    #canvas {
      width: 1920px;
      height: 1080px;
    }
  </style>
</head>
<body>
  <canvas id="canvas" width="1920" height="1080"></canvas>
  <script>
    const clips = ${JSON.stringify(audioClips)};
    const totalDuration = ${totalDuration};
    const lang = "${lang}";
    const isEn = ${isEn};

    const canvas = document.getElementById('canvas');
    const ctx = canvas.getContext('2d');

    function loadImage(src) {
      return new Promise((res, rej) => {
        const img = new Image();
        img.onload = () => res(img);
        img.onerror = rej;
        img.src = src;
      });
    }

    async function init() {
      const imgIcon = await loadImage("${iconB64}");

      const audioCtx = new AudioContext();
      const dest = audioCtx.createMediaStreamDestination();

      for (const clip of clips) {
        const res = await fetch(clip.dataUrl);
        const ab = await res.arrayBuffer();
        clip.buffer = await audioCtx.decodeAudioData(ab);
      }

      // 60 FPS Canvas Stream with 25 Mbps high bitrate
      const canvasStream = canvas.captureStream(60);
      const mixedStream = new MediaStream([
        ...canvasStream.getVideoTracks(),
        ...dest.stream.getAudioTracks()
      ]);

      const recorder = new MediaRecorder(mixedStream, {
        mimeType: 'video/webm;codecs=vp9,opus',
        videoBitsPerSecond: 25000000
      });

      const chunks = [];
      recorder.ondataavailable = e => chunks.push(e.data);
      recorder.onstop = async () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          const b64 = reader.result.split(',')[1];
          window.onVideoRecorded(b64);
        };
        reader.readAsDataURL(blob);
      };

      recorder.start();
      const startTime = performance.now();

      clips.forEach(clip => {
        const source = audioCtx.createBufferSource();
        source.buffer = clip.buffer;
        source.connect(dest);
        source.connect(audioCtx.destination);
        source.start(audioCtx.currentTime + clip.start);
      });

      function playClickSound() {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(950, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(350, audioCtx.currentTime + 0.04);
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.04);
        osc.connect(gain);
        gain.connect(dest);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.04);
      }

      const clickSoundPlayed = {};

      function render() {
        const elapsed = (performance.now() - startTime) / 1000;
        if (elapsed >= totalDuration) {
          recorder.stop();
          return;
        }

        drawFrame(elapsed, imgIcon);
        requestAnimationFrame(render);
      }

      function drawFrame(t, imgIcon) {
        ctx.clearRect(0, 0, 1920, 1080);

        const tS1End = clips[0].end + 0.4;
        const tS2End = clips[1].end + 0.4;
        const tS3End = clips[2].end + 0.4;

        if (t < tS3End) {
          // 1. Draw Native Full-Screen Browser Window
          drawBrowserHeader();

          // 2. Draw Realistic Shopify Product Storefront on the Left
          drawShopifyStorefront();

          // 3. Draw DropGuard Floating Widget / Sliding Sidebar on the Right
          drawDropGuardSidebar(t, tS1End, tS2End, tS3End, imgIcon);

          // 4. Draw Animated Smooth Mouse Cursor & Clicks
          drawCursorAndInteractions(t, tS1End, tS2End, tS3End);

        } else {
          // Scene 4: Cinematic Outro Screen
          drawOutroScene(t - tS3End, imgIcon);
        }

        // Draw Crisp Bottom Subtitle Capsule
        drawSubtitles(t);
      }

      // --- TOP BROWSER HEADER ---
      function drawBrowserHeader() {
        ctx.fillStyle = '#0b1120';
        ctx.fillRect(0, 0, 1920, 60);

        ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, 60);
        ctx.lineTo(1920, 60);
        ctx.stroke();

        // Mac Traffic lights
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(26, 30, 6.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath(); ctx.arc(48, 30, 6.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#10b981';
        ctx.beginPath(); ctx.arc(70, 30, 6.5, 0, Math.PI * 2); ctx.fill();

        // Store Brand Name
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 13px -apple-system, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('LUMINA ANIME • Shopify Plus', 105, 35);

        // Address Bar
        const barW = 760;
        const barX = (1920 - barW) / 2 - 100;
        ctx.fillStyle = '#162238';
        ctx.beginPath();
        ctx.roundRect(barX, 12, barW, 36, 10);
        ctx.fill();
        ctx.strokeStyle = '#334155';
        ctx.stroke();

        ctx.fillStyle = '#38bdf8';
        ctx.font = '14px monospace';
        ctx.fillText('🔒 https://luminastore.myshopify.com/products/pokemon-pikachu-lamp', barX + 22, 35);

        // Right Toolbar
        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.roundRect(1780, 16, 110, 28, 14);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('✓ SHOPIFY', 1835, 34);
        ctx.textAlign = 'left';
      }

      // --- SHOPIFY STOREFRONT AREA (LEFT) ---
      function drawShopifyStorefront() {
        const storeW = 1340;
        const topY = 60;
        const h = 1020;

        ctx.fillStyle = '#070b15';
        ctx.fillRect(0, topY, storeW, h);

        const amb = ctx.createRadialGradient(400, 450, 20, 400, 450, 400);
        amb.addColorStop(0, 'rgba(245, 158, 11, 0.08)');
        amb.addColorStop(1, 'transparent');
        ctx.fillStyle = amb;
        ctx.fillRect(0, topY, storeW, h);

        ctx.fillStyle = '#64748b';
        ctx.font = '500 13px sans-serif';
        ctx.fillText(isEn ? 'Home / Anime & Gaming / Night Lamps' : '首页 / 动漫游戏周边 / 创意发光小夜灯', 60, topY + 45);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 28px -apple-system, sans-serif';
        ctx.fillText('Pokemon Pikachu Soft Silicone Anime LED Night Light', 60, topY + 90);

        ctx.fillStyle = '#f59e0b';
        ctx.font = '16px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('★★★★★', 60, topY + 125);
        const starsW = ctx.measureText('★★★★★').width; // ~80px

        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText('4.9  (1,420 Verified Reviews)', 60 + starsW + 16, topY + 125); // x: 156px, generous margin, zero overlap

        // Product Mock Hero Image Card
        const imgCardX = 60;
        const imgCardY = topY + 155;
        const imgCardW = 460;
        const imgCardH = 480;

        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.roundRect(imgCardX, imgCardY, imgCardW, imgCardH, 20);
        ctx.fill();
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2;
        ctx.stroke();

        const glow = ctx.createRadialGradient(imgCardX + 230, imgCardY + 240, 20, imgCardX + 230, imgCardY + 240, 180);
        glow.addColorStop(0, 'rgba(251, 191, 36, 0.35)');
        glow.addColorStop(0.7, 'rgba(245, 158, 11, 0.08)');
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.fillRect(imgCardX, imgCardY, imgCardW, imgCardH);

        // 3D Lamp Base
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.ellipse(imgCardX + 230, imgCardY + 360, 110, 32, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Pikachu Silhouette
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(imgCardX + 230, imgCardY + 240, 80, 0, Math.PI * 2);
        ctx.fill();

        // Left Ear
        ctx.beginPath();
        ctx.moveTo(imgCardX + 170, imgCardY + 190);
        ctx.lineTo(imgCardX + 120, imgCardY + 80);
        ctx.lineTo(imgCardX + 185, imgCardY + 165);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.moveTo(imgCardX + 135, imgCardY + 115);
        ctx.lineTo(imgCardX + 120, imgCardY + 80);
        ctx.lineTo(imgCardX + 155, imgCardY + 105);
        ctx.closePath();
        ctx.fill();

        // Right Ear
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.moveTo(imgCardX + 290, imgCardY + 190);
        ctx.lineTo(imgCardX + 340, imgCardY + 80);
        ctx.lineTo(imgCardX + 275, imgCardY + 165);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.moveTo(imgCardX + 325, imgCardY + 115);
        ctx.lineTo(imgCardX + 340, imgCardY + 80);
        ctx.lineTo(imgCardX + 305, imgCardY + 105);
        ctx.closePath();
        ctx.fill();

        // Cheeks & Eyes
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(imgCardX + 185, imgCardY + 255, 14, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(imgCardX + 275, imgCardY + 255, 14, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(imgCardX + 200, imgCardY + 230, 9, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(imgCardX + 260, imgCardY + 230, 9, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.beginPath();
        ctx.roundRect(imgCardX + 20, imgCardY + 20, 110, 30, 6);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText('⚡ BESTSELLER', imgCardX + 30, imgCardY + 39);

        // Product Details Area
        const detX = imgCardX + imgCardW + 45;
        const detY = imgCardY + 15;

        ctx.fillStyle = '#10b981';
        ctx.font = 'bold 36px -apple-system, sans-serif';
        ctx.fillText('$79.99 USD', detX, detY + 30);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '18px sans-serif';
        ctx.fillText('$119.99', detX + 220, detY + 30);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(detX + 218, detY + 24);
        ctx.lineTo(detX + 295, detY + 24);
        ctx.stroke();

        // In Stock Badge (Dynamic width and perfectly centered text)
        const stockText = 'IN STOCK • READY TO SHIP';
        ctx.font = 'bold 11px sans-serif';
        const stockTextW = ctx.measureText(stockText).width;
        const stockPillW = stockTextW + 24; // ~175px
        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.roundRect(detX, detY + 52, stockPillW, 26, 6);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(stockText, detX + stockPillW / 2, detY + 69);
        ctx.textAlign = 'left';

        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText(isEn ? 'SELECT COLOR VARIANT:' : '选择发光款式:', detX, detY + 125);

        const vars = isEn 
          ? ['Warm White', '16-Color RGB', 'Remote Touch']
          : ['温馨暖白', '16 色 RGB 七彩', '触摸遥控版'];

        vars.forEach((v, idx) => {
          const vx = detX + idx * 145;
          ctx.fillStyle = idx === 1 ? '#0284c7' : '#1e293b';
          ctx.beginPath();
          ctx.roundRect(vx, detY + 140, 135, 38, 8);
          ctx.fill();
          ctx.strokeStyle = idx === 1 ? '#38bdf8' : '#334155';
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(v, vx + 67, detY + 164);
          ctx.textAlign = 'left';
        });

        // Add to Cart Button
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.roundRect(detX, detY + 210, 440, 52, 10);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(isEn ? 'ADD TO CART' : '加入购物车', detX + 220, detY + 242);

        // Buy with Shop Pay Button
        ctx.fillStyle = '#5a31f4';
        ctx.beginPath();
        ctx.roundRect(detX, detY + 275, 440, 52, 10);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px sans-serif';
        ctx.fillText('Buy with Shop Pay', detX + 220, detY + 307);
        ctx.textAlign = 'left';

        // Value props
        ctx.fillStyle = '#94a3b8';
        ctx.font = '13.5px sans-serif';
        ctx.fillText(isEn ? '🛡️ 30-Day Risk-Free Returns & Money Back Guarantee' : '🛡️ 30 天无忧退换货 • 资金安全官方担保', detX, detY + 365);
        ctx.fillText(isEn ? '✈️ Free Worldwide Insured Express Shipping over $50' : '✈️ 满 $50 全球免费航空特快直邮配送', detX, detY + 395);

        // Live purchase activity badge to fill composition
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.beginPath();
        ctx.roundRect(detX, detY + 430, 440, 40, 8);
        ctx.fill();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText(isEn ? '🔥 32 orders placed in the last 2 hours' : '🔥 过去 2 小时内已有 32 位买家成功下单', detX + 16, detY + 455);
      }

      // --- DROPGUARD SIDEBAR AREA (RIGHT) ---
      function drawDropGuardSidebar(t, tS1End, tS2End, tS3End, imgIcon) {
        const sideW = 580;
        let sideX = 1920 - sideW;

        if (t < 1.0) {
          const p = Math.min(1, t / 1.0);
          const easeP = easeOutBack(p);
          sideX = 1920 - sideW * easeP;
        }

        const sideY = 60;
        const sideH = 1020;

        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
        ctx.shadowBlur = 35;
        ctx.fillStyle = '#0a101f';
        ctx.fillRect(sideX, sideY, sideW, sideH);
        ctx.restore();

        ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(sideX, sideY);
        ctx.lineTo(sideX, sideY + sideH);
        ctx.stroke();

        // --- Sidebar Header ---
        const hY = sideY + 22;
        ctx.drawImage(imgIcon, sideX + 24, hY, 38, 38);

        ctx.fillStyle = '#ffffff';
        ctx.font = '900 20px -apple-system, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('DropGuard', sideX + 72, hY + 26);

        // PRO Pill
        ctx.fillStyle = '#0284c7';
        ctx.beginPath();
        ctx.roundRect(sideX + 185, hY + 8, 46, 22, 6);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('PRO', sideX + 208, hY + 23);

        // Quota Badge (Clean and spacious)
        const qW = isEn ? 120 : 130;
        const qX = sideX + sideW - qW - 24;
        ctx.fillStyle = 'rgba(16, 185, 129, 0.15)';
        ctx.beginPath();
        ctx.roundRect(qX, hY + 6, qW, 26, 8);
        ctx.fill();
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.4)';
        ctx.stroke();
        ctx.fillStyle = '#34d399';
        ctx.font = 'bold 11.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(isEn ? '⚡ 3/3 Free Daily' : '⚡ 3/3 今日免费', qX + qW / 2, hY + 23);
        ctx.textAlign = 'left';

        // --- TAB SWITCHER (3 TABS) ---
        const tabY = sideY + 76;
        const tabW = (sideW - 48) / 3;

        let activeTabIdx = 0;
        if (t < tS1End) activeTabIdx = 0;
        else if (t < tS2End) activeTabIdx = 1;
        else activeTabIdx = 2;

        const tabs = isEn 
          ? ['🏬 Store Info', '🛡️ IP Radar', '🏭 Sourcing'] 
          : ['🏬 店铺分析', '🛡️ 侵权雷达', '🏭 货源利润'];

        tabs.forEach((tabName, idx) => {
          const tx = sideX + 24 + idx * tabW;
          const isActive = idx === activeTabIdx;

          ctx.fillStyle = isActive ? '#1e293b' : 'transparent';
          ctx.beginPath();
          ctx.roundRect(tx, tabY, tabW, 38, 8);
          ctx.fill();

          if (isActive) {
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.roundRect(tx + 12, tabY + 34, tabW - 24, 3, 2);
            ctx.fill();
          }

          ctx.fillStyle = isActive ? '#ffffff' : '#64748b';
          ctx.font = isActive ? 'bold 14px sans-serif' : '500 13px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(tabName, tx + tabW / 2, tabY + 24);
          ctx.textAlign = 'left';
        });

        // --- TAB CONTENTS ---
        const contentY = tabY + 54;
        const cardX = sideX + 24;
        const cardW = sideW - 48; // 532px

        if (activeTabIdx === 0) {
          // --- SCENE 1: STORE ANALYSIS ---
          ctx.fillStyle = '#e2e8f0';
          ctx.font = 'bold 14px sans-serif';
          ctx.fillText(isEn ? 'SHOPIFY STORE INSIGHTS' : 'SHOPIFY 独立站竞对透视', cardX, contentY + 16);

          drawMetaCard(cardX, contentY + 32, cardW, 85, '🎨 ' + (isEn ? 'ACTIVE THEME' : '当前所用主题'), 'Dawn (Shopify Official Theme v14.0.0)', isEn ? 'Clean fast architecture • Zero custom bloat' : '官方极速架构 • 无多余冗余脚本');
          drawMetaCard(cardX, contentY + 130, cardW, 85, '📦 ' + (isEn ? 'PRODUCT CATALOG' : '全店在售商品'), '148 Total Products • 3 New This Week', isEn ? 'Top release category: Anime LED & Figurine' : '近期上新类目: 动漫发光周边与手办');
          drawMetaCard(cardX, contentY + 228, cardW, 85, '💳 ' + (isEn ? 'PAYMENTS & CURRENCY' : '支付网关与主货币'), 'Shopify Payments Enabled • USD ($)', isEn ? 'Primary traffic: US (68%), UK (14%), CA (9%)' : '主投核心国家: 美国 (68%), 英国 (14%)');

          ctx.fillStyle = '#111c33';
          ctx.beginPath();
          ctx.roundRect(cardX, contentY + 330, cardW, 90, 12);
          ctx.fill();
          ctx.strokeStyle = '#1e3a5f';
          ctx.stroke();

          ctx.fillStyle = '#38bdf8';
          ctx.font = 'bold 13px sans-serif';
          ctx.fillText('⚡ ' + (isEn ? 'DETECTED PRODUCT FOR ANALYSIS' : '已自动锁定当前详情页商品'), cardX + 16, contentY + 358);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 14px sans-serif';
          ctx.fillText('Pokemon Pikachu Soft Silicone Anime LED Night Light', cardX + 16, contentY + 388);

        } else if (activeTabIdx === 1) {
          // --- SCENE 2: IP RADAR ---
          ctx.fillStyle = '#e2e8f0';
          ctx.font = 'bold 14px sans-serif';
          ctx.fillText(isEn ? 'SCANNED PRODUCT TITLE' : '待排查商品关键词', cardX, contentY + 16);

          // Search Box
          ctx.fillStyle = '#111c33';
          ctx.beginPath();
          ctx.roundRect(cardX, contentY + 28, cardW, 46, 10);
          ctx.fill();
          ctx.strokeStyle = '#1e293b';
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 13.5px sans-serif';
          ctx.fillText('Pokemon Pikachu Soft Silicone Night Light', cardX + 16, contentY + 57);

          // Danger Alert Gauge Card
          const gCardY = contentY + 88;
          const gCardH = 140;
          ctx.fillStyle = 'rgba(239, 68, 68, 0.12)';
          ctx.beginPath();
          ctx.roundRect(cardX, gCardY, cardW, gCardH, 14);
          ctx.fill();
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.4)';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.fillStyle = '#f87171';
          ctx.font = 'bold 17px -apple-system, sans-serif';
          ctx.fillText('🛡️ ' + (isEn ? 'CRITICAL RISK (DANGER)' : '检出极高侵权风险 (DANGER)'), cardX + 18, gCardY + 34);

          // Score pill
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.roundRect(cardX + cardW - 75, gCardY + 14, 58, 28, 8);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = '900 16px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('93', cardX + cardW - 46, gCardY + 34);
          ctx.textAlign = 'left';

          // Danger description with smart word-wrap
          ctx.fillStyle = '#fca5a5';
          ctx.font = '13.5px sans-serif';
          const dDesc = isEn
            ? 'Matched 1 high-risk trademark entity! Listing carries immediate risk of PayPal/Stripe account freezing or federal court TRO lawsuit.'
            : '命中 1 个高危注册商标版权！刊登该商品将面临极高 PayPal/Stripe 资金冻结及美国联邦法院 TRO 起诉风险。';
          
          drawSmartTextLines(ctx, dDesc, cardX + 18, gCardY + 68, cardW - 36, 24);

          // Exact Card 2: Entity Match Box
          const eCardY = gCardY + gCardH + 18;
          const eCardH = 185;

          ctx.fillStyle = '#101a2e';
          ctx.beginPath();
          ctx.roundRect(cardX, eCardY, cardW, eCardH, 14);
          ctx.fill();
          ctx.strokeStyle = '#1e2d4a';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Entity row: Pokemon + Badge (NO OVERLAP, CALCULATED SPACING)
          ctx.fillStyle = '#ffffff';
          ctx.font = '900 20px sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText('Pokemon', cardX + 18, eCardY + 38);

          const pokeTextWidth = ctx.measureText('Pokemon').width; // ~90px
          const badgeX = cardX + 18 + pokeTextWidth + 14;
          const badgeW = isEn ? 175 : 165;

          ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
          ctx.beginPath();
          ctx.roundRect(badgeX, eCardY + 18, badgeW, 26, 6);
          ctx.fill();
          ctx.fillStyle = '#fca5a5';
          ctx.font = 'bold 11.5px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(isEn ? 'EXTREME (TRO TARGET)' : '极高危 (跨国 TRO 目标)', badgeX + badgeW / 2, eCardY + 35);

          // 100% Match Tag
          ctx.textAlign = 'right';
          ctx.fillStyle = '#38bdf8';
          ctx.font = 'bold 14px sans-serif';
          ctx.fillText('100% Match', cardX + cardW - 20, eCardY + 36);
          ctx.textAlign = 'left';

          ctx.fillStyle = '#94a3b8';
          ctx.font = '13px sans-serif';
          ctx.fillText(isEn ? 'Rights Owner: Nintendo / The Pokémon Company • Anime' : '权利所有方: Nintendo / The Pokémon Company • 知名动漫类目', cardX + 18, eCardY + 74);

          // Law alert box (2 Lines nicely centered, no overflow)
          const alertBoxY = eCardY + 92;
          const alertBoxH = 72;
          ctx.fillStyle = 'rgba(245, 158, 11, 0.14)';
          ctx.beginPath();
          ctx.roundRect(cardX + 18, alertBoxY, cardW - 36, alertBoxH, 10);
          ctx.fill();
          ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
          ctx.stroke();

          ctx.fillStyle = '#fbbf24';
          ctx.font = 'bold 12px sans-serif';
          if (isEn) {
            ctx.fillText('⚠️ Aggressively pursued by AMS and Sullivan & Worcester TROs.', cardX + 30, alertBoxY + 28);
            ctx.fillText('Federal court lawsuits result in immediate statutory damages & freezes.', cardX + 30, alertBoxY + 52);
          } else {
            ctx.fillText('⚠️ 重点打击律所: AMS 及 Sullivan & Worcester 等知名律所', cardX + 30, alertBoxY + 28);
            ctx.fillText('高频下发跨境 TRO 诉讼冻结令，涉诉直接冻结账户所有资金！', cardX + 30, alertBoxY + 52);
          }

          // Exact Highlight Box around Entity Card
          const pulse = (Math.sin(t * 8) + 1) / 2;
          ctx.save();
          ctx.strokeStyle = "rgba(239, 68, 68, " + (0.5 + pulse * 0.5) + ")";
          ctx.lineWidth = 3;
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = 18 * pulse;
          ctx.beginPath();
          ctx.roundRect(cardX, eCardY, cardW, eCardH, 14);
          ctx.stroke();
          ctx.restore();

        } else {
          // --- SCENE 3: SOURCING & PROFIT MARGIN SPY ---
          ctx.fillStyle = '#e2e8f0';
          ctx.font = 'bold 14px sans-serif';
          ctx.fillText(isEn ? 'SUPPLY CHAIN & UNIT MARGIN SPY' : '供应链反推与利润测算', cardX, contentY + 16);

          // Metrics Grid (2 Cards)
          const mCardW = (cardW - 16) / 2;
          const mCardY = contentY + 34;

          // Metric 1: Factory Ex-Works Cost
          ctx.fillStyle = '#111c33';
          ctx.beginPath(); ctx.roundRect(cardX, mCardY, mCardW, 95, 12); ctx.fill();
          ctx.strokeStyle = '#1e3355'; ctx.stroke();

          ctx.fillStyle = '#94a3b8';
          ctx.font = 'bold 12px sans-serif';
          ctx.fillText('🏭 ' + (isEn ? 'Factory Ex-Works Cost' : '预估源头出厂底价'), cardX + 14, mCardY + 28);
          ctx.fillStyle = '#38bdf8';
          ctx.font = '900 22px sans-serif';
          ctx.fillText('$14.40 - $22.40', cardX + 14, mCardY + 60);
          ctx.fillStyle = '#64748b';
          ctx.font = '11px sans-serif';
          ctx.fillText('~18%-28% of Retail Price', cardX + 14, mCardY + 80);

          // Metric 2: Breakeven Ad CPA
          const m2X = cardX + mCardW + 16;
          ctx.fillStyle = '#111c33';
          ctx.beginPath(); ctx.roundRect(m2X, mCardY, mCardW, 95, 12); ctx.fill();
          ctx.strokeStyle = '#1e3355'; ctx.stroke();

          ctx.fillStyle = '#94a3b8';
          ctx.font = 'bold 12px sans-serif';
          ctx.fillText('📈 ' + (isEn ? 'Breakeven Ad CPA' : '广告保本 CPA 阈值'), m2X + 14, mCardY + 28);
          ctx.fillStyle = '#34d399';
          ctx.font = '900 22px sans-serif';
          ctx.fillText('$36.91', m2X + 14, mCardY + 60);
          ctx.fillStyle = '#64748b';
          ctx.font = '11px sans-serif';
          ctx.fillText('Max Meta/TikTok CPA', m2X + 14, mCardY + 80);

          // Exact Gross Margin Space Card
          const marginCardY = mCardY + 115;
          const marginCardH = 120;

          ctx.fillStyle = '#0f2420';
          ctx.beginPath();
          ctx.roundRect(cardX, marginCardY, cardW, marginCardH, 14);
          ctx.fill();
          ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.fillStyle = '#34d399';
          ctx.font = 'bold 13px sans-serif';
          ctx.fillText(isEn ? 'ESTIMATED SINGLE UNIT GROSS MARGIN' : '预估单件纯毛利空间', cardX + 18, marginCardY + 34);

          ctx.fillStyle = '#ffffff';
          ctx.font = '900 32px sans-serif';
          ctx.fillText('$56.79 (71%)', cardX + 18, marginCardY + 74);

          ctx.fillStyle = '#94a3b8';
          ctx.font = '12px sans-serif';
          ctx.fillText(isEn ? 'Air Packet Freight: $4.80 USD • 24-48h Dispatch' : '国际跨境小包预估运费: $4.80 USD • 24-48h 出库', cardX + 18, marginCardY + 102);

          // Direct Sourcing Action Buttons
          const btnY = marginCardY + marginCardH + 22;
          const btnW = (cardW - 16) / 2;

          // Check if cursor is clicking 1688 button
          const isButton1Pressed = (t > tS2End + 1.2 && t <= tS2End + 1.7);

          // Button 1: 1688 Factory Direct (Centered text)
          ctx.fillStyle = isButton1Pressed ? '#c2410c' : '#ea580c';
          ctx.beginPath();
          ctx.roundRect(cardX, btnY, btnW, 52, 10);
          ctx.fill();
          if (isButton1Pressed) {
            ctx.strokeStyle = '#fdba74';
            ctx.lineWidth = 2;
            ctx.stroke();
          }
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 15px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🛒 ' + (isEn ? '1688 Factory Direct' : '1688 源头货源直达'), cardX + btnW / 2, btnY + 32);

          // Button 2: Taobao Sourcing (Centered text)
          const b2X = cardX + btnW + 16;
          ctx.fillStyle = '#d97706';
          ctx.beginPath();
          ctx.roundRect(b2X, btnY, btnW, 52, 10);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 15px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('📦 ' + (isEn ? 'AliExpress / Taobao' : '淘宝/同款反查'), b2X + btnW / 2, btnY + 32);
          ctx.textAlign = 'left';

          // Exact Highlight Box around Margin Card
          const pulse = (Math.sin(t * 7) + 1) / 2;
          ctx.save();
          ctx.strokeStyle = "rgba(16, 185, 129, " + (0.5 + pulse * 0.5) + ")";
          ctx.lineWidth = 3;
          ctx.shadowColor = '#10b981';
          ctx.shadowBlur = 18 * pulse;
          ctx.beginPath();
          ctx.roundRect(cardX, marginCardY, cardW, marginCardH, 14);
          ctx.stroke();
          ctx.restore();
        }
      }

      function drawMetaCard(x, y, w, h, title, val, sub) {
        ctx.fillStyle = '#111c33';
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 12);
        ctx.fill();
        ctx.strokeStyle = '#1e3355';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText(title, x + 16, y + 25);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 15.5px sans-serif';
        ctx.fillText(val, x + 16, y + 50);

        ctx.fillStyle = '#64748b';
        ctx.font = '12px sans-serif';
        ctx.fillText(sub, x + 16, y + 72);
      }

      // --- MOUSE CURSOR & CLICKS (ACCURATE TARGETING) ---
      function drawCursorAndInteractions(t, tS1End, tS2End, tS3End) {
        let cursorX = 700;
        let cursorY = 500;
        let isClicking = false;
        let rippleRadius = 0;

        const sideX = 1340;
        const tabY = 136;
        const tabW = (580 - 48) / 3;

        // Button coordinates in Scene 3
        const btnY = 190 + 34 + 115 + 120 + 22; // ~481px
        const btn1CenterX = sideX + 24 + ((580 - 48 - 16) / 4); // center of 1688 button

        if (t < tS1End) {
          // Scene 1: Floating from store to Tab 1
          const p = Math.min(1, t / 2.0);
          const easeP = easeInOutCubic(p);
          cursorX = 700 + (sideX + 24 + tabW / 2 - 700) * easeP;
          cursorY = 500 + (tabY + 18 - 500) * easeP;

          if (t >= 2.0 && t <= 2.4) {
            isClicking = true;
            rippleRadius = (t - 2.0) * 80;
            if (!clickSoundPlayed['click_1']) {
              playClickSound();
              clickSoundPlayed['click_1'] = true;
            }
          }
        } else if (t < tS2End) {
          // Scene 2: Click on Tab 2 (IP Radar)
          const relT = t - tS1End;
          const p = Math.min(1, relT / 1.4);
          const easeP = easeInOutCubic(p);
          cursorX = (sideX + 24 + tabW / 2) + tabW * easeP;
          cursorY = tabY + 18;

          if (relT >= 1.4 && relT <= 1.8) {
            isClicking = true;
            rippleRadius = (relT - 1.4) * 80;
            if (!clickSoundPlayed['click_2']) {
              playClickSound();
              clickSoundPlayed['click_2'] = true;
            }
          }
        } else {
          // Scene 3: Click on Tab 3 (Sourcing) then move down to 1688 button
          const relT = t - tS2End;
          if (relT < 1.0) {
            const p = Math.min(1, relT / 0.8);
            const easeP = easeInOutCubic(p);
            cursorX = (sideX + 24 + tabW * 1.5) + tabW * easeP;
            cursorY = tabY + 18;

            if (relT >= 0.8 && relT <= 1.1) {
              isClicking = true;
              rippleRadius = (relT - 0.8) * 80;
              if (!clickSoundPlayed['click_3']) {
                playClickSound();
                clickSoundPlayed['click_3'] = true;
              }
            }
          } else {
            // Move directly to center of 1688 Button (btn1CenterX, btnY + 26)
            const p = Math.min(1, (relT - 1.0) / 1.2);
            const easeP = easeInOutCubic(p);
            cursorX = (sideX + 24 + tabW * 2.5) + (btn1CenterX - (sideX + 24 + tabW * 2.5)) * easeP;
            cursorY = (tabY + 18) + (btnY + 26 - (tabY + 18)) * easeP;

            if (relT >= 2.2 && relT <= 2.6) {
              isClicking = true;
              rippleRadius = (relT - 2.2) * 80;
              if (!clickSoundPlayed['click_4']) {
                playClickSound();
                clickSoundPlayed['click_4'] = true;
              }
            }
          }
        }

        if (isClicking && rippleRadius > 0) {
          ctx.save();
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2.5;
          ctx.globalAlpha = Math.max(0, 1 - rippleRadius / 35);
          ctx.beginPath();
          ctx.arc(cursorX, cursorY, rippleRadius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        drawPointer(cursorX, cursorY, isClicking);
      }

      function drawPointer(x, y, clicking) {
        ctx.save();
        ctx.translate(x, y);
        if (clicking) ctx.scale(0.88, 0.88);

        ctx.shadowColor = 'rgba(0,0,0,0.6)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 4;

        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, 24);
        ctx.lineTo(7, 19);
        ctx.lineTo(12, 30);
        ctx.lineTo(17, 28);
        ctx.lineTo(11, 17);
        ctx.lineTo(19, 17);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // --- OUTRO SCENE ---
      function drawOutroScene(tRel, imgIcon) {
        const animP = Math.min(1, tRel / 0.8);
        const easeP = easeOutBack(animP);

        const bgGrad = ctx.createRadialGradient(960, 540, 20, 960, 540, 900);
        bgGrad.addColorStop(0, '#0c1b33');
        bgGrad.addColorStop(1, '#020617');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, 1920, 1080);

        ctx.save();
        ctx.translate(960, 490);
        ctx.scale(easeP, easeP);

        // Radiant Halo
        const halo = ctx.createRadialGradient(0, 0, 30, 0, 0, 420);
        halo.addColorStop(0, 'rgba(14, 165, 233, 0.4)');
        halo.addColorStop(0.7, 'rgba(59, 130, 246, 0.1)');
        halo.addColorStop(1, 'transparent');
        ctx.fillStyle = halo;
        ctx.fillRect(-500, -500, 1000, 1000);

        // Logo
        ctx.drawImage(imgIcon, -90, -230, 180, 180);

        // Title
        ctx.textAlign = 'center';
        ctx.font = '900 62px -apple-system, sans-serif';
        const textGrad = ctx.createLinearGradient(-260, 0, 260, 0);
        textGrad.addColorStop(0, '#ffffff');
        textGrad.addColorStop(0.5, '#7dd3fc');
        textGrad.addColorStop(1, '#38bdf8');
        ctx.fillStyle = textGrad;
        ctx.fillText('DropGuard', 0, 20);

        // Subtitle
        ctx.font = '700 24px sans-serif';
        ctx.fillStyle = '#cbd5e1';
        const tagText = isEn 
          ? 'Shopify & IP Infringement Radar' 
          : '出海独立站竞品流与 TRO 侵权雷达';
        ctx.fillText(tagText, 0, 68);

        // Bullets (Pills style, clean alignment)
        const pills = isEn 
          ? ['🛡️ 35+ Trademark TRO Risk Radar', '🏬 Shopify Themes & Catalog Spy', '🏭 1688 Factory Margins & CPA']
          : ['🛡️ 35+ 商标侵权雷达预警', '🏬 独立站主题与上新透视', '🏭 1688 源头底价与保本 CPA'];

        ctx.font = '600 15px sans-serif';
        const pillTotalW = 760;
        const pillItemW = 240;
        pills.forEach((pText, pIdx) => {
          const px = -pillTotalW / 2 + pIdx * (pillItemW + 20);
          ctx.fillStyle = '#111d33';
          ctx.beginPath();
          ctx.roundRect(px, 100, pillItemW, 34, 17);
          ctx.fill();
          ctx.strokeStyle = '#1e385c';
          ctx.stroke();

          ctx.fillStyle = '#94a3b8';
          ctx.textAlign = 'center';
          ctx.fillText(pText, px + pillItemW / 2, 122);
        });

        // CTA Button (Spacious 480px width)
        ctx.shadowColor = 'rgba(14, 165, 233, 0.6)';
        ctx.shadowBlur = 30;
        const btnGrad = ctx.createLinearGradient(-240, 165, 240, 225);
        btnGrad.addColorStop(0, '#0284c7');
        btnGrad.addColorStop(1, '#0ea5e9');
        ctx.fillStyle = btnGrad;
        ctx.beginPath();
        ctx.roundRect(-240, 160, 480, 64, 32);
        ctx.fill();

        ctx.shadowBlur = 0;
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        const ctaText = isEn ? '✨ Add to Chrome — Free' : '✨ 立即前往 Chrome 商店免费安装';
        ctx.fillText(ctaText, 0, 200);

        ctx.restore();
      }

      // --- SUBTITLES ---
      function drawSubtitles(t) {
        const currentClip = clips.find(c => t >= c.start && t <= c.end + 0.3);
        if (!currentClip) return;

        const subText = currentClip.subtitle;
        ctx.save();
        ctx.font = 'bold 24px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        const textWidth = ctx.measureText(subText).width;
        const pillWidth = Math.max(textWidth + 80, 440);
        const pillHeight = 60;
        const pillX = 960 - pillWidth / 2;
        const pillY = 980;

        ctx.fillStyle = 'rgba(11, 18, 36, 0.92)';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
        ctx.shadowBlur = 24;
        ctx.beginPath();
        ctx.roundRect(pillX, pillY, pillWidth, pillHeight, 30);
        ctx.fill();

        ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(pillX + 32, pillY + 30, 6.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.textAlign = 'left';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(subText, pillX + 52, pillY + 39);

        ctx.restore();
      }

      // Smart word-wrap function that respects word boundaries in English and CJK characters
      function drawSmartTextLines(context, text, x, y, maxWidth, lineHeight) {
        const isEnglish = !/[\\u4e00-\\u9fa5]/.test(text);
        const units = isEnglish ? text.split(' ') : text.split('');
        const lines = [];
        let curLine = '';

        for (let i = 0; i < units.length; i++) {
          const testLine = curLine 
            ? (isEnglish ? curLine + ' ' + units[i] : curLine + units[i]) 
            : units[i];
          if (context.measureText(testLine).width > maxWidth && curLine) {
            lines.push(curLine);
            curLine = units[i];
          } else {
            curLine = testLine;
          }
        }
        if (curLine) lines.push(curLine);

        lines.forEach((l, idx) => {
          context.fillText(l, x, y + idx * lineHeight);
        });
      }

      function easeInOutCubic(x) {
        return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
      }
      function easeOutBack(x) {
        const c1 = 1.70158;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
      }

      render();
    }

    window.onload = init;
  </script>
</body>
</html>`;

  await page.setContent(htmlContent);

  console.log(`🎥 Recording in progress... (${totalDuration.toFixed(1)}s)`);
  const videoBase64 = await videoPromise;

  const webmBuffer = Buffer.from(videoBase64, 'base64');
  const webmFilePath = path.resolve('store_assets', lang, `dropguard_promo_video_${lang}.webm`);
  fs.writeFileSync(webmFilePath, webmBuffer);
  console.log(`✅ Saved High-Bitrate WebM Video: ${webmFilePath} (${(webmBuffer.length / 1024 / 1024).toFixed(2)} MB)`);

  await browser.close();

  return {
    lang,
    webmFilePath,
    srtFilePath,
    sizeMB: (webmBuffer.length / 1024 / 1024).toFixed(2),
    duration: totalDuration.toFixed(1)
  };
}

async function run() {
  try {
    const zhResult = await renderVideoForLanguage('zh');
    const enResult = await renderVideoForLanguage('en');

    console.log(`\n🎉 ========================================`);
    console.log(`🚀 All 1080p High-Bitrate Videos Generated!`);
    console.log(`========================================`);
    console.log(`[ZH] Video: ${zhResult.webmFilePath} (${zhResult.sizeMB} MB, ${zhResult.duration}s)`);
    console.log(`[ZH] Subtitles: ${zhResult.srtFilePath}`);
    console.log(`[EN] Video: ${enResult.webmFilePath} (${enResult.sizeMB} MB, ${enResult.duration}s)`);
    console.log(`[EN] Subtitles: ${enResult.srtFilePath}`);
  } catch (err) {
    console.error('Error generating videos:', err);
    process.exit(1);
  }
}

run();
