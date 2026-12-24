(function(){var h=document.documentElement,X=h.id==="XF",L={};
function oku(){try{L=JSON.parse(localStorage.getItem("tbKisi")||"{}")||{}}catch(e){L={}}return L}
function uygula(){var a=oku(),t=a.tema,s=new Date().getHours(),d;["renk","font","zemin","kose","hareket","boy"].forEach(function(n){a[n]?h.setAttribute("data-"+n,a[n]):h.removeAttribute("data-"+n)});
if(!t&&!X){try{t=localStorage.getItem("alven-theme");t=t==="system"?"auto":t}catch(e){}}
if(!t)return;d=t==="dark"||t==="auto"&&matchMedia("(prefers-color-scheme:dark)").matches||t==="saat"&&(s<7||s>18);
if(X){h.setAttribute("data-variation",d?"alternate":"default");h.setAttribute("data-color-scheme",d?"dark":"light")}else{h.setAttribute("data-theme",d?"dark":"light");try{localStorage.setItem("alven-theme",t==="auto"?"system":d?"dark":"light")}catch(e){}}}
function yaz(k,v){oku();if(v)L[k]=v;else delete L[k];try{localStorage.setItem("tbKisi",JSON.stringify(L))}catch(e){}uygula()}
window.tbKisi={oku:oku,yaz:yaz,uygula:uygula,xf:X};uygula();
document.addEventListener("click",function(e){var c=e.target.closest;if(!c)return;var b=e.target.closest("[data-kis]"),v;
if(b){e.preventDefault();if(tbKisi.ac)return tbKisi.ac(b);if(tbKisi.yol)return;var s=document.createElement("script");s.src=tbKisi.yol="/forum/js/tekbilgin/kisisel.js?v=__S__";s.onload=function(){tbKisi.ac(b)};s.onerror=function(){tbKisi.yol="";s.remove()};document.head.append(s);return}
if(b=e.target.closest('[data-xf-click="style-variation"][data-variation]')){v=b.getAttribute("data-variation")==="alternate"?"dark":"light"}else if(b=e.target.closest("[data-theme-value]")){v=b.getAttribute("data-theme-value");v=v==="system"?"auto":v}
if(v)setTimeout(function(){yaz("tema",v)},50)},false);
addEventListener("load",function(){setTimeout(function(){document.querySelectorAll(".tb-rk").forEach(function(r){r.classList.add("tb-yok")})},5000)})})();
(function(){function v(a){a.setAttribute("data-google-vignette","false")}function h(){document.querySelectorAll("a[href]:not([data-google-vignette])").forEach(v)}document.readyState=="loading"?addEventListener("DOMContentLoaded",h):h();addEventListener("load",h);["pointerdown","click"].forEach(function(t){addEventListener(t,function(e){var a=e.target.closest&&e.target.closest("a[href]");a&&v(a)},true)})})();
