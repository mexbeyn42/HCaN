-- Bilgin veritabanı (MySQL 8 / MariaDB 10.4 ve sonrası). phpMyAdmin'de veritabanını seçip İçe Aktar ile yükle.
-- Yeniden çalıştırmak güvenlidir: var olan tablolara ve kayıtlara dokunmaz.
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS bilgin_ayar (
  tek TINYINT NOT NULL DEFAULT 1, kayit TINYINT NOT NULL DEFAULT 1, duyuru TEXT NOT NULL, ozel TINYINT NOT NULL DEFAULT 1, koruma TINYINT NOT NULL DEFAULT 1, dosya TINYINT NOT NULL DEFAULT 1, site TEXT NOT NULL, gizli TEXT NOT NULL,
  PRIMARY KEY (tek)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
-- Kayıt bulmacaları: her biri tek kullanımlık, 30 dakika geçerli.
CREATE TABLE IF NOT EXISTS bilgin_bulmaca (
  kimlik VARCHAR(40) NOT NULL, zaman BIGINT NOT NULL, dogru TINYINT NOT NULL DEFAULT 0, deneme INT NOT NULL DEFAULT 0,
  PRIMARY KEY (kimlik), KEY zaman (zaman)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
CREATE TABLE IF NOT EXISTS bilgin_ek_grup (
  id INT NOT NULL AUTO_INCREMENT, ad VARCHAR(40) NOT NULL, renk VARCHAR(7) NOT NULL DEFAULT '#1f73b7',
  PRIMARY KEY (id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
CREATE TABLE IF NOT EXISTS bilgin_goruntu (
  konu VARCHAR(60) NOT NULL, n BIGINT NOT NULL DEFAULT 0,
  PRIMARY KEY (konu)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
-- kim: 'ogrenci' | 'ebeveyn' | 'ogretmen' | 'ek:<ek grup no>' | 'uye:<üye no>'
CREATE TABLE IF NOT EXISTS bilgin_izin (
  kim VARCHAR(50) NOT NULL, l TEXT NOT NULL,
  PRIMARY KEY (kim)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
CREATE TABLE IF NOT EXISTS bilgin_nick_deneme (
  id BIGINT NOT NULL AUTO_INCREMENT, anahtar VARCHAR(255) NOT NULL, zaman BIGINT NOT NULL,
  PRIMARY KEY (id), KEY anahtar (anahtar, zaman), KEY zaman (zaman)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
CREATE TABLE IF NOT EXISTS bilgin_push_ayar (
  tek TINYINT NOT NULL DEFAULT 1, genel VARCHAR(200) NOT NULL, ozel TEXT NOT NULL,
  PRIMARY KEY (tek)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
-- Üyeler. sifre: geri çevrilemez özet; dogrulandi / kayit / giris: saniye olarak zaman. oz_*: rozet sayıları (ilerlemeden hesaplanır).
CREATE TABLE IF NOT EXISTS bilgin_uye (
  id CHAR(36) NOT NULL, eposta VARCHAR(191) NOT NULL, ad VARCHAR(90) NOT NULL DEFAULT '', rol VARCHAR(10) NOT NULL DEFAULT 'ogrenci', durum VARCHAR(10) NOT NULL DEFAULT 'bekliyor', sahip TINYINT NOT NULL DEFAULT 0, kod VARCHAR(12) NOT NULL, son BIGINT NOT NULL DEFAULT 0, gizli TINYINT NOT NULL DEFAULT 0,
  sifre VARCHAR(255) NOT NULL DEFAULT '', dogrulandi BIGINT NULL, kayit BIGINT NOT NULL, giris BIGINT NULL,
  oz_konu INT NOT NULL DEFAULT 0, oz_oyun INT NOT NULL DEFAULT 0, oz_galip INT NOT NULL DEFAULT 0, oz_cesit INT NOT NULL DEFAULT 0, ilerleme MEDIUMTEXT NULL,
  PRIMARY KEY (id), UNIQUE KEY kod (kod), UNIQUE KEY eposta (eposta), KEY kayit (kayit)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
CREATE TABLE IF NOT EXISTS bilgin_bag (
  takipci CHAR(36) NOT NULL, ogrenci CHAR(36) NOT NULL, iliski VARCHAR(20) NOT NULL DEFAULT '',
  PRIMARY KEY (takipci, ogrenci), KEY ogrenci (ogrenci),
  FOREIGN KEY (ogrenci) REFERENCES bilgin_uye (id) ON DELETE CASCADE,
  FOREIGN KEY (takipci) REFERENCES bilgin_uye (id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
CREATE TABLE IF NOT EXISTS bilgin_begeni (
  uye CHAR(36) NOT NULL, konu VARCHAR(60) NOT NULL,
  PRIMARY KEY (uye, konu), KEY konu (konu),
  FOREIGN KEY (uye) REFERENCES bilgin_uye (id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
CREATE TABLE IF NOT EXISTS bilgin_ek_bilgi (
  uye CHAR(36) NOT NULL, dogum DATE NULL, memleket VARCHAR(40) NOT NULL DEFAULT '', kan VARCHAR(10) NOT NULL DEFAULT '', kutlama TINYINT NOT NULL DEFAULT 1,
  PRIMARY KEY (uye),
  FOREIGN KEY (uye) REFERENCES bilgin_uye (id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
CREATE TABLE IF NOT EXISTS bilgin_ek_grup_uye (
  grup INT NOT NULL, uye CHAR(36) NOT NULL,
  PRIMARY KEY (grup, uye), KEY uye (uye),
  FOREIGN KEY (grup) REFERENCES bilgin_ek_grup (id) ON DELETE CASCADE,
  FOREIGN KEY (uye) REFERENCES bilgin_uye (id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
CREATE TABLE IF NOT EXISTS bilgin_engel (
  uye CHAR(36) NOT NULL, engellenen CHAR(36) NOT NULL,
  PRIMARY KEY (uye, engellenen), KEY engellenen (engellenen),
  FOREIGN KEY (engellenen) REFERENCES bilgin_uye (id) ON DELETE CASCADE,
  FOREIGN KEY (uye) REFERENCES bilgin_uye (id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
CREATE TABLE IF NOT EXISTS bilgin_giris (
  id BIGINT NOT NULL AUTO_INCREMENT, uye CHAR(36) NOT NULL, zaman BIGINT NOT NULL, cihaz VARCHAR(10) NOT NULL, uygulama TINYINT NOT NULL DEFAULT 0, ip VARCHAR(45) NOT NULL DEFAULT '', il VARCHAR(60) NOT NULL DEFAULT '', ulke VARCHAR(60) NOT NULL DEFAULT '',
  PRIMARY KEY (id), KEY uye (uye, id), KEY zaman (zaman),
  FOREIGN KEY (uye) REFERENCES bilgin_uye (id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
CREATE TABLE IF NOT EXISTS bilgin_goruntu_son (
  uye CHAR(36) NOT NULL, konu VARCHAR(60) NOT NULL, zaman BIGINT NOT NULL,
  PRIMARY KEY (uye, konu),
  FOREIGN KEY (uye) REFERENCES bilgin_uye (id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
CREATE TABLE IF NOT EXISTS bilgin_gun (
  uye CHAR(36) NOT NULL, gun DATE NOT NULL, sn INT NOT NULL DEFAULT 0, dinle INT NOT NULL DEFAULT 0, soru INT NOT NULL DEFAULT 0,
  PRIMARY KEY (uye, gun), KEY gun (gun),
  FOREIGN KEY (uye) REFERENCES bilgin_uye (id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
CREATE TABLE IF NOT EXISTS bilgin_haber (
  id BIGINT NOT NULL AUTO_INCREMENT, tur VARCHAR(12) NOT NULL DEFAULT 'duyuru', baslik VARCHAR(100) NOT NULL, metin TEXT NOT NULL, bag VARCHAR(60) NOT NULL DEFAULT '', onem TINYINT NOT NULL DEFAULT 0, yazan CHAR(36) NULL, zaman BIGINT NOT NULL,
  PRIMARY KEY (id), KEY yazan (yazan),
  FOREIGN KEY (yazan) REFERENCES bilgin_uye (id) ON DELETE SET NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
CREATE TABLE IF NOT EXISTS bilgin_haber_okur (
  uye CHAR(36) NOT NULL, son BIGINT NOT NULL DEFAULT 0,
  PRIMARY KEY (uye), KEY son (son),
  FOREIGN KEY (uye) REFERENCES bilgin_uye (id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
CREATE TABLE IF NOT EXISTS bilgin_istek (
  id BIGINT NOT NULL AUTO_INCREMENT, uye CHAR(36) NOT NULL, tur VARCHAR(40) NOT NULL, metin TEXT NOT NULL, zaman BIGINT NOT NULL, durum VARCHAR(20) NOT NULL DEFAULT 'Yeni', cevap TEXT NOT NULL,
  PRIMARY KEY (id), KEY uye (uye, zaman),
  FOREIGN KEY (uye) REFERENCES bilgin_uye (id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
CREATE TABLE IF NOT EXISTS bilgin_mesaj (
  id BIGINT NOT NULL AUTO_INCREMENT, uye CHAR(36) NOT NULL, yonetimden TINYINT NOT NULL, metin TEXT NOT NULL, zaman BIGINT NOT NULL, okundu TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (id), KEY uye (uye, id),
  FOREIGN KEY (uye) REFERENCES bilgin_uye (id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
CREATE TABLE IF NOT EXISTS bilgin_nerede (
  uye CHAR(36) NOT NULL, sayfa VARCHAR(80) NOT NULL DEFAULT '', zaman BIGINT NOT NULL,
  PRIMARY KEY (uye),
  FOREIGN KEY (uye) REFERENCES bilgin_uye (id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
CREATE TABLE IF NOT EXISTS bilgin_ozel (
  id BIGINT NOT NULL AUTO_INCREMENT, kimden CHAR(36) NOT NULL, kime CHAR(36) NOT NULL, metin TEXT NOT NULL, zaman BIGINT NOT NULL, okundu TINYINT NOT NULL DEFAULT 0, sikayet TINYINT NOT NULL DEFAULT 0, dosya VARCHAR(80) NOT NULL DEFAULT '', dosya_ad VARCHAR(80) NOT NULL DEFAULT '',
  PRIMARY KEY (id), KEY kimden (kimden, zaman), KEY kime (kime, okundu), KEY dosya (dosya),
  FOREIGN KEY (kimden) REFERENCES bilgin_uye (id) ON DELETE CASCADE,
  FOREIGN KEY (kime) REFERENCES bilgin_uye (id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
CREATE TABLE IF NOT EXISTS bilgin_panel_kayit (
  id BIGINT NOT NULL AUTO_INCREMENT, uye CHAR(36) NULL, zaman BIGINT NOT NULL, ne TEXT NOT NULL,
  PRIMARY KEY (id), KEY uye (uye),
  FOREIGN KEY (uye) REFERENCES bilgin_uye (id) ON DELETE SET NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
-- nick_sade: Türkçe harfsiz, küçük harfli hâl; iki üye aynı nick'i alamasın diye tektir.
CREATE TABLE IF NOT EXISTS bilgin_profil (
  uye CHAR(36) NOT NULL, nick VARCHAR(20) NOT NULL DEFAULT '', nick_sade VARCHAR(40) NULL, sube VARCHAR(10) NOT NULL DEFAULT '', ders VARCHAR(40) NOT NULL DEFAULT '', hedef VARCHAR(120) NOT NULL DEFAULT '', hakkinda TEXT NOT NULL, foto MEDIUMTEXT NOT NULL,
  PRIMARY KEY (uye), UNIQUE KEY nick_sade (nick_sade),
  FOREIGN KEY (uye) REFERENCES bilgin_uye (id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
-- adres_oz: uzun adresin SHA-256 özeti. plan: haber saatleri (JSON), plan_ilk: en yakını.
CREATE TABLE IF NOT EXISTS bilgin_push_abone (
  adres_oz CHAR(64) NOT NULL, adres VARCHAR(600) NOT NULL, uye CHAR(36) NOT NULL, zaman BIGINT NOT NULL, son BIGINT NOT NULL DEFAULT 0, plan TEXT NOT NULL, plan_ilk BIGINT NULL,
  PRIMARY KEY (adres_oz), KEY uye (uye), KEY plan_ilk (plan_ilk),
  FOREIGN KEY (uye) REFERENCES bilgin_uye (id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
CREATE TABLE IF NOT EXISTS bilgin_sonuc (
  id BIGINT NOT NULL AUTO_INCREMENT, uye CHAR(36) NOT NULL, kimlik VARCHAR(24) NOT NULL, ad VARCHAR(60) NOT NULL, dogru INT NOT NULL, soru INT NOT NULL, zaman BIGINT NOT NULL,
  PRIMARY KEY (id), UNIQUE KEY uye_kimlik (uye, kimlik),
  FOREIGN KEY (uye) REFERENCES bilgin_uye (id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
CREATE TABLE IF NOT EXISTS bilgin_sure (
  uye CHAR(36) NOT NULL, sn BIGINT NOT NULL DEFAULT 0, son BIGINT NOT NULL DEFAULT 0,
  PRIMARY KEY (uye),
  FOREIGN KEY (uye) REFERENCES bilgin_uye (id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
-- Üye günde bir satırdır; ziyaretçi, cihazdaki rastgele numarayla sayılır. IP 2 gün, satır 90 gün saklanır.
CREATE TABLE IF NOT EXISTS bilgin_tekil (
  gun DATE NOT NULL, kimlik VARCHAR(40) NOT NULL, uye CHAR(36) NULL, aygit VARCHAR(32) NOT NULL DEFAULT '', ilk BIGINT NOT NULL, son BIGINT NOT NULL, hit INT NOT NULL DEFAULT 1, sayfa VARCHAR(80) NOT NULL DEFAULT '', cihaz VARCHAR(10) NOT NULL DEFAULT 'web', bot VARCHAR(20) NOT NULL DEFAULT '', ip VARCHAR(45) NOT NULL DEFAULT '', say TINYINT NOT NULL DEFAULT 1,
  PRIMARY KEY (gun, kimlik), KEY aygit (gun, aygit), KEY son (son), KEY uye (uye),
  FOREIGN KEY (uye) REFERENCES bilgin_uye (id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
-- Konu altındaki yorumlar. uye boşsa Tek Asistan yazmıştır. durum 1: şikâyet yüzünden gizli. bekle: asistan cevabı hazırlanıyor.
CREATE TABLE IF NOT EXISTS bilgin_yorum (
  id BIGINT NOT NULL AUTO_INCREMENT, konu VARCHAR(60) NOT NULL, uye CHAR(36) NULL, ust BIGINT NULL, metin TEXT NOT NULL, zaman BIGINT NOT NULL, duzen BIGINT NOT NULL DEFAULT 0, begeni INT NOT NULL DEFAULT 0, durum TINYINT NOT NULL DEFAULT 0, bekle TINYINT NOT NULL DEFAULT 0, cagri TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (id), KEY konu (konu, id), KEY uye (uye, zaman), KEY ust (ust),
  FOREIGN KEY (uye) REFERENCES bilgin_uye (id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
CREATE TABLE IF NOT EXISTS bilgin_yorum_begeni (
  yorum BIGINT NOT NULL, uye CHAR(36) NOT NULL,
  PRIMARY KEY (yorum, uye), KEY uye (uye),
  FOREIGN KEY (yorum) REFERENCES bilgin_yorum (id) ON DELETE CASCADE,
  FOREIGN KEY (uye) REFERENCES bilgin_uye (id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
CREATE TABLE IF NOT EXISTS bilgin_yorum_sikayet (
  yorum BIGINT NOT NULL, uye CHAR(36) NOT NULL, zaman BIGINT NOT NULL,
  PRIMARY KEY (yorum, uye), KEY uye (uye, zaman),
  FOREIGN KEY (yorum) REFERENCES bilgin_yorum (id) ON DELETE CASCADE,
  FOREIGN KEY (uye) REFERENCES bilgin_uye (id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
CREATE TABLE IF NOT EXISTS bilgin_ziyaret (
  kimlik VARCHAR(32) NOT NULL, son BIGINT NOT NULL,
  PRIMARY KEY (kimlik), KEY son (son)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- ---- Kendi sunucuda gereken ek tablolar
-- Açık oturumlar: jetonun kendisi değil yalnız özeti durur.
CREATE TABLE IF NOT EXISTS bilgin_oturum (
  ozet CHAR(64) NOT NULL, uye CHAR(36) NOT NULL, tur VARCHAR(10) NOT NULL DEFAULT 'giris', acilis BIGINT NOT NULL, son BIGINT NOT NULL,
  PRIMARY KEY (ozet), KEY uye (uye), KEY son (son),
  FOREIGN KEY (uye) REFERENCES bilgin_uye (id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
-- E-postayla giden tek kullanımlık bağlantılar (yalnız özetleri).
CREATE TABLE IF NOT EXISTS bilgin_baglanti (
  ozet CHAR(64) NOT NULL, uye CHAR(36) NOT NULL, tur VARCHAR(10) NOT NULL, bitis BIGINT NOT NULL,
  PRIMARY KEY (ozet), KEY uye (uye), KEY bitis (bitis),
  FOREIGN KEY (uye) REFERENCES bilgin_uye (id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
-- Mesaj ekleri (dosyaların kendisi api/veri/ek klasöründedir).
CREATE TABLE IF NOT EXISTS bilgin_dosya (
  ad VARCHAR(80) NOT NULL, uye CHAR(36) NOT NULL, tur VARCHAR(30) NOT NULL, boyut INT NOT NULL, zaman BIGINT NOT NULL,
  PRIMARY KEY (ad), KEY uye (uye, zaman)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
-- Oyun odası olayları: bir dakika sonra kendiliğinden silinir.
CREATE TABLE IF NOT EXISTS bilgin_olay (
  id BIGINT NOT NULL AUTO_INCREMENT, kanal VARCHAR(50) NOT NULL, kimden VARCHAR(32) NOT NULL, uye CHAR(36) NOT NULL, olay VARCHAR(20) NOT NULL, veri MEDIUMTEXT NOT NULL, zaman BIGINT NOT NULL,
  PRIMARY KEY (id), KEY kanal (kanal, id), KEY zaman (zaman), KEY uye (uye, zaman)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
CREATE TABLE IF NOT EXISTS bilgin_oda_kisi (
  kanal VARCHAR(50) NOT NULL, anahtar VARCHAR(40) NOT NULL, baglanti VARCHAR(32) NOT NULL, veri TEXT NOT NULL, son BIGINT NOT NULL,
  PRIMARY KEY (kanal, anahtar), KEY son (son)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
-- Dakikalık işlerin son çalışma zamanı.
CREATE TABLE IF NOT EXISTS bilgin_is (
  ad VARCHAR(20) NOT NULL, son BIGINT NOT NULL DEFAULT 0, veri MEDIUMTEXT NULL,
  PRIMARY KEY (ad)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

INSERT IGNORE INTO bilgin_ayar (tek, duyuru, site, gizli) VALUES (1, '', '{}', '{}');
INSERT IGNORE INTO bilgin_is (ad, son) VALUES ('dakika', 0);
-- Profildeki seçmeli kartlar (JSON) ve kurucunun verdiği yıldız
CREATE TABLE IF NOT EXISTS bilgin_ozellik (
  uye CHAR(36) NOT NULL, alan TEXT NOT NULL, yildiz TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (uye), FOREIGN KEY (uye) REFERENCES bilgin_uye (id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
-- 4. sınıf dışındaki sınıfların konuları: başlıkları mufredat.json, içeriği yapay zekâ yazar (ic/mufredat.php). durum 0 bekliyor, 1 hazır, 2 olmadı
CREATE TABLE IF NOT EXISTS bilgin_konu (
  id VARCHAR(40) NOT NULL, sinif TINYINT NOT NULL, ders VARCHAR(20) NOT NULL, sira INT NOT NULL, unite VARCHAR(160) NOT NULL, ad VARCHAR(160) NOT NULL,
  metin MEDIUMTEXT NOT NULL, yazi MEDIUMTEXT NOT NULL, durum TINYINT NOT NULL DEFAULT 0, deneme INT NOT NULL DEFAULT 0, istek INT NOT NULL DEFAULT 0, zaman BIGINT NOT NULL DEFAULT 0,
  PRIMARY KEY (id), KEY sinif (sinif, ders, sira), KEY durum (durum, sira)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
