// The notice maker (/modaat-evel/, /modaat-azkara/, /modaa-leilui-nishmat/): a mourning notice, a memorial notice
// or a "for the soul of" notice, drawn on a canvas in the visitor's own browser. Nothing typed here is sent anywhere:
// no request carries the name or the address, and the analytics see only the page address. The fields are kept in
// sessionStorage, so that moving between the three kinds keeps what was typed, and they go when the tab is closed.
(function () {
  var box = document.getElementById('evel'); if (!box) return;
  var F = box.querySelector('form'), cv = document.getElementById('evc'), st = document.getElementById('evs');
  if (!F || !cv || !cv.getContext) return;
  var T = box.getAttribute('data-t'), W = 1400, H = 1000, B = 58, PAD = 46, FONT = 'TfNotice,Heebo,Arial,sans-serif';
  var ctx = cv.getContext('2d'), SIGN = { evel: 'המשפחה האבלה', azkara: 'המשפחה', ilui: '' };
  function el(n) { return F.elements[n]; }
  function val(n) { var e = el(n); return e ? String(e.value || '').replace(/\s+/g, ' ').trim() : ''; }
  function say(t) { st.textContent = ''; setTimeout(function () { st.textContent = t; }, 30); }

  // ---- the Hebrew date of a civil day, in letters ----
  function gem(n) {
    var s = '', v = [400, 300, 200, 100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1], c = 'תשרקצפעסנמלכיטחזוהדגבא';
    for (var i = 0; i < v.length; i++) while (n >= v[i]) { if (n === 15 || n === 16) { s += n === 15 ? 'טו' : 'טז'; n = 0; break; } s += c.charAt(i); n -= v[i]; }
    return s.length > 1 ? s.slice(0, -1) + '״' + s.slice(-1) : s + '׳';
  }
  function day(v) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(v || ''); return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)) : null; }
  function heb(d) {
    try {
      var o = {}; new Intl.DateTimeFormat('he-u-ca-hebrew-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).formatToParts(d).forEach(function (x) { o[x.type] = x.value; });
      var n = parseInt(o.day, 10), y = parseInt(o.year || o.relatedYear, 10);
      if (!n || !y || y < 5000 || !/^[א-ת]/.test(o.month || '')) return '';
      return gem(n) + ' ב' + o.month + ' ' + gem(y % 1000);
    } catch (e) { return ''; }
  }
  var WD = ['ביום ראשון', 'ביום שני', 'ביום שלישי', 'ביום רביעי', 'ביום חמישי', 'ביום שישי', 'במוצאי שבת'];
  function when(head) {            // "... ביום שישי, כ״ד בכסלו תשפ״ז, 4.12.26" and "בשעה 11:00 ב..."
    var d = day(val('date')), a = [], l1 = '', l2 = '', t = val('time'), p = val('place');
    if (d) { a.push(WD[d.getUTCDay()]); if (val('heb')) a.push(val('heb')); a.push(d.getUTCDate() + '.' + (d.getUTCMonth() + 1) + '.' + String(d.getUTCFullYear()).slice(2)); l1 = head + ' ' + a.join(', '); }
    if (t) l2 = 'בשעה ' + t.replace(/^0/, '');
    if (p) l2 += (l2 ? ' ' : '') + 'ב' + p;
    if (!l1 && l2) { l1 = head + ' ' + l2; l2 = ''; }
    return [l1, l2];
  }

  // ---- the lines of the notice ----
  function lines() {
    var f = el('g') && el('g').value === 'f', sfx = f ? 'ה' : 'ו', rel = val('rel'), L = [], w, x;
    var name = val('name'), hon = val('hon');
    function add(t, s, gap, o) { if (t) { o = o || {}; o.t = t; o.s = s; o.gap = gap || 0; L.push(o); } }
    function nm(gap) { L.push({ t: name || 'שם הנפטר', s: 150, gap: gap, hon: hon, ghost: !name, lh: 1.12 }); }
    if (T === 'evel') {
      add('ברוך דיין האמת', 58, 0);
      add((val('open') || 'בצער רב וביגון קודר אנו מודיעים על פטירת') + sfx + (rel ? '' : ' של'), 38, 8);
      if (rel) add('של ' + rel, 38, 0);
      nm(6);
      w = when('ההלוויה תתקיים');
      add(w[0], 42, 16); add(w[1], 42, 0);
      if (val('shiva')) add('יושבים שבעה ב' + val('shiva'), 40, 18);
      add(val('extra'), 36, val('shiva') ? 0 : 18);
      add(val('sign'), 36, 14, { left: 1 });
    } else if (T === 'azkara') {
      add('אזכרה', 70, 0);
      x = val('occ'); if (x === 'n') x = /^\d+$/.test(val('yrs')) && +val('yrs') > 1 ? 'במלאת ' + val('yrs') + ' שנים' : 'ביום השנה';
      add(x + ' לפטירת' + sfx + (rel ? '' : ' של'), 40, 8);
      if (rel) add('של ' + rel, 40, 0);
      nm(6);
      w = when('האזכרה תתקיים');
      add(w[0], 42, 16); add(w[1], 42, 0);
      add(val('extra'), 38, 14);
      add(val('sign'), 36, 14, { left: 1 });
    } else {
      add('לעילוי נשמת', 64, 0);
      nm(14);
      if (val('par')) add((f ? 'בת ' : 'בן ') + val('par'), 52, 0);
      if (val('heb')) add('נלב״ע ' + val('heb'), 44, 20);
      add(val('extra'), 40, 14);
      add('ת.נ.צ.ב.ה', 52, 24);
    }
    return L;
  }

  // ---- drawing ----
  function font(s) { ctx.font = '900 ' + s + 'px ' + FONT; }
  function width(t, s) { font(s); return ctx.measureText(t).width; }
  function lay(L, k, max) {        // every line gets a size that fits; a very long one is broken in two
    var out = [];
    L.forEach(function (l) {
      var s = l.s * k, hs = s * .3, hw = l.hon ? width(l.hon, hs) + s * .12 : 0, w = width(l.t, s), room = max - hw, r, i;
      if (w > room && !l.hon && w * .78 > room && l.t.indexOf(' ') > 0) {
        var ws = l.t.split(' '), best = 1, bd = 1e9, a, b;
        for (i = 1; i < ws.length; i++) { a = width(ws.slice(0, i).join(' '), s); b = width(ws.slice(i).join(' '), s); if (Math.abs(a - b) < bd) { bd = Math.abs(a - b); best = i; } }
        [ws.slice(0, best).join(' '), ws.slice(best).join(' ')].forEach(function (t, j) { var z = s * .82, q = width(t, z); if (q > max) z *= max / q; out.push({ t: t, s: z, gap: j ? 0 : l.gap * k, left: l.left }); });
        return;
      }
      if (l.hon !== undefined && w * .6 > room && l.t.indexOf(' ') > 0) {
        var ns = l.t.split(' '), nb = 1, nd = 1e9, n1, n2, z2;
        for (i = 1; i < ns.length; i++) { n1 = width(ns.slice(0, i).join(' '), s); n2 = width(ns.slice(i).join(' '), s); if (Math.abs(n1 - n2) < nd) { nd = Math.abs(n1 - n2); nb = i; } }
        n1 = ns.slice(0, nb).join(' '); n2 = ns.slice(nb).join(' '); z2 = s * .62; hs = Math.max(z2 * .3, 30 * k); hw = l.hon ? width(l.hon, hs) + z2 * .12 : 0;
        z2 = Math.min(z2, z2 * max / width(n1, z2), z2 * (max - hw) / width(n2, z2));
        out.push({ t: n1, s: z2, gap: l.gap * k, ghost: l.ghost, lh: 1.15 }); out.push({ t: n2, s: z2, gap: 0, hon: l.hon, hs: hs, ghost: l.ghost, lh: 1.15 });
        return;
      }
      if (w > room) { s *= room / w; hs = Math.max(s * .3, 30 * k); hw = l.hon ? width(l.hon, hs) + s * .12 : 0; w = width(l.t, s); if (w > max - hw) s *= (max - hw) / w; }
      r = { t: l.t, s: s, gap: l.gap * k, left: l.left, hon: l.hon, hs: hs, ghost: l.ghost, lh: l.lh };
      out.push(r);
    });
    return out;
  }
  function total(R) { return R.reduce(function (a, r) { return a + r.gap + r.s * (r.lh || 1.3); }, 0); }
  function draw() {
    var L = lines(), max = W - 2 * B - 2 * PAD, room = H - 2 * B - 2 * 30, R = lay(L, 1, max), h = total(R), y, cx = W / 2;
    if (h < room * .84) { var up = Math.min(1.55, room * .84 / h); R = lay(L, up, max); h = total(R); }
    if (h > room) { R = lay(L, room / h, max); h = total(R); if (h > room) { R = lay(L, room / h * room / h, max); h = total(R); } }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#fff'; ctx.fillRect(B, B, W - 2 * B, H - 2 * B);
    try { ctx.direction = 'rtl'; } catch (e) {}
    ctx.textBaseline = 'alphabetic';
    y = B + (H - 2 * B - h) / 2;
    R.forEach(function (r) {
      var lh = r.s * (r.lh || 1.3), base;
      y += r.gap; base = y + lh / 2 + r.s * .34; y += lh;
      ctx.fillStyle = r.ghost ? '#A9A9A9' : '#000';
      font(r.s);
      if (r.hon) {
        var wn = ctx.measureText(r.t).width, g = r.s * .12, wh = width(r.hon, r.hs), x = cx + (wn + g + wh) / 2;
        ctx.textAlign = 'right'; font(r.s); ctx.fillText(r.t, x, base); font(r.hs); ctx.fillText(r.hon, x - wn - g, base);
      } else if (r.left) { ctx.textAlign = 'left'; ctx.fillText(r.t, B + PAD, base); }
      else { ctx.textAlign = 'center'; ctx.fillText(r.t, cx, base); }
    });
    cv.setAttribute('aria-label', 'תצוגת המודעה: ' + L.map(function (l) { return l.t + (l.hon ? ' ' + l.hon : ''); }).join('. '));
  }
  var raf = 0;
  function paint() { if (raf) return; raf = (window.requestAnimationFrame || setTimeout)(function () { raf = 0; draw(); }); }

  // ---- the form ----
  var KEY = 'tf-evel', keep = ['name', 'g', 'hon', 'rel', 'date', 'time', 'heb', 'place', 'shiva', 'extra', 'par'];
  function sk(n) { return n === 'heb' && T === 'ilui' ? 'pet' : n; }   // the day of passing is not the day of the funeral
  function load() { try { var o = JSON.parse(sessionStorage.getItem(KEY) || '{}') || {}; keep.forEach(function (n) { var e = el(n); if (e && typeof o[sk(n)] === 'string' && o[sk(n)]) e.value = o[sk(n)]; }); } catch (e) {} }
  function save() { try { var o = JSON.parse(sessionStorage.getItem(KEY) || '{}') || {}; keep.forEach(function (n) { var e = el(n); if (e) o[sk(n)] = String(e.value || '').slice(0, 120); }); sessionStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  load();
  function shem() { var a = document.getElementById('evshem'); if (a) a.href = '/leiluy-nishmat/' + (val('name') ? '#name=' + encodeURIComponent(val('name')) : ''); }
  shem();
  if (el('sign') && !el('sign').value) el('sign').value = SIGN[T];
  var more = F.querySelector('.evm'); if (more && (val('rel') || val('extra'))) more.open = true;
  var lastAuto = el('date') && el('date').value ? heb(day(el('date').value)) : '';
  if (el('yrs')) el('yrs').parentNode.hidden = el('occ').value !== 'n';
  F.addEventListener('input', function (e) {
    var n = e.target && e.target.name;
    if (n === 'date' && el('heb') && T !== 'ilui') { var d = day(el('date').value), a = d ? heb(d) : ''; if (!el('heb').value || el('heb').value === lastAuto) el('heb').value = a; lastAuto = a; }
    if (n === 'occ' && el('yrs')) el('yrs').parentNode.hidden = el('occ').value !== 'n';
    save(); paint(); shem();
  });
  F.addEventListener('change', function () { save(); paint(); });
  F.addEventListener('submit', function (e) { e.preventDefault(); });

  // ---- sending, saving, printing ----
  function ready() { if (val('name')) return true; say('כתבו קודם את השם, והמודעה תהיה מוכנה.'); try { el('name').focus(); } catch (e) {} return false; }
  function blob(cb) { draw(); if (cv.toBlob) cv.toBlob(cb, 'image/png'); else cb(null); }
  function made() { try { document.dispatchEvent(new CustomEvent('tf-ev', { detail: 'share' })); } catch (x) {} }  /* counts that a notice was made; nothing typed is sent */
  function dl(b) { var a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = 'modaa.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); }
  box.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-ev]'); if (!b || !ready()) return;
    var k = b.getAttribute('data-ev');
    if (k === 'print') {
      draw();
      var p = document.getElementById('evpr') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'evpr', className: 'evpr' }));
      p.innerHTML = ''; var im = new Image(); im.alt = cv.getAttribute('aria-label') || 'המודעה'; im.onload = function () { document.body.classList.add('evp'); window.print(); }; im.src = cv.toDataURL('image/png'); p.appendChild(im);
      return;
    }
    blob(function (bl) {
      if (!bl) { say('הדפדפן הזה לא מאפשר לשמור את התמונה. אפשר לצלם את המסך.'); return; }
      made();
      if (k === 'share') {
        var f = null; try { f = new File([bl], 'modaa.png', { type: 'image/png' }); } catch (x) {}
        if (f && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f] }).catch(function () {}); return; }
        dl(bl); say('התמונה נשמרה במכשיר. עכשיו מצרפים אותה להודעה בוואטסאפ.'); return;
      }
      dl(bl); say('התמונה נשמרה במכשיר.');
    });
  });
  addEventListener('afterprint', function () { document.body.classList.remove('evp'); });

  draw();
  try {
    [['hebrew', 'U+0590-05FF,U+200C-2010,U+20AA,U+FB1D-FB4F'], ['latin', 'U+0000-00FF,U+2000-206F']].forEach(function (x) {
      var ff = new FontFace('TfNotice', 'url(/fonts/heebo-' + x[0] + '-900.woff2)', { weight: '900', unicodeRange: x[1] });
      document.fonts.add(ff); ff.load().then(draw, function () {});
    });
  } catch (e) {}
  window.__evelDraw = draw;
})();
