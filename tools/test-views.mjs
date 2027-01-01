// Tests for the page and PDF download counters (/api/views). Run: node --no-warnings tools/test-views.mjs
import { fakeD1 } from "./d1-fake.mjs";
import { onRequest as views } from "../functions/api/views.js";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://tfilah.com";
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL:", m); } };
// the counter passes a URL to ASSETS.fetch, as Cloudflare allows
const assets = { fetch: async req => { const p = new URL(req.url || req).pathname; const f = join(ROOT, p.endsWith("/") ? p + "index.html" : p);
  return existsSync(f) ? new Response(readFileSync(f)) : new Response("nf", { status: 404 }); } };
const db = fakeD1();
const env = { DB: db, ASSETS: assets };
const post = (p, h = {}) => views({ request: new Request(SITE + "/api/views", { method: "POST", headers: { "content-type": "application/json", origin: SITE, "user-agent": "Mozilla/5.0 (iPhone)", ...h }, body: JSON.stringify({ p }) }), env });
const get = q => views({ request: new Request(SITE + "/api/views?" + q), env }).then(r => r.json());

ok((await (await post("/pdf/birkat-hamazon/")).json()).n === 1, "a download of a PDF that exists is counted");
await post("/pdf/birkat-hamazon/"); await post("/pdf/tefilat-haderech/");
ok((await (await post("/pdf/no-such-file/")).json()).n === 0, "a PDF that does not exist is not counted");
ok((await (await post("/pdf/birkat-hamazon/", { "user-agent": "Googlebot/2.1" })).json()).n === 2, "crawlers are not counted");
ok((await (await post("/pdf/birkat-hamazon/", { origin: "https://evil.example" })).json()).n === 2, "other sites are not counted");
const l = await get("list=pdf");
ok(l.rows.length === 2 && l.rows[0].p === "/pdf/birkat-hamazon/" && l.rows[0].n === 2, "the list answers every PDF count, most downloaded first");
await post("/perek-shira/");
ok((await get("list=pdf")).rows.length === 2, "page counts are not in the PDF list");
ok((await get("p=/perek-shira/")).n === 1, "page counts still work");
ok(readFileSync(join(ROOT, "tefilot-lehadpasa", "index.html"), "utf8").includes('data-pdf'), "the downloads page counts its downloads");
ok((await (await post("/cal/segulat-rachel-imenu/")).json()).n === 1, "adding the daily reminder to a calendar is counted");
ok((await (await post("/cal/perek-shira/")).json()).n === 1, "the reminder of Perek Shira is counted on its own row");
ok((await (await post("/cal/no-such-page/")).json()).n === 0, "a reminder of a page that has none is not counted");
ok((await get("list=pdf")).rows.length === 2, "reminder counts are not in the PDF list");

console.log(`${pass + fail} checks, ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
