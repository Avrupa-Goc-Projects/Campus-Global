// Worker entry (plan 11.3). `/api/*` is routed here by `assets.run_worker_first`; everything else
// is answered by the static assets binding. Only POST /api/lead exists.
import { handleLead, type Env } from './lead';

const LEAD_PATHS = new Set(['/api/lead', '/api/lead/']);

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (LEAD_PATHS.has(pathname)) return handleLead(request, env);
    if (pathname.startsWith('/api/')) {
      return new Response(JSON.stringify({ ok: false, error: 'not_found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
      });
    }
    return env.ASSETS.fetch(request);
  },
};
