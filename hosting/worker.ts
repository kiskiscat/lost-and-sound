import type { D1Database } from '@cloudflare/workers-types';
import { handleRoom } from './rooms';
declare const __SITE_FILES__: Record<string, [string, string]>;
import { ApiError, requireInput } from './errors';
export default {
  async fetch(request: Request, env: { DB: D1Database }): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (!pathname.startsWith('/api/')) {
      const file = __SITE_FILES__[pathname === '/' ? '/index.html' : pathname];
      if (!Array.isArray(file)) return new Response('Not found', { status: 404 });
      if (request.method !== 'GET' && request.method !== 'HEAD')
        return new Response(null, { status: 405 });
      return new Response(
        request.method === 'HEAD'
          ? null
          : Uint8Array.from(atob(file[1]), (s) => s.charCodeAt(0)),
        {
          headers: {
            'Content-Type': file[0],
            'X-Content-Type-Options': 'nosniff',
            'Referrer-Policy': 'no-referrer',
          },
        },
      );
    }
    try {
      const match = /^\/api\/rooms(?:\/([\w-]+)(?:\/([a-z]+))?)?$/.exec(pathname);
      if (!match) throw new ApiError(404, 'Unknown route.');
      let body: Record<string, unknown> = {};
      if (request.method === 'POST' && request.body) {
        requireInput(
          Number(request.headers.get('content-length') ?? 0) <= 8192,
          'Request too large.',
        );
        const text = await request.text();
        requireInput(text.length <= 8192, 'Request too large.');
        if (text) {
          let value;
          try {
            value = JSON.parse(text);
          } catch {
            throw new ApiError(400, 'Invalid JSON.');
          }
          requireInput(
            value && typeof value === 'object' && !Array.isArray(value),
            'Expected an object.',
          );
          body = value;
        }
      }
      const result = await handleRoom(
        env.DB,
        request.method,
        match[1],
        match[2],
        request.headers.get('x-room-key') ?? '',
        body,
      );
      return Response.json(result, {
        status: request.method === 'POST' ? 201 : 200,
        headers: { 'Cache-Control': 'no-store' },
      });
    } catch (error) {
      const expected = error instanceof ApiError;
      return Response.json(
        { message: expected ? error.message : 'Could not process this request.' },
        { status: expected ? error.status : 500, headers: { 'Cache-Control': 'no-store' } },
      );
    }
  },
};
