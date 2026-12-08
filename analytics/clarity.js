/* Microsoft Clarity: opt-in analytics only, never advertising. */
(function ready() {
  'use strict';
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', ready, {once:true}); return; }
  var KEY = 'tf-clarity-consent-v1', PRIVACY = '/pratiyut/';
  if (!/^(?:www\.)?tfilah\.com$/.test(location.hostname) || window.top !== window.self || window.__tfClarityUI) return;
  window.__tfClarityUI = true;
  var privacy = location.pathname === PRIVACY;
  var home = location.pathname === '/' || location.pathname === '/index.html';
  var excluded = /^\/(?:admin|api|y|n|shem|leiluy-nishmat|tehillim-yachad|kelim|embed|modaat-evel|ma-mevarchim|zmanei-hayom|zmanei-shabbat|odot)(?:\/|$)/.test(location.pathname);
  if (excluded || home) return;
  var hubs = ['/siddur/','/tehillim/','/sefer/','/parasha/'];
  if (!privacy && !home && (!document.body || (!document.body.classList.contains('rd') && hubs.indexOf(location.pathname) === -1))) return;
  var blocked = navigator.webdriver || navigator.globalPrivacyControl || navigator.doNotTrack === '1' || window.doNotTrack === '1';
  try { blocked = blocked || !!localStorage.getItem('tf-admin'); } catch (_) { blocked = true; }
  function stored() { try { return localStorage.getItem(KEY); } catch (_) { return null; } }
  function clearCookies() {
    ['_clck','_clsk'].forEach(function (name) {
      document.cookie = name + '=; Max-Age=0; path=/; Secure; SameSite=Lax';
      document.cookie = name + '=; Max-Age=0; path=/; domain=tfilah.com; Secure; SameSite=Lax';
    });
  }
  var loaded = false;
  function load() {
    if (loaded || blocked || privacy || home || stored() !== 'granted' || location.search || location.hash) return;
    // Do not send a sensitive same-site referrer or a URL containing query data.
    try {
      if (document.referrer) {
        var ref = new URL(document.referrer);
        if (ref.origin === location.origin && (ref.search || ref.hash ||
          /^\/(?:admin|api|y|n|shem|leiluy-nishmat|tehillim-yachad|kelim|modaat-evel|odot)(?:\/|$)/.test(ref.pathname))) return;
      }
    } catch (_) { return; }
    if (document.querySelector('form,input,textarea,iframe,[contenteditable="true"]')) return;
    if (document.querySelector('script[src*="clarity.ms/tag/"]') || window.clarity) return;
    loaded = true;
    // Mask all page content; Clarity still measures interaction positions/scrolling.
    document.documentElement.setAttribute('data-clarity-mask','true');
    document.body.setAttribute('data-clarity-mask','true');
    window.clarity = function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    window.clarity('consentv2', {ad_Storage:'denied', analytics_Storage:'granted'});
    var tag = document.createElement('script');
    tag.async = true; tag.src = 'https://www.clarity.ms/tag/zq2f2iaf0m';
    document.head.appendChild(tag);
  }
  function save(value) {
    if (blocked && value === 'granted') return;
    try { localStorage.setItem(KEY,value); } catch (_) { return; }
    if (value === 'denied') {
      if (loaded && typeof window.clarity === 'function') {
        window.clarity('consentv2',{ad_Storage:'denied',analytics_Storage:'denied'});
        clearCookies(); location.reload(); return;
      }
      clearCookies();
    }
    if (privacy) { draw(); return; }
    if (panel) panel.remove();
    if (value === 'granted') load();
  }
  var panel;
  function draw() {
    if (panel) panel.remove();
    panel = document.createElement('aside');
    panel.id = 'tf-clarity-consent'; panel.setAttribute('dir','rtl'); panel.setAttribute('aria-label','העדפות פרטיות');
    // On reading pages: one slim bar at the bottom, so the prayer text stays in view.
    panel.style.cssText = privacy ? 'margin:1rem 0;padding:1rem;border:1px solid #b6cddd;border-radius:12px;background:#fff;color:#0b2e4f' :
      'position:fixed;z-index:2147482999;bottom:8px;right:8px;left:8px;max-width:560px;margin:auto;padding:8px 12px;background:#fff;color:#0b2e4f;border:1px solid #b6cddd;border-radius:12px;box-shadow:0 4px 20px #0002;font:inherit;font-size:.86rem;line-height:1.4;display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px';
    var p = document.createElement('p');
    p.style.cssText = privacy ? 'margin:0 0 8px' : 'margin:0;flex:1 1 9.5rem';
    p.textContent = privacy ? 'אפשר לאשר מדידת שימוש והקלטות שימוש ממוסכות באמצעות Microsoft Clarity, בדפי הקריאה הציבוריים בלבד. אין חובה לאשר, והאתר פועל באותה צורה גם בלי אישור.' :
      'מאשרים מדידת שימוש ממוסכת (Microsoft Clarity) כדי לשפר את האתר? ';
    if (blocked) p.textContent += ' המדידה חסומה בהגדרות הפרטיות של הדפדפן.';
    if (privacy) p.textContent += ' מצב נוכחי: ' + (blocked?'חסום':stored()==='granted'?'מאושר':stored()==='denied'?'לא מאושר':'טרם נבחר');
    panel.appendChild(p);
    function button(label,value) {
      var b = document.createElement('button'); b.type='button'; b.textContent=label;
      b.style.cssText='font:inherit;font-weight:700;color:'+(value==='granted'&&!privacy?'#fff':'#0b2e4f')+';background:'+(value==='granted'&&!privacy?'#0b2e4f':'#fff')+';border:1px solid #0b2e4f;border-radius:999px;padding:0 14px;white-space:nowrap;margin:'+(privacy?'4px':'0')+';cursor:pointer;min-height:44px';
      b.disabled=blocked && value==='granted';
      b.addEventListener('click',function(){save(value);}); panel.appendChild(b);
    }
    if (!privacy) {
      var a=document.createElement('a'); a.href=PRIVACY; a.textContent='פרטים';
      a.style.cssText='color:#0b2e4f;text-decoration:underline;white-space:nowrap'; p.appendChild(a);
    }
    button(privacy?'אישור מדידת שימוש':'אישור','granted'); button(privacy?'בלי מדידה':'לא תודה','denied');
    (privacy ? document.querySelector('main') || document.body : document.body).appendChild(panel);
  }
  if (blocked) { clearCookies(); if (privacy) draw(); return; }
  if (privacy || !stored()) draw();
  else if (stored() === 'granted') load();
  else clearCookies();
  window.addEventListener('storage',function(e) {
    if (e.key !== KEY) return;
    if (e.newValue !== 'granted') {
      if (loaded && typeof window.clarity === 'function') window.clarity('consentv2',{ad_Storage:'denied',analytics_Storage:'denied'});
      clearCookies();
    }
    location.reload();
  });
}());
