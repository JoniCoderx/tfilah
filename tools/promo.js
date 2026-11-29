/* Chanukah 5787: a small card at the bottom of the screen pointing to the Chanukah prayers.
   It shows at most once before the festival and once during it (remembered in this browser only), never on the Chanukah
   pages themselves, and not at all after the last day. Dates are those on /chanukah/: first candle Friday evening 4.12.2026,
   eighth candle Friday evening 11.12.2026. Remove this file and its two includes (tools/prerender.py, tools/build.py) after Chanukah. */
(function () {
  try {
    var now = new Date(), y = now.getFullYear(), m = now.getMonth() + 1, d = now.getDate();
    if (y !== 2026 || m !== 11 && m !== 12 || m === 12 && d > 12) return;
    var p = location.pathname, h = location.hash;
    if (/^\/(chanukah|maoz-tzur|hanerot-halalu|al-hanisim-|embed|admin|y)\b/.test(p) || /^#ch/.test(h)) return;
    var phase = m === 12 && d >= 4 ? "chag" : "pre", key = "tf-chanukah-" + phase;
    try { if (localStorage.getItem(key)) return; } catch (e) { return; }
    var ORD = ["", "ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שביעי", "שמיני"];
    var title, text;
    if (phase === "pre") {
      var left = Math.round((Date.UTC(2026, 11, 4) - Date.UTC(y, m - 1, d)) / 864e5);
      title = left === 1 ? "חנוכה מתחיל מחר בערב" : "חנוכה מתחיל בעוד " + left + " ימים";
      text = "ברכות הדלקת הנרות, הנרות הללו ומעוז צור, בניקוד מלא ובכל הנוסחים.";
    } else if (d <= 11) {
      title = "חנוכה שמח!";
      text = "הערב מדליקים את הנר ה" + ORD[d - 3] + ". ברכות ההדלקה, הנרות הללו ומעוז צור מחכים לכם.";
    } else {
      title = "חנוכה שמח!";
      text = "היום יום אחרון של חנוכה. על הניסים, הלל וכל תפילות החג.";
    }
    var css = ".chp{position:fixed;inset-inline:12px;bottom:12px;z-index:60;max-width:420px;margin-inline-start:auto;background:#0B2E4F;color:#fff;border-radius:18px;"
      + "padding:16px 16px 14px;box-shadow:0 18px 40px -12px rgba(0,20,50,.55);display:grid;grid-template-columns:auto 1fr;gap:4px 12px;font-family:inherit;"
      + "transform:translateY(130%);transition:transform .35s ease}.chp.on{transform:none}"
      + ".chp .ci{grid-row:span 2;font-size:34px;line-height:1;align-self:start;font-family:'Noto Color Emoji','Apple Color Emoji','Segoe UI Emoji',sans-serif}"
      + ".chp b{font-size:17px;font-weight:800;padding-inline-end:26px}.chp p{margin:0;font-size:14px;line-height:1.5;color:#CFE3F5}"
      + ".chp .ca{grid-column:1/-1;display:flex;gap:8px;margin-top:10px}"
      + ".chp .ca a{flex:1;display:inline-flex;align-items:center;justify-content:center;min-height:44px;border-radius:12px;background:#FFE48A;color:#3A2A00;font-weight:800;text-decoration:none;font-size:15px}"
      + ".chp .ca button{min-height:44px;padding:0 14px;border-radius:12px;border:1px solid rgba(255,255,255,.3);background:transparent;color:#fff;font:inherit;font-weight:700;font-size:14px;cursor:pointer}"
      + ".chp .cx{position:absolute;top:8px;inset-inline-end:8px;width:36px;height:36px;border:0;border-radius:50%;background:rgba(255,255,255,.12);color:#fff;font-size:20px;line-height:36px;cursor:pointer}"
      + "html[data-theme=dark] .chp{filter:invert(1) hue-rotate(180deg)}"
      + "@media (prefers-reduced-motion:reduce){.chp{transition:none}}@media print{.chp{display:none}}";
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    var box = document.createElement("div");
    box.className = "chp"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "תפילות לחנוכה");
    box.innerHTML = '<span class="ci" aria-hidden="true">🕎</span><b></b><p></p><div class="ca"><a href="/chanukah/?utm_source=popup">לתפילות חנוכה</a>'
      + '<button type="button" data-close>לא עכשיו</button></div><button type="button" class="cx" data-close aria-label="סגירה">×</button>';
    box.querySelector("b").textContent = title; box.querySelector("p").textContent = text;
    var close = function () { try { localStorage.setItem(key, "1"); } catch (e) {} box.classList.remove("on"); setTimeout(function () { box.remove(); }, 400); document.removeEventListener("keydown", esc); };
    var esc = function (e) { if (e.key === "Escape") close(); };
    box.addEventListener("click", function (e) { if (e.target.closest("[data-close]")) close(); else if (e.target.closest("a")) { try { localStorage.setItem(key, "1"); } catch (x) {} } });
    setTimeout(function () {
      document.body.appendChild(box); document.addEventListener("keydown", esc);
      requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add("on"); }); });
    }, 2500);
  } catch (e) {}
})();
