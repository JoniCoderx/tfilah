"""The star rating of a tool ("הכלי עזר לכם?"): the box, its style and its script, shared by tools/prerender.py,
tools/brachot/build.py and tools/build.py. The numbers come from /api/rate (functions/api/rate.js); the score line
<p class="rsum" hidden></p> must stay exactly as written, because the server fills it in on the tool's own page."""

def rate_box(k, question, cls=""):
    names = ["כוכב אחד", "שני כוכבים", "שלושה כוכבים", "ארבעה כוכבים", "חמישה כוכבים"]
    stars = "".join(f'<button type="button" data-stars="{i + 1}" aria-label="{names[i]}">★</button>' for i in range(5))
    return (f'<section class="ratebox{" " + cls if cls else ""}" id="dirug" data-rate="{k}" aria-label="דירוג"><p class="rq">{question}</p>'
            f'<div class="rstars" role="group" aria-label="דירוג מאחד עד חמישה כוכבים">{stars}</div>'
            '<p class="rsum" hidden></p><p class="rthx" role="status" hidden></p></section>')

RATE_CSS = (".ratebox{margin:1.6rem auto 1rem;max-inline-size:26rem;padding:1rem 1.1rem;border:1px solid #E1EAF2;border-radius:1rem;background:#fff;text-align:center}"
            ".ratebox{scroll-margin-top:6rem}.ratebox:target{border-color:#F2B01E;box-shadow:0 0 0 3px rgba(242,176,30,.28)}"
            ".ratebox .rq{margin:0 0 .35rem;font-weight:800;font-size:1.05rem;color:#0B2E4F}"
            ".ratebox .rstars{display:inline-flex;gap:.15rem;direction:rtl}"
            ".ratebox .rstars button{inline-size:2.75rem;block-size:2.75rem;border:0;background:none;font-size:1.9rem;line-height:1;color:#C9D6E2;cursor:pointer;border-radius:.6rem;padding:0;transition:color .12s,transform .12s}"
            ".ratebox .rstars button.on{color:#F2B01E}.ratebox .rstars button:focus-visible{outline:2px solid #0A5CA8;outline-offset:2px}"
            ".ratebox .rstars[data-locked] button{cursor:default}"
            ".ratebox .rsum{margin:.45rem 0 0;font-size:.92rem;color:#4A6279}.ratebox .rsum b{color:#0B2E4F;font-size:1.05rem;margin-inline:.3rem}.ratebox .rsum .rs{color:#F2B01E;letter-spacing:.05em}"
            ".ratebox .rthx{margin:.45rem 0 0;font-size:.95rem;color:#0B2E4F;font-weight:700}.ratebox .rthx a{color:#0A5CA8}"
            ".ratebox .rthx.ok,.ratebox.mini .rthx.ok{display:inline-block;margin-block-start:.6rem;padding:.4rem .9rem;border-radius:999px;background:#E6F6EC;color:#0F6B3A;font-size:1rem}.ratebox .rthx.ok[hidden]{display:none}.ratebox .rthx.ok::before{content:\"✓ \"}"
            "html[data-theme=dark] .ratebox .rstars button.on,html[data-theme=dark] .ratebox .rsum .rs{filter:invert(1) hue-rotate(180deg)}"
            "@media (prefers-reduced-motion:reduce){.ratebox .rstars button{transition:none}}@media print{.ratebox{display:none}}")

# window.tfRate(box) wires one box; every box on the page is wired on load. A visitor who already rated sees their stars and no question.
RATE_JS = ("(function(){function wire(bx){if(!bx||bx.getAttribute('data-wired'))return;bx.setAttribute('data-wired','1');"
           "var k=bx.getAttribute('data-rate'),g=bx.querySelector('.rstars'),st=[].slice.call(bx.querySelectorAll('[data-stars]')),sum=bx.querySelector('.rsum'),thx=bx.querySelector('.rthx'),key='tf-rated-'+k,busy=false;"
            "function paint(n){st.forEach(function(b){b.classList.toggle('on',+b.getAttribute('data-stars')<=n)})}"
            "function lock(n){paint(n);g.setAttribute('data-locked','1');st.forEach(function(b){b.disabled=true})}"
            "function score(d){if(!d||!d.show||!sum.hidden)return;var f=Math.round(d.avg),s='';for(var i=0;i<5;i++)s+=i<f?'★':'☆';"
            "sum.textContent='';var a=document.createElement('span');a.className='rs';a.setAttribute('aria-hidden','true');a.textContent=s;var b=document.createElement('b');b.textContent=d.avg.toFixed(1);"
            "sum.appendChild(a);sum.appendChild(b);sum.appendChild(document.createTextNode(' מתוך 5 · '+d.count.toLocaleString('en-US')+' דירוגים של גולשים'));sum.hidden=false}"
            "var mine=0;try{mine=+localStorage.getItem(key)||0}catch(e){}if(mine>=1&&mine<=5){lock(mine);thx.textContent='הדירוג שלכם נרשם. תודה!';thx.className='rthx ok';thx.hidden=false}"
            "g.addEventListener('mouseover',function(e){var b=e.target.closest('[data-stars]');if(b&&!g.getAttribute('data-locked'))paint(+b.getAttribute('data-stars'))});"
            "g.addEventListener('mouseleave',function(){if(!g.getAttribute('data-locked'))paint(0)});"
            "g.addEventListener('click',function(e){var b=e.target.closest('[data-stars]');if(!b||busy||g.getAttribute('data-locked'))return;busy=true;var n=+b.getAttribute('data-stars');paint(n);"
            "fetch('/api/rate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({k:k,stars:n})}).then(function(r){return r.ok?r.json():Promise.reject()}).then(function(d){"
            "try{localStorage.setItem(key,String(n))}catch(x){}lock(n);thx.textContent='';"
            "if(n<3){thx.appendChild(document.createTextNode('תודה. נשמח לשמוע מה לשפר: '));var a=document.createElement('a');a.href='/odot/#kesher';a.textContent='כתבו לנו';thx.appendChild(a)}"
            "else{thx.textContent=d.already?'הדירוג שלכם כבר נרשם. תודה!':'הדירוג נרשם. תודה!';thx.className='rthx ok'}thx.hidden=false;score(d)})"
            ".catch(function(){busy=false;paint(0);thx.className='rthx';thx.textContent='הדירוג לא נרשם. נסו שוב בעוד רגע.';thx.hidden=false})});"
            "if(sum.hidden)fetch('/api/rate?k='+k).then(function(r){return r.ok?r.json():null}).then(score).catch(function(){})}"
            "window.tfRate=wire;[].forEach.call(document.querySelectorAll('[data-rate]'),wire);"
           "if(location.hash==='#dirug'){var go=function(){var d=document.getElementById('dirug');if(d)d.scrollIntoView({block:'center'})};addEventListener('load',function(){go();var on=true,stop=function(){on=false};['wheel','touchstart','keydown','mousedown'].forEach(function(e){addEventListener(e,stop,{once:true,passive:true})});var n=0,t=setInterval(function(){if(!on||++n>16){clearInterval(t);return}var d=document.getElementById('dirug');if(!d)return;var r=d.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)go()},300)})}})();")
