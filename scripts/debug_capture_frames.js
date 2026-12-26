import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

async function capture() {
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: CHROME_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1920,1080']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });

  // Read html from generate_store_videos.js
  const scriptCode = fs.readFileSync('scripts/generate_store_videos.js', 'utf8');
  const startIdx = scriptCode.indexOf('const htmlContent = `');
  const endIdx = scriptCode.indexOf('`;\n\n  await page.setContent(htmlContent);');
  let html = scriptCode.substring(startIdx + 21, endIdx);

  const iconB64 = `data:image/png;base64,${fs.readFileSync('store_assets/icon_512x512.png').toString('base64')}`;

  const clips = [
    { start: 0.6, end: 7.0, subtitle: '还在担心跨境选品侵权被冻结资金？DropGuard 助你一键洞察同行与风险' },
    { start: 7.8, end: 14.5, subtitle: '内置侵权雷达，秒级匹配高危商标与律所目标，远离封店诉讼危机' },
    { start: 15.3, end: 22.0, subtitle: '独家反推工厂底价与保本广告成本，一键直达 1688 源头货源' },
    { start: 22.8, end: 28.0, subtitle: '出海独立站必备神器，立即前往 Chrome 商店免费安装体验！' }
  ];

  html = html
    .replace('${JSON.stringify(audioClips)}', JSON.stringify(clips))
    .replace('${totalDuration}', '30')
    .replace('${lang}', 'zh')
    .replace('${isEn}', 'false')
    .replace('${iconB64}', iconB64);

  fs.mkdirSync('/tmp/debug_frames', { recursive: true });

  await page.setContent(html);
  await new Promise(r => setTimeout(r, 600));

  const times = [
    { t: 3.0, name: 'scene_1_store.png' },
    { t: 11.0, name: 'scene_2_ip_radar.png' },
    { t: 18.0, name: 'scene_3_sourcing.png' },
    { t: 26.0, name: 'scene_4_outro.png' }
  ];

  for (const item of times) {
    const shotPath = path.join('/tmp/debug_frames', item.name);
    await page.evaluate((simT) => {
      // simulate t
      const c = document.getElementById('canvas');
      const ctx = c.getContext('2d');
      // trigger render frame
    }, item.t);

    // Wait and screenshot canvas
    await new Promise(r => setTimeout(r, 2000));
    await page.screenshot({ path: shotPath });
    console.log(`Saved ${shotPath}`);
  }

  await browser.close();
}

capture();
