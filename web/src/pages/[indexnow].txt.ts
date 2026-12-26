import type { APIRoute } from 'astro';
import { DEFAULT_INDEXNOW_KEY } from '@/lib/constants';

export function getStaticPaths() {
  const procEnv = (
    globalThis as { process?: { env?: Record<string, string | undefined> } }
  ).process?.env;
  const key = (import.meta.env.INDEXNOW_KEY || procEnv?.INDEXNOW_KEY || '').trim();
  if (
    key &&
    /^[a-zA-Z0-9-]{8,128}$/.test(key) &&
    key !== DEFAULT_INDEXNOW_KEY
  ) {
    return [{ params: { indexnow: key } }];
  }
  return [];
}

export const GET: APIRoute = ({ params }) => {
  return new Response(`${params.indexnow}\n`, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
