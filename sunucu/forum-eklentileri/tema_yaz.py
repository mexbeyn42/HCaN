"""Görünüm şablonlarını doğrudan Tek Bilgin temasına (stil 21) yazan PHP parçasını üretir.
Kullanım: python3 tema_yaz.py [ad ...] > h.txt ; sh cal.sh a   (ad verilmezse hepsi)
Panelden elle değiştirilmiş şablonun üstüne YAZMAZ, "ELLE" diye bildirir; önce o değişiklik sablon/ klasörüne alınır."""
import base64, gzip, json, os, sys
K = os.path.dirname(os.path.abspath(__file__)) + '/sablon/'
AD = ['tb_tema.less', 'tb_govde.less', 'tb_giris.less', 'tb_hesap.less', 'tb_bas.html', 'tb_kisisel.html', 'tb_cihaz.html', 'tb_tema_ek.html', 'tb_tema_mod.html', 'tb_alt.html', 'tb_foto.html', 'tb_uye.html']
if __name__ == '__main__':
    d = {a.removesuffix('.html'): open(K + a).read() for a in (sys.argv[1:] or AD)}
    v = base64.b64encode(gzip.compress(json.dumps(d).encode())).decode()
    print("if($b==='a'){ while(ob_get_level()) ob_end_clean(); try{ $xf(); $app=\\XF::app(); $oz=$app->registry()->get('tbTemaOzet')?:[]; foreach(json_decode(gzdecode(base64_decode('" + v + "')),true) as $ad=>$m){"
          " $t=\\XF::finder('XF:Template')->where(['style_id'=>21,'type'=>'public','title'=>$ad])->fetchOne(); if($t&&isset($oz[$ad])&&md5($t->template)!==$oz[$ad]){ echo \"D ELLE $ad\\n\"; continue; }"
          " if($t&&$t->template===$m){ $oz[$ad]=md5($m); echo \"D ayni $ad\\n\"; continue; } if(!$t){ $t=\\XF::em()->create('XF:Template'); $t->bulkSet(['style_id'=>21,'type'=>'public','title'=>$ad,'addon_id'=>'']); }"
          " $t->template=$m; if($t->save(false)){ $oz[$ad]=md5($m); echo \"D yazildi $ad\\n\"; } else echo \"D HATA $ad \".json_encode($t->getErrors()).\"\\n\"; }"
          " $app->registry()->set('tbTemaOzet',$oz); \\XF::repository('XF:Style')->updateAllStylesLastModifiedDate(); \\XF::triggerRunOnce(); echo 'D hata '.\\XF::db()->fetchOne('select count(*) from xf_error_log').\"\\n\"; }catch(\\Throwable $e){ echo 'D HATA '.$e->getMessage().\"\\n\"; } }")
