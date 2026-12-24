"""Dört forum eklentisinin _data dosyalarını, simgelerini ve kurulum zip'lerini üretir. Kullanım: python3 hazirla.py [zip klasörü] [lucide klasörü]
Kod: TekBilgin/<Ad>/*.php · şablonlar: sablon/ · bu dosya: eklenti bilgisi, şablon değişiklikleri, ayarlar."""
from xml.sax.saxutils import escape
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
ROZET = {'m': 'message-square-text', 'k': 'pen-line', 'o': 'eye', 't': 'thumbs-up', 'v': 'heart-handshake', 'b': 'compass', 'c': 'circle-check-big', 'd': 'folder-up', 'u': 'trophy', 'y': 'calendar-check', 'kurucu': 'crown', 'moderator': 'shield-check', 'premium': 'gem', 'oncu': 'flag'}
def sab(a): return open(f'{K}/sablon/{a}').read()
if LUC:
    r = lambda sec, t: f"{sec} {{ --s: url({veriurl(t[0])}); --z: {t[1]}; --y: {t[2]}; }}"
    open(K + '/sablon/tb_onek_simge.less', 'w').write('// hazirla.py üretir: ön ek ve afiş renkleri, simgeleri\n' + '\n'.join([r(f'.xgt_onek_tasarim.\\:{i}', t) for i, t in ONEK.items()] + [r(f'.tbo.tbo--{i}', t) for i, t in AFIS.items()]) + '\n')
    os.makedirs(K + '/js', exist_ok=True)
    open(K + '/js/rozet.svg', 'w').write('<svg xmlns="http://www.w3.org/2000/svg">' + ''.join(f'<symbol id="{k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{simge(v)}</symbol>' for k, v in ROZET.items()) + '</svg>')
def deg(k, t, bul, yeni, is_='preg_replace', no=10): return dict(k=k, t=t, bul=bul, yeni=yeni, is_=is_, no=no)
# ad, tür (boolean/number/string/color/unit), değer, başlık, açıklama, alan
T_OZ = [
    ('tbKare', 'boolean', True, 'Resimler kare olsun', 'Kapatılırsa üye resimleri temanın kendi köşe ayarını kullanır.', 'Genel'),
    ('tbKose', 'unit', '3px', 'Resim köşe yuvarlaklığı', '0 tam köşeli yapar.', 'Genel'),
    ('tbTuruncu', 'color', '#e8890c', 'Vurgu rengi (turuncu)', '', 'Genel'),
    ('tbAcikMavi', 'color', '#2b86c8', 'İkinci renk (açık mavi)', '', 'Genel'),
    ('tbIkon', 'color', '#1b5e96', 'Sayı kartı simgesi (koyu ton)', '', 'Genel'),
    ('tbIkon2', 'color', '#94b4cc', 'Sayı kartı simgesi (açık ton)', '', 'Genel'),
    ('tbGuc', 'boolean', True, 'Başlıktaki hareketli logo', 'Sayfa başlığının sağındaki silik simge.', 'Genel'),
    ('tbOynat', 'boolean', True, 'Ön ek ve afiş simgeleri oynasın', '', 'Genel'),
    ('tbSimge', 'boolean', True, 'Menü ve düğmelere simge', '', 'Genel'),
    ('tbKonuSayisi', 'number', 2, 'Bölüm başına son konu', '1 ile 5 arası.', 'AnaSayfa'),
    ('tbKonuMobil', 'boolean', False, 'Son konular telefonda da görünsün', 'Kapalıyken telefonda yalnız bölüm adı ve sayılar durur.', 'AnaSayfa'),
    ('tbAciklama', 'boolean', False, 'Bölüm açıklamaları görünsün', '', 'AnaSayfa'),
    ('tbDaralt', 'boolean', True, 'Kategoriler açılıp kapansın', '', 'AnaSayfa'),
    ('tbToplam', 'boolean', True, 'Kategori toplamları', '', 'AnaSayfa'),
    ('tbGriSimge', 'boolean', True, 'Bölüm simgeleri gri olsun', '', 'AnaSayfa'),
    ('tbGelen', 'boolean', True, 'Son gelen üyeler', '', 'AnaSayfa'),
    ('tbGelenSaat', 'number', 48, 'Son gelenler kaç saat', '1 ile 168 arası.', 'AnaSayfa'),
    ('tbBar', 'boolean', True, 'Sabit ve normal konu ayırıcısı', '', 'KonuListesi'),
    ('tbBarSabit', 'string', 'Sabit konular', 'Sabit konu yazısı', '', 'KonuListesi'),
    ('tbBarNormal', 'string', 'Konular', 'Normal konu yazısı', '', 'KonuListesi'),
    ('tbTekSatir', 'boolean', True, 'Konu başlığı tek satırlık bar olsun', 'Uzun başlık üç nokta ile kısalır, dokununca açılır.', 'Mesaj'),
    ('tbSpoiler', 'boolean', True, 'Gizli metinde yalnız başlık yazsın', '', 'Mesaj'),
    ('tbCerceve', 'boolean', True, 'Kıdeme göre resim çerçevesi', '', 'Mesaj'),
    ('tbCerceveKalin', 'number', 3, 'Çerçeve kalınlığı (piksel)', '', 'Mesaj'),
    ('tbCerceveGun', 'string', '22,32,42,52', 'Çerçeve günleri', 'Dört kenarın renkleneceği üyelik günü, virgülle.', 'Mesaj'),
    ('tbCerceveUst', 'color', '#4285f4', 'Üst kenar', '', 'Mesaj'),
    ('tbCerceveSag', 'color', '#ea4335', 'Sağ kenar', '', 'Mesaj'),
    ('tbCerceveAlt', 'color', '#fbbc05', 'Alt kenar', '', 'Mesaj'),
    ('tbCerceveSol', 'color', '#34a853', 'Sol kenar', '', 'Mesaj'),
]
T_DEG = [
    deg('tb_liste_nick', 'thread_list_macros', '#(<div class="structItem-cell structItem-cell--icon">\\s*<div class="structItem-iconContainer">\\s*<xf:avatar user="\\$thread\\.User" size="s"[^>]*/>.*?</div>)#s', '$1<xf:username user="$thread.User" defaultname="{$thread.username}" rich="true" class="tbl-n" />', 'preg_replace', 1000),
    deg('tb_liste_sayi', 'thread_list_macros', '#<li>(<xf:username user="\\$thread\\.User" defaultname="\\{\\$thread\\.username\\}" />)</li>#', '<li class="tbl-u">$1</li><li class="tbl-s"><xf:macro id="tb_tema_ek::ikon" arg-ad="cevap" />{$thread.reply_count|number_short}</li><li class="tbl-s"><xf:macro id="tb_tema_ek::ikon" arg-ad="okuma" />{$thread.view_count|number_short}</li><li class="tbl-d">{{ date($thread.last_post_date, \'d.m.Y\') }} · {{ time($thread.last_post_date, \'H:i\') }}</li>', 'preg_replace', 1000),
    deg('tb_baslik', 'thread_view', "<xf:h1>{{ prefix('thread', $thread) }}{$thread.title}</xf:h1>", '<xf:h1>{{ prefix(\'thread\', $thread) }}<span class="tb-bs">{$thread.title}</span></xf:h1>', 'str_replace', 1000),
    deg('tb_seo_konu', 'thread_view', '#(<xf:set var="\\$ldJson"\\s+value=.*?/>)#s', '$1<xf:if is="$ldJson"><xf:set var="$ldJson" value="{{ tb_seo_konu($ldJson, $thread, $xfskinsOgImg) }}" /></xf:if>', 'preg_replace', 1000),
    deg('tb_seo_makale', 'thread_view', '<xf:page option="ldJsonHtml">', '<xf:macro id="metadata_macros::metadata" arg-type="article" arg-shareUrl="{{ link(\'canonical:threads\', $thread) }}" arg-canonicalUrl="{{ link(\'canonical:threads\', $thread, {\'page\': $page}) }}" arg-description="{{ snippet($firstPost.message, 0, {\'stripBbCode\': true}) }}" />\n<xf:head option="tbKart"><meta name="twitter:card" content="summary_large_image" /></xf:head>\n<xf:head option="tbMakale"><meta property="article:published_time" content="{{ date($thread.post_date, \'c\') }}" />\n<meta property="article:modified_time" content="{{ date($thread.last_post_date, \'c\') }}" />\n<meta property="article:section" content="{$forum.title}" />\n<xf:foreach loop="$thread.tags" value="$tbE"><meta property="article:tag" content="{$tbE.tag}" />\n</xf:foreach></xf:head>\n<xf:page option="ldJsonHtml">', 'str_replace', 1000),
    deg('tb_seo_ana', 'forum_list', '#\\A#', '<xf:page option="ldJsonHtml"><script type="application/ld+json">{{ tb_seo_ana([\'https://x.com/tekbilgin\',\'https://www.instagram.com/tekbilgin\',\'https://www.facebook.com/share/g/195j8oAZ2L/\',\'https://www.pinterest.com/tekbilgin\',\'https://www.youtube.com/tekbilgin\'])|json(true)|raw }}</script></xf:page>\n', 'preg_replace', 1000),
    deg('tb_seo_bolum', 'forum_view', '#\\A#', '<xf:page option="ldJsonHtml"><script type="application/ld+json">{{ tb_seo_bolum($forum, $threads)|json(true)|raw }}</script></xf:page>\n', 'preg_replace', 1000),
    deg('tb_alt', 'PAGE_CONTAINER', '#<footer class="p-footer" id="footer">.*?</footer>#s', '<xf:include template="tb_alt" />', 'preg_replace', 900),
    deg('tb_gec_yukle', 'PAGE_CONTAINER', '#<script[^>]*\\bsrc="(https://(?:www\\.googletagmanager|fundingchoicesmessages|pagead2)\\.[^"]+)"[^>]*>\\s*</script>#', '<script>tb3("$1")</script>', 'preg_replace', 990),
    deg('tb_giris_ad', 'PAGE_CONTAINER', '#(p-navgroup-link--logIn")#', '$1 aria-label="{{ phrase(\'log_in\')|for_attr }}"', 'preg_replace', 1000),
    deg('tb_kayit_ad', 'PAGE_CONTAINER', '#(p-navgroup-link--register")#', '$1 aria-label="{{ phrase(\'register\')|for_attr }}"', 'preg_replace', 1000),
    deg('tb_konu_sekme', 'xgt_forum_istatistik', '#<h2 (class="xgtForumIstatistik-tabHeader[^>]*role="tablist"[^>]*>.*?)</h2>#s', '<div $1</div>', 'preg_replace', 1000),
    deg('tb_konu_sekme_kutu', 'xgt_forum_istatistik', '#(<ul class="tabPanes _xgtIstatistik--blok")>#', '$1 role="presentation">', 'preg_replace', 1000),
    deg('tb_ilk_resim_0', 'bb_code_tag_attach', 'loading="lazy"', '<xf:callback class="TekBilgin\\Kalkan\\Bolum" method="getYukleme"></xf:callback>', 'str_replace', 1000),
    deg('tb_ilk_resim_1', 'bb_code_tag_img', 'loading="lazy"', '<xf:callback class="TekBilgin\\Kalkan\\Bolum" method="getYukleme"></xf:callback>', 'str_replace', 1000),
    deg('tb_ilk_resim_2', 'lightbox_macros', 'loading="lazy"', '<xf:callback class="TekBilgin\\Kalkan\\Bolum" method="getYukleme"></xf:callback>', 'str_replace', 1000),
    deg('tb_paylas_alt', 'thread_view', '#<div class="blockMessage blockMessage--none">\\s*<xf:macro id="share_page_macros::buttons"[^>]*/>\\s*</div>#', '', 'preg_replace', 1000),
    deg('tb_etiket_yeri', 'thread_view', '#(<xf:if is="\\$xf\\.options\\.enableTagging AND \\(\\$thread\\.canEditTags\\(\\) OR \\$thread\\.tags\\)">\\s*)<li>(\\s*<xf:macro id="tag_macros::list".*?/>\\s*)</li>#s', '$1<details class="tbt"><summary><h2><xf:macro id="tb_tema_ek::ikon" arg-ad="etiket" />Anahtar kelimeler</h2><span class="tbt-k" aria-hidden="true"></span></summary>$2</details>', 'preg_replace', 1000),
    deg('tb_konu_bilgi', 'thread_view', '#<xf:description meta="false">.*?</xf:description>#s', '', 'preg_replace', 1000),
    deg('tb_konu_satir', 'post_macros', '#<li class="u-concealed">\\s*(<a href="[^"]*" rel="nofollow"[^\\n]*>\\s*<xf:date time="\\{\\$post\\.post_date\\}"[^\\n]*/>\\s*</a>)\\s*</li>#s', '<xf:if is="$post.isFirstPost() && !$showUser"><xf:macro id="tb_tema_ek::konubilgi" arg-t="{$thread}" /><xf:else /><li class="u-concealed">$1</li></xf:if>', 'preg_replace', 1000),
    deg('tb_bolum_simge_forum', 'node_list_forum', '#<img src="\\{\\{ base_url\\(\\$iconValue\\) \\}\\}"[^>]*/>#', '<img src="{{ property(\'tbGriSimge\') ? base_url($iconValue)|replace(\'xgt_forumikonlari/\', \'xgt_forumikonlari/gri/\') : base_url($iconValue) }}" width="36" height="36" alt="" loading="lazy" class="xgt-forum-ikon--img" onerror="this.onerror=null;this.src=this.src.replace(\'gri/\',\'\')" />', 'preg_replace', 1100),
    deg('tb_bolum_simge_link_forum', 'node_list_link_forum', '#<img src="\\{\\{ base_url\\(\\$iconValue\\) \\}\\}"[^>]*/>#', '<img src="{{ property(\'tbGriSimge\') ? base_url($iconValue)|replace(\'xgt_forumikonlari/\', \'xgt_forumikonlari/gri/\') : base_url($iconValue) }}" width="36" height="36" alt="" loading="lazy" class="xgt-forum-ikon--img" onerror="this.onerror=null;this.src=this.src.replace(\'gri/\',\'\')" />', 'preg_replace', 1100),
    deg('tb_bolum_simge_page', 'node_list_page', '#<img src="\\{\\{ base_url\\(\\$iconValue\\) \\}\\}"[^>]*/>#', '<img src="{{ property(\'tbGriSimge\') ? base_url($iconValue)|replace(\'xgt_forumikonlari/\', \'xgt_forumikonlari/gri/\') : base_url($iconValue) }}" width="36" height="36" alt="" loading="lazy" class="xgt-forum-ikon--img" onerror="this.onerror=null;this.src=this.src.replace(\'gri/\',\'\')" />', 'preg_replace', 1100),
    deg('tb_bolum_simge_search_forum', 'node_list_search_forum', '#<img src="\\{\\{ base_url\\(\\$iconValue\\) \\}\\}"[^>]*/>#', '<img src="{{ property(\'tbGriSimge\') ? base_url($iconValue)|replace(\'xgt_forumikonlari/\', \'xgt_forumikonlari/gri/\') : base_url($iconValue) }}" width="36" height="36" alt="" loading="lazy" class="xgt-forum-ikon--img" onerror="this.onerror=null;this.src=this.src.replace(\'gri/\',\'\')" />', 'preg_replace', 1100),
    deg('tb_bolum_aciklama', 'node_list_forum', '#<a href="\\{\\{ link\\(\\\'forums\\\', \\$node\\) \\}\\}" data-xf-init=.*?</h3>.*?(?=\\s*<div class="node-meta">)#s', '<a href="{{ link(\'forums\', $node) }}">{$node.title}</a>\n\t\t\t\t</h3>\n\t\t\t\t<xf:if is="property(\'tbAciklama\') && $node.description"><div class="node-description">{$node.description|raw}</div></xf:if>\n', 'preg_replace', 990),
    deg('tb_bolum', 'node_list_forum', '#<div class="node-meta">.*?<xf:if is="\\$bonusInfo is not empty">(.*?)</xf:if>\\s*</div>\\s*<xf:if is="!\\{\\$extras\\.privateInfo\\}">\\s*<div class="node-stats">.*?</xf:if>\\s*</div>\\s*</div>\\s*</div>\\s*(?=<xf:if is="\\{\\$depth\\} == 1">)#s', '\n\t\t\t\t<xf:if is="!{$extras.privateInfo}"><xf:macro id="tb_tema_ek::sayilar" arg-x="{$extras}" arg-id="{$node.node_id}" /></xf:if>\n\t\t\t\t<xf:if is="$depth == 2 && $children is not empty"><ul class="tbb-a"><xf:foreach loop="$children" value="$tbC"><li><a href="{{ link(\'forums\', $tbC.record) }}">{$tbC.record.title}</a></li></xf:foreach></ul></xf:if>\n\t\t\t\t<xf:if is="$bonusInfo is not empty">$1</xf:if>\n\t\t\t</div>\n\t\t\t<xf:if is="!{$extras.privateInfo}"><div class="tbb-r"><xf:foreach loop="{{ tb_son_konu($node.node_id, property(\'tbKonuSayisi\')) }}" value="$tbT"><xf:macro id="tb_tema_ek::konu" arg-t="{$tbT}" /></xf:foreach></div></xf:if>\n\t\t</div>\n\t</div>\n\t', 'preg_replace', 1000),
    deg('tb_bolum_baslik', 'node_list_category', '#<h2 class="block-header">\\s*(<a href="[^\\n]*</a>)\\s*(?:<xf:if is="\\{\\$node\\.description\\}">[^\\n]*</xf:if>\\s*)?</h2>\\s*<div class="block-body">(.*?)</div>\\s*</div>\\s*</div>\\s*</xf:macro>#s', '<xf:set var="$tbK" value="{{ base_url(\'js/tekbilgin/bolum.svg?v=5\') }}#k{{ in_array($node.node_id, [1,10,26,29,33,68,14,79,18,5,40,23]) ? $node.node_id : 0 }}" />\n\t\t\t<xf:set var="$tbA" value="{{ !property(\'tbDaralt\') || !is_toggled(\'_node-\' . $node.node_id) }}" />\n\t\t\t<h2 class="block-header tbc"><span class="tbc-i" aria-hidden="true"><svg><use href="{$tbK}"></use></svg></span><svg class="tbc-b" aria-hidden="true"><use href="{$tbK}"></use></svg>\n\t\t\t\t<div class="block-header--left">$1<xf:if is="property(\'tbAciklama\') && $node.description"><span class="block-desc">{$node.description|raw}</span></xf:if></div>\n\t\t\t\t<xf:if is="property(\'tbDaralt\')"><span class="collapseTrigger collapseTrigger--block{{ $tbA ? \' is-active\' : \'\' }}" role="button" tabindex="0" aria-label="Aç veya kapat" data-xf-click="toggle" data-target=".block--category{$node.node_id} .block-body" data-xf-init="toggle-storage" data-storage-type="cookie" data-storage-expiry="31556926" data-storage-key="_node-{$node.node_id}"></span></xf:if>\n\t\t\t</h2>\n\t\t\t<div class="block-body block-body--collapsible{{ $tbA ? \' is-active\' : \'\' }}">$2</div>\n\t\t\t<xf:if is="property(\'tbToplam\')"><xf:macro id="tb_tema_ek::toplam" arg-x="{$extras}" /></xf:if>\n\t\t</div>\n\t</div>\n</xf:macro>', 'preg_replace', 1000),
    deg('tb_istatistik', 'widget_forum_statistics', '#^.*$#s', '<xf:macro id="tb_tema_ek::cevrim" arg-w="{$widget}" arg-s="{$forumStatistics}" />', 'preg_replace', 1000),
    deg('tb_mod_kaldir', 'PAGE_CONTAINER', '#<xf:if is="\\$xf\\.visitor\\.is_moderator">\\s*<xf:set var="\\$tbIs".*?<!--\\[XF:mod_tools_menu:bottom\\]-->\\s*</div>\\s*</div>\\s*</xf:if>#s', '', 'preg_replace', 1000),
    deg('tb_mod_rozet', 'PAGE_CONTAINER', '#(p-nav-menuTrigger"[^>]*>\\s*<i aria-hidden="true"></i>)#s', '$1<xf:macro id="tb_tema_mod::rozet" />', 'preg_replace', 1000),
    deg('tb_mod_menu', 'PAGE_CONTAINER', '<div class="js-offCanvasNavTarget"></div>', '<xf:macro id="tb_tema_mod::menu" /><div class="js-offCanvasNavTarget"></div>', 'str_replace', 1000),
    deg('tb_mod_ust', 'PAGE_CONTAINER', '#(<ul class="p-nav-list js-offCanvasNavSource">.*?)(</ul>)#s', '$1<xf:macro id="tb_tema_mod::ust" />$2', 'preg_replace', 1000),
    deg('tb_cerceve', 'message_macros', '#<xf:avatar user="\\$user" size="(m|s)" defaultname="\\{\\$fallbackName\\}"#', '$0 class="{{ tb_cerceve($user) }}"', 'preg_replace', 1000),
    deg('tb_spoiler', 'bb_code_tag_spoiler', '#\\{\\{ phrase\\(\\\'spoiler\\\'\\) \\}\\}<xf:if is="\\$title">: (<span class="bbCodeSpoiler-button-title">\\{\\$title\\}</span>)</xf:if>#', '<xf:if is="property(\'tbSpoiler\')"><xf:if is="$title">$1<xf:else />{{ phrase(\'see_more\') }}</xf:if><xf:else />{{ phrase(\'spoiler\') }}<xf:if is="$title">: $1</xf:if></xf:if>', 'preg_replace', 1000),
    deg('tb_konu_ac_ust', 'forum_view', '#<xf:pageaction if="\\$forum\\.canCreateThread\\(\\).*?</xf:pageaction>#s', '', 'preg_replace', 1000),
    deg('tb_konu_ac', 'forum_view', '#(<xf:if is="\\$canInlineMod">\\s*<xf:macro id="inline_mod_macros::button" />\\s*</xf:if>)#', '$1\n\t\t\t\t\t<xf:if is="$forum.canCreateThread() OR $forum.canCreateThreadPreReg()">\n\t\t\t\t\t\t<xf:button href="{{ link(\'forums/post-thread\', $forum) }}" class="button--cta" icon="write" rel="nofollow"><b>{{ $forum.TypeHandler.getTypeActionPhrase(\'cta\') ?: phrase(\'post_thread\') }}</b></xf:button>\n\t\t\t\t\t</xf:if>', 'preg_replace', 1000),
    deg('tb_sabit_bar', 'forum_view', '#(<div class="structItemContainer-group structItemContainer-group--sticky">)#', '$1<xf:macro id="tb_tema_ek::bar" arg-tur="sabit" />', 'preg_replace', 1000),
    deg('tb_normal_bar', 'forum_view', '#(<div class="structItemContainer-group js-threadList">)(\\s*<xf:if is="\\$threads is not empty">)#', '<xf:if is="$stickyThreads is not empty"><xf:macro id="tb_tema_ek::bar" arg-tur="normal" /></xf:if>$1$2', 'preg_replace', 1000),
]
S = 'TekBilgin\\%s\\Listener'
E = {
 'Tema': dict(ad='Tek Tema', ac='Forumun görünümü ve Gelişmiş Tema Ayarları. Kategori kapatma, son gelenler, sabit konu ayırıcısı, resim çerçevesi, simgeler ve gizli metin başlığı burada, tek yerde.', simge='fa-palette', renk=('palette', '#1b3558'), dinle='sablon',
   sab=['tb_tema.less', 'tb_tema_ek.html', 'tb_tema_mod.html', 'tb_alt.html'], deg=T_DEG, oz=T_OZ, soz={'tb_tema_toplam': 'Kategori toplamı', 'admin_navigation.tbTema': 'Gelişmiş Tema Ayarları'}),
 'Etiket': dict(ad='Tek Etiket', ac='Konu açılırken başlıktan, insanların aramada yazdığı biçimde 4-5 anahtar kelime çıkarır ve konuya ekler.', simge='fa-tags', renk=('tags', '#4c7f1f'),
   uz=[('XF\\Service\\Thread\\CreatorService', 'TekBilgin\\Etiket\\XF\\Service\\Thread\\CreatorService')],
   ayar=[('tbEtiketAdet', 'spinbox', 'positive_integer', '5', 'min=0\nmax=10', 'Konu başına anahtar kelime', 'Üye 3 ya da daha çok etiket yazdıysa eklenmez. 0 yazılırsa eklenti durur.'), ('tbEtiketHaric', 'textbox', 'string', '89,90,91', '', 'Hariç bölümler', 'Anahtar kelime yazılmayacak bölümlerin numaraları, virgülle. RSS ile gelen haberler zaten hariçtir.')],
   deg=[deg('tb_etiket_not', 'tag_macros', r'#(<xf:explain>\s*\{\{ phrase\(\'multiple_tags_may_be_separated_by_commas\'\) \}\})#', "$1 {{ phrase('tb_etiket_not') }}")],
   soz={'tb_etiket_not': 'Boş bırakırsan konu başlığına uygun anahtar kelimeler kendiliğinden yazılır.'}),
 'Benzer': dict(ad='Tek Benzer Konular', ac='Konu altında sekmeli liste: benzer konular, bölümün en yenileri, bölümün en çok okunanları. Kapak resmi, ön ek, yazar, cevap ve okunma sayısı.', simge='fa-layer-group', renk=('layers', '#1f73b7'), dinle='sablon',
   sab=['tb_benzer.html', 'tb_benzer.less'], ayar=[('tbBenzerAdet', 'spinbox', 'positive_integer', '6', 'min=3\nmax=10', 'Sekme başına konu', '')],
   deg=[deg('tb_benzer', 'thread_view', '<xf:extension id="below_quick_reply"></xf:extension>', '<xf:extension id="below_quick_reply"></xf:extension>\n<xf:include template="tb_benzer" />', 'str_replace')],
   soz={'tb_benzer_benzer': 'Benzer', 'tb_benzer_yeni': 'En yeni', 'tb_benzer_hit': 'Çok okunan'}),
 'Onek': dict(ad='Tek Ön Ek ve Afiş', ac='Konu ön eklerinin ve üye afişlerinin (Kurucu, Moderatör, Premium) hareketli simgeli yeni tasarımı. Eski ön ek kayıtlarını olduğu gibi kullanır.', simge='fa-bookmark', renk=('bookmark', '#e8890c'),
   sab=['tb_onek.less', 'tb_onek_simge.less'], deg=[deg('tb_onek', 'PAGE_CONTAINER', r'#\A#', '<xf:css src="tb_onek.less" />')]),
 'Rozet': dict(ad='Tek Rozet', ac='On başarı rozeti, özel rozetler ve zengin profil. Sayılar forumun mevcut verisinden gelir.', simge='fa-award', renk=('award', '#b52b55'), dinle='sablon',
   sab=['tb_rozet_profil.html', 'tb_rozet_mini.html', 'tb_rozet.less'], cron=('tbRozetSaatlik', 'TekBilgin\\Rozet\\Cron\\Saatlik', 'calis', 17),
   ayar=[('tbRozetGrup', 'textbox', 'string', '3=Kurucu,5=Premium', '', 'Özel rozet verilen gruplar', 'grup numarası=rozet adı, virgülle ayrılır.')],
   deg=[deg('tb_rozet_mini', 'message_macros', r'#(<xf:userbanners user="\$user" tag="div" class="message-userBanner"[^\n]*/>)#', '$1\n\t\t\t<xf:include template="tb_rozet_mini" />'),
        deg('tb_rozet_profil', 'member_view', r'#(<h2 class="block-tabHeader block-tabHeader--memberTabs)#', '<xf:include template="tb_rozet_profil" />\n\t\t$1')]),
}
for a, e in E.items():
    y = f'{K}/TekBilgin/{a}/'; surum = 'version_id="1020070" version_string="1.2.0"'; os.makedirs(y + '_data', exist_ok=True)
    json.dump(dict(legacy_addon_id='', title=e['ad'], description=e['ac'], version_id=1020070, version_string='1.2.0', dev='Tek Bilgin', dev_url='', faq_url='', support_url='', extra_urls=[], require={'XF': [2030000, 'XenForo 2.3.0+'], 'php': ['8.0.0', 'PHP 8.0+']}, icon='simge.png'), open(y + 'addon.json', 'w'), ensure_ascii=False, indent=4)
    def veri(ad, l):
        if l: open(f'{y}_data/{ad}.xml', 'w').write(f'<?xml version="1.0" encoding="utf-8"?>\n<{ad}>\n' + '\n'.join(l) + f'\n</{ad}>\n')
    veri('templates', [f'  <template type="public" title="{s.removesuffix(".html")}" {surum}>{cd(sab(s))}</template>' for s in e.get('sab', [])])
    veri('template_modifications', [f'  <modification type="public" template="{d["t"]}" modification_key="{d["k"]}" description="[{e["ad"]}]" execution_order="{d["no"]}" enabled="1" action="{d["is_"]}">\n    <find>{cd(d["bul"])}</find>\n    <replace>{cd(d["yeni"])}</replace>\n  </modification>' for d in e.get('deg', [])])
    if 'dinle' in e: veri('code_event_listeners', [f'  <listener event_id="templater_setup" execute_order="10" callback_class="{S % a}" callback_method="{e["dinle"]}" active="1"/>'])
    veri('class_extensions', [f'  <extension from_class="{x}" to_class="{z}" execute_order="10" active="1"/>' for x, z in e.get('uz', [])])
    if 'cron' in e: i, c, m, dk = e['cron']; veri('cron', [f'  <entry entry_id="{i}" cron_class="{c}" cron_method="{m}" active="1">' + cd('{"day_type":"dom","dom":[-1],"hours":[-1],"minutes":[%d]}' % dk) + '</entry>'])
    soz = dict(e.get('soz', {}))
    if LUC: open(f'{K}/ikon/{a}.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="7" fill="{e["renk"][1]}"/><path d="M0 40h48v1a7 7 0 0 1-7 7H7a7 7 0 0 1-7-7z" fill="#f39a16"/><g transform="translate(11.500 8) scale(1.040)" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{simge(e["renk"][0])}</g></svg>')
    if 'oz' in e:
        x = lambda v: escape(str(v), {'"': '&quot;'})
        soz['style_prop_group.tb' + a] = 'Tek Bilgin: Gelişmiş Tema Ayarları'; soz['style_prop_group_desc.tb' + a] = e['ac']
        for i, _, _, ad, ac, _ in e['oz']: soz['style_prop.' + i] = ad; soz['style_prop_desc.' + i] = ac
        veri('style_property_groups', [f'  <style_property_group group_name="tb{a}" title="Tek Bilgin: Gelişmiş Tema Ayarları" description="{x(e["ac"])}" display_order="1"/>'])
        veri('style_properties', [f'  <style_property property_name="{i}" group_name="tb{a}" title="{x(ad)}" description="{x(ac)}" property_type="value" value_type="{t}" has_variations="{int(t == "color")}" value_group="{x(al)}" display_order="{(n + 1) * 10}">\n    <value>{cd(json.dumps({"default": d} if t == "color" else d, ensure_ascii=False))}</value>\n  </style_property>' for n, (i, t, d, ad, ac, al) in enumerate(e['oz'])])
        veri('routes', ['  <route route_type="admin" route_prefix="tb-tema" controller="TekBilgin\\Tema:Tema" context="tbTema"/>'])
        veri('admin_navigation', ['  <admin_navigation_entry navigation_id="tbTema" parent_navigation_id="appearance" display_order="10" link="tb-tema" icon="fa-palette" admin_permission_id="style" debug_only="0" development_only="0" hide_no_children="0"/>'])
    if e.get('ayar'):
        g = 'tb' + a; veri('option_groups', [f'  <group group_id="{g}" icon="{e["simge"]}" display_order="5010" debug_only="0"/>']); soz['option_group.' + g] = e['ad']; soz['option_group_description.' + g] = e['ac']
        veri('options', [f'  <option option_id="{i}" edit_format="{b}" data_type="{t}" advanced="0">\n    <default_value>{d}</default_value>' + (f'\n    <edit_format_params>{p}</edit_format_params>' if p else '') + f'\n    <relation group_id="{g}" display_order="{(n + 1) * 10}"/>\n  </option>' for n, (i, b, t, d, p, _, _) in enumerate(e['ayar'])])
        for i, _, _, _, _, ad, ac in e['ayar']: soz['option.' + i] = ad; soz['option_explain.' + i] = ac
    if 'cron' in e: soz['cron_entry.' + e['cron'][0]] = e['ad'] + ': saatlik sayım'
    veri('phrases', [f'  <phrase title="{k}" {surum}>{cd(v)}</phrase>' for k, v in soz.items()])
    if ZIP:
        os.makedirs(ZIP, exist_ok=True)
        with zipfile.ZipFile(f'{ZIP}/TekBilgin-{a}-1.2.0.zip', 'w', zipfile.ZIP_DEFLATED) as z:
            for d, _, f in os.walk(y): [z.write(os.path.join(d, x), 'upload/src/addons/TekBilgin/' + os.path.relpath(os.path.join(d, x), K + '/TekBilgin')) for x in sorted(f)]
            if a == 'Tema': z.write(K + '/../forum-gorunum/kategori.svg', 'upload/js/tekbilgin/bolum.svg')
            if a == 'Rozet': z.write(K + '/js/rozet.svg', 'upload/js/tekbilgin/rozet.svg')
print('hazır')
