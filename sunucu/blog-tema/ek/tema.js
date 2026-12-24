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
/* Giriş penceresi */
var g=d.getElementById("tb-giris");if(!g||!g.showModal)return;
d.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest(".tb-d.tb-giris");if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();q("[name=redirect_to]",g).value=location.href.split("#")[0];g.showModal()});
g.addEventListener("click",function(e){if(e.target===g||e.target.closest(".tbg-x"))g.close()});
q(".tbg-g",g).addEventListener("click",function(){var p=q("[name=pwd]",g),a=p.type==="password";p.type=a?"text":"password";this.textContent=a?"Gizle":"Göster"});
})();
