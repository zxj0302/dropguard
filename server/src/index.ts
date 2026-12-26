import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from '@hono/node-server';
import { getConnInfo } from '@hono/node-server/conninfo';
import type { Context } from 'hono';
import {
  app,
  generateCheckoutToken,
  verifyAndConsumeCheckoutToken,
  verifyAndConsumeCheckoutTokenAsync,
  verifyStripeSignature,
  getCheckoutSecret,
  isDevMode,
  isDevOrAdminAuthorized,
  registerUsedTokensPersistence,
  type CloudflareBindings,
} from './app.js';
import {
  isValidDeviceId,
  registerNodeQuotaPersistence,
  registerClientIpFallback,
  type ProRecord,
} from './middleware/quota.js';

// Load .env file automatically if present (Node.js dev/test only)
try {
  if (typeof process !== 'undefined' && typeof process.cwd === 'function') {
    const cwd = process.cwd();
    const envCandidates = ['./server/.env', '.env', path.resolve(cwd, 'server/.env'), path.resolve(cwd, '.env')];
    for (const candidate of envCandidates) {
      if (typeof fs !== 'undefined' && typeof fs.existsSync === 'function' && fs.existsSync(candidate)) {
        if (typeof process.loadEnvFile === 'function') {
          process.loadEnvFile(candidate);
        } else {
          const content = fs.readFileSync(candidate, 'utf-8');
          for (const line of content.split('\n')) {
            const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
            if (match) {
              const key = match[1];
              let value = (match[2] || '').trim();
              if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
                value = value.slice(1, -1);
              }
              if (!process.env[key]) process.env[key] = value;
            }
          }
        }
        break;
      }
    }
  }
} catch {
  // ignore
}

function getProStoragePath(): string | null {
  try {
    if (typeof process !== 'undefined' && process.env?.PRO_DEVICES_FILE) {
      return path.resolve(process.env.PRO_DEVICES_FILE);
    }
    if (typeof import.meta !== 'undefined' && typeof import.meta.url === 'string' && import.meta.url.startsWith('file:')) {
      const moduleDir = path.dirname(fileURLToPath(import.meta.url));
      const defaultProFile = path.resolve(moduleDir, '..', '.pro_devices.json');
      if (fs.existsSync(defaultProFile)) {
        return defaultProFile;
      }
      if (typeof process !== 'undefined' && typeof process.cwd === 'function') {
        const legacyFiles = [
          path.resolve(process.cwd(), 'server/.pro_devices.json'),
          path.resolve(process.cwd(), '.pro_devices.json'),
        ];
        for (const legacy of legacyFiles) {
          if (fs.existsSync(legacy)) return legacy;
        }
      }
      return defaultProFile;
    }
  } catch {
    // ignore
  }
  return null;
}

function parseProData(data: unknown): Map<string, ProRecord> {
  const map = new Map<string, ProRecord>();
  if (Array.isArray(data)) {
    for (const id of data) {
      if (isValidDeviceId(id)) map.set(id.trim(), { expiresAt: null });
    }
  } else if (data && typeof data === 'object') {
    const rawDevices =
      (data as { devices?: Record<string, unknown> }).devices ||
      (data as Record<string, unknown>);

    if (rawDevices && typeof rawDevices === 'object') {
      for (const [id, rec] of Object.entries(rawDevices)) {
        if (id === 'version' || !isValidDeviceId(id)) continue;
        const r: ProRecord = {};
        if (typeof rec === 'string' || typeof rec === 'boolean') {
          r.expiresAt = null;
        } else if (rec && typeof rec === 'object') {
          const recObj = rec as Record<string, any>;
          if (typeof recObj.expiresAt === 'number' && Number.isFinite(recObj.expiresAt)) {
            r.expiresAt = recObj.expiresAt;
          } else {
            r.expiresAt = null;
          }
          if (typeof recObj.plan === 'string') r.plan = recObj.plan;
          if (typeof recObj.activatedAt === 'number') r.activatedAt = recObj.activatedAt;
          if (typeof recObj.paymentIntent === 'string') r.paymentIntent = recObj.paymentIntent;
          if (Array.isArray(recObj.sessions)) {
            r.sessions = recObj.sessions.filter((x: any) => typeof x === 'string').slice(-20);
          }
        } else {
          r.expiresAt = null;
        }
        map.set(id.trim(), r);
      }
    } else {
      throw new Error('Unrecognized pro devices file structure');
    }
  } else {
    throw new Error('Unrecognized pro devices file structure');
  }
  return map;
}

function loadPersistedProDevices(): Map<string, ProRecord> {
  const target = getProStoragePath();
  if (!target || !fs.existsSync(target)) return new Map();
  try {
    return parseProData(JSON.parse(fs.readFileSync(target, 'utf-8')));
  } catch (err) {
    const corruptCopy = `${target}.corrupt-${Date.now()}.bak`;
    console.error(`[DropGuard Quota] ❌ Failed to load Pro devices file ${target}: ${(err as Error)?.message}`);
    try {
      fs.copyFileSync(target, corruptCopy);
      console.error(`[DropGuard Quota] Preserved unreadable file as ${corruptCopy}`);
    } catch (copyErr) {
      console.error(`[DropGuard Quota] Could not preserve unreadable file: ${(copyErr as Error)?.message}`);
    }
    const backup = `${target}.bak`;
    if (fs.existsSync(backup)) {
      try {
        const restored = parseProData(JSON.parse(fs.readFileSync(backup, 'utf-8')));
        console.error(`[DropGuard Quota] Recovered ${restored.size} Pro device(s) from ${backup}`);
        return restored;
      } catch (bakErr) {
        console.error(`[DropGuard Quota] Backup ${backup} also unreadable: ${(bakErr as Error)?.message}`);
      }
    }
    return new Map();
  }
}

function savePersistedProDevices(devices: Map<string, ProRecord>): boolean {
  const target = getProStoragePath();
  if (!target) return false;
  const tmp = `${target}.${process.pid}.${Date.now()}.tmp`;
  try {
    const payload = { version: 2, devices: Object.fromEntries(devices) };
    fs.writeFileSync(tmp, JSON.stringify(payload, null, 2), 'utf-8');
    if (fs.existsSync(target)) {
      try {
        fs.copyFileSync(target, `${target}.bak`);
      } catch (bakErr) {
        console.error(`[DropGuard Quota] Could not refresh backup: ${(bakErr as Error)?.message}`);
      }
    }
    fs.renameSync(tmp, target);
    return true;
  } catch (err) {
    console.error(`[DropGuard Quota] ❌ Failed to persist Pro devices to ${target}: ${(err as Error)?.message}`);
    try {
      if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
    } catch {
      // ignore
    }
    return false;
  }
}

function getUsedTokensFilePath(): string | null {
  try {
    if (typeof import.meta !== 'undefined' && typeof import.meta.url === 'string' && import.meta.url.startsWith('file:')) {
      return path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '.used_tokens.json');
    }
  } catch {
    // ignore
  }
  return null;
}

function loadPersistedUsedTokens(): Map<string, number> {
  const map = new Map<string, number>();
  try {
    const file = getUsedTokensFilePath();
    if (file && fs.existsSync(file)) {
      const data = JSON.parse(fs.readFileSync(file, 'utf-8'));
      const now = Date.now();
      if (data && typeof data === 'object') {
        for (const [t, exp] of Object.entries(data)) {
          if (typeof exp === 'number' && exp > now) {
            map.set(t, exp);
          }
        }
      }
    }
  } catch {
    // ignore
  }
  return map;
}

function savePersistedUsedTokens(tokens: Map<string, number>): void {
  try {
    const file = getUsedTokensFilePath();
    if (!file) return;
    const now = Date.now();
    const obj: Record<string, number> = {};
    for (const [t, exp] of tokens) {
      if (exp > now) obj[t] = exp;
    }
    const tmp = `${file}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(obj), 'utf-8');
    fs.renameSync(tmp, file);
  } catch {
    // ignore
  }
}

// Register Node-only hooks synchronously at import time
registerNodeQuotaPersistence(loadPersistedProDevices, savePersistedProDevices);
registerUsedTokensPersistence(loadPersistedUsedTokens, savePersistedUsedTokens);
registerClientIpFallback((c: Context) => getConnInfo(c).remote.address);

/**
 * Starts the HTTP server listener.
 */
export function startServer(customPort?: number) {
  const port = customPort ?? (Number(process.env.PORT) || 8787);
  const server = serve({
    fetch: app.fetch,
    port,
  });
  console.log(`[DropGuard Server] Listening on http://localhost:${port}`);
  return server;
}

/**
 * Checks whether this module is directly executed as the main application entrypoint.
 */
export function isMainModule(): boolean {
  if (typeof process === 'undefined' || !process.argv || !process.argv[1]) {
    return false;
  }
  if ((process.env?.NODE_ENV as string | undefined) === 'test' || process.env?.DISABLE_SERVER_AUTOSTART === 'true') {
    return false;
  }

  try {
    if (typeof import.meta === 'undefined' || typeof import.meta.url !== 'string' || !import.meta.url.startsWith('file:')) {
      return false;
    }
    const currentFilePath = fileURLToPath(import.meta.url);
    const executedFilePath = path.resolve(process.argv[1]);

    if (currentFilePath === executedFilePath) {
      return true;
    }

    try {
      if (fs.realpathSync(currentFilePath) === fs.realpathSync(executedFilePath)) {
        return true;
      }
    } catch {
      // Ignored
    }

    const stripExt = (p: string) => p.replace(/\.[cm]?[jt]sx?$/, '');
    return stripExt(currentFilePath) === stripExt(executedFilePath);
  } catch {
    return false;
  }
}

let serverInstance: ReturnType<typeof serve> | null = null;
if (isMainModule()) {
  serverInstance = startServer();
}

export {
  app,
  serverInstance,
  generateCheckoutToken,
  verifyAndConsumeCheckoutToken,
  verifyAndConsumeCheckoutTokenAsync,
  verifyStripeSignature,
  getCheckoutSecret,
  isDevMode,
  isDevOrAdminAuthorized,
  type CloudflareBindings,
};
export default app;
