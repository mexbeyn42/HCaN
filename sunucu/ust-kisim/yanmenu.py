import os,urllib.parse as U
S=os.path.dirname(os.path.abspath(__file__))+'/'
def ik(b): return 'url("data:image/svg+xml,'+U.quote("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#fff' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>"+b+"</svg>",safe="=:/' ,.-")+'")'
K={'klasor':"<path d='M3 6h6l2 3h10v10H3z'/>",
'telefon':"<rect x='7' y='2.500' width='10' height='19' rx='2'/><path d='M11 18h2'/>".replace('.500','.5'),
'bilgisayar':"<rect x='4' y='5' width='16' height='11' rx='1.5'/><path d='M2 20h20'/>",
'cip':"<rect x='6.5' y='6.5' width='11' height='11' rx='1.5'/><path d='M10 3v3M14 3v3M10 18v3M14 18v3M3 10h3M3 14h3M18 10h3M18 14h3'/>",
'sinyal':"<path d='M4 19v-3M9.500 19v-7M15 19V9M20.500 19V5'/>".replace('.500','.5'),
'android':"<path d='M4 17a8 8 0 0 1 16 0zM7.500 6l2 3.500M16.500 6l-2 3.500M9 13.500h.01M15 13.500h.01'/>".replace('.500','.5')}
R=['#1f73b7','#c2410c','#1f7a4d','#3b4fb0','#b0276b','#0f766e','#a16207','#7b4fb5']
M='.alven-mobile-menu'; N=M+' .mobile-nav'; A=N+' .nav-item>.nav-link'; G='html[data-theme="dark"] '; F=M+' .alven-mobile-menu-footer'; B=F+' .alven-mobile-action-btn'
O=M+' .alven-theme-mode-options--mobile'
kare='background-color:var(--c);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 1px 2px rgba(0,0,0,.2)'
ton='linear-gradient(180deg,rgba(255,255,255,.18),rgba(255,255,255,0))'
c=f'''/* Yan menü: Bilgin'in menüsü gibi */
{M}{{width:min(320px,86%);left:0;transform:translateX(-103%);visibility:hidden;transition:transform .24s,visibility .24s;grid-template-rows:auto minmax(0,1fr) auto;background:#fff;box-shadow:none}}
{M}.alven-active{{transform:none;visibility:visible;box-shadow:4px 0 26px rgba(0,0,0,.45)}}
{M} .alven-mobile-menu-head{{background:linear-gradient(#fff,#eef4fa);border-bottom:3px solid #2f8ad0}}
{M} .mobile-navbar{{padding:9px 10px 9px 16px;border:0}}
{M} .brand-image{{height:34px;filter:none !important}}
{M} .btn-menu-close{{width:40px;height:40px;border:1px solid #cbd7e4;border-radius:0;background:linear-gradient(#fff,#e4edf6);color:#161616;transform:none !important}}
{M} .mobile-appearance-bar{{display:flex;align-items:center;gap:12px;padding:0 10px 10px 16px}}
{M} .mobile-appearance-label{{margin:0;font-size:13px;letter-spacing:0;text-transform:none;color:#4a5568}}
{O}{{flex:1;padding:3px;border:1px solid #cbd7e4;border-radius:0;background:#e4edf6}}
{O}:before{{left:3px;top:3px;bottom:3px;width:calc((100% - 6px)/3);border:0;border-radius:0;background:linear-gradient(180deg,#3f8bc7,#1f659f)}}
{O} .alven-theme-mode-option{{min-height:34px !important;padding:4px 2px !important}}
{O} .alven-theme-mode-option .alven-theme-mode-option-icon{{color:#4a5568 !important}}{O} .alven-theme-mode-option.is-selected .alven-theme-mode-option-icon{{color:#fff !important}}
{N}{{padding:0;overscroll-behavior:contain}}{N} .nav-list{{gap:0}}
{N} .nav-list>.nav-item{{--c:#1f73b7}}
'''+''.join(f'{N} .nav-list>.nav-item:nth-child(8n+{i+1}){{--c:{r}}}' for i,r in enumerate(R))+f'''
{A}{{min-height:52px;box-sizing:border-box;gap:13px !important;padding:8px 14px !important;border-bottom:1px solid #dbe4ee !important;color:#161616;font-size:15.5px;font-weight:600;line-height:1.3}}
{A}:after{{display:none}}
{A} .pars-menu-item-icon{{display:flex;align-items:center;justify-content:center;flex:none;width:32px;height:32px;margin:0;border-radius:0;color:#fff;background-image:{ton};{kare}}}
{A} .pars-menu-item-icon svg{{width:18px;height:18px;color:#fff}}
{A}:not(:has(.pars-menu-item-icon)){{--k:{ik(K['klasor'])}}}
'''+''.join(f'{A}[href*="{h}"]:not(:has(.pars-menu-item-icon)){{--k:{ik(K[k])}}}\n' for h,k in (('teknoloji','cip'),('mobil','telefon'),('mobil-teknoloji','sinyal'),('bilgisayar','bilgisayar'),('android','android')))+f'''{A}:not(:has(.pars-menu-item-icon)):before{{content:"";flex:none;width:32px;height:32px;border-radius:0;background-image:var(--k),{ton};background-position:center;background-size:18px 18px,100% 100%;background-repeat:no-repeat;{kare}}}
{A}[aria-current]{{background:#dcebf7;box-shadow:inset 4px 0 0 #2f8ad0}}
{A}:active{{background:#e4edf6}}
@media (hover:hover){{{A}:hover{{color:#161616;background:#eaf2f9}}}}
{N} .nav-dropdown-link{{padding:12px 14px 12px 59px !important;border-bottom:1px solid #dbe4ee;font-size:14.5px;font-weight:500;background:#f4f8fc}}
{F}{{padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));gap:9px;align-items:center;border-top:1px solid #cbd7e4;background:linear-gradient(#f6fafd,#e4edf6);box-shadow:none}}
{B}{{flex:1 1 0;height:44px;min-height:0;box-sizing:border-box;padding:0 8px;border:1px solid #cbd7e4;border-radius:0;font-size:14px;font-weight:600;box-shadow:0 1px 3px rgba(27,42,74,.14)}}
{B}.alven-btn-secondary{{background:linear-gradient(#fff,#eef4fa);border-bottom:3px solid #1f73b7;color:#161616}}
{B}.alven-btn-primary{{background:linear-gradient(180deg,#3f8bc7,#1f659f);border-color:#1f659f;color:#fff}}
{M} :is(a,button):focus-visible{{outline:2px solid #2f8ad0;outline-offset:-2px}}
{G}{M}{{background:#1d2127}}
{G}{M} .alven-mobile-menu-head{{background:linear-gradient(#1d2127,#191d23);border-bottom-color:#2f8ad0}}
{G}{M} .btn-menu-close{{border-color:#343c46;background:linear-gradient(#262e38,#1d2127);color:#f4f4f4}}
{G}{M} .mobile-appearance-label{{color:#b4b4b4}}
{G}{O}{{border-color:#343c46;background:#262e38}}{G}{O}:before{{background:linear-gradient(180deg,#3f8bc7,#1f659f)}}{G}{O} .alven-theme-mode-option .alven-theme-mode-option-icon{{color:#b4b4b4 !important}}{G}{O} .alven-theme-mode-option.is-selected .alven-theme-mode-option-icon{{color:#fff !important}}
{G}{A}{{border-bottom-color:#343c46 !important;color:#f4f4f4}}{G}{A}[aria-current]{{background:#22364a}}{G}{A}:active{{background:#262e38}}
@media (hover:hover){{{G}{A}:hover{{color:#fff;background:#262e38}}}}
{G}{N} .nav-dropdown-link{{border-bottom-color:#343c46;background:#191d23;color:#e4e4e4}}
{G}{F}{{border-top-color:#343c46;background:linear-gradient(#1d2127,#191d23)}}
{G}{B}{{border-color:#343c46}}{G}{B}.alven-btn-secondary{{background:linear-gradient(#262e38,#1d2127);border-bottom-color:#1f73b7;color:#f4f4f4}}
'''
open(S+'yanmenu-wp.css','w').write(c)
