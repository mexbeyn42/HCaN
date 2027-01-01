<?php
/** Sayaçlar ve izin penceresi. Betikler sayfa açıldıktan sonra, ziyaretçi sayfaya dokununca iner (tb3: varlik/bas.js). */
defined( 'ABSPATH' ) || exit;

const TKB_GA      = 'G-4S567JLZNK';
const TKB_YANDEX  = 106291155;
const TKB_CLARITY = 'v2h3i0dsbs';

add_action( 'wp_head', function () {
	$aeb = "'AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IS','IE','IT','LV','LI','LT','LU','MT','NL','NO','PL','PT','RO','SK','SI','ES','SE','GB','CH'";
	?>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}
gtag('consent','default',{ad_storage:'denied',analytics_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',functionality_storage:'granted',security_storage:'granted',wait_for_update:500,region:[<?php echo $aeb; // phpcs:ignore ?>]});
gtag('js',new Date());gtag('config','<?php echo TKB_GA; ?>',{send_page_view:true});
tb3('https://www.googletagmanager.com/gtag/js?id=<?php echo TKB_GA; ?>');tb3('https://fundingchoicesmessages.google.com/i/<?php echo substr( TKB_MUSTERI, 3 ); // phpcs:ignore ?>?ers=1');
(function f(){if(!window.frames.googlefcPresent){if(document.body){var i=document.createElement('iframe');i.style.cssText='width:0;height:0;border:0;display:none';i.name='googlefcPresent';i.title='';document.body.appendChild(i)}else setTimeout(f,0)}})();
window.ym=window.ym||function(){(ym.a=ym.a||[]).push(arguments)};ym.l=+new Date;tb3('https://mc.yandex.ru/metrika/tag.js?id=<?php echo TKB_YANDEX; ?>');ym(<?php echo TKB_YANDEX; ?>,'init',{ssr:true,webvisor:true,clickmap:true,ecommerce:'dataLayer',accurateTrackBounce:true,trackLinks:true});
window.clarity=window.clarity||function(){(clarity.q=clarity.q||[]).push(arguments)};tb3('https://www.clarity.ms/tag/<?php echo TKB_CLARITY; ?>');</script>
	<?php
}, 20 );
