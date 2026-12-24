(function(){var n=navigator,s=screen,k,G=623,son;try{k=sessionStorage.getItem("tbUyg")}catch(e){}
if(!(k||/[?&]uyg=1/.test(location.search)||n.standalone||/TekBilgin\//.test(n.userAgent)||matchMedia("(display-mode:standalone)").matches||/^android-app:\/\/com\.tkbilgin/.test(document.referrer)))return;
try{sessionStorage.setItem("tbUyg","1")}catch(e){}if(Math.min(s.width,s.height)>=600)return;
function kur(){var m=document.querySelector("meta[name=viewport]"),y,g;if(!m)return false;y=s.orientation&&s.orientation.type?/^land/.test(s.orientation.type):Math.abs(window.orientation||0)===90;g=y?Math.round(G*Math.max(s.width,s.height)/Math.min(s.width,s.height)):G;if(son===g)return true;son=g;
function yaz(w){m.setAttribute("content","width="+Math.round(w)+(/viewport-fit/.test(m.content)?",viewport-fit=cover":""))}
yaz(g);requestAnimationFrame(function(){var w=document.documentElement.clientWidth;if(w>100&&Math.abs(w-g)>8)yaz(g*g/w)});return true}
if(!kur()){var o=new MutationObserver(function(){kur()&&o.disconnect()});o.observe(document.documentElement,{childList:true,subtree:true})}
addEventListener("orientationchange",function(){setTimeout(kur,60)})})();
(function(){var h=document.documentElement,A=h.getAttribute("data-app")==="admin",n=navigator,B=/^bilgin\./.test(location.hostname),y=A?-1:B?2:/^\/forum(\/|$)/.test(location.pathname)?0:1,u,Y=/TekBilgin\//.test(n.userAgent),K=B?"ikon/":"/indir/ikon/";
try{u=sessionStorage.getItem("tbUyg")}catch(e){}
var gel=/[?&]uyg=1/.test(location.search);if(gel)try{history.replaceState(history.state,"",location.href.replace(/([?&])uyg=1(&|(?=#|$))/,function(m,a,b){return b?a:""}))}catch(e){}
function css(e,o){for(var k in o)e.style[k]=o[k];return e}function yap(t,o,p){var e=css(document.createElement(t),o);p&&p.appendChild(e);return e}
function dugmeler(c){var R=[["#F39C12","#212121"],["#0a78bd","#fff"],["#24803a","#fff"]];
[["FORUM","https://www.tkbilgin.com/forum/"],["BLOG","https://www.tkbilgin.com/"],["BİLGİN","https://bilgin.tkbilgin.com/"]].forEach(function(x,i){var s=i===y,a=yap("a",{flex:"1 1 0",display:"flex",alignItems:"center",justifyContent:"center",height:"42px",minHeight:"0",minWidth:"0",padding:"0",margin:"0",border:"0",borderRadius:"8px",textDecoration:"none",letterSpacing:".04em",color:R[i][1],background:R[i][0],boxShadow:s?"inset 0 -4px 0 rgba(0,0,0,.38)":"none",webkitTapHighlightColor:"transparent"},c),t=Y||matchMedia("(display-mode:standalone)").matches||n.standalone;
a.textContent=x[0];a.href=x[1]+(u&&!t&&(i===2)!==B?"?uyg=1":"");s&&a.setAttribute("aria-current","page");a.setAttribute("data-google-vignette","false");
A&&a.addEventListener("click",function(e){if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();location.replace(a.href)})})}
/* Yan menü: en üstte renkli geçiş, en altta Atatürk'ün imzası. Yönetimde yalnız geçiş: panelin menüsünde üstte, girişte formun altında. Menü sonradan ya da yeniden çizilince de eklenir. */
function yan(){var m=document.querySelectorAll(A?".p-nav-inner,.adminLogin-content":B?"#dig":".offCanvasMenu--nav .offCanvasMenu-content,.alven-mobile-menu");[].forEach.call(m,function(e){if(e.querySelector(".tbYan"))return;var c=yap("div",{display:"flex",gap:"6px",padding:"10px",margin:"0",font:"700 14px/1 system-ui,sans-serif",flex:"none",boxSizing:"border-box"}),f=yap("div",{padding:"26px 10px 24px",margin:"0",textAlign:"center",font:"600 13px/1.4 system-ui,sans-serif",letterSpacing:".03em",flex:"none",opacity:".85"}),r=yap("div",{height:"64px",margin:"0 auto 6px",maxWidth:"210px",backgroundColor:"currentColor"},f),q="url("+K+"imza.svg) center/contain no-repeat",v=e.querySelector(".mobile-nav")||e;
c.className="tbYan";if(A){dugmeler(c);e.classList.contains("p-nav-inner")?e.insertBefore(c,e.firstChild):e.appendChild(c);return}f.className="tbImza";r.style.webkitMask=q;r.style.mask=q;r.setAttribute("role","img");r.setAttribute("aria-label","Atatürk'ün imzası");yap("div",{},f).textContent="Mustafa Kemal ATATÜRK";dugmeler(c);
e.insertBefore(c,e.firstChild);if(v!==e)e.style.gridTemplateRows="auto auto minmax(0,1fr) auto";v.appendChild(f)})}
var bek=0;function yanBak(){if(!bek)bek=setTimeout(function(){bek=0;yan()},60)}
document.addEventListener("DOMContentLoaded",function(){yan();new MutationObserver(yanBak).observe(B?document.getElementById("ust")||document.body:document.body,{childList:true,subtree:B})});
document.addEventListener("click",yanBak,true);
A||cek();
/* Sayfa en üstteyken aşağı çekip bırakınca yenilenir; küçük, ince bir halka parmakla iner, bırakınca döner. Yazı yazılırken, açık pencerede, soru çözerken ve kendi kayan kutularda çalışmaz. */
function cek(){var x=null,y,d=0,o={passive:true},b,k;
function ciz(){if(!b){b=yap("div",{position:"fixed",top:"0",left:"50%",width:"20px",height:"20px",margin:"-24px 0 0 -10px",zIndex:"2147483646",pointerEvents:"none"});b.id="tbCek";b.setAttribute("aria-hidden","true");b.innerHTML='<svg viewBox="0 0 20 20" width="20" height="20" style="display:block" fill="none" stroke="#1a73e8" stroke-width="2.2"><circle cx="10" cy="10" r="8.6" stroke-dasharray="0 60"/></svg>';k=b.firstChild;h.appendChild(b)}
var r=Math.min(d/140,1);css(b,{transition:"none",transform:"translateY("+(Math.min(d,200)*.4+6)+"px)",opacity:Math.min(1,r*2)});k.firstChild.setAttribute("stroke-dasharray",r*41+" 60");k.style.transform="rotate("+d*1.6+"deg)"}
function gizle(){if(b){var e=b;b=null;css(e,{transition:"transform .18s,opacity .18s",transform:"translateY(0)",opacity:"0"});setTimeout(function(){e.remove()},200)}}h.style.overscrollBehaviorY="contain";
function uygun(e){var a=document.activeElement;if(scrollY>1||e.touches.length>1||a&&(/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||a.isContentEditable)||document.querySelector("dialog[open]"+(B?",#soru,#kps,#zp,#cagri,#dig.acik":",.overlay-container.is-active,.offCanvasMenu.is-active")))return;
for(var t=e.target;t&&t.nodeType===1&&t!==document.body;t=t.parentNode){var c=getComputedStyle(t);if(c.position==="fixed"||c.touchAction==="none"||/auto|scroll/.test(c.overflowY)&&t.scrollTop>0)return}return 1}
addEventListener("pageshow",function(e){e.persisted&&gizle()});addEventListener("touchstart",function(e){x=null;d=0;if(uygun(e)){x=e.touches[0].clientX;y=e.touches[0].clientY}},o);
addEventListener("touchmove",function(e){if(x===null)return;var t=e.touches[0];d=t.clientY-y;if(e.touches.length>1||scrollY>1||d<-6||Math.abs(t.clientX-x)>Math.max(12,d)){x=null;gizle()}else if(d>12)ciz()},o);
addEventListener("touchend",function(){if(x!==null&&d>140){if(b){css(b,{transition:"transform .15s",transform:"translateY(72px)"});k.animate&&k.animate([{transform:"rotate(0)"},{transform:"rotate(360deg)"}],{duration:750,iterations:Infinity})}location.reload()}else gizle();x=null},o);addEventListener("touch"+"cancel",function(){x=null;gizle()},o)}
if(!u||A||Y||gel)return;try{if(sessionStorage.getItem("tbAcildi"))return;sessionStorage.setItem("tbAcildi","1")}catch(e){return}
if(/^https:\/\/(www|bilgin)\.tkbilgin\.com\//.test(document.referrer)||!h.animate)return;
var en=Math.min(138/Math.min(screen.width,screen.height)*100,60),yatay=screen.width>screen.height,p=yap("div",{position:"fixed",top:"0",right:"0",bottom:"0",left:"0",zIndex:"2147483647",background:"#212121",display:"flex",alignItems:"center",justifyContent:"center"}),
q=yap("div",{position:"relative",width:(yatay?138/screen.width*100:en)+"%"},p),g=yap("img",{display:"block",width:"100%",height:"auto",aspectRatio:"552/533"},q),d=yap("img",{position:"absolute",left:"77.99%",top:"78.36%",width:"19.27%",height:"auto"},q),t0=Date.now();
p.id="tbAcilis";p.setAttribute("aria-hidden","true");g.alt=d.alt="";g.src=K+"acilis-"+["forum","blog","bilgin"][y]+".webp";d.src=K+"guc.webp";d.animate([{transform:"rotate(0)"},{transform:"rotate(360deg)"}],{duration:1100,iterations:Infinity,easing:"cubic-bezier(.45,0,.3,1)"});h.appendChild(p);
var t1=t0+1200;d.onload=function(){t1=Math.min(Date.now(),t0+2500)};(function bak(){var g=Date.now()-t0;if(g>8000||Date.now()-t1>1300&&document.readyState!=="loading"&&!(B&&document.querySelector("#app>.acilis"))){p.animate([{opacity:1},{opacity:0}],{duration:220}).onfinish=function(){p.remove()};p.style.pointerEvents="none";setTimeout(function(){p.remove()},400);return}setTimeout(bak,100)})()})();
(function(){var a=/^\/forum(\/|$)/.test(location.pathname)?"forum":"blog",u;try{u=sessionStorage.getItem("tbUyg")}catch(e){}addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.tbKur=e});if(u)return;
function ac(yedek){if(window.tbKurAc)return tbKurAc(a,window.tbKur);var s=document.createElement("script");s.src="/indir/kur.js?v=8";s.onload=function(){tbKurAc(a,window.tbKur)};s.onerror=function(){if(yedek)location.href=yedek};document.head.appendChild(s)}
document.addEventListener("click",function(e){var l=e.target.closest&&e.target.closest("a[href]");if(!l||l.pathname!=="/indir/"||l.search||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;e.preventDefault();ac(l.href)});
if(/[?&]kur=1/.test(location.search))addEventListener("load",function(){setTimeout(ac,700)})})();
(function(){var h=document.documentElement,X=h.id==="XF",L={};
function oku(){try{L=JSON.parse(localStorage.getItem("tbKisi")||"{}")||{}}catch(e){L={}}return L}
function uygula(){var a=oku(),t=a.tema;a.boy=a.boy||"k";if(a.boy==="n")a.boy="";var s=new Date().getHours(),d;["renk","font","zemin","kose","hareket","boy"].forEach(function(n){a[n]?h.setAttribute("data-"+n,a[n]):h.removeAttribute("data-"+n)});
if(!t&&!X){try{t=localStorage.getItem("alven-theme");t=t==="system"?"auto":t}catch(e){}}
if(!t){if(X&&h.getAttribute("data-variation"))return;t="light"}d=t==="dark"||t==="auto"&&matchMedia("(prefers-color-scheme:dark)").matches||t==="saat"&&(s<7||s>18);
if(X){h.setAttribute("data-variation",d?"alternate":"default");h.setAttribute("data-color-scheme",d?"dark":"light")}else{h.setAttribute("data-theme",d?"dark":"light");try{localStorage.setItem("alven-theme",t==="auto"?"system":d?"dark":"light")}catch(e){}}}
function yaz(k,v){oku();if(v)L[k]=v;else delete L[k];try{localStorage.setItem("tbKisi",JSON.stringify(L))}catch(e){}uygula()}
window.tbKisi={oku:oku,yaz:yaz,uygula:uygula,xf:X};uygula();
document.addEventListener("click",function(e){var c=e.target.closest;if(!c)return;var b=e.target.closest("[data-kis]"),v;
if(b){e.preventDefault();if(tbKisi.ac)return tbKisi.ac(b);if(tbKisi.yol)return;var s=document.createElement("script");s.src=tbKisi.yol="/forum/js/tekbilgin/kisisel.js?v=__S__";s.onload=function(){tbKisi.ac(b)};s.onerror=function(){tbKisi.yol="";s.remove()};document.head.append(s);return}
if(b=e.target.closest('[data-xf-click="style-variation"][data-variation]')){v=b.getAttribute("data-variation")==="alternate"?"dark":"light"}else if(b=e.target.closest("[data-theme-value]")){v=b.getAttribute("data-theme-value");v=v==="system"?"auto":v}
if(v)setTimeout(function(){yaz("tema",v)},50)},false);
addEventListener("load",function(){setTimeout(function(){document.querySelectorAll(".tb-rk").forEach(function(r){r.classList.add("tb-yok")})},5000)})})();
(function(){function v(a){a.setAttribute("data-google-vignette","false")}function h(){document.querySelectorAll("a[href]:not([data-google-vignette])").forEach(v)}document.readyState=="loading"?addEventListener("DOMContentLoaded",h):h();addEventListener("load",h);["pointerdown","click"].forEach(function(t){addEventListener(t,function(e){var a=e.target.closest&&e.target.closest("a[href]");a&&v(a)},true)})})();
