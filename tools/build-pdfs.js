// Prints the prayers in tools/pdf-list.json to PDF files in pdf/, from the built pages themselves (the site's own
// print layout: the mark and address at the top, the text, the page address at the end), so a PDF never holds a text
// that differs from the page. Run after tools/prerender.py: node tools/build-pdfs.js   (or with file names, to print only those)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'pdf');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
fs.mkdirSync(OUT, { recursive: true });
const list = JSON.parse(fs.readFileSync(path.join(__dirname, 'pdf-list.json'), 'utf8'));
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
    await p.pdf({
      path: path.join(OUT, v.file + '.pdf'), format: 'A4', printBackground: true,
      margin: { top: '14mm', bottom: '16mm', left: '14mm', right: '14mm' }, displayHeaderFooter: true,
      headerTemplate: '<span></span>',
      footerTemplate: '<div style="width:100%;font:9px sans-serif;color:#7a8a99;text-align:center">tfilah.com &middot; <span class="pageNumber"></span> / <span class="totalPages"></span></div>'
    });
    n++;
  }
  console.log(n, 'PDF files'); await b.close();
})();
