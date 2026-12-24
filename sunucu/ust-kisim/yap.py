import os
import urllib.parse as U
S=os.path.dirname(os.path.abspath(__file__))+'/'
def uri(b,ek="fill='none' stroke='#000' stroke-width='2'"): return 'url("data:image/svg+xml,'+U.quote("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' "+ek+">"+b+"</svg>",safe="=:/' ,.-")+'")'
# Bilgin'in kendi simgeleri: (çizgi katmanı = yazı rengi, renkli katman)
def yol(d,r=None,ek=''): return f"<path d='{d}'"+(f" stroke='{r}'" if r else '')+ek+"/>"
RJ=" stroke-linejoin='round'"
I={'zil':(yol('M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 8h-17C3.5 16 6 15 6 9z',ek=RJ),yol('M10 20.5a2.2 2.2 0 0 0 4 0','#f0930b')),
'zarf':(yol('M3 5.5h18v13H3z'),yol('M3.5 6l8.5 7 8.5-7','#2f8ad0')),
'belge':(yol('M5 3h10l4 4v14H5zM14.5 3v4.500H19'.replace('4.500','4.5')),yol('M8.5 12h7M8.5 16h5','#30a46c')),
'palet':(yol('M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2 0-1.2-.8-1.5-.8-2.5 0-.9.7-1.5 1.8-1.5h2a4 4 0 0 0 4-4C21 6.5 17 3 12 3z',ek=RJ),"<g stroke='none'><circle cx='7.2' cy='12' r='1.5' fill='#e5484d'/><circle cx='9.3' cy='7.9' r='1.5' fill='#f5a524'/><circle cx='14' cy='7.3' r='1.5' fill='#30a46c'/><circle cx='17.3' cy='10.8' r='1.5' fill='#3b82f6'/></g>"),
'kalkan':(yol('M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6z',ek=RJ),yol('m9 12 2 2 4-4','#e5484d')),
'ay':(yol('M20.5 14.3A8.8 8.8 0 0 1 9.7 3.5a8.8 8.8 0 1 0 10.8 10.8z',ek=RJ),yol('M17 3.2v4.6M14.7 5.5h4.6','#f5a524')),
'gunes':("<circle cx='12' cy='12' r='4.2'/>",yol('M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.100 2.100M17 17l2.100 2.100M19.100 4.900l-2.100 2.100M7 17l-2.100 2.100'.replace('.100','.1').replace('.900','.9'),'#f5a524')),
'mod':(yol('M12.500 3.500l8 8-3.500 3.500-8-8z'.replace('.500','.5'),ek=RJ),yol('M12.5 11.5L4 20','#3b82f6')),
'ara':("<circle cx='11' cy='11' r='7'/>",yol('m20.5 20.5-4.4-4.4','#2f8ad0',ek=" stroke-linecap='round'")),
'giris':(yol('M13 4h7v16h-7'),yol('M3 12h11M10 8l4 4-4 4','#30a46c')),
'kayit':("<circle cx='10' cy='8' r='4.5'/><path d='M2.5 21a7.5 7.5 0 0 1 11.5-6.3'/>",yol('M18.5 14.5v7M15 18h7','#e5484d'))}
def deg(liste): return ''.join(f'--tb-{k}:{uri(I[k][0])};--tb-{k}-r:{uri(I[k][1])};' for k in liste)
TAC="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='M7.2 0h9.6L24 7.2v9.6L16.8 24H7.2L0 16.8V7.2z' fill='#f0a526'/><path d='M5.5 8.500l3.300 3.200L12 7l3.200 4.700 3.300-3.200-1.200 8H6.700z' fill='none' stroke='#fff' stroke-width='1.800' stroke-linejoin='round'/></svg>".replace('.500','.5').replace('.300','.3').replace('.800','.8')
tac='url("data:image/svg+xml,'+U.quote(TAC,safe="=:/' ,.-")+'")'
menu=uri("<style>rect{transform-origin:2px 0;animation:c 9s ease-in-out infinite}rect:nth-of-type(2){animation-delay:.13s}rect:nth-of-type(3){animation-delay:.26s}@keyframes c{0%,1%,10%,100%{transform:scaleX(1)}5%{transform:scaleX(.35)}}@media (prefers-reduced-motion:reduce){rect{animation:none}}</style><rect x='2' y='4' width='20' height='3.2' rx='1.6' fill='#1e9be0'/><rect x='2' y='10.4' width='14' height='3.2' rx='1.6' fill='#f5a524'/><rect x='2' y='16.8' width='20' height='3.2' rx='1.6' fill='#e5484d'/>",'')+' center/contain no-repeat'
def simge(sec,k): return f'{sec}{{--i:var(--tb-{k});--r:var(--tb-{k}-r)}}\n'
hap='display:flex;align-items:stretch;gap:0;height:44px;box-sizing:border-box;padding:0;border:1px solid #cbd7e4;border-radius:13px;background:linear-gradient(#fff,#dbe7f3);box-shadow:inset 0 1px 0 #fff,0 2px 0 rgba(0,0,0,.12),0 8px 18px rgba(27,42,74,.12);color:#161616'
hapk='border-color:#343c46;background:linear-gradient(#1d2127,#262e38);box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 2px 0 #000,0 8px 18px rgba(0,0,0,.5);color:#f4f4f4'
kat='content:"";position:absolute;left:50%;top:50%;width:22px;height:22px;transform:translate(-50%,-50%);min-width:0;padding:0 !important;margin:0 !important;display:block;opacity:1;font-size:0'
HAREKET="""@keyframes tb-tur{0%,12%{transform:rotate(0)}100%{transform:rotate(360deg)}}
@keyframes tb-gri{0%,55%{filter:grayscale(1)}100%{filter:grayscale(0)}}
@keyframes tb-zil{20%{transform:translate(-50%,-50%) rotate(15deg)}40%{transform:translate(-50%,-50%) rotate(-12deg)}60%{transform:translate(-50%,-50%) rotate(8deg)}80%{transform:translate(-50%,-50%) rotate(-4deg)}}
"""
HAREKET+="""@keyframes tb-halka{0%,1%{transform:rotate(0)}11%,100%{transform:rotate(360deg)}}
@keyframes tb-z9{0%,3%,13%,100%{transform:translate(-50%,-50%) rotate(0)}5%{transform:translate(-50%,-50%) rotate(15deg)}7.4%{transform:translate(-50%,-50%) rotate(-12deg)}9.4%{transform:translate(-50%,-50%) rotate(8deg)}11.4%{transform:translate(-50%,-50%) rotate(-4deg)}}
@keyframes tb-kapak{0%,5%,13%,100%{transform:translate(-50%,-50%) scaleY(1)}9%{transform:translate(-50%,-50%) scaleY(.25)}}
@keyframes tb-satir{0%,8%,17%,100%{transform:translate(-50%,-50%) scaleX(1)}8.4%{transform:translate(-50%,-50%) scaleX(.1)}}
@keyframes tb-benek{0%,10%,18%,100%{transform:translate(-50%,-50%) scale(1)}14%{transform:translate(-50%,-50%) scale(1.22)}}
@keyframes tb-onay{0%,14%,22%,100%{transform:translate(-50%,-50%) scale(1)}14.5%{transform:translate(-50%,-50%) scale(.2)}18.500%{transform:translate(-50%,-50%) scale(1.3)}}
""".replace('18.500','18.5')
def oyna(on,bak):
    # on(ad): çizgi katmanı seçicisi, bak(ad): renkli katman seçicisi; hepsi 9 saniyede bir, sırayla
    return f"{on('zil')},{bak('zil')}{{transform-origin:50% 10%;animation:tb-z9 9s ease-in-out infinite}}\n"+''.join(f"{bak(a)}{{transform-origin:{o};animation:{k} 9s ease-in-out infinite}}\n" for a,o,k in [('zarf','50% 25%','tb-kapak'),('belge','35% 50%','tb-satir'),('kalkan','50% 50%','tb-onay')])
def logo(sec,url,dur):
    # logo iki parça: sol 2/3 sabit, sağdaki halka döner (Bilgin'deki gibi)
    o=f'content:"";position:absolute;inset:0;display:block;background:url("{url}") center/100% 100% no-repeat;pointer-events:none'
    return f"""{sec}{{position:relative;display:block;width:77px;height:28px;font-size:0;color:transparent;background:none;animation:tb-gri 1.1s ease-in-out .3s both}}
{sec}:before{{{o};clip-path:inset(0 33% 0 0)}}
{sec}:after{{{o};clip-path:inset(0 0 0 67%);transform-origin:83.3% 50.4%;animation:tb-halka 9s cubic-bezier(.45,0,.3,1) infinite}}
{sec}:active{{opacity:.75}}
@media (hover:hover){{{sec}:hover:after{{animation:tb-tur2 .9s cubic-bezier(.45,0,.3,1)}}}}
"""
HAREKET+="@keyframes tb-tur2{to{transform:rotate(360deg)}}\n"
### XenForo
XA={'zil':'alerts','zarf':'conversations','belge':'whatsnew','kalkan':'yonetim'}
def zem(a,b,c,n): return f"background:radial-gradient(circle at 12px 12px,{n} 2px,transparent 2.5px) 0 0/24px 24px,linear-gradient(160deg,{a},{b} 55%,{c}) fixed"
KZ=zem('#141a26','#1c1524','#13201b','rgba(255,255,255,.05)')
# Sayfa zemini Bilgin ile aynı (açık ve koyu)
ZEM=f"""html{{background:#e6e6f6}}
.p-pageWrapper{{{zem('#dfe8f7','#ece4f6','#e2f1ea','rgba(0,0,0,.05)')}}}
html[data-variation="alternate"] .p-pageWrapper{{{KZ}}}
"""
N='.p-nav .p-nav-opposite'; A=N+' .p-navgroup-link'; Y=N+' :is(.p-navgroup-link--yonetim,.p-navgroup-link--mod)'
x=f"""// Ölçüler, renkler ve simgeler Bilgin uygulamasının başlığıyla aynıdır.
.p-nav{{{deg(['zil','zarf','belge','ay','gunes','mod','kalkan','ara','giris','kayit'])}padding:0;border-bottom:3px solid #2f8ad0;box-shadow:0 1px 4px rgba(0,0,0,.13)}}
.p-nav .p-nav-inner{{align-items:center;min-height:60px}}
.p-nav .p-nav-smallLogo{{display:block;max-width:none;margin:0 8px 0 10px;flex:none;line-height:0}}
.p-nav .p-nav-smallLogo a{{display:block}}
{HAREKET}{logo('.p-nav .p-nav-smallLogo a','LOGO','')}
.p-nav .p-nav-menuTrigger{{padding:9px 5px;margin:0 0 0 4px;border:0;background:none;box-shadow:none;line-height:0}}
.p-nav .p-nav-menuTrigger + .p-nav-smallLogo{{margin-left:4px}}
.p-nav .p-nav-menuTrigger i{{display:block;width:26px;height:26px;background:{menu}}}
.p-nav .p-nav-menuTrigger i:after{{display:none}}
{N}{{{hap};margin:7px 10px 7px auto}}
{N} .p-navgroup{{display:flex;align-items:stretch;float:none;margin:0;background:none;border-radius:0}}
{N} .p-account{{order:2}}
{N} .p-discovery{{order:1}}
{N} .p-discovery .p-navgroup-link--whatsnew{{display:none}}
{A}{{position:relative;float:none;flex:none;display:flex;align-items:center;justify-content:center;width:40px;min-width:0;max-width:none;height:auto;padding:0 !important;margin:0 !important;border:0 !important;border-radius:10px;background:none;color:inherit;opacity:1;overflow:visible !important;box-shadow:none}}
{A}:hover,{A}.is-menuOpen{{background:rgba(47,138,208,.14);color:inherit;box-shadow:none}}
{A}:focus-visible{{outline:2px solid #2f8ad0;outline-offset:1px}}
{A} .p-navgroup-linkText{{display:none}}
{A} i:after{{display:none}}
{A}:not(.p-navgroup-link--user):before{{{kat};background:currentColor;-webkit-mask:var(--i) center/contain no-repeat;mask:var(--i) center/contain no-repeat}}
{A}--iconic > i,{A}--textual:after{{{kat};background:var(--r) center/contain no-repeat;pointer-events:none}}
{simge(A+'--alerts','zil')}{simge(A+'--conversations','zarf')}{simge(A+'--whatsnew','belge')}{simge(A+'--gece','ay')}{simge(A+'--gunduz','gunes')}{simge(A+'--mod','mod')}{simge(A+'--yonetim','kalkan')}{simge(A+'--search','ara')}{simge(A+'--logIn','giris')}{simge(A+'--register','kayit')}{A}--alerts{{order:1}}{A}--conversations{{order:2}}{A}--whatsnew{{order:3;display:flex}}{A}--gece,{A}--gunduz{{order:4}}{A}--gunduz{{display:none}}{A}--mod{{order:5;width:40px}}{A}--yonetim{{order:6;width:46px}}{A}--logIn{{order:7}}{A}--register{{order:8;animation:none}}{A}--user{{order:9;width:46px;border-left:1px solid rgba(120,145,175,.4) !important;border-radius:0 12px 12px 0}}
{Y}:before,{Y} > i{{top:14px !important;width:20px;height:20px}}
{Y} .p-navgroup-linkText{{display:block;margin-top:24px;font-size:11px;line-height:1;font-weight:800}}
{A}--user .avatar{{flex:none;display:block;box-sizing:border-box;width:34px;height:34px;font-size:20px;line-height:30px;border:2px solid #5f6b80;border-radius:9px;overflow:hidden;padding:0;box-shadow:none}}
{A}--user .avatar img{{width:100%;height:100%;border-radius:0;object-fit:cover}}
{A}--user:after{{content:"";position:absolute;right:3px;bottom:2px;box-sizing:border-box;width:12px;height:12px;border:2px solid #fff;border-radius:50%;background:#93c572}}
{N} .tb-tac .p-navgroup-link--user:before{{content:"";position:absolute;z-index:1;left:0;top:-2px;width:17px;height:17px;background:{tac} center/contain no-repeat}}
{A}.badgeContainer:after{{left:auto;right:1px;top:-4px;min-width:15px;padding:1px 3px;border:2px solid #fff;border-radius:9px;font-size:10px;line-height:10px;text-align:center}}
@media (min-width:951px){{{A}--textual{{width:auto;padding:0 12px 0 36px !important}}{A}--textual .p-navgroup-linkText{{display:block;font-weight:600;font-size:14px}}{A}--textual:before,{A}--textual:after{{left:21px !important}}}}
@media (max-width:560px){{.p-nav .p-nav-inner{{min-height:54px}}{N}{{height:40px;margin:6px 5px 6px auto}}{A}{{width:~"clamp(25px, 7.6vw, 32px)"}}{A}--yonetim{{width:~"clamp(32px, 8.4vw, 36px)"}}{A}--mod{{width:~"clamp(28px, 7.8vw, 33px)"}}{A}--user{{width:39px}}{A}--user .avatar{{width:31px;height:31px;line-height:27px}}{A}:not(.p-navgroup-link--user):before,{A}--iconic > i,{A}--textual:after{{width:20px;height:20px}}{Y}:before,{Y} > i{{top:12px !important;width:18px !important;height:18px !important}}{Y} .p-navgroup-linkText{{font-size:10px;margin-top:21px}}{A}--user:after{{right:1px;bottom:1px}}{N} .tb-tac .p-navgroup-link--user:before{{left:-2px;top:-3px;width:15px;height:15px}}.p-nav .p-nav-smallLogo a{{width:69px;height:25px}}.p-nav .p-nav-menuTrigger{{margin:0;padding:8px 4px}}.p-nav .p-nav-menuTrigger i{{width:24px;height:24px}}.p-nav .p-nav-menuTrigger + .p-nav-smallLogo{{margin:0 4px 0 2px}}}}
{oyna(lambda a:A+'--'+XA[a]+':before',lambda a:A+'--'+XA[a]+' > i')}{ZEM}html[data-variation="alternate"] {N}{{{hapk}}}
""".replace('LOGO','https://www.tkbilgin.com/forum/images/tek-bilgin-logo.webp')
x+='@media (prefers-reduced-motion:reduce){.p-nav .p-nav-smallLogo a,.p-nav .p-nav-smallLogo a:after,.p-nav .p-navgroup-link:before,.p-nav .p-navgroup-link > i{animation:none !important}}\n'
x+=open(S+'gece-xf.css').read()
open(S+'xf.less','w').write(x)
### WordPress
WA={'zil':'.alven-subscribe-btn','zarf':'.tb-zarf','belge':'.tb-belge','kalkan':'.tb-kalkan'}
H='.alven-header'; Q=H+' .alven-header-actions'; B=Q+' :is(.tb-d,.alven-subscribe-btn,.alven-search-btn,.alven-theme-mode-btn)'
w=f"""{H}{{{deg(['zil','zarf','belge','ay','gunes','mod','kalkan','ara','giris'])}border-bottom:3px solid #2f8ad0 !important;box-shadow:0 1px 4px rgba(0,0,0,.13)}}
{H} .alven-header-content{{height:60px;gap:8px}}
{HAREKET}{logo(H+' .alven-logo a','https://www.tkbilgin.com/forum/images/tek-bilgin-logo.webp','')}{H} .alven-logo{{align-self:center}}
{H} .alven-logo img{{visibility:hidden;width:100% !important;height:100% !important}}
html[data-theme="dark"] {H} .alven-logo a:before,html[data-theme="dark"] {H} .alven-logo a:after{{filter:brightness(1.15)}}
{Q}{{{hap};margin-left:auto;flex-shrink:0;order:3}}
{Q} .alven-theme-mode-dropdown{{display:none !important}}
{Q} .alven-theme-mode-wrap{{order:4;display:flex !important;align-items:stretch;position:relative}}
{B}{{position:relative;display:flex !important;align-items:center;justify-content:center;flex:none;width:40px !important;min-width:0;height:auto !important;padding:0 !important;margin:0 !important;border:0 !important;border-radius:10px;background:none !important;color:inherit !important;box-shadow:none !important;transform:none !important;text-decoration:none;cursor:pointer}}
{B}:hover{{background:rgba(47,138,208,.14) !important}}
{B}:focus-visible{{outline:2px solid #2f8ad0;outline-offset:1px}}
{B}>:is(svg,span:not(.tb-ad),i:not(.tb-rz)){{display:none !important}}
{B}:before,{B}:after{{{kat}}}
{B}:before{{background:currentColor;-webkit-mask:var(--i) center/contain no-repeat;mask:var(--i) center/contain no-repeat}}
{B}:after{{background:var(--r) center/contain no-repeat;pointer-events:none}}
{simge(Q+' .alven-subscribe-btn','zil')}{simge(Q+' .tb-zarf','zarf')}{simge(Q+' .tb-belge','belge')}{simge(Q+' .alven-theme-mode-btn','ay')}{simge('html[data-theme="dark"] '+Q+' .alven-theme-mode-btn','gunes')}{simge(Q+' .tb-mod','mod')}{simge(Q+' .alven-search-btn','ara')}{simge(Q+' .tb-kalkan','kalkan')}{simge(Q+' .tb-giris','giris')}{Q} .alven-search-btn{{order:0}}{Q} .alven-subscribe-btn{{order:1}}{Q} .tb-zarf{{order:2}}{Q} .tb-belge{{order:3}}{Q} .tb-mod{{order:5}}{Q} .tb-kalkan{{order:5}}{Q} .tb-giris{{order:6}}{Q} .tb-uye{{order:7}}
{B}.tb-kalkan{{width:46px !important}}{Q} .tb-rz{{position:absolute;right:0;top:-5px;min-width:15px;padding:1px 3px;border:2px solid #fff;border-radius:9px;background:#d0302a;color:#fff;font:700 10px/10px Poppins,sans-serif;text-align:center}}{B}:is(.tb-kalkan,.tb-mod):before,{B}:is(.tb-kalkan,.tb-mod):after{{top:14px;width:20px;height:20px}}{Q} .tb-ad{{margin-top:24px;font-size:11px;line-height:1;font-weight:800}}
{B}.tb-uye{{width:46px !important;border-left:1px solid rgba(120,145,175,.4) !important;border-radius:0 12px 12px 0}}
{Q} .tb-uye :is(img,b){{display:block;box-sizing:border-box;width:34px;height:34px;border:2px solid #5f6b80;border-radius:9px;object-fit:cover;font-size:18px;line-height:30px;text-align:center}}
{B}.tb-uye:before{{z-index:1;left:0;top:-2px;width:17px;height:17px;transform:none;background:{tac} center/contain no-repeat;-webkit-mask:none;mask:none}}
{B}.tb-uye:not(.tb-tac):before{{display:none}}
{B}.tb-uye:after{{left:auto;top:auto;right:3px;bottom:2px;width:12px;height:12px;box-sizing:border-box;transform:none;border:2px solid #fff;border-radius:50%;background:#93c572}}
@media (max-width:768px){{{H}>.alven-container{{padding-left:6px !important;padding-right:6px !important}}{H} .alven-header-content{{gap:4px}}
{H} .alven-mobile-menu-btn{{position:static !important;order:0;flex:none;display:flex !important;align-items:center;justify-content:center;width:36px !important;height:44px !important;padding:0 !important;margin:0;border:0 !important;background:none !important;box-shadow:none !important}}
{H} .alven-mobile-menu-btn svg{{display:none}}{H} .alven-mobile-menu-btn:before{{content:"" !important;position:static !important;display:block !important;flex:none;opacity:1 !important;transform:none !important;width:26px !important;height:26px !important;margin:0;border-radius:0 !important;background:{menu} !important}}
{H} .alven-logo{{position:static !important;transform:none !important;order:1;margin:0 auto 0 0;min-width:0}}
}}
@media (max-width:560px){{{H} .alven-header-content{{height:54px;gap:2px}}{H} .alven-mobile-menu-btn{{width:32px !important}}{H} .alven-mobile-menu-btn:before{{width:24px !important;height:24px !important}}{H} .alven-logo a{{width:69px;height:25px}}
{Q}{{height:40px}}{B}{{width:clamp(25px,7.6vw,32px) !important}}{B}:before,{B}:after{{width:20px;height:20px}}{B}.tb-kalkan{{width:clamp(32px,8.4vw,36px) !important}}{B}.tb-mod{{width:clamp(28px,7.8vw,33px) !important}}{B}:is(.tb-kalkan,.tb-mod):before,{B}:is(.tb-kalkan,.tb-mod):after{{top:12px;width:18px;height:18px}}{Q} .tb-ad{{font-size:10px;margin-top:21px}}{B}.tb-uye{{width:39px !important}}{Q} .tb-uye :is(img,b){{width:31px;height:31px;line-height:27px}}{B}.tb-uye:before{{left:-2px;top:-3px;width:15px;height:15px}}{B}.tb-uye:after{{right:1px;bottom:1px;width:12px;height:12px}}}}
{oyna(lambda a:Q+' '+WA[a]+':before',lambda a:Q+' '+WA[a]+':after')}html[data-theme="dark"] {Q}{{{hapk}}}
"""
w+='@media (prefers-reduced-motion:reduce){.alven-header .alven-logo a,.alven-header .alven-logo a:after,.alven-header-actions *:before,.alven-header-actions *:after{animation:none !important}}\n'
w+=open(S+'gece-wp.css').read()+open(S+'kategori-wp.css').read()+open(S+'yanmenu-wp.css').read()
open(S+'wp.css','w').write(w)
php=r"""<?php
/**
 * Plugin Name: Tek Bilgin Üst Kısım
 * Description: Site başlığını renkli simgeli yeni görünüme çevirir (forumla aynı). Eski görünüme dönmek için eklentiyi kapatman yeter; tema dosyaları değişmez.
 * Version: 1.1
 * Requires PHP: 7.4
 */
defined( 'ABSPATH' ) || exit;

// Kişiselleştirme: seçimler sayfa çizilmeden önce uygulanır; panel forumla ortaktır (/forum/js/tekbilgin/kisisel.js).
add_action( 'wp_head', function () {
	echo '<script>' . file_get_contents( __DIR__ . '/on.js' ) . "</script>\n"; // phpcs:ignore
}, 0 );
add_action( 'wp_head', function () {
	echo '<style id="tekbilgin-ust-kisim">' . file_get_contents( __DIR__ . '/ust-kisim.css' ) . "</style>
"; // phpcs:ignore
}, 99 );

@@DUYURU@@// Sitede WordPress'in siyah yönetici çubuğu görünmez (Admin ve Mod üst kutuda); yönetim panelinde durur.
add_filter( 'show_admin_bar', '__return_false', 9999 );

// Tema, görünüm düğmesini çizmeden hemen önce bu kancayı çalıştırır; ek düğmeler oraya eklenir.
add_action( 'get_template_part_softinays/header/pars-theme-mode-selector', function () {
	static $bir = false;
	if ( $bir || is_admin() ) { return; }
	$bir = true;
	$d = function ( $adres, $sinif, $ad, $ic = '', $ek = '' ) {
		printf( '<a href="%s" class="tb-d %s" title="%3$s" aria-label="%3$s"%4$s>%5$s</a>', esc_url( $adres ), esc_attr( $sinif ), esc_attr( $ad ), $ek, $ic ); // phpcs:ignore
	};
	$d( home_url( '/iletisim/' ), 'tb-zarf', 'İletişim' );
	$d( home_url( '/forum/neler-yeni/mesajlar/' ), 'tb-belge', 'Forumdaki yeni mesajlar', '', ' rel="nofollow"' );
	echo '<button type="button" class="tb-d tb-kis" data-kis aria-expanded="false" title="Kişiselleştirme" aria-label="Kişiselleştirme"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2 0-1.2-.8-1.5-.8-2.5 0-.9.7-1.5 1.8-1.5h2a4 4 0 0 0 4-4C21 6.5 17 3 12 3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="7.2" cy="12" r="1.7" fill="#e5484d"/><circle cx="9.3" cy="7.9" r="1.7" fill="#f5a524"/><circle cx="14" cy="7.3" r="1.7" fill="#30a46c"/><circle cx="17.3" cy="10.8" r="1.7" fill="#3b82f6"/></svg></button>';
	if ( ! is_user_logged_in() ) { $d( home_url( '/forum/login/' ), 'tb-giris', 'Foruma giriş yap' ); return; }
	$yonetici = current_user_can( 'manage_options' );
	if ( current_user_can( 'moderate_comments' ) ) {
		$say = (int) wp_count_comments()->moderated;
		$d( admin_url( 'edit-comments.php?comment_status=moderated' ), 'tb-mod', 'Yorum onayı', '<span class="tb-ad">Mod</span>' . ( $say ? '<i class="tb-rz">' . min( 99, $say ) . '</i>' : '' ) );
	}
	if ( $yonetici ) { $d( admin_url(), 'tb-kalkan', 'Yönetim paneli', '<span class="tb-ad">Admin</span>' ); }
	$uye   = wp_get_current_user();
	$resim = get_avatar( $uye->ID, 84, '', '' );
	// Avatarlar kapalıysa yöneticide site simgesi, diğer üyelerde baş harf görünür.
	if ( ! $resim && $yonetici && get_site_icon_url( 96 ) ) { $resim = '<img src="' . esc_url( get_site_icon_url( 96 ) ) . '" alt="" width="34" height="34">'; }
	$d( get_edit_profile_url(), 'tb-uye' . ( $yonetici ? ' tb-tac' : '' ), $uye->display_name, $resim ? $resim : '<b>' . esc_html( mb_strtoupper( mb_substr( $uye->display_name, 0, 1 ) ) ) . '</b>' );
} );

// Ay / güneş düğmesi: tek dokunuşla gece ve gündüz arasında geçer (temanın kendi seçeneğini çalıştırır).
add_action( 'wp_footer', function () {
	echo '<script>document.addEventListener("click",function(e){var d=e.target.closest&&e.target.closest(".alven-header .alven-theme-mode-btn");if(!d)return;var o=document.querySelector(\'.alven-theme-mode-dropdown [data-theme-value="\'+(document.documentElement.getAttribute("data-theme")==="dark"?"light":"dark")+\'"]\');if(!o)return;e.preventDefault();e.stopImmediatePropagation();o.click()},true);var y=document.querySelector(".alven-mobile-menu-footer a[href=\'#\']");if(y)y.href="/iletisim/";document.querySelectorAll(".alven-mobile-menu .nav-link[href]").forEach(function(a){if(a.origin===location.origin&&a.pathname===location.pathname&&a.getAttribute("href")!=="#")a.setAttribute("aria-current","page")});var t=document.querySelectorAll(".alven-ticker-wrapper a");if(t.length)fetch("/wp-json/tekbilgin/v1/son-konular").then(function(r){return r.json()}).then(function(l){l.forEach(function(k,i){if(t[i]&&t[i].href!==k.u){t[i].href=k.u;t[i].textContent=k.b}})}).catch(function(){});</script>' . "\n"; // phpcs:ignore
}, 99 );
"""
open(S+'tekbilgin-ust-kisim.php','w').write(php.replace('@@DUYURU@@',open(S+'duyuru.php').read()))
