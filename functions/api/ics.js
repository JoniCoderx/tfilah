// A calendar file with one repeating reminder, for the forty-day customs that have a day tracker on the site.
//   GET /api/ics?k=rachel&s=20261228&u=20270205&t=2000
//     k  which custom (the list below)
//     s  the day of the first reminder, u the last day (both as the reader's own calendar shows them)
//     t  the hour: 0800, 1300 or 2000
// The answer is text/calendar. Nothing is read or stored: no database, no cookie, nothing about the reader.
// The times are "floating" (no time zone), so 20:00 means 20:00 wherever the reader's phone is.
// There is never a reminder on Shabbat, and none on Friday evening.

const KINDS = {
  rachel: {
    file: "rachel-40.ics",
    title: "סגולת רחל אמנו: נר, צדקה ותפילה",
    text: "התפילה ומעקב הימים באתר תפילה:",
    url: "https://tfilah.com/segulat-rachel-imenu/?utm_source=cal",
  },
  perek: {
    file: "perek-shira-40.ics",
    title: "פרק שירה: הקריאה היומית",
    text: "פרק שירה ומעקב הימים באתר תפילה:",
    url: "https://tfilah.com/perek-shira/?utm_source=cal",
  },
};
const HOURS = new Set(["0800", "1300", "2000"]);
const DAY = /^(20\d\d)(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])$/;
const MAX_SPAN = 45;                       // days between the first and the last reminder: forty days and a little slack

const bad = () => new Response("bad request", { status: 400, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });

function day(v) {                          // "20261228" -> a UTC date at midnight, or null when there is no such day
  const m = DAY.exec(v || "");
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCMonth() === +m[2] - 1 ? d : null;
}

const esc = s => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

function fold(line) {                      // RFC 5545: a line holds at most 75 bytes; a longer one continues after CRLF + space
  const enc = new TextEncoder();
  const out = [];
  let cur = "", size = 0;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    if (size + n > (out.length ? 74 : 75)) { out.push(cur); cur = ""; size = 0; }
    cur += ch; size += n;
  }
  out.push(cur);
  return out.join("\r\n ");
}

export function calendar(k, s, u, t, now = new Date()) {
  const kind = KINDS[k], first = day(s), last = day(u);
  if (!kind || !first || !last || !HOURS.has(t)) return null;
  const span = (last - first) / 864e5;
  if (span < 0 || span > MAX_SPAN) return null;
  const evening = t >= "1700";
  const wd = first.getUTCDay();
  if (wd === 6 || (evening && wd === 5)) return null;          // the first reminder must be on a day that has one
  const end = String(+t + 15).padStart(4, "0");                // a quarter of an hour; the three hours allowed never cross the hour
  const stamp = now.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//tfilah.com//40 days//HE", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${k}-${s}-${u}-${t}@tfilah.com`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${s}T${t}00`,
    `DTEND:${s}T${end}00`,
    `RRULE:FREQ=WEEKLY;BYDAY=${evening ? "SU,MO,TU,WE,TH" : "SU,MO,TU,WE,TH,FR"};UNTIL=${u}T235959`,
    `SUMMARY:${esc(kind.title)}`,
    `DESCRIPTION:${esc(kind.text + "\n" + kind.url)}`,
    `URL:${kind.url}`,
    "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(kind.title)}`, "TRIGGER:PT0M", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ];
  return { file: kind.file, body: lines.map(fold).join("\r\n") + "\r\n" };
}

export async function onRequest({ request }) {
  if (request.method !== "GET" && request.method !== "HEAD") return new Response("method not allowed", { status: 405 });
  const q = new URL(request.url).searchParams;
  const cal = calendar(q.get("k"), q.get("s"), q.get("u"), q.get("t"));
  if (!cal) return bad();
  return new Response(cal.body, { headers: {
    "content-type": "text/calendar; charset=utf-8",
    "content-disposition": `inline; filename="${cal.file}"`,          // inline: the iPhone opens its "add to calendar" sheet
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    "x-robots-tag": "noindex",
  } });
}
