/**
 * Chrome Web Store Automated Deployment CLI
 * Official API v1.1
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

const CRED_PATH = path.join(__dirname, '..', '.cws_credentials.json');
const VALID_COMMANDS = new Set(['status', 'upload', 'publish', 'all']);
const EXTENSION_ID_RE = /^[a-p]{32}$/;

function printUsage(stream = process.stderr) {
  stream.write(
    [
      'Usage:',
      '  node scripts/cws_deploy.js <status|upload|publish|all> <EXTENSION_ID> [zip_path]',
      '',
      'Commands:',
      '  status   Query current draft item status',
      '  upload   Upload zip package (defaults to dropguard-extension-v<version>.zip)',
      '  publish  Publish item for review',
      '  all      Upload zip package and publish item',
      '',
      'Notes:',
      '  EXTENSION_ID must be a 32-character lowercase Chrome Web Store ID ([a-p]{32}).',
      '  If omitted, extension_id from .cws_credentials.json or CWS_EXTENSION_ID is used.'
    ].join('\n') + '\n'
  );
}

function isValidExtensionId(extensionId) {
  return typeof extensionId === 'string' && EXTENSION_ID_RE.test(extensionId);
}

function isPublishStatusOk(status) {
  if (Array.isArray(status)) {
    return status.includes('OK');
  }
  return status === 'OK';
}

function parseCliArgs(args) {
  if (args.includes('--help') || args.includes('-h')) {
    return { help: true };
  }

  const command = args[0] === undefined ? 'status' : args[0];
  if (!VALID_COMMANDS.has(command)) {
    throw new Error(`未知指令: ${command}`);
  }

  if (args.length > 3) {
    throw new Error(`参数过多: 期望最多 3 个参数，实际收到 ${args.length} 个`);
  }

  if (command === 'status' && args.length > 2) {
    throw new Error('status 指令仅接受 [EXTENSION_ID] 参数');
  }

  if (command === 'publish' && args.length > 2) {
    throw new Error('publish 指令仅接受 [EXTENSION_ID] 参数');
  }

  return {
    help: false,
    command,
    extensionIdArg: args[1],
    zipPathArg: args[2]
  };
}

function loadCredentials(credPath = CRED_PATH) {
  if (!fs.existsSync(credPath)) {
    throw new Error('未找到凭据文件 .cws_credentials.json，请先运行 node scripts/cws_auth.js 进行授权！');
  }
  return JSON.parse(fs.readFileSync(credPath, 'utf8'));
}

function saveCredentials(creds, credPath = CRED_PATH) {
  fs.writeFileSync(credPath, JSON.stringify(creds, null, 2) + '\n', { mode: 0o600 });
  fs.chmodSync(credPath, 0o600);
}

async function getAccessToken(creds, requestFn = https.request) {
  const postData = new URLSearchParams({
    client_id: creds.client_id,
    client_secret: creds.client_secret,
    refresh_token: creds.refresh_token,
    grant_type: 'refresh_token'
  }).toString();

  return new Promise((resolve, reject) => {
    const req = requestFn({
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
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if ((res.statusCode || 500) >= 400 || json.error || !json.access_token) {
            reject(new Error('获取 access_token 失败: ' + (json.error_description || json.error || data)));
            return;
          }
          resolve(json.access_token);
        } catch (e) {
          reject(new Error(`获取 access_token 响应解析失败 (${res.statusCode}): ${data}`));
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
async function uploadPackage(extensionId, zipFilePath, accessToken, requestFn = https.request) {
  if (!isValidExtensionId(extensionId)) {
    throw new Error(`无效的 Extension ID: ${extensionId}`);
  }
  if (!fs.existsSync(zipFilePath)) {
    throw new Error(`找不到上传文件: ${zipFilePath}`);
  }
  const fileData = fs.readFileSync(zipFilePath);

  console.log(`📦 正在上传 ${path.basename(zipFilePath)} (${(fileData.length / 1024).toFixed(1)} KB) 到 Chrome Web Store...`);

  return new Promise((resolve, reject) => {
    const req = requestFn({
      hostname: 'www.googleapis.com',
      port: 443,
      path: `/upload/chromewebstore/v1.1/items/${encodeURIComponent(extensionId)}`,
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'x-goog-api-version': '2',
        'Content-Type': 'application/zip',
        'Content-Length': fileData.length
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if ((res.statusCode || 500) >= 400 || json.error) {
            reject(new Error(`上传失败 (HTTP ${res.statusCode}): ${JSON.stringify(json.error || json)}`));
            return;
          }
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
async function publishItem(extensionId, accessToken, target = 'default', requestFn = https.request) {
  if (!isValidExtensionId(extensionId)) {
    throw new Error(`无效的 Extension ID: ${extensionId}`);
  }
  console.log(`🚀 正在向 Chrome Web Store 提交发布/审核 (target: ${target})...`);

  return new Promise((resolve, reject) => {
    const req = requestFn({
      hostname: 'www.googleapis.com',
      port: 443,
      path: `/chromewebstore/v1.1/items/${encodeURIComponent(extensionId)}/publish?publishTarget=${encodeURIComponent(target)}`,
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'x-goog-api-version': '2',
        'Content-Length': 0
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if ((res.statusCode || 500) >= 400 || json.error) {
            reject(new Error(`发布失败 (HTTP ${res.statusCode}): ${JSON.stringify(json.error || json)}`));
            return;
          }
          if (!isPublishStatusOk(json.status)) {
            reject(new Error(`发布未成功，状态: ${JSON.stringify(json.status ?? json)}`));
            return;
          }
          console.log('🎉 提交成功！结果:', json.status);
          resolve(json);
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
async function getItemStatus(extensionId, accessToken, requestFn = https.request) {
  if (!isValidExtensionId(extensionId)) {
    throw new Error(`无效的 Extension ID: ${extensionId}`);
  }
  return new Promise((resolve, reject) => {
    const req = requestFn({
      hostname: 'www.googleapis.com',
      port: 443,
      path: `/chromewebstore/v1.1/items/${encodeURIComponent(extensionId)}?projection=draft`,
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'x-goog-api-version': '2'
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if ((res.statusCode || 500) >= 400 || json.error) {
            reject(new Error(`查询状态失败 (HTTP ${res.statusCode}): ${JSON.stringify(json.error || json)}`));
            return;
          }
          resolve(json);
        } catch (e) {
          reject(new Error(`状态响应解析失败 (${res.statusCode}): ${data}`));
        }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

// CLI handler
async function main(argv = process.argv.slice(2)) {
  let parsed;
  try {
    parsed = parseCliArgs(argv);
  } catch (err) {
    console.error(`❌ ${err.message}`);
    printUsage(process.stderr);
    process.exit(1);
    return;
  }

  if (parsed.help) {
    printUsage(process.stdout);
    return;
  }

  const creds = loadCredentials();
  const extensionId = parsed.extensionIdArg || creds.extension_id || process.env.CWS_EXTENSION_ID;

  if (!extensionId) {
    console.error('❌ 缺少 Extension ID！');
    printUsage(process.stderr);
    process.exit(1);
    return;
  }

  if (!isValidExtensionId(extensionId)) {
    console.error(`❌ 无效的 Extension ID "${extensionId}"！必须是 32 位小写字母 ([a-p]{32})。`);
    printUsage(process.stderr);
    process.exit(1);
    return;
  }

  // Save extensionId into credentials for convenience if not already there
  if (!creds.extension_id && extensionId) {
    creds.extension_id = extensionId;
    saveCredentials(creds);
  }

  console.log('🔑 正在使用 OAuth 凭据连接 Chrome Web Store API...');
  const accessToken = await getAccessToken(creds);
  console.log('✨ 成功获取临时访问令牌 Access Token');

  const manifestPath = path.join(__dirname, '..', 'extension', 'manifest.json');
  const manifestVer = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')).version : '1.0.7';
  const defaultZip = path.join(__dirname, '..', `dropguard-extension-v${manifestVer}.zip`);

  if (parsed.command === 'status') {
    const status = await getItemStatus(extensionId, accessToken);
    console.log('\n📊 扩展当前状态:');
    console.log(JSON.stringify(status, null, 2));
  } else if (parsed.command === 'upload') {
    const zipPath = parsed.zipPathArg || defaultZip;
    await uploadPackage(extensionId, zipPath, accessToken);
  } else if (parsed.command === 'publish') {
    await publishItem(extensionId, accessToken);
  } else if (parsed.command === 'all') {
    const zipPath = parsed.zipPathArg || defaultZip;
    await uploadPackage(extensionId, zipPath, accessToken);
    await publishItem(extensionId, accessToken);
  }
}

if (require.main === module) {
  main().catch(err => {
    console.error('❌ 执行失败:', err.message);
    process.exit(1);
  });
}

module.exports = {
  EXTENSION_ID_RE,
  VALID_COMMANDS,
  printUsage,
  isValidExtensionId,
  isPublishStatusOk,
  parseCliArgs,
  loadCredentials,
  saveCredentials,
  getAccessToken,
  uploadPackage,
  publishItem,
  getItemStatus,
  main
};
