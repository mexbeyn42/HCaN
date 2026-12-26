(function(){
var d=document,q=function(s,k){return (k||d).querySelector(s)},all=function(s,k){return [].slice.call((k||d).querySelectorAll(s))};
/* Sekmeler */
all(".tbt-s").forEach(function(s){var b=all("[role=tab]",s);function sec(x,odak){b.forEach(function(e){var a=e===x;e.setAttribute("aria-selected",a);e.tabIndex=a?0:-1;d.getElementById(e.getAttribute("aria-controls")).hidden=!a});if(odak)x.focus();var f=x.offsetLeft-s.offsetLeft;if(f<s.scrollLeft||f+x.offsetWidth>s.scrollLeft+s.clientWidth)s.scrollLeft=f-20}
b.forEach(function(e,i){e.addEventListener("click",function(){sec(e)});e.addEventListener("keydown",function(o){var y=o.key==="ArrowRight"?1:o.key==="ArrowLeft"?-1:0;if(y){o.preventDefault();sec(b[(i+y+b.length)%b.length],1)}})})});
/* Kapatılan bölümler hatırlanır */
var K="tbBlogKapali",kap=[];try{kap=JSON.parse(localStorage.getItem(K))||[]}catch(e){}
all("details.tbk[data-k]").forEach(function(e){if(kap.indexOf(e.dataset.k)>-1)e.open=false;e.addEventListener("toggle",function(){kap=kap.filter(function(x){return x!==e.dataset.k});if(!e.open)kap.push(e.dataset.k);try{localStorage.setItem(K,JSON.stringify(kap))}catch(x){}})});
/* Kayan manşet: 5 saniyede bir ilerler; üzerine gelince, dokununca, odaklanınca ya da sekme gizliyken durur */
all(".tbm").forEach(function(m){var r=q(".tbm-r",m),n=all(".tbm-n button",m),N=n.length,i=0,dur=0,z;if(N<2)return;
function git(k){i=(k+N)%N;r.scrollTo({left:i*r.clientWidth,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"})}
function isaret(){i=Math.round(r.scrollLeft/(r.clientWidth||1));n.forEach(function(b,k){k===i?b.setAttribute("aria-current","true"):b.removeAttribute("aria-current")})}
function kur(){clearInterval(z);if(!matchMedia("(prefers-reduced-motion:reduce)").matches)z=setInterval(function(){if(!dur&&!d.hidden)git(i+1)},5000)}
r.addEventListener("scroll",function(){clearTimeout(r.t);r.t=setTimeout(isaret,80)},{passive:true});
n.forEach(function(b,k){b.addEventListener("click",function(){git(k);kur()})});
all(".tbm-o",m).forEach(function(b){b.addEventListener("click",function(){git(i+ +b.dataset.y);kur()})});
[["mouseenter",1],["mouseleave",0],["focusin",1],["focusout",0],["touchstart",1],["touchend",0],["touchcancel",0]].forEach(function(o){m.addEventListener(o[0],function(){dur=o[1];if(!dur)kur()},{passive:true})});kur()});
/* Üst kısım: arama, yan menü */
var ab=q("[data-ara]"),af=d.getElementById("tb-ara");
if(ab&&af)ab.addEventListener("click",function(){af.hidden=!af.hidden;ab.setAttribute("aria-expanded",!af.hidden);if(!af.hidden)q("input",af).focus()});
var mb=q(".tb-mdug"),mn=d.getElementById("tb-menu");
if(mb&&mn){mb.addEventListener("click",function(){mn.showModal();mb.setAttribute("aria-expanded","true")});mn.addEventListener("close",function(){mb.setAttribute("aria-expanded","false")});mn.addEventListener("click",function(e){if(e.target===mn||e.target.closest(".tb-menu-x"))mn.close()})}
all(".tb-menu li a").forEach(function(a){if(a.pathname===location.pathname&&!location.search)a.setAttribute("aria-current","page")});
/* Duyuru satırı: 6 saniyede bir değişir; sayfa önbellekten geldiyse küçük bir dosyadan tazelenir */
var du=q(".tb-duy");
if(du){var dl=q(".tb-duy-l",du),di=0,dd=0;
function dgit(y){var a=all("a",dl),n=a.length;if(n<2)return;a[di%n].hidden=true;di=(di+y+n)%n;a[di].hidden=false}
all("button",du).forEach(function(b){b.addEventListener("click",function(){dgit(+b.dataset.y)})});
[["mouseenter",1],["mouseleave",0],["focusin",1],["focusout",0]].forEach(function(o){du.addEventListener(o[0],function(){dd=o[1]})});
setInterval(function(){if(!dd&&!d.hidden)dgit(1)},6000);
if(Date.now()/1000-du.dataset.z>600)addEventListener("load",function(){fetch("/wp-content/uploads/tb-kucuk/forum.json").then(function(r){return r.ok?r.json():[]}).then(function(l){all("a",dl).forEach(function(a,i){if(l[i]){a.textContent=a.title=l[i].b;a.href=l[i].u}})}).catch(function(){})})}
/* Yazı: okunma, beğeni, paylaşma, video */
var y=q("article[data-y]"),say=function(t){var f=new URLSearchParams({t:t,i:y.dataset.y});return navigator.sendBeacon&&navigator.sendBeacon("/wp-content/themes/tekbilgin/say.php",f)};
if(y){var ok=function(){if(d.visibilityState==="visible"&&!d.prerendering){d.removeEventListener("visibilitychange",ok);setTimeout(function(){say("g")},3000)}};d.addEventListener("visibilitychange",ok);ok();
var bg=q(".ty-beg"),BK="tbBegeni",bl=[];try{bl=JSON.parse(localStorage.getItem(BK))||[]}catch(e){}
if(bg){var bs=q("b",bg);if(bl.indexOf(y.dataset.y)>-1){bg.setAttribute("aria-pressed","true");if(bs.textContent==="0")bs.textContent="1"}
bg.addEventListener("click",function(){if(bg.getAttribute("aria-pressed")==="true")return;var e=bs.textContent;bg.setAttribute("aria-pressed","true");if(/^\d+$/.test(e))bs.textContent=+e+1;
fetch("/wp-content/themes/tekbilgin/say.php",{method:"POST",body:new URLSearchParams({t:"b",i:y.dataset.y}),keepalive:true}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(r){bs.textContent=r.n;bl.push(y.dataset.y);try{localStorage.setItem(BK,JSON.stringify(bl.slice(-300)))}catch(x){}}).catch(function(){bg.setAttribute("aria-pressed","false");bs.textContent=e})})}
var pb=q(".ty-pay"),pl=d.getElementById("ty-pay");
if(pb)pb.addEventListener("click",function(){if(navigator.share&&matchMedia("(pointer:coarse)").matches){navigator.share({title:d.title,url:location.href}).catch(function(){});return}pl.hidden=!pl.hidden;pb.setAttribute("aria-expanded",!pl.hidden)});
var kp=q("[data-kopya]");if(kp)kp.addEventListener("click",function(){navigator.clipboard.writeText(kp.dataset.kopya).then(function(){kp.textContent="Kopyalandı"})})}
all(".tk-video").forEach(function(v){v.addEventListener("click",function(){var f=d.createElement("iframe");f.src="https://www.youtube-nocookie.com/embed/"+v.dataset.v+"?autoplay=1";f.allow="autoplay;encrypted-media;picture-in-picture;fullscreen";f.allowFullscreen=true;f.title="YouTube videosu";f.style.cssText="width:100%;height:auto;aspect-ratio:16/9;border:0;margin:0 0 16px";v.replaceWith(f)})});
var sr=q("[name=tb_sure]");if(sr){var s0=Date.now();sr.form.addEventListener("submit",function(){sr.value=Math.min(9,Math.round((Date.now()-s0)/1000))})}
/* Giriş penceresi */
var g=d.getElementById("tb-giris");if(!g||!g.showModal)return;
d.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest(".d-giris");if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();q("[name=redirect_to]",g).value=location.href.split("#")[0];g.showModal()});
g.addEventListener("click",function(e){if(e.target===g||e.target.closest(".tbg-x"))g.close()});
q(".tbg-g",g).addEventListener("click",function(){var p=q("[name=pwd]",g),a=p.type==="password";p.type=a?"text":"password";this.textContent=a?"Gizle":"Göster"});
})();
