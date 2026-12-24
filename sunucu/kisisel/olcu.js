(function(){var n=navigator,s=screen,k,G=623,son;try{k=sessionStorage.getItem("tbUyg")}catch(e){}
if(!(k||/[?&]uyg=1/.test(location.search)||n.standalone||/TekBilgin\//.test(n.userAgent)||matchMedia("(display-mode:standalone)").matches||/^android-app:\/\/com\.tkbilgin/.test(document.referrer)))return;
try{sessionStorage.setItem("tbUyg","1")}catch(e){}if(Math.min(s.width,s.height)>=600)return;
function kur(){var m=document.querySelector("meta[name=viewport]"),y,g;if(!m)return false;y=s.orientation&&s.orientation.type?/^land/.test(s.orientation.type):Math.abs(window.orientation||0)===90;g=y?Math.round(G*Math.max(s.width,s.height)/Math.min(s.width,s.height)):G;if(son===g)return true;son=g;
function yaz(w){m.setAttribute("content","width="+Math.round(w)+(/viewport-fit/.test(m.content)?",viewport-fit=cover":""))}
yaz(g);requestAnimationFrame(function(){var w=document.documentElement.clientWidth;if(w>100&&Math.abs(w-g)>8)yaz(g*g/w)});return true}
if(!kur()){var o=new MutationObserver(function(){kur()&&o.disconnect()});o.observe(document.documentElement,{childList:true,subtree:true})}
addEventListener("orientationchange",function(){setTimeout(kur,60)})})();
