const ORIGIN = 'https://your-site.example';

export default {
  async fetch(request, env) {
    const u = new URL(request.url);
    const path = u.pathname;

    if (path === '/api/sync') {
      const json = (data, status = 200) =>
        Response.json(data, {
          status,
          headers: { 'Cache-Control': 'private, no-store' },
        });

      if (
        request.method !== 'POST'
        || request.headers.get('Origin') !== ORIGIN
      ) {
        return json({ ok: false, error: 'Forbidden' }, 403);
      }
      if (!request.headers.get('oai-authenticated-user-id')) {
        return json({ ok: false, error: 'Sign in required' }, 401);
      }
      if (!env.SYNC_TOKEN || !env.SYNC_URL) {
        return json({ ok: false, error: 'API not configured' }, 503);
      }

      try {
        const p = await request.json();
        let payload;

        if (p.action === 'read') {
          payload = { action: 'read' };
        } else if (
          p.action === 'write'
          && Number.isInteger(p.row)
          && p.row >= 4
          && p.row <= 33
          && Number.isInteger(p.week)
          && p.week >= 1
          && p.week <= 4
          && typeof p.name === 'string'
          && p.name.length < 250
          && typeof p.expected === 'string'
          && p.expected.length < 250
          && typeof p.value === 'string'
          && p.value.length < 200
          && /^[0-9.,x×&\s]*$/.test(p.value)
        ) {
          payload = {
            action: 'write',
            row: p.row,
            week: p.week,
            name: p.name,
            expected: p.expected,
            value: p.value,
          };
        } else {
          return json({ ok: false, error: 'Invalid request' }, 400);
        }

        const r = await fetch(env.SYNC_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, token: env.SYNC_TOKEN }),
          redirect: 'follow',
        });

        if (!r.ok) {
          return json({ ok: false, error: 'Google API unavailable' }, 502);
        }

        const d = await r.json();
        return json(d, d.ok ? 200 : 409);
      } catch {
        return json(
          { ok: false, error: 'Google API connection failed' },
          502,
        );
      }
    }

    const a = ASSETS[path === '/' ? '/index.html' : path];
    if (!a) {
      return new Response('Not found', { status: 404 });
    }

    return new Response(
      Uint8Array.from(atob(a[1]), (c) => c.charCodeAt(0)),
      {
        headers: {
          'Content-Type': a[0],
          'Cache-Control': 'no-cache',
        },
      },
    );
  },
};
