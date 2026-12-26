/**
 * Cloudflare Workers entrypoint.
 * Exposes only the fetch handler and Durable Object classes so none of the Node-specific exports
 * from index.ts leak into the Workers runtime bundle.
 */
import app from './app.js';
import { QuotaLimiterDO } from './do/QuotaLimiterDO.js';

export { QuotaLimiterDO };

export default {
  fetch(request: Request, env: Env, ctx: ExecutionContext): Response | Promise<Response> {
    return app.fetch(request, env as any, ctx);
  },
} satisfies ExportedHandler<Env>;
