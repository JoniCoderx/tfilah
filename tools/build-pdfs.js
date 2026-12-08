// Prints the prayers in tools/pdf-list.json to PDF files in pdf/, from the built pages themselves (the site's own
// print layout: the mark and address at the top, the text, the page address at the end), so a PDF never holds a text
// that differs from the page. Run after tools/prerender.py: node tools/build-pdfs.js   (or with file names, to print only those)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'pdf');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
fs.mkdirSync(OUT, { recursive: true });
const list = JSON.parse(fs.readFileSync(path.join(__dirname, 'pdf-list.json'), 'utf8'));
const { execFileSync } = require('child_process');
// pages in the file, and the number of text lines on its last page (the footer line is not counted)
function shape(f) {
  const pages = +/Pages:\s+(\d+)/.exec(execFileSync('pdfinfo', [f], { encoding: 'utf8' }))[1];
  const t = execFileSync('pdftotext', ['-f', String(pages), '-l', String(pages), '-layout', f, '-'], { encoding: 'utf8' });
  return { pages, last: t.split('\n').filter(l => l.trim()).length - 1 };
}
// true when a page other than the last ends on a short line that closes with a colon (a heading cut off from its text)
function cutHead(f, pages) {
  for (let i = 1; i < pages; i++) {
    const l = execFileSync('pdftotext', ['-f', String(i), '-l', String(i), '-layout', f, '-'], { encoding: 'utf8' }).split('\n').map(x => x.trim()).filter(Boolean);
    const last = l[l.length - 2] || '';
    if (last.length < 40 && /:$|^:/.test(last)) return true;
  }
  return false;
}
const shrunk = [];
const only = process.argv.slice(2);   // node tools/build-pdfs.js birkat-hamazon  -> only these files
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext();
  // the pages are served from the built files on disk; nothing is fetched from the network
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'tfilah.com' || u.pathname.startsWith('/api/')) return r.fulfill({ status: 204, body: '' });
    let f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (u.pathname.endsWith('/')) f = path.join(f, 'index.html');
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: fs.readFileSync(f), contentType: TYPES[path.extname(f)] || 'application/octet-stream' });
  });
  const p = await ctx.newPage();
  let n = 0;
  for (const it of list) for (const v of it.versions) {
    if (only.length && !only.includes(v.file)) continue;
    await p.goto('https://tfilah.com' + v.path, { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    await p.evaluate(() => window.dispatchEvent(new Event('beforeprint')));   // the page ties its closing line to the last paragraph
    await p.emulateMedia({ media: 'print' });
    const out = path.join(OUT, v.file + '.pdf');
    // smaller means a zoom on the page's own content (the pdf scale option shifts a right-to-left page off the sheet)
    const print = async scale => { await p.evaluate(z => { document.body.style.zoom = z === 1 ? '' : z; }, scale); return p.pdf({
      path: out, format: 'A4', printBackground: true,
      margin: { top: '14mm', bottom: '16mm', left: '14mm', right: '14mm' }, displayHeaderFooter: true,
      headerTemplate: '<span></span>',
      footerTemplate: '<div style="width:100%;font:9px sans-serif;color:#7a8a99;text-align:center">tfilah.com &middot; <span class="pageNumber"></span> / <span class="totalPages"></span></div>'
    }); };
    await print(1);
    // a last page that holds only a few lines: print a little smaller, and keep that only if the page is saved
    const first = shape(out);
    if (first.pages > 1 && first.last <= 8) {
      let done = false;
      for (const sc of [0.97, 0.94, 0.91]) { await print(sc); const sh = shape(out); if (sh.pages < first.pages && !cutHead(out, sh.pages)) { done = true; shrunk.push(v.file + ' ' + sc); break; } }
      if (!done) await print(1);
    }
    n++;
  }
  console.log(n, 'PDF files'); if (shrunk.length) console.log('printed smaller to save a page:', shrunk.join(', ')); await b.close();
})();
