(function(){var n=navigator,s=screen,k,G=623,son;try{k=sessionStorage.getItem("tbUyg")}catch(e){}
if(!(k||/[?&]uyg=1/.test(location.search)||n.standalone||/TekBilgin\//.test(n.userAgent)||matchMedia("(display-mode:standalone)").matches||/^android-app:\/\/com\.tkbilgin/.test(document.referrer)))return;
try{sessionStorage.setItem("tbUyg","1")}catch(e){}if(Math.min(s.width,s.height)>=600)return;
function kur(){var m=document.querySelector("meta[name=viewport]"),y,g;if(!m)return false;y=s.orientation&&s.orientation.type?/^land/.test(s.orientation.type):Math.abs(window.orientation||0)===90;g=y?Math.round(G*Math.max(s.width,s.height)/Math.min(s.width,s.height)):G;if(son===g)return true;son=g;
function yaz(w){m.setAttribute("content","width="+Math.round(w)+(/viewport-fit/.test(m.content)?",viewport-fit=cover":""))}
yaz(g);requestAnimationFrame(function(){var w=document.documentElement.clientWidth;if(w>100&&Math.abs(w-g)>8)yaz(g*g/w)});return true}
if(!kur()){var o=new MutationObserver(function(){kur()&&o.disconnect()});o.observe(document.documentElement,{childList:true,subtree:true})}
addEventListener("orientationchange",function(){setTimeout(kur,60)})})();
(function(){var h=document.documentElement,X=h.id==="XF",L={};
function oku(){try{L=JSON.parse(localStorage.getItem("tbKisi")||"{}")||{}}catch(e){L={}}return L}
function uygula(){var a=oku(),t=a.tema;a.boy=a.boy||"k";if(a.boy==="n")a.boy="";var s=new Date().getHours(),d;["renk","font","zemin","kose","hareket","boy"].forEach(function(n){a[n]?h.setAttribute("data-"+n,a[n]):h.removeAttribute("data-"+n)});
if(!t&&!X){try{t=localStorage.getItem("alven-theme");t=t==="system"?"auto":t}catch(e){}}
if(!t){if(X&&h.getAttribute("data-variation"))return;t="light"}d=t==="dark"||t==="auto"&&matchMedia("(prefers-color-scheme:dark)").matches||t==="saat"&&(s<7||s>18);
if(X){h.setAttribute("data-variation",d?"alternate":"default");h.setAttribute("data-color-scheme",d?"dark":"light")}else{h.setAttribute("data-theme",d?"dark":"light");try{localStorage.setItem("alven-theme",t==="auto"?"system":d?"dark":"light")}catch(e){}}}
function yaz(k,v){oku();if(v)L[k]=v;else delete L[k];try{localStorage.setItem("tbKisi",JSON.stringify(L))}catch(e){}uygula()}
window.tbKisi={oku:oku,yaz:yaz,uygula:uygula,xf:X};uygula();
document.addEventListener("click",function(e){var c=e.target.closest;if(!c)return;var b=e.target.closest("[data-kis]"),v;
if(b){e.preventDefault();if(tbKisi.ac)return tbKisi.ac(b);if(tbKisi.yol)return;var s=document.createElement("script");s.src=tbKisi.yol="/forum/js/tekbilgin/kisisel.js?v=b27d2bfe";s.onload=function(){tbKisi.ac(b)};s.onerror=function(){tbKisi.yol="";s.remove()};document.head.append(s);return}
if(b=e.target.closest('[data-xf-click="style-variation"][data-variation]')){v=b.getAttribute("data-variation")==="alternate"?"dark":"light"}else if(b=e.target.closest("[data-theme-value]")){v=b.getAttribute("data-theme-value");v=v==="system"?"auto":v}
if(v)setTimeout(function(){yaz("tema",v)},50)},false);
})();
(function(){var L=[],A,O=["scroll","touchstart","pointerdown","mousemove","keydown","wheel"],o={passive:true,capture:true};function in1(u){var s=document.createElement("script"),g=/pagead2/.test(u);s.async=true;if(g){s.crossOrigin="anonymous";s.onerror=function(){bos(0)};setTimeout(function(){bos(1)},25000)}s.src=u;document.head.appendChild(s)}function bos(k){document.querySelectorAll(".tb-rk").forEach(function(r){if(!k||!r.querySelector("iframe"))r.classList.add("tb-yok")})}function ac(e){if(A||e&&(!e.isTrusted||e.type==="scroll"&&scrollY<40||e.type==="mousemove"&&!e.movementX&&!e.movementY))return;A=1;O.forEach(function(t){removeEventListener(t,ac,o)});L.forEach(in1);}window.tb3=function(u){A?in1(u):L.push(u)};O.forEach(function(t){addEventListener(t,ac,o)});addEventListener("load",function(){setTimeout(ac,7000)})})();