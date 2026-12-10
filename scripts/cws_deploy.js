/**
 * Chrome Web Store Automated Deployment CLI
 * Official API v1.1
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

const CRED_PATH = path.join(__dirname, '..', '.cws_credentials.json');

function loadCredentials() {
  if (!fs.existsSync(CRED_PATH)) {
    throw new Error('未找到凭据文件 .cws_credentials.json，请先运行 node scripts/cws_auth.js 进行授权！');
  }
  return JSON.parse(fs.readFileSync(CRED_PATH, 'utf8'));
}

async function getAccessToken(creds) {
  const postData = new URLSearchParams({
    client_id: creds.client_id,
    client_secret: creds.client_secret,
    refresh_token: creds.refresh_token,
    grant_type: 'refresh_token'
  }).toString();

  return new Promise((resolve, reject) => {
    const req = https.request({
      hostname: 'oauth2.googleapis.com',
      port: 443,
      path: '/token',
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(postData)
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (json.access_token) {
            resolve(json.access_token);
          } else {
            reject(new Error('获取 access_token 失败: ' + (json.error_description || json.error || data)));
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

/**
 * Upload zip package to Chrome Web Store item
 */
async function uploadPackage(extensionId, zipFilePath, accessToken) {
  if (!fs.existsSync(zipFilePath)) {
    throw new Error(`找不到上传文件: ${zipFilePath}`);
  }
  const fileData = fs.readFileSync(zipFilePath);

  console.log(`📦 正在上传 ${path.basename(zipFilePath)} (${(fileData.length / 1024).toFixed(1)} KB) 到 Chrome Web Store...`);

  return new Promise((resolve, reject) => {
    const req = https.request({
      hostname: 'www.googleapis.com',
      port: 443,
      path: `/upload/chromewebstore/v1.1/items/${extensionId}`,
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'x-goog-api-version': '2',
        'Content-Type': 'application/zip',
        'Content-Length': fileData.length
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (json.uploadState === 'SUCCESS') {
            console.log('✅ 上传成功！状态:', json.uploadState);
            resolve(json);
          } else {
            console.error('❌ 上传未成功:', json);
            reject(new Error(json.itemError ? JSON.stringify(json.itemError) : data));
          }
        } catch (e) {
          reject(new Error(`响应解析失败 (${res.statusCode}): ${data}`));
        }
      });
    });
    req.on('error', reject);
    req.write(fileData);
    req.end();
  });
}

/**
 * Publish item for review (or publish directly if already passed)
 */
async function publishItem(extensionId, accessToken, target = 'default') {
  console.log(`🚀 正在向 Chrome Web Store 提交发布/审核 (target: ${target})...`);

  return new Promise((resolve, reject) => {
    const req = https.request({
      hostname: 'www.googleapis.com',
      port: 443,
      path: `/chromewebstore/v1.1/items/${extensionId}/publish?publishTarget=${target}`,
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'x-goog-api-version': '2',
        'Content-Length': 0
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (json.status && json.status.includes('OK')) {
            console.log('🎉 提交成功！结果:', json.status);
            resolve(json);
          } else {
            console.warn('⚠️ 提交发布响应:', json);
            resolve(json);
          }
        } catch (e) {
          reject(new Error(`发布响应解析失败 (${res.statusCode}): ${data}`));
        }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

/**
 * Query current item status
 */
async function getItemStatus(extensionId, accessToken) {
  return new Promise((resolve, reject) => {
    const req = https.request({
      hostname: 'www.googleapis.com',
      port: 443,
      path: `/chromewebstore/v1.1/items/${extensionId}?projection=draft`,
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'x-goog-api-version': '2'
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve(json);
        } catch (e) {
          reject(e);
        }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

// CLI handler
async function main() {
  const args = process.argv.slice(2);
  const command = args[0] || 'status';

  const creds = loadCredentials();
  const extensionId = args[1] || creds.extension_id || process.env.CWS_EXTENSION_ID;

  if (!extensionId) {
    console.error('❌ 缺少 Extension ID！');
    console.log('使用方式: node scripts/cws_deploy.js <status|upload|publish> <EXTENSION_ID> [zip_path]');
    console.log('提示: 你可以在 Chrome Web Store 开发者后台 URL 或扩展管理页找到这个 32 位的 Extension ID。');
    process.exit(1);
  }

  // Save extensionId into credentials for convenience if not already there
  if (!creds.extension_id && extensionId) {
    creds.extension_id = extensionId;
    fs.writeFileSync(CRED_PATH, JSON.stringify(creds, null, 2) + '\n');
  }

  console.log(`🔑 正在使用 OAuth 凭据连接 Chrome Web Store API...`);
  const accessToken = await getAccessToken(creds);
  console.log(`✨ 成功获取临时访问令牌 Access Token`);

  const manifestPath = path.join(__dirname, '..', 'extension', 'manifest.json');
  const manifestVer = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')).version : '1.0.6';
  const defaultZip = path.join(__dirname, '..', `dropguard-extension-v${manifestVer}.zip`);

  if (command === 'status') {
    const status = await getItemStatus(extensionId, accessToken);
    console.log('\n📊 扩展当前状态:');
    console.log(JSON.stringify(status, null, 2));
  } else if (command === 'upload') {
    const zipPath = args[2] || defaultZip;
    await uploadPackage(extensionId, zipPath, accessToken);
  } else if (command === 'publish') {
    await publishItem(extensionId, accessToken);
  } else if (command === 'all') {
    const zipPath = args[2] || defaultZip;
    await uploadPackage(extensionId, zipPath, accessToken);
    await publishItem(extensionId, accessToken);
  } else {
    console.log(`未知指令: ${command}`);
  }
}

if (require.main === module) {
  main().catch(err => {
    console.error('❌ 执行失败:', err.message);
    process.exit(1);
  });
}

module.exports = {
  loadCredentials,
  getAccessToken,
  uploadPackage,
  publishItem,
  getItemStatus
};
