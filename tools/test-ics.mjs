// Tests for the calendar file of the daily reminder (/api/ics). Run: node --no-warnings tools/test-ics.mjs
import { onRequest as ics, calendar } from "../functions/api/ics.js";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://tfilah.com";
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL:", m); } };
const get = (q, method = "GET") => ics({ request: new Request(SITE + "/api/ics?" + q, { method }) });

// 28 Dec 2026 is a Monday, 1 Jan 2027 a Friday, 2 Jan 2027 a Shabbat
const r = await get("k=rachel&s=20261228&u=20270205&t=2000");
const body = await r.text();
ok(r.status === 200 && r.headers.get("content-type") === "text/calendar; charset=utf-8", "a good request answers a calendar file");
ok(/^inline/.test(r.headers.get("content-disposition")), "the file is served inline, so a phone offers to add it");
ok(body.startsWith("BEGIN:VCALENDAR\r\n") && body.endsWith("END:VCALENDAR\r\n"), "the file opens and closes as a calendar");
ok(!/[^\r]\n/.test(body), "every line ends with CRLF");
ok(body.split("\r\n").every(l => new TextEncoder().encode(l).length <= 75), "no line is longer than 75 bytes");
ok(body.includes("DTSTART:20261228T200000\r\n") && body.includes("DTEND:20261228T201500\r\n"), "the first reminder is on the day and hour asked for, in floating time");
ok(body.includes("RRULE:FREQ=WEEKLY;BYDAY=SU,MO,TU,WE,TH;UNTIL=20270205T235959\r\n"), "an evening reminder repeats Sunday to Thursday, until the last day");
ok((body.match(/BEGIN:VEVENT/g) || []).length === 1 && body.includes("BEGIN:VALARM"), "one event, with an alert");
const unfolded = body.replace(/\r\n /g, "");
ok(unfolded.includes("SUMMARY:סגולת רחל אמנו: נר\\, צדקה ותפילה"), "the title is whole after unfolding, with its comma escaped");
ok(unfolded.includes("https://tfilah.com/segulat-rachel-imenu/?utm_source=cal"), "the event links back to the page");
ok((await (await get("k=rachel&s=20261228&u=20270205&t=0800")).text()).includes("BYDAY=SU,MO,TU,WE,TH,FR;"), "a morning reminder also comes on Friday, never on Shabbat");
ok((await get("k=rachel&s=20270101&u=20270205&t=1300")).status === 200, "a noon reminder may start on a Friday");
ok((await get("k=rachel&s=20270101&u=20270205&t=2000")).status === 400, "an evening reminder may not start on a Friday");
ok((await get("k=rachel&s=20270102&u=20270205&t=0800")).status === 400, "no reminder starts on Shabbat");
ok((await get("k=other&s=20261228&u=20270205&t=2000")).status === 400, "an unknown custom is refused");
ok((await get("k=rachel&s=20261228&u=20270205&t=0915")).status === 400, "an hour that is not offered is refused");
ok((await get("k=rachel&s=20261228&u=20261227&t=2000")).status === 400, "a last day before the first is refused");
ok((await get("k=rachel&s=20261228&u=20270401&t=2000")).status === 400, "a span much longer than forty days is refused");
ok((await get("k=rachel&s=20270230&u=20270301&t=2000")).status === 400, "a day that does not exist is refused");
ok((await get("k=rachel&s=20261228%0D%0AX:1&u=20270205&t=2000")).status === 400, "nothing can be injected into the file");
ok((await get("k=rachel&s=20261228&u=20270205&t=2000", "POST")).status === 405, "only reading is allowed");
ok(calendar("rachel", "20261228", "20261228", "0800") !== null, "a single last day is a valid span");
const pk = (await (await get("k=perek&s=20261228&u=20270205&t=0800")).text()).replace(/\r\n /g, "");
ok(pk.includes("SUMMARY:פרק שירה: הקריאה היומית") && pk.includes("https://tfilah.com/perek-shira/?utm_source=cal"), "Perek Shira has its own reminder, linking to its own page");
ok(!pk.includes("רחל"), "the reminder of one custom does not mention the other");
const perek = readFileSync(join(ROOT, "perek-shira", "index.html"), "utf8");
ok(perek.includes('id="perek40ic"') && perek.includes("/api/ics?k=perek") && perek.includes("/cal/perek-shira/"), "the Perek Shira page offers the reminder and counts its use");
const page = readFileSync(join(ROOT, "segulat-rachel-imenu", "index.html"), "utf8");
ok(page.includes('id="r40ic"') && page.includes("/api/ics?k=rachel"), "the page of the custom offers the reminder");
ok(page.includes('href="#tefila"') && page.includes('id="tefila"'), "the page has a link straight to the prayer");

console.log(`${pass + fail} checks, ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
