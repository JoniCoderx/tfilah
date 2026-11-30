// A picture of every printable prayer in tools/pdf-list.json, for the downloads page, the prayer pages and Google Images.
// Each picture is made from the built page itself (its heading, its nusach line and the opening of its text), so a
// picture never holds a text that differs from the page. Run after tools/prerender.py: node tools/build-pdf-images.js
// Output: img/tefilot/<file>.jpg (1080 x 1350) and img/tefilot/<file>-s.webp (240 x 300, for the cards).
// Options: node tools/build-pdf-images.js birkat-hamazon tefilat-haderech   (only these files)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'img', 'tefilot');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };
fs.mkdirSync(OUT, { recursive: true });
const only = process.argv.slice(2);
const list = JSON.parse(fs.readFileSync(path.join(__dirname, 'pdf-list.json'), 'utf8'));

const CSS = `
#tfposter{position:fixed;inset:0;z-index:99999;inline-size:1080px;block-size:1350px;direction:rtl;overflow:hidden;
  background:linear-gradient(160deg,#0B2E4F 0%,#0A5CA8 62%,#2F8FDD 100%);font-family:"Heebo","Assistant",Arial,sans-serif;color:#fff}
#tfposter .sun{position:absolute;inset-block-start:-170px;inset-inline-start:-150px;inline-size:520px;block-size:520px;border-radius:50%;background:radial-gradient(circle,rgba(255,228,138,.30),rgba(255,228,138,0) 68%)}
#tfposter .hd{position:absolute;inset-inline:64px;inset-block-start:54px;display:flex;align-items:center;justify-content:space-between}
#tfposter .hd svg{block-size:54px;inline-size:auto}
#tfposter .hd svg path:not([stroke]){fill:#fff}
#tfposter .tag{font-size:25px;font-weight:700;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.3);border-radius:999px;padding:9px 24px}
#tfposter h2{position:absolute;inset-inline:64px;inset-block-start:150px;margin:0;font-weight:900;line-height:1.08;letter-spacing:-.5px;text-wrap:balance}
#tfposter .nu{position:absolute;inset-inline:64px;margin:0;font-size:31px;font-weight:700;color:#FFE48A}
#tfposter .sheet{position:absolute;inset-inline:48px;inset-block-end:150px;background:#fff;border-radius:34px;box-shadow:0 34px 70px -24px rgba(0,16,44,.6);overflow:hidden;color:#16283A}
#tfposter .sheet .tx{padding:44px 50px 0;font-family:"Heebo","Assistant",Arial,sans-serif;font-size:39px;line-height:1.72;text-align:justify}
#tfposter .sheet .tx p{margin:0 0 20px}#tfposter .sheet .tx small{font-size:.86em;color:#4A6076}
#tfposter .sheet .tx h2,#tfposter .sheet .tx h3,#tfposter .sheet .tx h4{position:static;font-size:33px;font-weight:800;color:#0A5CA8;margin:6px 0 12px;line-height:1.3;letter-spacing:0}
#tfposter .sheet .tx b{font-weight:700}
#tfposter .sheet::after{content:"";position:absolute;inset-inline:0;inset-block-end:0;block-size:190px;background:linear-gradient(rgba(255,255,255,0),#fff 82%)}
#tfposter .ft{position:absolute;inset-inline:64px;inset-block-end:44px;display:flex;align-items:center;justify-content:space-between;gap:24px}
#tfposter .ft b{font-size:33px;font-weight:700}#tfposter .ft span{font-size:36px;font-weight:900;background:#FFE48A;color:#3A2A00;border-radius:999px;padding:11px 32px;direction:ltr}
`;

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  // the pages are served from the built files on disk; nothing is fetched from the network
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'tfilah.com' || u.pathname.startsWith('/api/')) return r.fulfill({ status: 204, body: '' });
    let f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (u.pathname.endsWith('/')) f = path.join(f, 'index.html');
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: fs.readFileSync(f), contentType: TYPES[path.extname(f)] || 'application/octet-stream' });
  });
  await ctx.addInitScript(() => { try { localStorage.setItem('tf-chanukah-pre', '1'); localStorage.setItem('tf-chanukah-chag', '1'); } catch (e) {} });
  const p = await ctx.newPage();
  let n = 0;
  for (const it of list) for (const v of it.versions) {
    if (only.length && !only.includes(v.file)) continue;
    await p.goto('https://tfilah.com' + v.path, { waitUntil: 'load' });
    await p.addStyleTag({ content: CSS });
    const ok = await p.evaluate(async ({ name, nusach }) => {
      const art = document.querySelector('article.text'), logo = document.querySelector('header.top .logo svg');
      if (!art || !logo) return false;
      const box = document.createElement('div'); box.id = 'tfposter';
      box.innerHTML = '<i class="sun"></i><div class="hd"></div><h2></h2><p class="nu"></p><div class="sheet"><div class="tx"></div></div><div class="ft"><b>להורדה ולהדפסה</b><span>tfilah.com</span></div>';
      box.querySelector('.hd').appendChild(logo.cloneNode(true));
      const tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = 'בניקוד מלא'; box.querySelector('.hd').appendChild(tag);
      const h = box.querySelector('h2'); h.textContent = name;
      const nu = box.querySelector('.nu'); nu.textContent = nusach ? 'נוסח ' + nusach : 'הנוסח המלא';
      // the opening of the text: whole blocks, as many as fill the sheet
      const tx = box.querySelector('.tx');
      for (const el of art.children) { if (/^(P|H2|H3|H4|DIV|BLOCKQUOTE)$/.test(el.tagName) && el.textContent.trim()) { const c = el.cloneNode(true); c.querySelectorAll('a,button,script,style,[hidden]').forEach(x => x.tagName === 'A' ? x.replaceWith(...x.childNodes) : x.remove()); c.removeAttribute('id'); tx.appendChild(c); } if (tx.children.length >= 14) break; }
      document.body.appendChild(box);
      await document.fonts.ready; await document.fonts.load('900 80px Heebo', name); await document.fonts.load('400 39px Heebo', 'א');
      // the heading as large as fits in two lines
      let fs = 112; h.style.fontSize = fs + 'px';
      while (fs > 60 && (h.scrollWidth > h.clientWidth + 1 || h.getBoundingClientRect().height > fs * 1.08 * 2 + 4)) { fs -= 4; h.style.fontSize = fs + 'px'; }
      const hb = h.getBoundingClientRect(); nu.style.insetBlockStart = (hb.bottom + 16) + 'px';
      box.querySelector('.sheet').style.insetBlockStart = (nu.getBoundingClientRect().bottom + 34) + 'px';
      return tx.textContent.trim().length > 20;
    }, { name: it.name, nusach: v.nusach });
    if (!ok) { console.log('skipped', v.file); continue; }
    await p.screenshot({ path: path.join(OUT, v.file + '.png'), clip: { x: 0, y: 0, width: 1080, height: 1350 } });
    n++;
  }
  console.log(n, 'pictures'); await b.close();
})();
