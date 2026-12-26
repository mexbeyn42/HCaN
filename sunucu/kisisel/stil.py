#!/usr/bin/env python3
"""Kişiselleştirme stilleri. Kullanım: python3 stil.py <çıkış klasörü>  -> forum.less (temanın extra.less şablonuna), blog.css (WordPress eklentisine)"""
import colorsys, os, sys
RENK = {'mavi': ('#215c8c', '#2a6da5', '#2f8ad0'), 'amber': ('#a85d00', '#b86806', '#f2930d'), 'yesil': ('#176b4a', '#23805c', '#3aa976'), 'mor': ('#5b3fa0', '#6f52b8', '#8d6fd6'),
        'turkuaz': ('#0d5f69', '#17707b', '#1fa3b2'), 'kirmizi': ('#8f2323', '#a63a3a', '#d9534f'), 'pembe': ('#97245c', '#a83a6e', '#d9558f'), 'gri': ('#2b2b2b', '#5c5c5c', '#6b6b6b')}
def hsl(x):
    r, g, b = (int(x[i:i + 2], 16) / 255 for i in (1, 3, 5)); h, l, s = colorsys.rgb_to_hls(r, g, b); return round(h * 360), round(s * 100), round(l * 100)
def pal(ad, h, s, l): return f'--xf-{ad}--h:{h};--xf-{ad}--s:{s}%;--xf-{ad}--l:{l}%'
F, B = [], []
IK = '''[data-kis] svg{display:block;width:22px;height:22px;flex:none}'''
for ad, (a, k, v) in RENK.items():
    h, s, l = hsl(a); kh, ks, kl = hsl(k); vh, vs, vl = hsl(v); acik = f'hsl({vh} {min(vs, 75)}% {76 if ad != "gri" else 80}%)'
    ort = f'--tb-act:{a};--tb-act-g:{k};--tb-v:{v};--tb-g1:color-mix(in srgb,{k} 78%,{v});--tb-g2:{a};--tb-a:{k};--tb-l:{acik}'
    F.append(f'html[data-renk={ad}]{{{ort};{pal("paletteColor2", h, s, l)};{pal("paletteColor3", h, s, min(l + 6, 46))};{pal("paletteColor4", h, s, l)};{pal("paletteColor5", h, s, max(l - 10, 10))};{pal("paletteAccent2", h, s, l)}}}')
    F.append(f'html[data-renk={ad}][data-variation=alternate]{{{pal("paletteColor2", vh, min(vs, 75), 76)};{pal("paletteColor3", kh, ks, kl)};{pal("paletteColor4", kh, ks, kl)};{pal("paletteColor5", kh, ks, kl + 8)};{pal("paletteAccent2", kh, ks, kl)}}}')
    B.append(f'html[data-renk={ad}]{{{ort};--alven-accent:{a};--alven-accent-hover:{k}}}html[data-renk={ad}][data-theme=dark]{{--alven-accent:{k};--alven-accent-hover:{v}}}')
NOKTA = 'radial-gradient(circle at 12px 12px,rgba(%s,.05) 2px,transparent 2.5px) 0 0/24px 24px'
def zemin(yer, koyu, duzA, duzK):
    acikz = NOKTA % '0,0,0' + ',linear-gradient(160deg,color-mix(in srgb,var(--tb-v) 16%,#f6f8fb),color-mix(in srgb,var(--tb-v) 9%,#f3f1f8) 55%,color-mix(in srgb,var(--tb-v) 18%,#f6f8fb)) fixed'
    gece = NOKTA % '255,255,255' + ',linear-gradient(160deg,color-mix(in srgb,var(--tb-v) 10%,#12161f),color-mix(in srgb,var(--tb-v) 6%,#14131c) 55%,color-mix(in srgb,var(--tb-v) 12%,#10151b)) fixed'
    return [f'html[data-renk] {yer}{{background:{acikz}}}', f'html[data-renk]{koyu} {yer}{{background:{gece}}}',
            f'html[data-zemin=duz] {yer}{{background:{duzA}}}', f'html[data-zemin=duz]{koyu} {yer}{{background:{duzK}}}', f'html[data-zemin=beyaz] {yer}{{background:#fff}}', f'html[data-zemin=beyaz]{koyu} {yer}{{background:#000}}']
BOY = 'html[data-boy=k]{--tb-o:.89}html[data-boy=b]{--tb-o:1.11}html[data-boy=c]{--tb-o:1.24}'
YAZI = 'html[data-font=%s] :is(body,button,input,select,textarea,h1,h2,h3,h4,h5%s){font-family:%s !important}'
SADE, RAHAT = 'Roboto,"Segoe UI",system-ui,Arial,sans-serif', 'Verdana,"DejaVu Sans",Tahoma,sans-serif'
ORTAK = [BOY, 'html[data-hareket=az] :is(*,*::before,*::after){animation:none !important;transition:none !important;scroll-behavior:auto !important}',
         'html[data-kose=keskin] body :not(:is(.avatar,.avatar *,i,svg,svg *,input[type=radio],.tbk-r *)){border-radius:0 !important}']
# ---- Forum
KUTU = ':is(.block-container,.message,.p-body-header,.menu-content,.overlay,.blockMessage,.input,.button,.structItem,.bbCodeBlock)'
forum = ORTAK + F + zemin('.p-pageWrapper', '[data-variation=alternate]', '#eaf0f7', '#10141a') + [
    # Bilgin'in telefondaki yazı ölçüsü: forum yazısı biraz büyür, yeni üyeler tek satıra sığar. Yazı kutusu kendi ölçüsünde kalır.
    'html{--tb-b:1}@media(min-width:379px) and (max-width:700px){html{--tb-b:1.05}}', '.p-body{zoom:calc(var(--tb-b,1)*var(--tb-o,1))}', '.p-body :is(.fr-box,.editorPlaceholder){zoom:calc(1/(var(--tb-b,1)*var(--tb-o,1)))}',
    # Yatay taşma telefonda sayfayı küçültüyordu.
    '@media(max-width:700px){.p-pageWrapper{overflow-x:clip}}',
    'html[data-renk] :is(.block-header,.block-minorHeader,.menu-header,.overlay-title){background:linear-gradient(180deg,var(--tb-g1),var(--tb-g2));color:#fff}', 'html[data-renk] :is(.block-header,.block-minorHeader,.menu-header) :is(a,.block-desc,.collapseTrigger){color:inherit}',
    'html[data-renk] .p-nav{border-bottom-color:var(--tb-v)}', 'html[data-renk] .p-footer{border-top:3px solid var(--tb-v)}',
    'html[data-renk] .button:is(.button--primary,.button--cta){background:linear-gradient(180deg,var(--tb-g1),var(--tb-g2));border-color:var(--tb-a);color:#fff}',
    'html[data-renk] .block-tabHeader .tabs-tab.is-active{border-color:var(--tb-v)}',
    YAZI % ('sade', ',.p-title-value,.block-header', SADE), YAZI % ('rahat', ',.p-title-value,.block-header', RAHAT), 'html[data-font=rahat] .bbWrapper{letter-spacing:.02em;word-spacing:.08em;line-height:1.75}',
    f'html[data-kose=yuvarlak] {KUTU}{{border-radius:18px !important}}', 'html[data-kose=yuvarlak] .block-container>:is(.block-header,.block-minorHeader):first-child{border-radius:16px 16px 0 0 !important}',
    '.p-nav .p-nav-opposite .p-navgroup-link--kis{order:4;border:0;border-left:1px solid rgba(127,140,160,.35) !important;background:none;color:inherit;cursor:pointer}', '.p-nav .p-nav-opposite .p-navgroup-link--kis:before{display:none !important}', '.p-nav .p-nav-opposite .p-navgroup-link--kis ' + IK.split(' ', 1)[1],
]
# ---- Blog
KUTUB = ':is(.alven-blog-card-item,.pars-sidebar-widgets,.pars-hikaye-2-container,.pars-etiketler-1-container,.pars-baslik-1-area,.alven-category-link,input:not([type=radio],[type=checkbox]),textarea,select)'
blog = ['.alven-header .alven-header-actions .alven-theme-mode-wrap{display:none !important}', '.alven-adsense-banner:not(:has(ins)),.alven-adsense-banner:has(.tb-yok):not(:has(ins[data-ad-status=filled])),.alven-adsense-banner:has(ins[data-ad-status=unfilled]){display:none !important}', 'html[data-boy] main{zoom:var(--tb-o)}'] + ORTAK + B + zemin('body', '[data-theme=dark]', '#eaf0f7', '#10141a') + [
    f'html[data-kose=yuvarlak] {KUTUB}{{border-radius:18px !important}}', YAZI % ('sade', '', SADE), YAZI % ('rahat', '', RAHAT), 'html[data-font=sade]{--alven-font-family:%s}html[data-font=rahat]{--alven-font-family:%s}' % (SADE, RAHAT),
    'html[data-renk] .alven-header{border-bottom-color:var(--tb-v)}',
    '.alven-header .alven-header-actions .tb-kis{border:0 !important;border-left:1px solid rgba(127,140,160,.35) !important;cursor:pointer}', '.alven-header .alven-header-actions .tb-d.tb-kis:before,.alven-header .alven-header-actions .tb-d.tb-kis:after{display:none !important}.alven-header .alven-header-actions .tb-d.tb-kis{order:4}.alven-header .alven-header-actions .tb-d.tb-kis>svg{display:block !important}', '.tb-kis ' + IK.split(' ', 1)[1]]
c = sys.argv[1]; os.makedirs(c, exist_ok=True)
def less(x): return x.replace('calc(', '~"calc(').replace('~"calc(var(--tb-b,1)*var(--tb-o,1))', '~"calc(var(--tb-b,1)*var(--tb-o,1))"').replace('~"calc(1/(var(--tb-b,1)*var(--tb-o,1)))', '~"calc(1/(var(--tb-b,1)*var(--tb-o,1)))"')
import re
def kacis(x):  # LESS, color-mix ve hsl() içini hesaplamaya kalkmasın
    x = less(x); x = re.sub(r'(background|--tb-g1|--tb-l):([^;{}]*(?:color-mix|hsl)[^;{}]*)', lambda m: f'{m[1]}:~"{m[2]}"', x)
    return x
open(c + '/forum.less', 'w').write('// ---- KİŞİSELLEŞTİRME BAŞI ----\n' + '\n'.join(map(kacis, forum)) + '\n// ---- KİŞİSELLEŞTİRME SONU ----\n')
open(c + '/blog.css', 'w').write('\n'.join(blog) + '\n')
