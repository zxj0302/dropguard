import type { Context } from 'hono';
import { getClientIp } from '../middleware/quota.js';

export interface TurnstileVerificationResult {
  ok: boolean;
  skipped: boolean;
  status?: 403;
  error?: 'TURNSTILE_FAILED';
  message?: string;
}

const TURNSTILE_SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const TURNSTILE_TIMEOUT_MS = 10_000;

function readEnvVar(c: Context, key: string): string {
  const fromCtx = (c?.env as Record<string, unknown> | undefined)?.[key];
  if (typeof fromCtx === 'string' && fromCtx.trim()) return fromCtx.trim();
  if (typeof process !== 'undefined' && typeof process.env?.[key] === 'string') {
    return process.env[key]!.trim();
  }
  return '';
}

export async function verifyTurnstileIfConfigured(
  c: Context,
  body?: Record<string, unknown> | null
): Promise<TurnstileVerificationResult> {
  const secretKey = readEnvVar(c, 'TURNSTILE_SECRET_KEY');
  if (!secretKey) {
    return { ok: true, skipped: true };
  }

  const enforceAll = readEnvVar(c, 'TURNSTILE_ENFORCE_ALL').toLowerCase() === 'true';
  const origin = (c.req.header('origin') || '').trim();
  const clientType = (c.req.header('x-dropguard-client') || '').trim().toLowerCase();
  const isWebOrigin =
    (origin !== '' && !origin.toLowerCase().startsWith('chrome-extension://')) ||
    clientType === 'web';

  if (!enforceAll && !isWebOrigin) {
    return { ok: true, skipped: true };
  }

  const rawToken =
    body?.cf_turnstile_response ??
    body?.['cf-turnstile-response'] ??
    body?.turnstile_token ??
    c.req.header('x-turnstile-token');

  const token = typeof rawToken === 'string' ? rawToken.trim() : '';
  if (!token || token.length > 2048) {
    return {
      ok: false,
      skipped: false,
      status: 403,
      error: 'TURNSTILE_FAILED',
      message: 'Turnstile verification token is missing or invalid.',
    };
  }

  const rawHostnames = readEnvVar(c, 'TURNSTILE_HOSTNAMES');
  const expectedHostnames = new Set(
    rawHostnames
      .split(',')
      .map((h) => h.trim().toLowerCase())
      .filter(Boolean)
  );

  const formParams = new URLSearchParams({
    secret: secretKey,
    response: token,
  });
  const remoteIp = getClientIp(c);
  if (remoteIp && remoteIp !== 'unknown') {
    formParams.set('remoteip', remoteIp);
  }

  try {
    const res = await fetch(TURNSTILE_SITEVERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formParams.toString(),
      signal: AbortSignal.timeout(TURNSTILE_TIMEOUT_MS),
    });

    if (!res.ok) {
      return {
        ok: false,
        skipped: false,
        status: 403,
        error: 'TURNSTILE_FAILED',
        message: 'Turnstile verification service rejected the request.',
      };
    }

    const result = (await res.json()) as {
      success?: boolean;
      hostname?: string;
    };

    if (result?.success !== true) {
      return {
        ok: false,
        skipped: false,
        status: 403,
        error: 'TURNSTILE_FAILED',
        message: 'Turnstile challenge verification failed.',
      };
    }

    if (expectedHostnames.size > 0) {
      const hostname = typeof result.hostname === 'string' ? result.hostname.trim().toLowerCase() : '';
      if (!hostname || !expectedHostnames.has(hostname)) {
        return {
          ok: false,
          skipped: false,
          status: 403,
          error: 'TURNSTILE_FAILED',
          message: 'Turnstile hostname verification failed.',
        };
      }
    }

    return { ok: true, skipped: false };
  } catch {
    return {
      ok: false,
      skipped: false,
      status: 403,
      error: 'TURNSTILE_FAILED',
      message: 'Turnstile verification failed. Please retry.',
    };
  }
}
