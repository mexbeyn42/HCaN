(function(){
var d=document,q=function(s,k){return (k||d).querySelector(s)},all=function(s,k){return [].slice.call((k||d).querySelectorAll(s))};
/* Sekmeler */
all(".tbt-s").forEach(function(s){var b=all("[role=tab]",s);function sec(x,odak){b.forEach(function(e){var a=e===x;e.setAttribute("aria-selected",a);e.tabIndex=a?0:-1;d.getElementById(e.getAttribute("aria-controls")).hidden=!a});if(odak)x.focus();var f=x.offsetLeft-s.offsetLeft;if(f<s.scrollLeft||f+x.offsetWidth>s.scrollLeft+s.clientWidth)s.scrollLeft=f-20}
b.forEach(function(e,i){e.addEventListener("click",function(){sec(e)});e.addEventListener("keydown",function(o){var y=o.key==="ArrowRight"?1:o.key==="ArrowLeft"?-1:0;if(y){o.preventDefault();sec(b[(i+y+b.length)%b.length],1)}})})});
/* Kapatılan bölümler hatırlanır */
var K="tbBlogKapali",kap=[];try{kap=JSON.parse(localStorage.getItem(K))||[]}catch(e){}
all("details.tbk[data-k]").forEach(function(e){if(kap.indexOf(e.dataset.k)>-1)e.open=false;e.addEventListener("toggle",function(){kap=kap.filter(function(x){return x!==e.dataset.k});if(!e.open)kap.push(e.dataset.k);try{localStorage.setItem(K,JSON.stringify(kap))}catch(x){}})});
/* Giriş penceresi */
var g=d.getElementById("tb-giris");if(!g||!g.showModal)return;
d.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest(".tb-d.tb-giris");if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();q("[name=redirect_to]",g).value=location.href.split("#")[0];g.showModal()});
g.addEventListener("click",function(e){if(e.target===g||e.target.closest(".tbg-x"))g.close()});
q(".tbg-g",g).addEventListener("click",function(){var p=q("[name=pwd]",g),a=p.type==="password";p.type=a?"text":"password";this.textContent=a?"Gizle":"Göster"});
})();
