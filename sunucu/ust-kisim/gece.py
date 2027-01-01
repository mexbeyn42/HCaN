import os
import colorsys
D={'pageBg':'#10141a','contentBg':'#1d2127','contentAltBg':'#191d23','contentHighlightBg':'#252d37','contentAccentBg':'#252d37','borderColor':'#343c46','borderColorLight':'#2b323b','borderColorFaint':'#262d35','borderColorHeavy':'#4a5665','borderColorHighlight':'#2f8ad0','borderColorFeature':'#2f8ad0','borderColorAttention':'#f2930d','borderColorAccentContent':'#343c46','textColor':'#f4f4f4','textColorDimmed':'#cdd2d8','textColorMuted':'#b4b4b4','textColorEmphasized':'#ffffff','textColorFeature':'#8cc6f0','textColorAccentContent':'#d5dbe0','textColorAttention':'#ffc163','linkColor':'#8cc6f0','linkHoverColor':'#ffffff','linkUgcColor':'#8cc6f0','linkUgcHoverColor':'#ffffff','chromeBg':'#1d2127','chromeTextColor':'#f4f4f4','subNavBg':'#262e38','subNavTextColor':'#f4f4f4','majorHeadingBg':'#1f73b7','majorHeadingTextColor':'#ffffff','minorHeadingTextColor':'#8cc6f0','blockFooterBg':'#191d23','blockFooterTextColor':'#b4b4b4','blockTabHeaderBg':'#262e38','blockTabHeaderTextColor':'#f4f4f4','buttonBg':'#262e38','buttonTextColor':'#ffffff','buttonPrimaryBg':'#1f73b7','buttonCtaBg':'#1f7a4d','inputBgColor':'#191d23','inputFocusBgColor':'#1d2127','inputTextColor':'#f4f4f4','menuFeatureBorderColor':'#2f8ad0','metaThemeColor':'#1d2127','avatarBg':'#262e38','selectedItemBgColor':'#252d37','selectedItemColor':'#8cc6f0','selectedItemBorderColor':'#2f8ad0','inlineModHighlightColor':'#26384a','nodeIconReadColor':'#4a5665','nodeIconUnreadColor':'#2f8ad0','publicHeaderAdjustColor':'#262e38','starEmptyColor':'#4a5665','starFullColor':'#f5a524','progressBarColor':'#2f8ad0','editorBg':'#1d2127','editorColor':'#f4f4f4','editorButtonColor':'#d5dbe0','editorButtonDisabledColor':'#5f6b80','editorButtonHoverBg':'#2f3946','editorButtonHoverColor':'#ffffff','editorButtonActiveColor':'#8cc6f0','editorButtonSelectedBg':'#2a6ea8','editorFocusBg':'#1d2127','editorFocusColor':'#f4f4f4','editorToolsOverflowBg':'#262e38'}
def v(k,c):
    r,g,b=[int(c[i:i+2],16)/255 for i in (1,3,5)]; h,l,s=colorsys.rgb_to_hls(r,g,b); return f'--xf-{k}--h:{h*360:.1f};--xf-{k}--s:{s*100:.1f}%;--xf-{k}--l:{l*100:.1f}%;--xf-{k}--a:1;'
S=os.path.dirname(os.path.abspath(__file__))+'/'
G='html[data-variation="alternate"]'
BAS='background:linear-gradient(180deg,#3f8bc7,#1f659f)'
KART='background:linear-gradient(180deg,#1d2127,#1c2632)'
kural=open(S+'gece-xf-kural.css').read()
out='// ---- GECE: Bilgin uygulamasının gece görünümü ----\n:root[data-variation="alternate"]{color-scheme:dark;'+''.join(v(*x) for x in D.items())+'}\n'
for l in kural.splitlines():
    l=l.strip()
    if not l or l.startswith('/*'): continue
    if l[0]=='@': on,l=l.split('{',1); l=l[:-1]; son='}'; on+='{'
    else: on=son=''
    sec,g=l.split('{',1); out+=on+','.join(G+' '+q.strip() for q in sec.split('|'))+'{'+g.replace('@BAS',BAS).replace('@KART',KART)+son+'\n'
open(S+'gece-xf.css','w').write(out)
