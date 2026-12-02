// Tests for the star ratings of the tools (/api/rate) and for the score the server adds to a tool's page.
// Run: node --no-warnings tools/test-rate.mjs
import { fakeD1 } from "./d1-fake.mjs";
import { onRequest as rate, decorate, readRating, servePage, MIN_SHOW } from "../functions/api/rate.js";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://tfilah.com";
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL:", m); } };
const db = fakeD1();
let now = Date.parse("2026-12-01T10:00:00Z");
const env = { DB: db, NOW: () => now };
const post = (body, ip = "1.1.1.1", h = {}) => rate({ request: new Request(SITE + "/api/rate", { method: "POST", body: JSON.stringify(body),
  headers: { "content-type": "application/json", origin: SITE, "user-agent": "Mozilla/5.0 (iPhone)", "cf-connecting-ip": ip, ...h } }), env });
const get = k => rate({ request: new Request(SITE + "/api/rate?k=" + k), env }).then(r => r.json());

// --- what is accepted ---
ok((await post({ k: "brachot", stars: 5 })).status === 200, "a rating is accepted");
ok((await post({ k: "brachot", stars: 6 })).status === 400, "six stars are refused");
ok((await post({ k: "brachot", stars: 2.5 }, "1.1.1.9")).status === 400, "half a star is refused");
ok((await post({ k: "nothing", stars: 5 })).status === 400, "an unknown tool is refused");
ok((await post({ k: "brachot", stars: 5 }, "2.2.2.2", { origin: "https://evil.example" })).status === 403, "another site cannot rate");
ok((await post({ k: "brachot", stars: 5 }, "2.2.2.2", { "user-agent": "Googlebot/2.1" })).status === 403, "a crawler cannot rate");
ok((await rate({ request: new Request(SITE + "/api/rate", { method: "DELETE" }), env })).status === 405, "other methods are refused");
ok((await rate({ request: new Request(SITE + "/api/rate?k=brachot"), env: {} })).status === 503, "without a database the answer is 503");

// --- one rating per visitor, a daily limit per address (set to 2 here; IP_DAY on the site) ---
env.RATE_IP_DAY = "2";
let a = await readRating(env, "brachot");
ok(a.n === 1 && a.sum === 5, "the first rating is stored");
const again = await (await post({ k: "brachot", stars: 1 })).json();
a = await readRating(env, "brachot");
ok(again.already === true && a.n === 1 && a.sum === 5, "the same visitor cannot rate the same tool twice");
ok((await (await post({ k: "yachad", stars: 4 })).json()).ok === true && (await readRating(env, "yachad")).n === 1, "the same visitor can rate another tool");
const third = await (await post({ k: "brachot", stars: 1 }, "1.1.1.1", { "user-agent": "Mozilla/5.0 (Other browser)" })).json();
ok(third.already === true && (await readRating(env, "brachot")).n === 1, "a third rating in a day from one address is not counted, whatever the browser");
now += 864e5;
ok((await (await post({ k: "brachot", stars: 3 }, "1.1.1.1", { "user-agent": "Mozilla/5.0 (Other browser)" })).json()).already !== true, "the next day the address may rate again from another browser");
const raw = db._raw.prepare("select * from rate_votes").all();
ok(raw.every(r => !JSON.stringify(r).includes("1.1.1.1")), "the address itself is never stored");

// --- nothing is shown before there are enough ratings ---
let g = await get("brachot");
ok(g.show === false && g.count === 0 && g.avg === 0, "below the minimum, the score and the count are not given out");
for (let i = 0; i < MIN_SHOW; i++) await post({ k: "brachot", stars: i % 2 ? 4 : 5 }, "9.9.9." + i);
a = await readRating(env, "brachot");
g = await get("brachot");
ok(a.n === MIN_SHOW + 2 && g.show === true && g.count === a.n && g.avg === Math.round(a.sum / a.n * 10) / 10, "from the minimum on, the real average and count are given");
ok((await get("yachad")).show === false, "each tool has its own score");

// --- the page the server sends ---
for (const [path, k] of [["ma-mevarchim", "brachot"], ["tehillim-yachad", "yachad"]]) {
  const html = readFileSync(join(ROOT, path, "index.html"), "utf8");
  ok(html.includes(`data-rate="${k}"`) && html.includes('<p class="rsum" hidden></p>') && html.includes('id="ldapp"'), path + ": the built page has the rating box and the marked structured data");
  ok(decorate(html, { sum: 40, n: MIN_SHOW - 1 }) === html, path + ": below the minimum the page is untouched");
  const out = decorate(html, { sum: 47, n: 10 });
  const ld = JSON.parse(out.match(/<script type="application\/ld\+json" id="ldapp">([\s\S]*?)<\/script>/)[1]);
  ok(ld["@type"] === "WebApplication" && ld.aggregateRating.ratingValue === "4.7" && ld.aggregateRating.ratingCount === 10 && ld.offers && ld.name, path + ": the structured data carries the real rating");
  ok(out.includes("<b>4.7</b> מתוך 5 · 10 דירוגים של גולשים") && !out.includes('<p class="rsum" hidden></p>'), path + ": the same numbers are visible on the page");
  ok((out.match(/application\/ld\+json/g) || []).length === (html.match(/application\/ld\+json/g) || []).length, path + ": no structured data is added or lost");
}
ok(decorate("<html>no markers</html>", { sum: 50, n: 10 }) === "<html>no markers</html>", "a page without the markers is returned as it is");
const banana = readFileSync(join(ROOT, "ma-mevarchim", "banana", "index.html"), "utf8");
ok(banana.includes('data-rate="brachot"') && !banana.includes('id="ldapp"'), "a food page collects ratings but does not claim the tool's score");

// --- the page function: untouched below the minimum or without a database, decorated above it ---
const page = p => new Response(readFileSync(join(ROOT, p, "index.html")), { headers: { "content-type": "text/html; charset=utf-8", "x-frame-options": "DENY" } });
const serve = (k, p, e) => servePage({ request: new Request(SITE + "/" + p + "/"), env: { ...e, ASSETS: { fetch: async () => page(p) } } }, k);
let r = await serve("brachot", "ma-mevarchim", env);
let body = await r.text();
ok(body.includes('"aggregateRating"') && r.headers.get("x-frame-options") === "DENY", "the tool page is served with its rating, keeping the page's headers");
r = await serve("yachad", "tehillim-yachad", env);
ok(!(await r.text()).includes("aggregateRating"), "a tool below the minimum is served untouched");
r = await serve("brachot", "ma-mevarchim", {});
ok(r.status === 200 && !(await r.text()).includes("aggregateRating"), "without a database the page is served untouched");
r = await serve("brachot", "ma-mevarchim", { DB: { prepare() { throw new Error("down"); }, batch() { throw new Error("down"); } } });
ok(r.status === 200 && (await r.text()).includes("מה מברכים"), "if the database fails the page is still served");

console.log(`${pass + fail} checks, ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
