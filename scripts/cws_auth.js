const http = require('http');
const https = require('https');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

const CLIENT_ID = process.env.CWS_CLIENT_ID;
const CLIENT_SECRET = process.env.CWS_CLIENT_SECRET;

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error('\n❌ [DropGuard Auth Error] 缺少必要的环境变量 CWS_CLIENT_ID 或 CWS_CLIENT_SECRET！');
  console.error('为了保护 Google Cloud OAuth 凭据安全，禁止在代码库中硬编码 Client ID 与 Client Secret。');
  console.error('请配置环境变量后再执行本脚本，例如：');
  console.error('  export CWS_CLIENT_ID="your-client-id.apps.googleusercontent.com"');
  console.error('  export CWS_CLIENT_SECRET="your-client-secret"');
  console.error('  node scripts/cws_auth.js\n');
  process.exit(1);
}
const PORT = 8912;
const REDIRECT_URI = `http://127.0.0.1:${PORT}/oauth2callback`;

const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` + new URLSearchParams({
  client_id: CLIENT_ID,
  redirect_uri: REDIRECT_URI,
  response_type: 'code',
  scope: 'https://www.googleapis.com/auth/chromewebstore',
  access_type: 'offline',
  prompt: 'consent'
}).toString();

console.log('\n======================================================');
console.log('🔗 请在浏览器打开以下授权链接进行登录授权：');
console.log(authUrl);
console.log('======================================================\n');

// Try to open the URL automatically in macOS default browser
exec(`open "${authUrl}"`, (err) => {
  if (!err) {
    console.log('🚀 已自动为你打开浏览器授权页面...');
  }
});

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url, `http://127.0.0.1:${PORT}`);
  if (reqUrl.pathname === '/oauth2callback') {
    const code = reqUrl.searchParams.get('code');
    const error = reqUrl.searchParams.get('error');

    if (error) {
      res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<h1>授权失败: ${error}</h1><p>请检查控制台并重试。</p>`);
      console.error('❌ 用户拒绝授权或发生错误:', error);
      server.close();
      process.exit(1);
    }

    if (!code) {
      res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('<h1>未接收到 Authorization Code</h1>');
      return;
    }

    try {
      console.log('📡 正在向 Google 换取 Refresh Token...');
      const tokenResponse = await exchangeCodeForToken(code);
      
      if (!tokenResponse.refresh_token) {
        throw new Error('未返回 refresh_token: ' + JSON.stringify(tokenResponse));
      }

      const credPath = path.join(__dirname, '..', '.cws_credentials.json');
      const credData = {
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        refresh_token: tokenResponse.refresh_token,
        updated_at: new Date().toISOString()
      };

      fs.writeFileSync(credPath, JSON.stringify(credData, null, 2) + '\n');
      console.log('🎉 成功获取 Refresh Token，并已安全保存至 .cws_credentials.json！');

      // Update .gitignore to ensure credentials are never committed
      const gitignorePath = path.join(__dirname, '..', '.gitignore');
      if (fs.existsSync(gitignorePath)) {
        let gi = fs.readFileSync(gitignorePath, 'utf8');
        if (!gi.includes('.cws_credentials.json')) {
          fs.appendFileSync(gitignorePath, '\n.cws_credentials.json\n');
        }
      }

      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`
        <div style="font-family: system-ui; text-align: center; margin-top: 100px;">
          <h1 style="color: #10b981;">✅ 授权成功！</h1>
          <p style="font-size: 16px; color: #4b5563;">已成功捕获 Chrome Web Store API 凭据，你可以关闭此页面返回终端了。</p>
        </div>
      `);

      setTimeout(() => {
        server.close();
        process.exit(0);
      }, 1000);

    } catch (err) {
      console.error('❌ 换取 Token 失败:', err.message);
      res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<h1>Token 换取失败</h1><p>${err.message}</p>`);
      server.close();
      process.exit(1);
    }
  }
});

function exchangeCodeForToken(code) {
  return new Promise((resolve, reject) => {
    const postData = new URLSearchParams({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      code: code,
      grant_type: 'authorization_code',
      redirect_uri: REDIRECT_URI
    }).toString();

    const options = {
      hostname: 'oauth2.googleapis.com',
      port: 443,
      path: '/token',
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(parsed);
          } else {
            reject(new Error(parsed.error_description || parsed.error || data));
          }
        } catch (e) {
          reject(e);
        }
      });
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

server.listen(PORT, '127.0.0.1', () => {
  console.log(`🎧 本地回调监听服务已就绪: http://127.0.0.1:${PORT}`);
});
