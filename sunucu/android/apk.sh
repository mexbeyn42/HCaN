#!/bin/sh
# İmzalı Bilgin.apk üretir. Gradle ve dış kitaplık sunucusu gerekmez: kod, denenmiş uygulama/Bilgin.apk içinden alınır.
# Bütün siteyi açan "Tek Bilgin" uygulaması için başına UYGULAMA=site yazılır (sürümü: site/surum.txt), doğrudan forumu açan için UYGULAMA=forum (forum/surum.txt).
# Kullanım: sh sunucu/android/apk.sh <anahtar.p12> <şifre dosyası> [çıkış.apk]   (anahtar ve şifre depoya konmaz)
# Yeni sürüm: app/build.gradle içinde versionCode ve versionName artırılır; simge için önce ikon.py çalıştırılır.
set -e; k="$(cd "$(dirname "$0")" && pwd)"; anahtar="${1:?anahtar dosyası}"; sifre="${2:?şifre dosyası}"; cikis="${3:-$k/../web/Bilgin.apk}"; [ -z "${UYGULAMA:-}" ] || cikis="${3:?çıkış dosyası}"
# Android araçları bir kez iner (60 MB) ve sonraki seferlerde yeniden kullanılır.
arac="${ANDROID_ARAC:-$HOME/.cache/bilgin-android}"; t="$arac/android-15"
if [ ! -x "$t/apksigner" ]; then
  mkdir -p "$arac"; curl -fsS --retry 5 --retry-delay 10 --retry-all-errors -o "$arac/araclar.zip" https://dl.google.com/android/repository/build-tools_r35_linux.zip
  unzip -qo "$arac/araclar.zip" -d "$arac"
fi
g="$(mktemp -d)"
python3 "$k/uyarla.py" "$k/../../uygulama/Bilgin.apk" "$g/ham.apk" ${UYGULAMA:-} >/dev/null
"$t/zipalign" -f -P 16 4 "$g/ham.apk" "$g/hiz.apk"
"$t/apksigner" sign --ks "$anahtar" --ks-pass "file:$sifre" --ks-key-alias bilgin --min-sdk-version 23 --out "$g/Bilgin.apk" "$g/hiz.apk"
"$t/apksigner" verify --min-sdk-version 23 "$g/Bilgin.apk"; "$t/zipalign" -c -P 16 4 "$g/Bilgin.apk"
"$t/aapt2" dump badging "$g/Bilgin.apk" | grep ^package:; mv "$g/Bilgin.apk" "$cikis"; echo "hazır: $cikis"
