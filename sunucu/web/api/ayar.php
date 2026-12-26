<?php
// Bilgin sunucu ayarları. Yalnız tırnakların içini değiştir. Bu dosyayı kimseyle paylaşma.
// Dosya dışarıdan açılsa bile içeriği görünmez.
return [
    // 1) Veritabanı: hosting panelinde açtığın veritabanının bilgileri
    'vt_sunucu'    => 'localhost',
    'vt_ad'        => '',
    'vt_kullanici' => '',
    'vt_sifre'     => '',

    // 2) Kurulum şifresi: en az 10 karakter, kendin uydur. kur.php bunu sorar. Kurulum bitince yeniden boşalt.
    'kurulum_sifresi' => '',

    // 3) Uygulamanın adresi (sonunda / olsun). E-postadaki bağlantılar bu adrese gider.
    'adres' => 'https://bilgin.tkbilgin.com/',

    // 4) E-posta: gönderen adres kendi alan adından olmalı.
    'eposta_gonderen'  => 'can@tkbilgin.com',
    'eposta_ad'        => 'Bilgin',
    // true: yeni üye e-postasındaki bağlantıyla adresini doğrular. false: doğrulama istenmez (e-posta gönderilemiyorsa).
    'eposta_dogrulama' => true,
    // İsteğe bağlı SMTP: boş kalırsa hostingin kendi e-posta gönderimi kullanılır. Kapı 465 (SSL) ya da 587 (TLS).
    'smtp_sunucu'    => '',
    'smtp_kapi'      => 465,
    'smtp_kullanici' => '',
    'smtp_sifre'     => '',

    // 5) Hosting paketinin sınırları (MB). Panelde doluluk çubuğu çizmek içindir; 0 ise yalnız boyut yazar.
    'vt_sinir_mb'   => 0,
    'alan_sinir_mb' => 0,

    // 6) Yalnız site Cloudflare gibi bir vekil sunucunun ARKASINDAYSA: 'HTTP_CF_CONNECTING_IP'. Emin değilsen boş bırak.
    'ip_basligi' => '',
];
