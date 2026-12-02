// Real visitor ratings of the site's tools ("הכלי עזר לכם?"), one to five stars. Kept in D1 (binding DB).
//   POST /api/rate {k:"brachot", stars:1-5}  -> {ok, avg, count, show}
//   GET  /api/rate?k=brachot                 -> {avg, count, show}
// Rules:
//   * one rating per visitor per tool: the visitor is a one-way, shortened hash of the address and the browser, never the address itself
//   * at most IP_DAY ratings a day from one address, whatever the browser. Phone networks put many people behind one address,
//     so a low limit silently dropped real ratings (it was 2 until 2.12.2026)
//   * the score is shown, and handed to search engines, only from MIN_SHOW real ratings; before that nothing is shown.
//     The ratings are never topped up: a score that visitors did not give is against the search engines' rules and ours.
// The tool pages (functions/ma-mevarchim/index.js, functions/tehillim-yachad/index.js) add the score and the matching
// structured data to the page on the server, with decorate() below. Tests: node --no-warnings tools/test-rate.mjs

export const MIN_SHOW = 5;
export const IP_DAY = 20;
// the tools that can be rated, and the question each one asks
export const TOOLS = { brachot: "מה מברכים על", yachad: "תהילים יחד" };
const BOT = /bot|crawl|spider|slurp|lighthouse|headless|preview|facebookexternalhit|whatsapp|python|curl|wget|httpclient|java\//i;
const H = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const json = (o, status = 200, cache) => new Response(JSON.stringify(o), { status, headers: cache ? { ...H, "cache-control": cache } : H });

let ready = null;
const ensure = db => ready || (ready = db.batch([
  db.prepare("create table if not exists ratings (k text primary key, sum integer not null default 0, n integer not null default 0)"),
  db.prepare("create table if not exists rate_votes (k text not null, voter text not null, day text not null, ipd text not null, stars integer not null, primary key (k, voter))"),
  db.prepare("create index if not exists rate_votes_ipd_idx on rate_votes (ipd)")
]).catch(e => { ready = null; throw e; }));

async function hash(text, bytes) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].slice(0, bytes).map(b => b.toString(16).padStart(2, "0")).join("");
}

export const avgOf = a => (a && a.n ? Math.round((a.sum / a.n) * 10) / 10 : 0);
const pub = a => ({ avg: a && a.n >= MIN_SHOW ? avgOf(a) : 0, count: a && a.n >= MIN_SHOW ? a.n : 0, show: !!(a && a.n >= MIN_SHOW) });

// {sum, n} for a tool, or null when there is no database or the read fails
export async function readRating(env, k) {
  if (!env || !env.DB || !TOOLS[k]) return null;
  try { await ensure(env.DB); return (await env.DB.prepare("select sum, n from ratings where k = ?1").bind(k).first()) || { sum: 0, n: 0 }; }
  catch (e) { return null; }
}

export async function onRequest({ request, env }) {
  const db = env && env.DB;
  if (!db) return json({ avg: 0, count: 0, show: false }, 503);
  const url = new URL(request.url);
  if (request.method === "GET") {
    const a = await readRating(env, url.searchParams.get("k") || "");
    return a ? json(pub(a), 200, "public, max-age=300") : json({ avg: 0, count: 0, show: false }, 400);
  }
  if (request.method !== "POST") return json({ error: "method" }, 405);
  const origin = request.headers.get("origin");
  if (!origin || origin !== url.origin) return json({ error: "origin" }, 403);
  if (BOT.test(request.headers.get("user-agent") || "")) return json({ error: "bot" }, 403);
  let b; try { b = await request.json(); } catch (e) { return json({ error: "bad request" }, 400); }
  const k = String((b && b.k) || ""), stars = Number(b && b.stars);
  if (!TOOLS[k] || !Number.isInteger(stars) || stars < 1 || stars > 5) return json({ error: "bad request" }, 400);
  try {
    await ensure(db);
    const now = typeof env.NOW === "function" ? env.NOW() : Date.now();
    const day = new Date(now).toISOString().slice(0, 10);
    const ip = request.headers.get("cf-connecting-ip") || "", ua = request.headers.get("user-agent") || "";
    const voter = await hash("tf-rate|" + k + "|" + ip + "|" + ua, 12), ipd = await hash("tf-day|" + day + "|" + ip, 10);
    const cur = async () => (await db.prepare("select sum, n from ratings where k = ?1").bind(k).first()) || { sum: 0, n: 0 };
    if (await db.prepare("select 1 as x from rate_votes where k = ?1 and voter = ?2").bind(k, voter).first()) return json({ ok: true, already: true, ...pub(await cur()) });
    const today = await db.prepare("select count(*) as c from rate_votes where ipd = ?1").bind(ipd).first();
    if (today && today.c >= (Number(env.RATE_IP_DAY) || IP_DAY)) return json({ ok: true, already: true, ...pub(await cur()) });
    // the vote and the total change together; a second request from the same visitor loses on the primary key and changes nothing
    await db.batch([
      db.prepare("insert into rate_votes (k, voter, day, ipd, stars) values (?1, ?2, ?3, ?4, ?5) on conflict (k, voter) do nothing").bind(k, voter, day, ipd, stars),
      db.prepare("insert into ratings (k, sum, n) select ?1, coalesce(sum(stars), 0), count(*) from rate_votes where k = ?1 on conflict (k) do update set sum = excluded.sum, n = excluded.n").bind(k)
    ]);
    return json({ ok: true, ...pub(await cur()) });
  } catch (e) {
    return json({ error: "internal error" }, 500);
  }
}

// The tool's page as it is served: from MIN_SHOW ratings the visible score is filled in, and the same numbers are added to
// the page's WebApplication structured data (the <script id="ldapp">). Below that, or if anything is unexpected, the page is returned untouched.
export function decorate(html, a) {
  if (!a || a.n < MIN_SHOW) return html;
  const avg = avgOf(a), m = html.match(/<script type="application\/ld\+json" id="ldapp">([\s\S]*?)<\/script>/);
  if (!m || !html.includes('<p class="rsum" hidden></p>')) return html;
  let ld; try { ld = JSON.parse(m[1]); } catch (e) { return html; }
  ld.aggregateRating = { "@type": "AggregateRating", ratingValue: avg.toFixed(1), bestRating: "5", worstRating: "1", ratingCount: a.n };
  const full = Math.round(avg), n = a.n.toLocaleString("en-US");
  const score = `<p class="rsum" aria-label="דירוג ממוצע ${avg.toFixed(1)} מתוך 5 לפי ${n} דירוגים"><span class="rs" aria-hidden="true">${"★".repeat(full)}${"☆".repeat(5 - full)}</span><b>${avg.toFixed(1)}</b> מתוך 5 · ${n} דירוגים של גולשים</p>`;
  return html.replace(m[0], `<script type="application/ld+json" id="ldapp">${JSON.stringify(ld)}</script>`).replace('<p class="rsum" hidden></p>', score);
}

// Used by the two page functions: the built page, decorated when there are enough ratings
export async function servePage({ request, env }, k) {
  const page = await env.ASSETS.fetch(request);
  try {
    if (request.method !== "GET" || page.status !== 200 || !(page.headers.get("content-type") || "").includes("text/html")) return page;
    const a = await readRating(env, k);
    if (!a || a.n < MIN_SHOW) return page;
    const html = await page.clone().text(), out = decorate(html, a);
    if (out === html) return page;
    const h = new Headers(page.headers); h.delete("content-length"); h.delete("etag"); h.set("cache-control", "public, max-age=300");
    return new Response(out, { status: 200, headers: h });
  } catch (e) {
    return page;
  }
}
