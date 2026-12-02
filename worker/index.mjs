// onwe-home — assets-first worker.
//
// Everything under ./site is served directly by Cloudflare's asset layer; this
// handler only runs when nothing matched. It answers with the real
// site/404.html fetched through the ASSETS binding.
//
// It used to carry its own copy of the 404 markup inlined as a string. That
// made two sources of truth for one page and they drifted: site/404.html was
// restyled onto the current design system while this file kept serving the
// retired dark/gold version. Never inline page markup here.

export default {
  async fetch(request, env) {
    const origin = new URL(request.url).origin;

    try {
      // Ask for the extensionless form first: the asset router rewrites
      // /404.html -> /404, and following that redirect costs a round trip.
      let res = await env.ASSETS.fetch(new URL('/404', origin));

      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get('location');
        if (loc) res = await env.ASSETS.fetch(new URL(loc, origin));
      }

      if (res.ok) {
        return new Response(await res.text(), {
          status: 404,
          headers: {
            'content-type': 'text/html; charset=utf-8',
            'cache-control': 'no-store',
            'x-content-type-options': 'nosniff',
          },
        });
      }
    } catch {
      // fall through to the text response below
    }

    // Only reached if the ASSETS binding is unavailable or 404.html is missing.
    return new Response('404 — page not found. Visit https://onwefrancis.pages.dev/', {
      status: 404,
      headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
    });
  },
};
