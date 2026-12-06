// The docs/ folder holds working notes for whoever maintains the site (docs/HANDOFF.md and the SEO notes). The files
// stay in the repository, and this function keeps them out of the site: every address under /docs/ answers 404.
export async function onRequest({ request, env }) {
  let body = 'Not found';
  try {
    const r = await env.ASSETS.fetch(new URL('/404.html', request.url));
    if (r.ok) body = await r.text();
  } catch (e) {}
  return new Response(body, { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-store' } });
}
