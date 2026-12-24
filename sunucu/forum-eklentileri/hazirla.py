"""Dört forum eklentisinin _data dosyalarını, simgelerini ve kurulum zip'lerini üretir. Kullanım: python3 hazirla.py [zip klasörü] [lucide klasörü]
Kod: TekBilgin/<Ad>/*.php · şablonlar: sablon/ · bu dosya: eklenti bilgisi, şablon değişiklikleri, ayarlar."""
import json, os, re, sys, zipfile
from xml.sax.saxutils import quoteattr as Q
K = os.path.dirname(os.path.abspath(__file__)); ZIP = sys.argv[1] if len(sys.argv) > 1 else ''; LUC = sys.argv[2] if len(sys.argv) > 2 else ''
def cd(s): assert ']]>' not in s; return f'<![CDATA[{s}]]>'
def simge(ad): return re.sub(r'\s+', ' ', re.search(r'<svg[^>]*>(.*)</svg>', open(f'{LUC}/{ad}.svg').read(), re.S)[1]).strip()
def veriurl(ad):
    s = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'>" + simge(ad).replace('"', "'") + '</svg>'
    return '"data:image/svg+xml,' + s.replace('<', '%3C').replace('>', '%3E') + '"'
# ön ek no: (simge, zemin, yazı)
ONEK = {1: ('wrench', '#f7b500', '#1d1500'), 2: ('book-open', '#c62828', '#fff'), 3: ('key-round', '#9bc31c', '#141a00'), 4: ('life-buoy', '#1b7a2b', '#fff'), 5: ('megaphone', '#b71c1c', '#fff'), 6: ('bandage', '#b3470f', '#fff'), 7: ('cpu', '#1c2430', '#fff'), 8: ('image', '#12b5e5', '#00222d'), 9: ('rotate-ccw', '#66707d', '#fff'), 10: ('layers', '#37474f', '#fff'), 11: ('wand-sparkles', '#0f8b84', '#fff'), 12: ('lightbulb', '#c2450a', '#fff'), 13: ('git-compare', '#b8094f', '#fff'), 14: ('usb', '#3a1c9e', '#fff'), 15: ('app-window', '#a32424', '#fff'), 16: ('newspaper', '#7424b4', '#fff'), 17: ('smartphone', '#15508f', '#fff')}
AFIS = {'kurucu': ('crown', '#b71c1c', '#fff'), 'moderator': ('shield-check', '#1b7a2b', '#fff'), 'premium': ('gem', '#f7b500', '#1d1500'), 'kayitli': ('user-check', '#4a5a70', '#fff'), 'misafir': ('user', '#5d6673', '#fff')}
ROZET = {'m': 'message-square-text', 'k': 'pen-line', 'o': 'eye', 't': 'thumbs-up', 'v': 'heart-handshake', 'b': 'compass', 'c': 'circle-check-big', 'd': 'folder-up', 'u': 'trophy', 'y': 'calendar-check', 'kurucu': 'crown', 'moderator': 'shield-check', 'premium': 'gem', 'oncu': 'flag', 's0': 'hand', 's1': 'sprout', 's2': 'compass', 's3': 'hammer', 's4': 'target', 's5': 'lightbulb', 's6': 'crown'}
def sab(a): return open(f'{K}/sablon/{a}').read()
if LUC:
    r = lambda sec, t: f"{sec} {{ --s: url({veriurl(t[0])}); --z: {t[1]}; --y: {t[2]}; }}"
    open(K + '/sablon/tb_onek_simge.less', 'w').write('// hazirla.py üretir: ön ek ve afiş renkleri, simgeleri\n' + '\n'.join([r(f'.xgt_onek_tasarim.\\:{i}', t) for i, t in ONEK.items()] + [r(f'.tbo.tbo--{i}', t) for i, t in AFIS.items()]) + '\n')
    os.makedirs(K + '/js', exist_ok=True)
    open(K + '/js/rozet.svg', 'w').write('<svg xmlns="http://www.w3.org/2000/svg">' + ''.join(f'<symbol id="{k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{simge(v)}</symbol>' for k, v in ROZET.items()) + '</svg>')
def deg(k, t, bul, yeni, is_='preg_replace', no=10): return dict(k=k, t=t, bul=bul, yeni=yeni, is_=is_, no=no)
S = 'TekBilgin\\%s\\Listener'
E = {
 'Etiket': dict(ad='Tek Etiket', ac='Konu açılırken başlıktan, insanların aramada yazdığı biçimde 4-5 anahtar kelime çıkarır ve konuya ekler.', simge='fa-tags',
   uz=[('XF\\Service\\Thread\\CreatorService', 'TekBilgin\\Etiket\\XF\\Service\\Thread\\CreatorService')],
   ayar=[('tbEtiketAdet', 'spinbox', 'positive_integer', '5', 'min=0\nmax=10', 'Konu başına anahtar kelime', 'Üye 3 ya da daha çok etiket yazdıysa eklenmez. 0 yazılırsa eklenti durur.'), ('tbEtiketHaric', 'textbox', 'string', '89,90,91', '', 'Hariç bölümler', 'Anahtar kelime yazılmayacak bölümlerin numaraları, virgülle. RSS ile gelen haberler zaten hariçtir.')],
   deg=[deg('tb_etiket_not', 'tag_macros', r'#(<xf:explain>\s*\{\{ phrase\(\'multiple_tags_may_be_separated_by_commas\'\) \}\})#', "$1 {{ phrase('tb_etiket_not') }}")],
   soz={'tb_etiket_not': 'Boş bırakırsan konu başlığına uygun anahtar kelimeler kendiliğinden yazılır.'}),
 'Benzer': dict(ad='Tek Benzer Konular', ac='Konu altında sekmeli liste: benzer konular, bölümün en yenileri, bölümün en çok okunanları. Kapak resmi, ön ek, yazar, cevap ve okunma sayısı.', simge='fa-layer-group', dinle='sablon',
   sab=['tb_benzer.html', 'tb_benzer.less'], ayar=[('tbBenzerAdet', 'spinbox', 'positive_integer', '6', 'min=3\nmax=10', 'Sekme başına konu', '')],
   deg=[deg('tb_benzer', 'thread_view', '<xf:extension id="below_quick_reply"></xf:extension>', '<xf:extension id="below_quick_reply"></xf:extension>\n<xf:include template="tb_benzer" />', 'str_replace')],
   soz={'tb_benzer_benzer': 'Benzer konular', 'tb_benzer_yeni': 'Bölümde en yeni', 'tb_benzer_hit': 'En çok okunan'}),
 'Onek': dict(ad='Tek Ön Ek ve Afiş', ac='Konu ön eklerinin ve üye afişlerinin (Kurucu, Moderatör, Premium) hareketli simgeli yeni tasarımı. Eski ön ek kayıtlarını olduğu gibi kullanır.', simge='fa-bookmark',
   sab=['tb_onek.less', 'tb_onek_simge.less'], deg=[deg('tb_onek', 'PAGE_CONTAINER', r'#\A#', '<xf:css src="tb_onek.less" />')]),
 'Rozet': dict(ad='Tek Rozet', ac='Üye seviyeleri, on başarı rozeti, özel rozetler ve zengin profil. Sayılar forumun mevcut verisinden gelir.', simge='fa-award', dinle='sablon',
   sab=['tb_rozet_profil.html', 'tb_rozet_mini.html', 'tb_rozet.less'], cron=('tbRozetSaatlik', 'TekBilgin\\Rozet\\Cron\\Saatlik', 'calis', 17),
   ayar=[('tbRozetGrup', 'textbox', 'string', '3=Kurucu,5=Premium', '', 'Özel rozet verilen gruplar', 'grup numarası=rozet adı, virgülle ayrılır.')],
   deg=[deg('tb_rozet_mini', 'message_macros', r'#(<xf:userbanners user="\$user" tag="div" class="message-userBanner"[^\n]*/>)#', '$1\n\t\t\t<xf:include template="tb_rozet_mini" />'),
        deg('tb_rozet_profil', 'member_view', r'#(<h2 class="block-tabHeader block-tabHeader--memberTabs)#', '<xf:include template="tb_rozet_profil" />\n\t\t$1')]),
}
for a, e in E.items():
    y = f'{K}/TekBilgin/{a}/'; surum = 'version_id="1000070" version_string="1.0.0"'; os.makedirs(y + '_data', exist_ok=True)
    json.dump(dict(legacy_addon_id='', title=e['ad'], description=e['ac'], version_id=1000070, version_string='1.0.0', dev='Tek Bilgin', dev_url='', faq_url='', support_url='', extra_urls=[], require={'XF': [2030000, 'XenForo 2.3.0+'], 'php': ['8.0.0', 'PHP 8.0+']}, icon=e['simge']), open(y + 'addon.json', 'w'), ensure_ascii=False, indent=4)
    def veri(ad, l):
        if l: open(f'{y}_data/{ad}.xml', 'w').write(f'<?xml version="1.0" encoding="utf-8"?>\n<{ad}>\n' + '\n'.join(l) + f'\n</{ad}>\n')
    veri('templates', [f'  <template type="public" title="{s.removesuffix(".html")}" {surum}>{cd(sab(s))}</template>' for s in e.get('sab', [])])
    veri('template_modifications', [f'  <modification type="public" template="{d["t"]}" modification_key="{d["k"]}" description="[{e["ad"]}]" execution_order="{d["no"]}" enabled="1" action="{d["is_"]}">\n    <find>{cd(d["bul"])}</find>\n    <replace>{cd(d["yeni"])}</replace>\n  </modification>' for d in e.get('deg', [])])
    if 'dinle' in e: veri('code_event_listeners', [f'  <listener event_id="templater_setup" execute_order="10" callback_class="{S % a}" callback_method="{e["dinle"]}" active="1"/>'])
    veri('class_extensions', [f'  <extension from_class="{x}" to_class="{z}" execute_order="10" active="1"/>' for x, z in e.get('uz', [])])
    if 'cron' in e: i, c, m, dk = e['cron']; veri('cron', [f'  <entry entry_id="{i}" cron_class="{c}" cron_method="{m}" active="1">' + cd('{"day_type":"dom","dom":[-1],"hours":[-1],"minutes":[%d]}' % dk) + '</entry>'])
    soz = dict(e.get('soz', {}))
    if e.get('ayar'):
        g = 'tb' + a; veri('option_groups', [f'  <group group_id="{g}" icon="{e["simge"]}" display_order="5010" debug_only="0"/>']); soz['option_group.' + g] = e['ad']; soz['option_group_description.' + g] = e['ac']
        veri('options', [f'  <option option_id="{i}" edit_format="{b}" data_type="{t}" advanced="0">\n    <default_value>{d}</default_value>' + (f'\n    <edit_format_params>{p}</edit_format_params>' if p else '') + f'\n    <relation group_id="{g}" display_order="{(n + 1) * 10}"/>\n  </option>' for n, (i, b, t, d, p, _, _) in enumerate(e['ayar'])])
        for i, _, _, _, _, ad, ac in e['ayar']: soz['option.' + i] = ad; soz['option_explain.' + i] = ac
    if 'cron' in e: soz['cron_entry.' + e['cron'][0]] = e['ad'] + ': saatlik sayım'
    veri('phrases', [f'  <phrase title="{k}" {surum}>{cd(v)}</phrase>' for k, v in soz.items()])
    if ZIP:
        os.makedirs(ZIP, exist_ok=True)
        with zipfile.ZipFile(f'{ZIP}/TekBilgin-{a}-1.0.0.zip', 'w', zipfile.ZIP_DEFLATED) as z:
            for d, _, f in os.walk(y): [z.write(os.path.join(d, x), 'upload/src/addons/TekBilgin/' + os.path.relpath(os.path.join(d, x), K + '/TekBilgin')) for x in sorted(f)]
            if a == 'Rozet': z.write(K + '/js/rozet.svg', 'upload/js/tekbilgin/rozet.svg')
print('hazır')
