const http = require('http');
const https = require('https');
const crypto = require('crypto');
const { execFile } = require('child_process');
const fs = require('fs');
const path = require('path');

const PORT = 8912;
const REDIRECT_URI = `http://127.0.0.1:${PORT}/oauth2callback`;
const DEFAULT_CRED_PATH = path.join(__dirname, '..', '.cws_credentials.json');

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function generateOAuthState() {
  return crypto.randomBytes(16).toString('hex');
}

function isValidOAuthState(receivedState, expectedState) {
  if (typeof receivedState !== 'string' || typeof expectedState !== 'string') {
    return false;
  }
  if (!receivedState || !expectedState) {
    return false;
  }
  const a = Buffer.from(receivedState, 'utf8');
  const b = Buffer.from(expectedState, 'utf8');
  if (a.length !== b.length) {
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

function buildAuthUrl(clientId, state, redirectUri = REDIRECT_URI) {
  return 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'https://www.googleapis.com/auth/chromewebstore',
    access_type: 'offline',
    prompt: 'consent',
    state
  }).toString();
}

function openBrowser(authUrl, onSuccess) {
  const cb = (err) => {
    if (!err && typeof onSuccess === 'function') {
      onSuccess();
    }
  };
  if (process.platform === 'darwin') {
    execFile('open', [authUrl], cb);
  } else if (process.platform === 'linux') {
    execFile('xdg-open', [authUrl], cb);
  } else if (process.platform === 'win32') {
    execFile('rundll32.exe', ['url.dll,FileProtocolHandler', authUrl], cb);
  }
}

function writeCredentialsFile(credPath, credData) {
  let existing = {};
  if (fs.existsSync(credPath)) {
    try {
      existing = JSON.parse(fs.readFileSync(credPath, 'utf8')) || {};
    } catch {
      existing = {};
    }
  }
  const merged = {
    ...existing,
    ...credData
  };
  fs.writeFileSync(credPath, JSON.stringify(merged, null, 2) + '\n', { mode: 0o600 });
  fs.chmodSync(credPath, 0o600);
}

function exchangeCodeForToken(code, clientId = process.env.CWS_CLIENT_ID, clientSecret = process.env.CWS_CLIENT_SECRET, redirectUri = REDIRECT_URI) {
  return new Promise((resolve, reject) => {
    const postData = new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri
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

function createAuthRequestHandler({
  clientId,
  clientSecret,
  expectedState,
  credPath = DEFAULT_CRED_PATH,
  port = PORT,
  exchangeFn = exchangeCodeForToken,
  onComplete
}) {
  return async (req, res) => {
    let reqUrl;
    try {
      reqUrl = new URL(req.url || '/', `http://127.0.0.1:${port}`);
    } catch {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Invalid request URL.');
      return;
    }

    if (reqUrl.pathname !== '/oauth2callback') {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    const receivedState = reqUrl.searchParams.get('state');
    if (!isValidOAuthState(receivedState, expectedState)) {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Invalid or missing OAuth state parameter.');
      return;
    }

    const code = reqUrl.searchParams.get('code');
    const error = reqUrl.searchParams.get('error');

    if (error) {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(`Authorization failed: ${String(error)}`);
      console.error('❌ 用户拒绝授权或发生错误:', String(error));
      if (typeof onComplete === 'function') {
        onComplete(1);
      }
      return;
    }

    if (!code) {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Missing authorization code.');
      return;
    }

    try {
      console.log('📡 正在向 Google 换取 Refresh Token...');
      const tokenResponse = await exchangeFn(code, clientId, clientSecret, REDIRECT_URI);

      if (!tokenResponse || !tokenResponse.refresh_token) {
        throw new Error('未返回 refresh_token: ' + JSON.stringify(tokenResponse));
      }

      const credData = {
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: tokenResponse.refresh_token,
        updated_at: new Date().toISOString()
      };

      writeCredentialsFile(credPath, credData);
      console.log('🎉 成功获取 Refresh Token，并已安全保存至 .cws_credentials.json！');

      const gitignorePath = path.join(__dirname, '..', '.gitignore');
      if (fs.existsSync(gitignorePath)) {
        const gi = fs.readFileSync(gitignorePath, 'utf8');
        if (!gi.includes('.cws_credentials.json')) {
          fs.appendFileSync(gitignorePath, '\n.cws_credentials.json\n');
        }
      }

      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end([
        '<!doctype html>',
        '<html lang="zh-CN"><head><meta charset="utf-8"><title>DropGuard OAuth</title></head>',
        '<body style="font-family: system-ui; text-align: center; margin-top: 100px;">',
        '<h1 style="color: #10b981;">授权成功！</h1>',
        '<p style="font-size: 16px; color: #4b5563;">已成功捕获 Chrome Web Store API 凭据，你可以关闭此页面返回终端了。</p>',
        '</body></html>'
      ].join(''));

      if (typeof onComplete === 'function') {
        onComplete(0);
      }
    } catch (err) {
      const msg = err && err.message ? err.message : String(err);
      console.error('❌ 换取 Token 失败:', msg);
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(`Token exchange failed: ${msg}`);
      if (typeof onComplete === 'function') {
        onComplete(1);
      }
    }
  };
}

function main() {
  const clientId = process.env.CWS_CLIENT_ID;
  const clientSecret = process.env.CWS_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    console.error('\n❌ [DropGuard Auth Error] 缺少必要的环境变量 CWS_CLIENT_ID 或 CWS_CLIENT_SECRET！');
    console.error('为了保护 Google Cloud OAuth 凭据安全，禁止在代码库中硬编码 Client ID 与 Client Secret。');
    console.error('请配置环境变量后再执行本脚本，例如：');
    console.error('  export CWS_CLIENT_ID="your-client-id.apps.googleusercontent.com"');
    console.error('  export CWS_CLIENT_SECRET="your-client-secret"');
    console.error('  node scripts/cws_auth.js\n');
    process.exit(1);
  }

  const state = generateOAuthState();
  const authUrl = buildAuthUrl(clientId, state, REDIRECT_URI);

  console.log('\n======================================================');
  console.log('🔗 请在浏览器打开以下授权链接进行登录授权：');
  console.log(authUrl);
  console.log('======================================================\n');

  openBrowser(authUrl, () => {
    console.log('🚀 已自动为你打开浏览器授权页面...');
  });

  let server;
  const handler = createAuthRequestHandler({
    clientId,
    clientSecret,
    expectedState: state,
    credPath: DEFAULT_CRED_PATH,
    port: PORT,
    onComplete: (exitCode) => {
      setTimeout(() => {
        if (server) {
          server.close();
        }
        process.exit(exitCode);
      }, exitCode === 0 ? 1000 : 100);
    }
  });

  server = http.createServer(handler);
  server.listen(PORT, '127.0.0.1', () => {
    console.log(`🎧 本地回调监听服务已就绪: http://127.0.0.1:${PORT}`);
  });
}

if (require.main === module) {
  main();
}

module.exports = {
  escapeHtml,
  generateOAuthState,
  isValidOAuthState,
  buildAuthUrl,
  openBrowser,
  writeCredentialsFile,
  exchangeCodeForToken,
  createAuthRequestHandler
};
