#!/usr/bin/env python3
"""Tek Bilgin üst logosu. Çizim buradan üretilir: tek-bilgin.svg (tam), ve css.json (yazı + halka ayrı data-URI)."""
import json, os, urllib.parse as U
K = os.path.dirname(os.path.abspath(__file__)) + '/'
A = 34                      # harfler arası boşluk
W, Y = 1604, 545            # tuval; ekranda 28px yükseklikte 82px
dx = 304 + A - 321          # E
ex = 622 + dx + 14
kx = ex + A + 14 - 652      # K
SEKIL = [
 'M40 32H280Q290 32 290 42V505Q290 515 280 515H182Q172 515 172 505V150H40Q30 150 30 140V42Q30 32 40 32Z',
 *[f'M{345+dx} {y}H{612+dx}Q{622+dx} {y} {622+dx} {y+10}V{y+h-10}Q{622+dx} {y+h} {612+dx} {y+h}H{345+dx}Q{335+dx} {y+h} {335+dx} {y+h-10}V{y+10}Q{335+dx} {y} {345+dx} {y}Z' for y, h in ((32, 118), (212, 120), (395, 120))],
 f'M{840+kx} 32H{992+kx}L{778+kx} 270L{992+kx} 515H{845+kx}L{652+kx} 328V216Z',
]
def yazi():
    d = ''.join(SEKIL)
    return (f"<defs><linearGradient id='g' gradientUnits='userSpaceOnUse' x1='0' y1='30' x2='0' y2='517'><stop offset='0' stop-color='#17b4ff'/><stop offset='.53' stop-color='#04a4f2'/><stop offset='.55' stop-color='#0076ab'/><stop offset='1' stop-color='#006a9c'/></linearGradient></defs>"
            f"<path d='{d}' fill='url(#g)' stroke='#14181d' stroke-width='28' stroke-linejoin='round'/><path d='{d}' fill='url(#g)' stroke='#e8f6ff' stroke-width='7' stroke-linejoin='round'/>")
hx, hy = 1342, 273
def halka():
    return (f"<path d='M{hx-112} {hy-136}A176 176 0 1 1 {hx-112} {hy+136}' fill='none' stroke='#454545' stroke-width='98' stroke-linecap='round'/>"
            f"<rect x='{hx-246}' y='{hy-57}' width='244' height='114' rx='57' fill='#f5364c'/><rect x='{hx-204}' y='{hy-17}' width='160' height='34' rx='17' fill='#4a3b3b'/>")
svg = lambda ic: f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {W} {Y}'>{ic}</svg>"
uri = lambda ic: 'url("data:image/svg+xml,' + U.quote(svg(ic), safe="=:/' ,.-") + '")'
open(K + 'tek-bilgin.svg', 'w').write(svg(yazi() + halka()))
json.dump({'yazi': uri(yazi()), 'halka': uri(halka()), 'kok': f'{hx/W*100:.2f}% {hy/Y*100:.2f}%', 'oran': W / Y, 'k_sag': 992 + kx + 14, 'halka_sol': hx - 246}, open(K + 'css.json', 'w'), indent=1)
print('K sağ', 992 + kx + 14, 'halka sol', hx - 246, 'üst taşma', hy - 246, 'genişlik@28', round(28 * W / Y, 1))
