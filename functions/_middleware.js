// Add opt-in Clarity only to public static reading pages. Never instrument the SPA,
// private readings, personal tools, admin, APIs, embedded cards or error pages.
const HUBS = new Set(['/siddur/', '/tehillim/', '/sefer/', '/parasha/']);
const PRIVATE = /^\/(?:admin|api|y|n|shem|leiluy-nishmat|tehillim-yachad|kelim|embed|modaat-evel|ma-mevarchim|zmanei-hayom|zmanei-shabbat|odot)(?:\/|$)/;
const HOSTS = 'https://*.clarity.ms https://c.bing.com';
const STATIC_CSP = "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self' https://cloudflareinsights.com https://*.supabase.co wss://*.supabase.co https://cdn.jsdelivr.net https://fonts.googleapis.com https://fonts.gstatic.com; manifest-src 'self'; worker-src 'self'; object-src 'none'; frame-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'";
export function addClarityCsp(csp) {
  return csp.split(';').map(part => {
    const directive = part.trim().split(/\s+/)[0];
    return ['script-src','connect-src','img-src'].includes(directive) ? part + ' ' + HOSTS : part;
  }).join(';');
}
export async function onRequest(context) {
  const response = await context.next();
  const url = new URL(context.request.url);
  if (context.request.method !== 'GET' || response.status !== 200 ||
      url.hostname !== 'tfilah.com' || url.search ||
      !/^\/(?:[a-z0-9-]+\/)+$/.test(url.pathname) ||
      PRIVATE.test(url.pathname) ||
      !/^text\/html\b/i.test(response.headers.get('content-type') || '')) return response;
  const privacy = url.pathname === '/pratiyut/';
  try {
    const html = await response.clone().text();
    // Reader layout and a matching canonical are required; the SPA shell and
    // dynamic pages cannot accidentally qualify through an unknown route.
    const canonical = '<link rel="canonical" href="https://tfilah.com' + url.pathname + '">';
    if (!html.includes(canonical) || (!privacy && !HUBS.has(url.pathname) &&
        !/<body class="rd">/.test(html))) return response;
    if (!privacy && /<(?:form|input|textarea|iframe)\b|contenteditable\s*=\s*["']?true/i.test(html)) return response;
    const csp = response.headers.get('content-security-policy') || STATIC_CSP;
    if (!csp || !['script-src','connect-src','img-src'].every(d => csp.includes(d + ' '))) return response;
    const out = new Response(response.body, response);
    out.headers.set('content-security-policy', privacy ? csp : addClarityCsp(csp));
    if (!out.headers.has('x-frame-options')) out.headers.set('x-frame-options','DENY');
    if (!out.headers.has('x-content-type-options')) out.headers.set('x-content-type-options','nosniff');
    if (!out.headers.has('referrer-policy')) out.headers.set('referrer-policy','strict-origin-when-cross-origin');
    if (html.includes('/analytics/clarity.js')) return out;
    out.headers.delete('content-length');
    out.headers.delete('etag');
    return new HTMLRewriter().on('head', {
      element(el) { el.append('<script defer src="/analytics/clarity.js?v=2"></script>', {html:true}); }
    }).transform(out);
  } catch (_) { return response; }
}
