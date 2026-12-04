"""The notice maker: a mourning notice (/modaat-evel/), a memorial notice (/modaat-azkara/) and a notice
"for the soul of" (/modaa-leilui-nishmat/). The form and the copy of the three pages are here; the drawing is in
tools/evel.js. Nothing the visitor types leaves the browser. The phrasings are the customary ones of such notices;
the pages state no halacha."""
import os

EVEL_JS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "evel.js"), encoding="utf-8").read().strip()
EVEL_PATHS = {"evel": "/modaat-evel/", "azkara": "/modaat-azkara/", "ilui": "/modaa-leilui-nishmat/"}
EVEL_TABS = [("evel", "לוויה ושבעה"), ("azkara", "אזכרה"), ("ilui", "לעילוי נשמת")]
EVEL_IMG_V = "1"

EVEL_CSS = (
    ".evel{max-inline-size:34rem;margin-block-end:1.5rem}"
    ".evt{display:flex;gap:.4rem;margin-block-end:1rem}"
    ".evt a{flex:1;display:flex;align-items:center;justify-content:center;text-align:center;min-block-size:2.9rem;padding:.3rem .4rem;border-radius:999px;border:1px solid #9DB9CF;background:var(--surface);color:var(--ink2);font-weight:700;font-size:.92rem;line-height:1.2;text-decoration:none}"
    ".evt a[aria-current]{background:var(--ink);border-color:var(--ink);color:var(--paper)}"
    ".evf{border:1px solid var(--line);border-radius:1.25rem;background:var(--surface);padding:.9rem;display:grid;gap:.7rem}"
    ".evf label,.evf legend{display:block;font-weight:700;font-size:.9rem;color:var(--ink2);margin:0 0 .25rem;padding:0}"
    ".evf input[type=text],.evf input[type=date],.evf input[type=time],.evf input[type=number],.evf select{display:block;inline-size:100%;min-inline-size:0;min-block-size:2.9rem;border:1px solid #7FA2BC;border-radius:.75rem;padding:.5rem .8rem;font:inherit;font-size:1rem;background:var(--surface);color:var(--ink);-webkit-appearance:none;appearance:none}"
    ".evf select{background-image:linear-gradient(45deg,transparent 50%,currentColor 50%),linear-gradient(135deg,currentColor 50%,transparent 50%);background-position:1.05rem 55%,.7rem 55%;background-size:.36rem .36rem;background-repeat:no-repeat;padding-inline-end:2rem}"
    ".evf input:focus-visible,.evf select:focus-visible,.evg label:focus-within,.eva button:focus-visible,.evt a:focus-visible{outline:2px solid var(--stamp);outline-offset:2px}"
    ".evr{display:flex;gap:.6rem}.evr>div{flex:1;min-inline-size:0}"
    ".evf fieldset{border:0;margin:0;padding:0;min-inline-size:0}"
    ".evg{display:flex;gap:.5rem}.evg label{flex:1;display:flex;align-items:center;justify-content:center;gap:.45rem;min-block-size:2.9rem;margin:0;border:1px solid #7FA2BC;border-radius:.75rem;cursor:pointer;font-size:1rem;color:var(--ink)}"
    ".evg input{inline-size:1.1rem;block-size:1.1rem;margin:0;accent-color:var(--ink)}"
    ".evf small{display:block;font-size:.82rem;line-height:1.45;color:var(--muted);margin-block-start:.3rem}"
        "#evc{display:block;inline-size:100%;block-size:auto;background:#fff;outline:1px solid #8FA6B8;margin-block-start:1rem;border-radius:.4rem}"
    ".evf .sr{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%)}"
    ".evm{border-block-start:1px solid var(--line);padding-block-start:.2rem}.evm summary{display:flex;align-items:center;justify-content:space-between;min-block-size:2.9rem;cursor:pointer;list-style:none;font-weight:700;color:var(--stamp)}.evm summary::-webkit-details-marker{display:none}.evm summary::after{content:\"+\";font:400 1.5rem/1 var(--f-ui)}.evm[open] summary::after{content:\"−\"}.evmi{display:grid;gap:.8rem;padding-block:.3rem .2rem}"
    ".evth{margin-block-start:1.3rem;padding:1.1rem 1rem;border:1px solid var(--line);border-radius:1.25rem;background:var(--sunk);text-align:center}.evth b{display:block;font:900 1.2rem/1.25 var(--f-disp);color:var(--ink)}.evth p{margin:.3rem 0 .8rem;color:var(--ink2)}"
    ".evtb{display:flex;align-items:center;justify-content:center;min-block-size:3rem;border-radius:999px;background:var(--grad);color:#fff;font-weight:700;text-decoration:none}.evth div{display:flex;flex-wrap:wrap;justify-content:center;gap:.2rem 1.2rem;margin-block-start:.5rem}.evth div a{display:inline-flex;align-items:center;min-block-size:2.75rem;color:var(--stamp);font-weight:700}"
    "@media print{.evth{display:none}}"
    ".eva{display:flex;flex-wrap:wrap;gap:.6rem;margin-block-start:1rem}"
    ".eva button{flex:1 1 8.5rem;min-block-size:3rem;padding:.3rem .8rem;border-radius:999px;border:1px solid var(--stamp);background:var(--surface);color:var(--stamp);font:inherit;font-weight:700;font-size:1rem;cursor:pointer}"
    ".eva .evw{flex-basis:100%;background:#0B6B38;border-color:#0B6B38;color:#fff}"
    ".evs{min-block-size:1.5rem;margin:.6rem 0 0;text-align:center;font-weight:700;color:var(--ink)}"
    ".evn{margin:.3rem 0 0;text-align:center;font-size:.85rem;line-height:1.5;color:var(--muted)}"
    ".evfig{margin:1.2rem 0;max-inline-size:34rem}.evfig img{display:block;inline-size:100%;block-size:auto}.evfig figcaption{margin-block-start:.4rem;font-size:.85rem;color:var(--muted)}"
    ".evpr{display:none}"
    "@media print{body.evp>*{display:none!important}body.evp>.evpr{display:block!important}.evpr img{display:block;inline-size:100%;block-size:auto}}"
    "@page{size:A4 landscape;margin:10mm}"
)

_OPEN = ["בצער רב וביגון קודר אנו מודיעים על פטירת", "בלב כבד ובצער עמוק אנו מודיעים על פטירת", "בצער רב אנו מודיעים על פטירת"]


def _in(name, label, ph="", typ="text", hint="", extra=""):
    return (f'<div><label for="ev-{name}">{label}</label><input type="{typ}" id="ev-{name}" name="{name}"'
            + (f' placeholder="{ph}"' if ph else "") + (' maxlength="80" autocomplete="off"' if typ == "text" else "") + extra + ">"
            + (f"<small>{hint}</small>" if hint else "") + "</div>")


def evel_box(kind):
    tabs = "".join(f'<a href="{EVEL_PATHS[k]}"' + (' aria-current="page"' if k == kind else "") + f">{t}</a>" for k, t in EVEL_TABS)
    name = _in("name", "שם הנפטר או הנפטרת", "השם המלא", extra=' enterkeyhint="next"')
    gender = ('<fieldset><legend class="sr">לשון המודעה</legend><div class="evg"><label><input type="radio" name="g" value="m" checked>לזכר</label>'
              '<label><input type="radio" name="g" value="f">לנקבה</label></div></fieldset>')
    hon = ('<div><label for="ev-hon">תואר אחרי השם</label><select id="ev-hon" name="hon"><option value="ז״ל">ז״ל</option><option value="ע״ה">ע״ה</option>'
           '<option value="זצ״ל">זצ״ל</option><option value="">בלי תואר</option></select></div>')
    when = '<div class="evr">' + _in("date", "{d}", typ="date") + _in("time", "שעה", typ="time") + "</div>"
    heb = _in("heb", "התאריך העברי", "כ״ד בכסלו תשפ״ז", hint="מתמלא לבד. אחרי השקיעה היום העברי מתחלף, ואפשר לתקן כאן.")
    if kind == "evel":
        main = (name + gender + when.replace("{d}", "יום הלוויה")
                + _in("place", "מקום הלוויה", "בית העלמין ירקון, שער חסד")
                + _in("shiva", "יושבים שבעה ב…", "בית המנוח, רחוב ומספר, עיר"))
        more = (_in("rel", "הקרבה", "אבינו, סבנו ואחינו היקר")
                + '<div><label for="ev-open">פתיחה</label><select id="ev-open" name="open">' + "".join(f'<option value="{o}">{o}ו/ה</option>' for o in _OPEN) + "</select></div>"
                + hon + heb + _in("extra", "שורה נוספת", "שעות הביקור, או בקשת המשפחה") + _in("sign", "חתימה", "המשפחה האבלה"))
    elif kind == "azkara":
        main = (name + gender
                + '<div class="evr"><div><label for="ev-occ">מועד האזכרה</label><select id="ev-occ" name="occ"><option value="במלאת שלושים">במלאת שלושים</option>'
                  '<option value="במלאת שנה">במלאת שנה</option><option value="n">מספר שנים</option></select></div>'
                  '<div hidden><label for="ev-yrs">כמה שנים</label><input type="number" id="ev-yrs" name="yrs" min="2" max="120" inputmode="numeric" placeholder="5"></div></div>'
                + when.replace("{d}", "יום האזכרה")
                + _in("place", "מקום האזכרה", "בית העלמין ירקון, שער חסד"))
        more = (_in("rel", "הקרבה", "אבינו וסבנו היקר") + hon + heb
                + _in("extra", "שורה נוספת", "לאחר מכן ניפגש בבית המשפחה") + _in("sign", "חתימה", "המשפחה"))
    else:
        main = (name + gender + _in("par", "שם האב או האם", "אברהם")
                + _in("heb", "תאריך הפטירה העברי", "כ״ד בכסלו תשפ״ז"))
        more = hon + _in("extra", "שורה נוספת", "הלימוד היום מוקדש לעילוי נשמתו")
    return (f'<section class="evel" id="evel" data-t="{kind}" aria-label="יצירת המודעה"><nav class="evt" aria-label="סוג המודעה">{tabs}</nav>'
            f'<form class="evf" novalidate>{main}<details class="evm"><summary>עוד אפשרויות</summary><div class="evmi">{more}</div></details></form>'
            '<canvas id="evc" width="1400" height="1000" role="img" aria-label="תצוגת המודעה"></canvas>'
            '<div class="eva"><button type="button" class="evw" data-ev="share">שליחה בוואטסאפ</button>'
            '<button type="button" data-ev="dl">שמירת התמונה</button><button type="button" data-ev="print">הדפסה</button></div>'
            '<p class="evs" id="evs" role="status" aria-live="polite"></p>'
            '<p class="evn">הפרטים נשארים במכשיר שלכם ולא נשלחים אלינו.</p>'
            '<aside class="evth" aria-label="תהילים לעילוי נשמה"><b>תהילים לעילוי הנשמה</b><p>פותחים קריאה משותפת, וכל אחד מהמשפחה קורא פרק.</p>'
            '<a class="evtb" href="/tehillim-yachad/">קריאת תהילים משותפת</a>'
            '<div><a id="evshem" href="/leiluy-nishmat/">תהילים לפי אותיות השם</a><a href="/kaddish-yatom/">קדיש יתום</a></div></aside></section>')


def _fig(kind, alt, cap):
    return (f'<figure class="evfig"><img src="/img/modaot/{kind}.png?v={EVEL_IMG_V}" width="1400" height="1000" loading="lazy" decoding="async" alt="{alt}">'
            f"<figcaption>{cap}</figcaption></figure>")


def _qa(items):
    return "".join(f'<details class="qa"><summary>{q}</summary><p>{a}</p></details>' for q, a in items)


_Q_SEND = ("איך שולחים את המודעה בוואטסאפ?", "לוחצים על ”שליחה בוואטסאפ” ובוחרים איש קשר או קבוצה. במחשב התמונה נשמרת לתיקיית ההורדות, ומשם מצרפים אותה להודעה.")
_Q_PRINT = ("איך מדפיסים את המודעה?", "הכפתור ”הדפסה” פותח את המודעה לבדה על דף A4 לרוחב, בלי שאר העמוד. התמונה ברוחב 1400 פיקסלים, חדה גם על נייר.")
_Q_PRIV = ("מה קורה עם הפרטים שכתבתי?", "המודעה מצוירת בדפדפן שלכם. השם והכתובת לא נשלחים לשרת ולא נשמרים אצלנו. הם נשמרים רק בלשונית הפתוחה, ונמחקים כשסוגרים אותה.")
_Q_HEB = ("למה התאריך העברי לא תואם לשעת הערב?", "היום העברי מתחלף בערב, והכלי ממלא את התאריך העברי של שעות היום. אם האירוע אחרי השקיעה, מתקנים את השדה ביד.")
_Q_REG = ("צריך להירשם או להשאיר פרטים?", "לא. אין הרשמה ואין טופס פרטים. ממלאים, שולחים או מדפיסים, וזהו.")
_Q_LONG = ("מה קורה כששם או כתובת ארוכים במיוחד?", "האותיות מתכווצות לבד עד שהשורה נכנסת למסגרת, ושורה ארוכה מאוד נשברת לשתיים.")

EVEL_PAGES = {
    "evel": dict(
        title="מודעת אבל: יצירה אונליין, לוואטסאפ ולהדפסה",
        desc="יצירת מודעת אבל אונליין: כותבים את שם הנפטר, פרטי הלוויה וכתובת השבעה, ומקבלים מודעה בעיצוב המוכר, מוכנה לשליחה בוואטסאפ ולהדפסה. בלי הרשמה.",
        h1="יצירת מודעת אבל", crumb="מודעת אבל",
        lead="ממלאים כמה פרטים ומקבלים מודעת אבל מוכנה, לשליחה בוואטסאפ או להדפסה.",
        app="מודעת אבל: יצירה אונליין",
        app_desc="יצירת מודעת אבל בעיצוב המוכר, עם פרטי הלוויה והשבעה ותאריך עברי, לשליחה בוואטסאפ ולהדפסה.",
        body=('<div class="prose"><h2>מה כותבים במודעת אבל</h2><ul>'
              "<li><b>השם המלא</b> של הנפטר או הנפטרת, כפי שהכירו אותם.</li>"
              "<li><b>הקרבה</b> למי שמודיע: אבינו, אמנו, סבתנו, אחינו.</li>"
              "<li><b>הלוויה:</b> היום, התאריך, השעה והמקום, כולל שם השער או בית ההלוויות.</li>"
              "<li><b>השבעה:</b> הכתובת המלאה, ואם רוצים גם שעות הביקור.</li>"
              "<li><b>חתימה:</b> ”המשפחה האבלה”, או שמות בני המשפחה.</li></ul>"
              + "</div>"),
        fig=("evel", "דוגמה למודעת אבל: מסגרת שחורה, הכותרת ברוך דיין האמת, שם הנפטר באותיות גדולות, פרטי הלוויה וכתובת השבעה",
             "דוגמה למודעת אבל שנוצרה בכלי. השם והכתובת בדוגמה בדויים."),
        qa=[("אילו נוסחים יש לפתיחת מודעת אבל?", "בראש המודעה נכתב ”ברוך דיין האמת”, ואחריו אחת משלוש פתיחות: ”בצער רב וביגון קודר אנו מודיעים על פטירתו של…”, ”בלב כבד ובצער עמוק אנו מודיעים על פטירתה של…”, או ”בצער רב אנו מודיעים על פטירתו של…”. בוחרים תחת ”עוד אפשרויות”, ושם כותבים גם קרבה, שורה נוספת וחתימה."),
            _Q_SEND, _Q_PRINT, _Q_PRIV, _Q_HEB, _Q_LONG, _Q_REG],
        chips=[("בימי האבל", [("/kaddish-yatom/", "קדיש יתום"), ("/kaddish/", "כל סוגי הקדיש"), ("/tehillim/neshama/", "תהילים לעילוי נשמה"),
                              ("/tehillim/kever/", "תהילים לבית העלמין"), ("/leiluy-nishmat/", "תהילים לפי אותיות השם"), ("/tehillim-yachad/", "קריאת תהילים משותפת לעילוי נשמה")])]),
    "azkara": dict(
        title="מודעת אזכרה והזמנה לאזכרה: יצירה אונליין",
        desc="יצירת מודעת אזכרה אונליין, לשלושים או ליום השנה: כותבים את השם, היום, השעה ומקום המפגש, ומקבלים הזמנה לאזכרה מוכנה לשליחה בוואטסאפ ולהדפסה.",
        h1="יצירת מודעת אזכרה", crumb="מודעת אזכרה",
        lead="הזמנה לאזכרה, לשלושים או ליום השנה: ממלאים כמה פרטים ושולחים בוואטסאפ למשפחה ולחברים.",
        app="מודעת אזכרה: יצירה אונליין",
        app_desc="יצירת הזמנה לאזכרה, לשלושים או ליום השנה, עם תאריך עברי, לשליחה בוואטסאפ ולהדפסה.",
        body=('<div class="prose"><h2>מה כותבים בהזמנה לאזכרה</h2><ul>'
              "<li><b>השם המלא</b> של הנפטר או הנפטרת.</li>"
              "<li><b>המועד:</b> במלאת שלושים, במלאת שנה, או מספר השנים שעברו.</li>"
              "<li><b>היום, התאריך והשעה</b> שבהם נפגשים.</li>"
              "<li><b>המקום:</b> בית העלמין, השער, ואם צריך גם הגוש והחלקה.</li>"
              "<li><b>ההמשך:</b> אם נפגשים אחר כך בבית המשפחה, כותבים זאת בשורה הנוספת.</li></ul>"
              "<p>מתי חל יום השנה העברי? בודקים ב<a href=\"/kelim/yahr/\">חישוב יום השנה</a>.</p>"
              + "</div>"),
        fig=("azkara", "דוגמה למודעת אזכרה: מסגרת שחורה, הכותרת אזכרה, במלאת שנה לפטירתו, שם הנפטר באותיות גדולות, היום, השעה ומקום המפגש",
             "דוגמה למודעת אזכרה שנוצרה בכלי. השם והמקום בדוגמה בדויים."),
        qa=[("אפשר ליצור הזמנה לאזכרת שלושים וגם ליום השנה?", "כן. בשדה ”מועד האזכרה” בוחרים ”במלאת שלושים”, ”במלאת שנה” או ”מספר שנים”, וכותבים כמה שנים עברו."),
            _Q_SEND, _Q_PRINT, _Q_PRIV, _Q_HEB, _Q_LONG, _Q_REG],
        chips=[("לקראת האזכרה", [("/tehillim/kever/", "תהילים לבית העלמין"), ("/leiluy-nishmat/", "תהילים לפי אותיות השם"), ("/kaddish-yatom/", "קדיש יתום"),
                                 ("/sefer/yizkor/", "יזכור"), ("/kelim/yahr/", "חישוב יום השנה"), ("/tehillim/neshama/", "תהילים לעילוי נשמה")])]),
    "ilui": dict(
        title="מודעה לעילוי נשמת: תמונה לוואטסאפ ולהדפסה",
        desc="יצירת מודעה לעילוי נשמת: כותבים את שם הנפטר, שם האב או האם ותאריך הפטירה, ומקבלים תמונה מכובדת לשליחה בוואטסאפ, לקבוצת לימוד או להדפסה.",
        h1="מודעה לעילוי נשמת", crumb="מודעה לעילוי נשמת",
        lead="תמונה עם שם הנפטר, לצרף ללימוד, לקריאת תהילים או לקבוצת המשפחה.",
        app="מודעה לעילוי נשמת: יצירה אונליין",
        app_desc="יצירת מודעה לעילוי נשמת עם שם הנפטר ותאריך הפטירה, לשליחה בוואטסאפ ולהדפסה.",
        body=('<div class="prose"><h2>למה משמשת מודעה לעילוי נשמת</h2><ul>'
              "<li>לצרף להודעה בקבוצת המשפחה, כשמחלקים פרקי תהילים או לימוד.</li>"
              "<li>להדפיס ולהניח ליד שיעור, סעודה או נר זיכרון.</li>"
              "<li>לשלוח עם קישור ל<a href=\"/tehillim-yachad/\">קריאת תהילים משותפת</a>, שבה כל אחד קורא פרק עד שהספר נשלם.</li></ul>"
              + "</div>"),
        fig=("ilui", "דוגמה למודעה לעילוי נשמת: מסגרת שחורה, הכותרת לעילוי נשמת, שם הנפטר ושם אביו, תאריך הפטירה העברי ות.נ.צ.ב.ה",
             "דוגמה למודעה לעילוי נשמת שנוצרה בכלי. השם בדוגמה בדוי."),
        qa=[("אפשר לכתוב שם האם במקום שם האב?", "כן. כותבים בשדה את השם שרוצים, והוא נכתב במודעה אחרי ”בן” או ”בת”, לפי הלשון שבחרתם."),
            _Q_SEND, _Q_PRINT, _Q_PRIV, _Q_LONG, _Q_REG],
        chips=[("לעילוי נשמה", [("/tehillim-yachad/", "קריאת תהילים משותפת"), ("/tehillim/neshama/", "תהילים לעילוי נשמה"), ("/leiluy-nishmat/", "תהילים לפי אותיות השם"),
                                ("/kaddish-yatom/", "קדיש יתום"), ("/sefer/yizkor/", "יזכור")])]),
}


def evel_after(kind, chips):
    p = EVEL_PAGES[kind]
    return (evel_box(kind) + p["body"] + _fig(*p["fig"]) + _qa(p["qa"]) + "".join(chips(t, l) for t, l in p["chips"]))
