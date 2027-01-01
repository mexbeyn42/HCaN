#!/usr/bin/env python3
"""TestTer renkli simge takımı (özgün çizim). Çalıştırma: python3 arac/simge.py [önizleme.html]
Her simge 96x96 alanda, app/src/main/res/drawable/s_<ad>.xml olarak üretilir; xml dosyaları elle değiştirilmez."""
import math, os, re, sys
RES = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../app/src/main/res/drawable/')
n = lambda v: f'{v:.2f}'.rstrip('0').rstrip('.')
KARE = 'M2,48C2,10 10,2 48,2S94,10 94,48 86,94 48,94 2,86 2,48Z'

# --- biçimler: (yol) ---
def R(x, y, w, h, r=0):
    r = min(r, w / 2, h / 2)
    return f'M{n(x+r)},{n(y)}H{n(x+w-r)}A{n(r)},{n(r)} 0 0 1 {n(x+w)},{n(y+r)}V{n(y+h-r)}A{n(r)},{n(r)} 0 0 1 {n(x+w-r)},{n(y+h)}H{n(x+r)}A{n(r)},{n(r)} 0 0 1 {n(x)},{n(y+h-r)}V{n(y+r)}A{n(r)},{n(r)} 0 0 1 {n(x+r)},{n(y)}Z' if r else f'M{n(x)},{n(y)}h{n(w)}v{n(h)}h{n(-w)}Z'
def C(x, y, r, r2=None):
    r2 = r2 or r
    return f'M{n(x-r)},{n(y)}a{n(r)},{n(r2)} 0 1 1 {n(2*r)},0a{n(r)},{n(r2)} 0 1 1 {n(-2*r)},0Z'
def kutup(x, y, r, a): a = math.radians(a - 90); return x + r * math.cos(a), y + r * math.sin(a)
def yay(x, y, r, a, b):
    (x1, y1), (x2, y2) = kutup(x, y, r, a), kutup(x, y, r, b)
    return f'M{n(x1)},{n(y1)}A{n(r)},{n(r)} 0 {int(b-a>180)} 1 {n(x2)},{n(y2)}'
def cok(*p): return 'M' + 'L'.join(f'{n(x)},{n(y)}' for x, y in p) + 'Z'
def disli(x, y, dis, ic, k, gen=.5):
    p = []
    for i in range(k):
        for r, o in ((ic, -gen), (dis, -gen * .62), (dis, gen * .62), (ic, gen)): p.append(kutup(x, y, r, 360 / k * (i + o * .5 * 1.1)))
    return cok(*p)
def yildiz(x, y, r, ic, k=5): return cok(*[kutup(x, y, r if i % 2 == 0 else ic, 180 / k * i) for i in range(2 * k)])

# --- ögeler ---
# dolgu: '#rrggbb' ya da (üst, alt) geçişi; yon=(x1,y1,x2,y2)
def D(d, f, op=1, yon=(48, 18, 48, 78)): return ('yol', d, f, op, None, yon)
def Z(d, f, w=4, op=1, yon=(48, 18, 48, 78)): return ('yol', d, f, op, w, yon)
def G(ogeler, don=0, x=0, y=0, px=48, py=48, kirp=None): return ('grup', ogeler, don, x, y, px, py, kirp)
def siyah(o, op):
    if o[0] == 'grup': return ('grup', [siyah(i, op) for i in o[1]]) + o[2:]
    return ('yol', o[1], '#000000', op * (o[3] if o[3] < 1 else 1), o[4], o[5])
def S(*o): return [G([siyah(i, .13) for i in o], y=3), G([siyah(i, .16) for i in o], y=1.4), *o]   # gölgeli

BEYAZ, CAM = ('#ffffff', '#dfe8f2'), ('#ffffff', '#b9d6f5')
METAL = ('#f2f2f2', '#a9a9a9')
MAVI, KOYU, GRI, AK = ('#49b6f6', '#3b76cb'), ('#3a3b3d', '#1b1b1c'), ('#e9e9e9', '#bdbdbd'), ('#fbfbfb', '#dedede')
TURUNCU, YESIL, SARI, LACI = ('#fa7030', '#cf3d14'), ('#43bb33', '#068a70'), ('#ffcf45', '#f2a50a'), ('#54b4fb', '#1767f6')
MOR, KIRMIZI, TURKUAZ, CIVIT = ('#a583f5', '#6338cf'), ('#f4605a', '#c3242f'), ('#35cfc6', '#0a8596'), ('#6f86f4', '#3440b8')
tik = lambda x, y, s, f, w: Z(f'M{n(x-s)},{n(y)}L{n(x-s*.25)},{n(y+s*.72)}L{n(x+s)},{n(y-s*.72)}', f, w)
simsek = lambda x, y, s: cok((x + .16*s, y - s), (x - .62*s, y + .14*s), (x - .06*s, y + .14*s), (x - .16*s, y + s), (x + .62*s, y - .2*s), (x + .06*s, y - .2*s))

T = {}
T['Home'] = (('#17425a', '#08161f'), [*S(D(R(31, 16, 34, 64, 8), ('#3f8fb4', '#17445a'))), Z(R(31, 16, 34, 64, 8), '#8fe0ff', 1.8), D(R(36, 21, 11, 15, 4), '#0b202c'), Z(C(41.5, 25.5, 2.6), '#8fe0ff', 1.3), Z(C(41.5, 31.5, 2.6), '#8fe0ff', 1.3),
    D(R(50, 25, 10, 10, 2), ('#ffc15c', '#f0862a')), Z('M47,40h13M55,35v5', '#8fe0ff', 1.2, .7), D(R(36, 45, 24, 29, 4), '#0b202c'), D(R(36, 54, 24, 20, 4), ('#63e08d', '#1f9d5a')), D(simsek(48, 60, 8), '#ffffff'), Z('M22,40H74', '#b6f0ff', 2.2), D(R(22, 40, 52, 10), ('#8fe0ff', '#17445a'), .28, (48, 40, 48, 50))])
T['Smartphone'] = (MAVI, [D(R(45, 24, 26, 50, 6), '#ffffff', .35), *S(D(R(27, 20, 29, 57, 7), BEYAZ)), D(R(30.5, 24, 22, 49, 4), ('#2f6fd6', '#16357e')), D(C(41.5, 28, 1.7), '#0b1c45'), D('M30.5,58C38,50 45,64 52.5,54V69a4,4 0 0 1 -4,4H34.5a4,4 0 0 1 -4,-4Z', ('#6fd0ff', '#3b8df0'), .9), D(C(46, 41, 4.5), '#ffd35c')])
def igne(r, m): return ''.join(f'M{n(r+i*m)},24V72M24,{n(r+i*m)}H72' for i in range(5))
T['Memory'] = (KOYU, [Z(igne(32, 8), ('#e8c27a', '#a97a2c'), 2.6), *S(D(R(28, 28, 40, 40, 6), METAL)), D(R(34, 34, 28, 28, 4), ('#2e2f31', '#151516')), *S(D(R(40, 40, 16, 16, 3), ('#ffab45', '#ee6a12'))), D(C(37.6, 37.6, 1.3), '#8b8b8b')])
T['AspectRatio'] = (GRI, [*S(D(R(19, 27, 58, 42, 7), ('#454648', '#1d1d1e'))), D(R(22.5, 30.5, 51, 35, 4), ('#6ea8ff', '#5a3fd1')), G([D(C(60, 44, 9), ('#ffd873', '#ff9738')), D('M18,62C30,44 44,70 78,50V70H18Z', ('#ff8fb8', '#b13fe0'), .85), D('M18,68C36,54 52,72 78,58V70H18Z', '#3a1f9c', .7)], kirp=R(22.5, 30.5, 51, 35, 4)), D(cok((22.5, 34.5), (22.5, 50), (45, 30.5), (26.5, 30.5)), '#ffffff', .22)])
T['BatteryChargingFull'] = (YESIL, [*S(D(R(41, 17, 14, 8, 3), '#d9ffe4'), D(R(31, 22, 34, 56, 8), '#d9ffe4', .55)), D(R(35, 26, 26, 48, 5), '#0b5d45', .55), D(R(35, 38, 26, 36, 5), ('#c9ff6b', '#4fe08a')), *S(D(simsek(48, 52, 14), '#ffffff'))])
T['Ram'] = (CIVIT, [*S(D('M17,34h62v9a3,3 0 0 0 0,6v13H52v-4h-6v4H17v-13a3,3 0 0 0 0,-6Z', ('#3ccf7e', '#118a55'))), *[D(R(21 + i * 14.3, 38, 11, 14, 1.5), ('#3c3d40', '#17181a')) for i in range(4)], *[D(R(20 + i * 4.3, 56, 2.5, 6), '#ffd67a') for i in range(6)], *[D(R(54 + i * 4.3, 56, 2.5, 6), '#ffd67a') for i in range(5)]])
T['PhotoCamera'] = (GRI, [*S(D(C(47, 50, 27), ('#ffffff', '#e2e2e2'))), D(C(47, 50, 20), ('#4b4c4f', '#232325')), D(C(47, 50, 14.5), ('#26338f', '#0b0e1e')), D(C(47, 50, 8), ('#7c5cf0', '#101433')), D(C(41.5, 43.5, 3.6), '#ffffff', .8), D(C(52.5, 56, 1.9), '#8fd4ff', .8), *S(D(C(75, 24, 4.2), ('#ffe08a', '#ffab2d')))])
T['Wifi'] = (LACI, [*S(Z(yay(48, 68, 41, -45, 45), '#ffffff', 7, .5), Z(yay(48, 68, 27, -45, 45), '#ffffff', 7, .78), D(C(48, 64, 7.5), BEYAZ))])
T['Sensors'] = (TURUNCU, [*S(Z(yay(48, 48, 29, 50, 130), '#ffffff', 5.5, .55), Z(yay(48, 48, 29, 230, 310), '#ffffff', 5.5, .55), Z(yay(48, 48, 19, 45, 135), '#ffffff', 5.5, .85), Z(yay(48, 48, 19, 225, 315), '#ffffff', 5.5, .85), D(C(48, 48, 8.5), ('#ffffff', '#ffe3d3')))])
T['Movie'] = (MOR, [*S(D('M21,42H75V68a6,6 0 0 1 -6,6H27a6,6 0 0 1 -6,-6Z', BEYAZ)), *S(G([D(R(21, 29, 54, 11, 3), ('#3b3c40', '#1c1c1e')), G([D(cok((27 + i * 14, 28), (34 + i * 14, 28), (28 + i * 14, 41), (21 + i * 14, 41)), '#ffffff') for i in range(4)], kirp=R(21, 29, 54, 11, 3))], don=-11, px=23, py=40)), D('M42,49.5v17a1.5,1.5 0 0 0 2.3,1.3l13,-8.5a1.5,1.5 0 0 0 0,-2.6l-13,-8.5a1.5,1.5 0 0 0 -2.3,1.3Z', ('#a583f5', '#6338cf'))])
T['Android'] = (YESIL, [*S(Z('M36,31L31,21M60,31L65,21', '#eafff0', 3.4), D(C(31, 20, 3.4), '#ffe27a'), D(C(65, 20, 3.4), '#ffe27a'), D(R(23, 30, 50, 40, 15), ('#ffffff', '#c9efd6')), D(R(16, 43, 5, 14, 2.5), '#eafff0'), D(R(75, 43, 5, 14, 2.5), '#eafff0')), D(R(30, 37, 36, 19, 9.5), ('#1f4b46', '#0d2a29')), D(C(40, 46.5, 4), '#7dffb0'), D(C(56, 46.5, 4), '#7dffb0'), Z('M41,62.5h14', '#4fae80', 2.8)])
KALKAN = 'M48,17L73,26V46C73,61 62,73 48,79C34,73 23,61 23,46V26Z'
T['Shield'] = (CIVIT, [*S(D(KALKAN, ('#ffffff', '#cfd8ff'))), D('M48,17L73,26V46C73,61 62,73 48,79Z', '#8d9dfa', .55), *S(tik(48, 47, 12, '#2fb866', 6.5))])
elmas = lambda y: f'M48,{n(y-15)}L74,{n(y-1.5)}Q77,{n(y)} 74,{n(y+1.5)}L48,{n(y+15)}L22,{n(y+1.5)}Q19,{n(y)} 22,{n(y-1.5)}Z'
T['Layers'] = (KOYU, [*S(D(elmas(62), ('#ff9140', '#e1500c'))), *S(D(elmas(49), ('#ffd65a', '#f2a91a'), .95)), *S(D(elmas(36), ('#8fd0ff', '#3b87e6'), .93)), D('M48,21L74,34.5L48,36L22,34.5Z', '#ffffff', .25)])
T['Info'] = (MAVI, [*S(D(C(48, 48, 28), BEYAZ)), D(C(48, 35.5, 4.2), ('#49b6f6', '#2c6fd0')), D(R(44.3, 43.5, 7.4, 21, 3.7), ('#49b6f6', '#2c6fd0'))])
T['Palette'] = (AK, [*S(D(C(48, 36.5, 17.5), '#ff4d4f', .88)), D(C(37, 56, 17.5), '#2fc86a', .82), D(C(59, 56, 17.5), '#3b82ff', .8), D(C(48, 49.5, 6), '#ffffff', .85)])
T['TouchApp'] = (TURKUAZ, [Z(C(46, 37, 21), '#ffffff', 3.2, .4), Z(C(46, 37, 13), '#ffffff', 3.2, .7), G([*S(D(R(38, 33, 16, 70, 8), ('#ffe2c8', '#f0b48c'))), D(R(41, 35.5, 10, 11, 5), '#fff6ee', .9)], kirp=KARE, don=-14, px=46, py=37)])
T['PanTool'] = (MOR, [G([o for x, y in ((19, 45), (34, 31), (49, 27), (64, 38)) for o in (D(C(x + 6.5, y + 6.5, 11), '#ffffff', .22), *S(D(R(x, y, 13, 80, 6.5), ('#ffe2c8', '#f0b48c'))), D(R(x + 2.5, y + 2, 8, 9, 4), '#fff6ee', .9))], kirp=KARE)])
T['VolumeUp'] = (GRI, [*S(D(R(29, 17, 38, 62, 8), ('#4a4b4e', '#1d1d1f'))), D(C(48, 31, 7), ('#8b8c90', '#3a3a3d')), D(C(48, 31, 3), '#17171a'), D(C(48, 57, 15), ('#9b9ca1', '#4a4a4e')), D(C(48, 57, 11.5), ('#2a2a2d', '#101012')), D(C(48, 57, 5), ('#ff9d4d', '#ea5d12'))])
T['Mic'] = (KIRMIZI, [*S(D(R(38, 16, 20, 38, 10), METAL)), Z('M41,26h14M41,32h14M41,38h14', '#8a8a8a', 1.8, .8), D(R(38, 42, 20, 4), '#6f6f6f'), *S(Z('M30,44v2a18,18 0 0 0 36,0v-2M48,64v11', '#ffffff', 4.5), D(R(37, 73, 22, 5, 2.5), '#ffffff'))])
T['Vibration'] = (('#f07ab8', '#c22d86'), [*S(Z('M24,35l-5,5 5,6 -5,6 5,6M72,35l5,5 -5,6 5,6 -5,6', '#ffffff', 4, .8)), *S(G([D(R(34, 20, 28, 56, 7), BEYAZ), D(R(37.5, 24, 21, 48, 4), ('#5b3a8f', '#2a1a52')), D(C(48, 28, 1.6), '#120a2a'), D(C(48, 48, 6), '#ff9ccb')], don=8))])
T['SmartButton'] = (KOYU, [G([*S(D(R(-6, 20, 62, 90, 14), METAL)), D(R(-6, 25, 57, 85, 10), ('#4a7fd6', '#1f3f8c'))], kirp=KARE), *S(D(R(56, 32, 6, 15, 2), ('#ffab45', '#ee6a12')), D(R(56, 51, 6, 15, 2), ('#ffab45', '#ee6a12'))), *S(Z('M70,39.5h10M75,34.5v10M70,58.5h10', '#ffffff', 3.4))])
T['Fingerprint'] = (TURKUAZ, [*S(*[Z(f'M{n(48-r)},{n(70-abs(r-16)*.5)}V{n(46)}A{r},{r} 0 0 1 {n(48+r)},46V{n(62+(24-r)*.5)}', '#ffffff', 4.2, 1 - i * .13) for i, r in enumerate((8, 16, 24))], Z('M48,46V74', '#ffffff', 4.2))])
T['FlashlightOn'] = (KOYU, [D(cok((34, 40), (14, 8), (82, 8), (62, 40)), ('#fff3b0', '#ffcb3d'), .55, (48, 8, 48, 40)), *S(D('M33,37H63V44L56,54V76a5,5 0 0 1 -5,5H45a5,5 0 0 1 -5,-5V54L33,44Z', METAL)), D(R(33, 36, 30, 5, 2), ('#ffe38a', '#ffb52e')), D(R(44.5, 58, 7, 11, 3.5), ('#ffab45', '#ee6a12'))])
T['Power'] = (LACI, [Z('M48,66V90', '#eaf4ff', 7), *S(D(R(39, 18, 18, 18, 5), METAL)), D(R(43, 23.5, 10, 3.6, 1.8), '#4a4a4a'), *S(D(R(33, 33, 30, 37, 8), BEYAZ)), D(simsek(48, 51.5, 11), ('#ffc63d', '#f58a0c'))])
T['Pulse'] = (KOYU, [Z('M16,34H80M16,48H80M16,62H80M32,18V78M48,18V78M64,18V78', '#ffffff', 1, .13), Z('M14,52H30L37,32L49,68L57,44L61,52H82', '#2fe08a', 9, .2), *S(Z('M14,52H30L37,32L49,68L57,44L61,52H82', ('#8affbf', '#21c977'), 4)), D(C(82, 52, 3.6), '#ffffff')])
T['Donut'] = (AK, [*S(Z(yay(48, 48, 21.5, 0, 359.9), '#e3e3e3', 14)), Z(yay(48, 48, 21.5, 0, 140), ('#4aa8ff', '#1f6fe8'), 14), Z(yay(48, 48, 21.5, 140, 225), ('#ffcf45', '#f2a50a'), 14), Z(yay(48, 48, 21.5, 225, 295), ('#ff7a45', '#e2420f'), 14), D(C(48, 48, 14.5), '#ffffff')])
def carki(x, y, r, k, f, ek): return [*S(D(disli(x, y, r, r * .84, k), METAL)), D(C(x, y, r * .62), ('#3a3b3d', '#1b1b1c')), *ek]
T['Settings'] = (KOYU, [*carki(48, 48, 31, 16, None, [*[G([D(R(45.6, 28, 4.8, 20), METAL)], don=a) for a in range(0, 360, 60)]]), *S(D(C(48, 48, 8), ('#6cc0ff', '#2c78e0'))), D(C(48, 48, 3), '#12315e')])
T['SettingsSuggest'] = (('#5a6b80', '#28323e'), [*carki(42, 54, 25, 12, None, []), D(C(42, 54, 8.5), ('#8fa3ba', '#566678')), D(C(42, 54, 4), '#1d252e'), *S(D('M69,14Q71,27 84,29Q71,31 69,44Q67,31 54,29Q67,27 69,14Z', ('#ffe07a', '#ffab1f')))])
T['Dialpad'] = (YESIL, [*S(*[D(R(23 + x * 18.5, 17 + y * 16.6, 13, 12.4, 5), '#ffffff', 1 if y < 3 else .55) for x in range(3) for y in range(4)])])
def mini(x, y, b, f): k = b / 92; return D(f'M{n(x)},{n(y+b/2)}C{n(x)},{n(y+8*k)} {n(x+8*k)},{n(y)} {n(x+b/2)},{n(y)}S{n(x+b)},{n(y+8*k)} {n(x+b)},{n(y+b/2)} {n(x+84*k)},{n(y+b)} {n(x+b/2)},{n(y+b)} {n(x)},{n(y+84*k)} {n(x)},{n(y+b/2)}Z', f, 1, (x, y, x, y + b))
T['Apps'] = (AK, [*S(mini(20, 20, 26, ('#58b8ff', '#2a6fe6')), mini(50, 20, 26, ('#ffcf45', '#f2a50a')), mini(20, 50, 26, ('#4ecb5c', '#119a63')), mini(50, 50, 26, ('#ff7a45', '#dc3f12')))])
T['CleaningServices'] = (MAVI, [*S(G([D(R(45, 8, 6, 36, 3), ('#ffd9a0', '#c98a45')), D(R(36, 42, 24, 9, 3), ('#f4605a', '#c3242f')), D('M37,51H59L64,77Q48,82 32,77Z', ('#ffe07a', '#f2b21a')), Z('M43,55L41,76M48,55V78M53,55L55,76', '#c98310', 1.8, .7)], don=28)), *S(*[D(f'M{x},{y-s}Q{x+s*.2},{y-s*.2} {x+s},{y}Q{x+s*.2},{y+s*.2} {x},{y+s}Q{x-s*.2},{y+s*.2} {x-s},{y}Q{x-s*.2},{y-s*.2} {x},{y-s}Z', '#ffffff') for x, y, s in ((27, 30, 8), (74, 62, 7), (40, 20, 4.5))])])
T['BugReport'] = (TURUNCU, [*S(Z('M33,44L21,36M31,54H18M33,63L22,73M63,44L75,36M65,54H78M63,63L74,73M41,27L35,18M55,27L61,18', '#ffffff', 3.8), D('M36,36a12,12 0 0 1 24,0Z', ('#3c3d40', '#1e1e20')), D('M31,39H65V56a17,20 0 0 1 -34,0Z', ('#ffffff', '#ffd9c8'))), Z('M48,39V76', '#e2652f', 2.6), D(C(40, 50, 3.4), '#e2652f'), D(C(56, 50, 3.4), '#e2652f'), D(C(41, 62, 2.8), '#e2652f'), D(C(55, 62, 2.8), '#e2652f')])
T['Bolt'] = (SARI, [D(simsek(57, 48, 31), '#ffffff', .4), *S(D(simsek(44, 48, 31), ('#ffffff', '#fff0cf')))])
T['Speed'] = (KOYU, [Z(yay(48, 53, 28, -120, -42), ('#5fe08a', '#21b96a'), 7), Z(yay(48, 53, 28, -38, 38), ('#ffd65a', '#f7b21c'), 7), Z(yay(48, 53, 28, 42, 120), ('#ff6f5a', '#dd2f2f'), 7), *[G([D(R(47.2, 32.5, 1.6, 5), '#ffffff', .7)], don=a, py=53) for a in range(-120, 121, 30)], *S(G([D('M45.4,55L48,29L50.6,55Z', ('#ffffff', '#ff8a5a'))], don=52, py=53), D(C(48, 53, 6), METAL)), D(C(48, 53, 2.2), '#333333')])
T['HourglassBottom'] = (CIVIT, [*S(D('M31,22H65C65,38 54,42 52.5,48C54,54 65,58 65,74H31C31,58 42,54 43.5,48C42,42 31,38 31,22Z', '#eef1ff', .6)), D('M36,33H60C57,40 50,42 48,47C46,42 39,40 36,33Z', ('#ffd65a', '#f5a21a')), D('M35,71C36,62 44,61 48,57C52,61 60,62 61,71Z', ('#ffd65a', '#f5a21a')), D(R(47.2, 46, 1.6, 13), '#f7b73a'), *S(D(R(26, 16, 44, 7, 3.5), ('#ffffff', '#d5dbff')), D(R(26, 73, 44, 7, 3.5), ('#ffffff', '#d5dbff')))])
SAYFA = 'M28,22a5,5 0 0 1 5,-5H56L70,31V74a5,5 0 0 1 -5,5H33a5,5 0 0 1 -5,-5Z'
T['Description'] = (LACI, [*S(D(SAYFA, BEYAZ)), *S(D('M56,17L70,31H60a4,4 0 0 1 -4,-4Z', ('#bcd9fb', '#8dbdf3'))), D(R(35, 36, 12, 12, 3), ('#ffcf45', '#f2a50a')), Z('M52,39.5H63M52,45.5H60M36,56H62M36,63H62M36,70H52', '#8fb3dd', 2.8)])
T['Explore'] = (AK, [*S(D(C(48, 48, 31), ('#5bbcff', '#1d5fd8'))), D(C(48, 48, 25.5), ('#ffffff', '#e6eef8')), *[G([D(R(47, 25, 2, 5), '#7d8ea3')], don=a) for a in range(0, 360, 30)], *S(G([D(cok((48, 27), (54, 48), (42, 48)), ('#ff6a5a', '#d92a2a')), D(cok((48, 69), (54, 48), (42, 48)), ('#4b5a6c', '#2b3644'))], don=38)), D(C(48, 48, 3.2), '#ffffff')])
T['Straighten'] = (SARI, [*S(D(R(14, 33, 68, 30, 8), ('#fff7e0', '#f3d48c'))), D(R(22, 39, 52, 18, 9), ('#a8e63a', '#4fae1f')), D(R(22, 39, 52, 8, 4), '#ffffff', .25), D(C(50, 47.5, 7.5, 6.2), ('#f4ffd8', '#c9f28a')), Z('M38.5,39V57M60.5,39V57', '#2f6b12', 2)])
T['FactCheck'] = (TURUNCU, [*S(D(R(25, 21, 46, 58, 7), BEYAZ)), *S(D(R(37, 15, 22, 11, 5), ('#55585e', '#2c2e32'))), tik(36, 39, 5, '#2fb866', 3.8), tik(36, 53, 5, '#2fb866', 3.8), tik(36, 67, 5, '#ffab1f', 3.8), Z('M46,39H63M46,53H63M46,67H57', '#a9b8c9', 3.6)])
T['CheckCircle'] = (YESIL, [D(C(58, 42, 23), '#ffffff', .3), *S(D(C(46, 50, 25), BEYAZ)), tik(46, 50, 12.5, ('#4fd06a', '#119a63'), 6.5)])
T['PlayArrow'] = (LACI, [*S(D('M34,26v44a4,4 0 0 0 6,3.4L74,51.4a4,4 0 0 0 0,-6.8L40,22.6a4,4 0 0 0 -6,3.4Z', BEYAZ))])
T['PrivacyTip'] = (('#4d5866', '#232a33'), [*S(D(KALKAN, ('#8fd0ff', '#2f7be0'))), D('M48,17L73,26V46C73,61 62,73 48,79Z', '#123f8c', .28), *S(D(C(48, 42, 7.5), '#ffffff'), D(cok((45.5, 44), (50.5, 44), (53, 60), (43, 60)), '#ffffff'))])
T['WorkspacePremium'] = (KOYU, [*S(D('M21,34L34,45L48,23L62,45L75,34L69,64H27Z', ('#ffe48a', '#eda21c')), D(R(27, 67, 42, 7, 3), ('#ffd65a', '#d98a10')), D(C(21, 32, 4), '#ffe48a'), D(C(48, 21, 4.5), '#ffe48a'), D(C(75, 32, 4), '#ffe48a')), D(C(48, 54, 4.6), ('#ff7a6b', '#cf2436')), D(C(35, 56, 3), ('#7fd0ff', '#2c78e0')), D(C(61, 56, 3), ('#7fd0ff', '#2c78e0'))])
T['Mail'] = (('#5cc3ff', '#2a62e8'), [*S(D(R(20, 29, 56, 40, 7), ('#ffffff', '#cfe2fb'))), D('M22,66L42,47H54L74,66', '#a9c8f2', .7), *S(D('M22,31Q24,29 27,29H69Q72,29 74,31L52,51Q48,54.5 44,51Z', ('#ffffff', '#e1edfc'))), *S(D(C(74, 28, 8), ('#ff6f5a', '#dd2f2f')))])
T['Person'] = (('#8f9bf7', '#5a4bd0'), [*S(D(C(48, 35, 13), BEYAZ), D('M23,74C23,60 34,53.5 48,53.5S73,60 73,74Q73,77 70,77H26Q23,77 23,74Z', BEYAZ))])
T['Public'] = (('#3fb7ee', '#1480c8'), [*S(D(C(48, 48, 30), ('#bff0ff', '#4db4f5'))), Z('M48,18V78M18,48H78M23,33H73M23,63H73' + C(48, 48, 14, 30), '#ffffff', 2.6, .9), D(C(62, 34, 5), ('#ffcf45', '#f2a50a'))])
T['StarRate'] = (('#8a5cf0', '#4b2ac0'), [*S(D(yildiz(48, 50, 32, 14.5), ('#ffe48a', '#f7a91c'))), D(cok((48, 18), kutup(48, 50, 14.5, 36), (48, 50), kutup(48, 50, 14.5, 324)), '#ffffff', .35)])
T['Lock'] = (('#5a6b80', '#28323e'), [*S(Z('M35,44V34a13,13 0 0 1 26,0V44', METAL, 6.5)), *S(D(R(26, 42, 44, 35, 8), ('#ffd65a', '#ee9d14'))), D(C(48, 56, 4.6), '#6b4304'), D(R(46, 57, 4, 10, 2), '#6b4304')])
T['PictureAsPdf'] = (KIRMIZI, [*S(D(SAYFA, BEYAZ)), *S(D('M56,17L70,31H60a4,4 0 0 1 -4,-4Z', ('#ffc4bf', '#f29a94'))), D(R(22, 48, 42, 18, 4), ('#e23b3b', '#a8141f')), Z('M29,62V52h3.4a3,3 0 0 1 0,6H29M41,52V62h2.6a4,4 0 0 0 4,-4v-2a4,4 0 0 0 -4,-4ZM58,52H53V62M53,57h4', '#ffffff', 2.2)])
T['Block'] = (KIRMIZI, [*S(D(R(20, 30, 46, 36, 6), BEYAZ)), D(R(25, 35, 22, 14, 2), ('#ffcf45', '#f2a50a')), Z('M52,38h9M52,45h9M26,56h34', '#a9b8c9', 3), *S(Z(C(66, 62, 12), ('#3c3d40', '#1e1e20'), 5), Z('M58,70L74,54', ('#3c3d40', '#1e1e20'), 5))])
BALON = lambda x, y, w, h: f'M{x+8},{y}H{x+w-8}a8,8 0 0 1 8,8V{y+h-8}a8,8 0 0 1 -8,8H{x+20}L{x+10},{y+h+9}V{y+h}H{x+8}a8,8 0 0 1 -8,-8V{y+8}a8,8 0 0 1 8,-8Z'
T['Forum'] = (MAVI, [D(R(40, 38, 38, 30, 8), '#ffffff', .4), *S(D(BALON(18, 24, 44, 33), BEYAZ)), *[D(C(x, 40.5, 3.3), ('#49b6f6', '#2c6fd0')) for x in (29, 40, 51)]])
T['Tune'] = (('#5a6b80', '#28323e'), [*S(*[D(R(22, y, 52, 5, 2.5), '#b9c6d6') for y in (28.5, 45.5, 62.5)]), *S(D(C(58, 31, 7.5), ('#8fd0ff', '#2f7be0')), D(C(36, 48, 7.5), ('#ffd65a', '#f2a91a')), D(C(54, 65, 7.5), ('#7dec9d', '#1fa862')))])
T['AllInclusive'] = (YESIL, [*S(Z('M48,48C40,36 35,33 29,33a15,15 0 0 0 0,30C35,63 40,60 48,48C56,36 61,33 67,33a15,15 0 0 1 0,30C61,63 56,60 48,48', BEYAZ, 7.5))])

# --- çıktı ---
def svg(ad):
    bg, og = T[ad]; say = [0]; tan = []
    def renk(f, y):
        if isinstance(f, str): return f
        say[0] += 1; i = f'{ad}{say[0]}'; tan.append(f'<linearGradient id="{i}" gradientUnits="userSpaceOnUse" x1="{n(y[0])}" y1="{n(y[1])}" x2="{n(y[2])}" y2="{n(y[3])}"><stop stop-color="{f[0]}"/><stop offset="1" stop-color="{f[1]}"/></linearGradient>'); return f'url(#{i})'
    def ciz(o):
        if o[0] == 'grup':
            _, l, d, x, y, px, py, k = o; ic = ''.join(map(ciz, l)); kk = ''
            if k: say[0] += 1; i = f'{ad}{say[0]}'; tan.append(f'<clipPath id="{i}"><path d="{k}"/></clipPath>'); ic = f'<g transform="rotate({n(d)} {px} {py})">{ic}</g>'; return f'<g clip-path="url(#{i})" transform="translate({n(x)} {n(y)})">{ic}</g>'
            return f'<g transform="translate({n(x)} {n(y)}) rotate({n(d)} {px} {py})">{ic}</g>'
        _, d, f, op, w, y = o; r = renk(f, y)
        return f'<path d="{d}" ' + (f'fill="{r}"' if w is None else f'fill="none" stroke="{r}" stroke-width="{w}" stroke-linecap="{"butt" if w in (14, 7) and ad in ("Donut", "Speed") else "round"}" stroke-linejoin="round"') + f' opacity="{n(op)}"/>'
    ic = ''.join(map(ciz, zemin(bg, og)))
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs>{"".join(tan)}</defs>{ic}</svg>'
def zemin(bg, og): return [D(KARE, bg, 1, (40, 2, 56, 94)), *og, *([Z(KARE, '#5b6b7c', 1.6, .3)] if bg in (AK, GRI) else []), ('yol', 'M2.8,48C2.8,10.6 10.6,2.8 48,2.8S93.2,10.6 93.2,48 85.4,93.2 48,93.2 2.8,85.4 2.8,48Z', ('#99ffffff', '#14ffffff'), 1, 1.5, (48, 2, 48, 94))]
def xml(ad):
    bg, og = T[ad]
    def ciz(o, g):
        b = '    ' * g
        if o[0] == 'grup':
            _, l, d, x, y, px, py, k = o; ic = ''.join(ciz(i, g + 1) for i in l); q = ''.join(f' android:{a}="{n(v)}"' for a, v in (('rotation', d), ('pivotX', px if d else 0), ('pivotY', py if d else 0), ('translateX', x), ('translateY', y)) if v)
            if k: return f'{b}<group{"" if not (x or y) else f""" android:translateX="{n(x)}" android:translateY="{n(y)}" """}>\n{b}    <clip-path android:pathData="{k}" />\n{b}    <group{q}>\n{ic}{b}    </group>\n{b}</group>\n'
            return f'{b}<group{q}>\n{ic}{b}</group>\n'
        _, d, f, op, w, y = o; c = 'stroke' if w else 'fill'
        uc = '' if not w else f' android:strokeWidth="{w}" android:strokeLineJoin="round"' + ('' if w in (14, 7) and ad in ('Donut', 'Speed') else ' android:strokeLineCap="round"')
        al = '' if op >= 1 else f' android:{c}Alpha="{n(op)}"'
        if isinstance(f, str): return f'{b}<path android:pathData="{d}" android:{c}Color="{f}"{al}{uc} />\n'
        return f'{b}<path android:pathData="{d}"{al}{uc}>\n{b}    <aapt:attr name="android:{c}Color"><gradient android:type="linear" android:startX="{n(y[0])}" android:startY="{n(y[1])}" android:endX="{n(y[2])}" android:endY="{n(y[3])}" android:startColor="{f[0]}" android:endColor="{f[1]}" /></aapt:attr>\n{b}</path>\n'
    return '<!-- arac/simge.py üretir -->\n<vector xmlns:android="http://schemas.android.com/apk/res/android" xmlns:aapt="http://schemas.android.com/aapt" android:width="64dp" android:height="64dp" android:viewportWidth="96" android:viewportHeight="96">\n' + ''.join(ciz(o, 1) for o in zemin(bg, og)) + '</vector>\n'
dosya = lambda ad: 's_' + re.sub(r'(?<!^)(?=[A-Z])', '_', ad).lower()
if __name__ == '__main__':
    for ad in T: open(RES + dosya(ad) + '.xml', 'w').write(xml(ad))
    if len(sys.argv) > 1:
        h = ''.join(f'<div style="width:150px;text-align:center;margin:8px;font:14px sans-serif;color:#ccc"><div style="width:120px;margin:auto">{svg(a)}</div>{a}</div>' for a in T)
        h = re.sub(r'stop-color="#(..)(......)"', lambda m: f'stop-color="#{m[2]}" stop-opacity="{int(m[1],16)/255:.2f}"', h)
        open(sys.argv[1], 'w').write(f'<body style="margin:0;background:#101010;display:flex;flex-wrap:wrap;width:1500px">{h}')
    print(len(T), 'simge')
