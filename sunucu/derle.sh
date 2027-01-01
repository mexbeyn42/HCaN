#!/bin/sh
# Kendi sunucumuz için test paketini hazırlar. Kullanım: sh sunucu/derle.sh <olmayan ya da boş çıkış klasörü>
# uygulama/ klasörü değişmez; son commit'teki kopyası üzerinde çalışılır. Hiçbir şey silinmez.
set -e; cd "$(dirname "$0")/.."; cikis="${1:?çıkış klasörü yaz}"; mkdir -p "$cikis"; cikis="$(cd "$cikis" && pwd)"
[ -z "$(ls -A "$cikis")" ] || { echo "Çıkış klasörü boş değil: $cikis"; exit 1; }
ad="bilgin-1.5-test-$(TZ=Europe/Istanbul date +%Y-%m-%d)"; k="$cikis/$ad"; w="$k/1-ftp-bilgin-klasorune"; mkdir -p "$w" "$k/2-veritabani" "$k/3-istege-bagli-uye-tasima"
git archive HEAD:uygulama | tar -x -C "$w"
cp sunucu/istemci.js "$w/istemci.js"
node sunucu/yama.js "$w"
sed -i "s/__SURUM__/k$(cat "$w"/*.js "$w"/index.html "$w"/stil.css | sha256sum | cut -c1-10)/" "$w/sw.js"
python3 arac/resim.py "$w" || true
node arac/paket.js "$w"
node sunucu/surum.js "$w"
cp -r sunucu/web/. "$w/"; node sunucu/konular/uret.js "$w"; mkdir -p "$w/api/veri/ek"; cp sunucu/veritabani/bilgin-kurulum.sql "$w/api/ic/kurulum.sql"
cp sunucu/web/api/veri/.htaccess "$w/api/veri/ek/.htaccess"
cp sunucu/veritabani/bilgin-kurulum.sql "$k/2-veritabani/"
cp sunucu/tasima/* "$k/3-istege-bagli-uye-tasima/"; cp sunucu/OKUBENI.txt "$k/OKUBENI.txt"
sed -i 's/$/\r/' "$k/OKUBENI.txt" "$k/3-istege-bagli-uye-tasima/OKU.txt"
node sunucu/yama.js denetle "$w"
find "$k" -type d -exec chmod 755 {} +; find "$k" -type f -exec chmod 644 {} +
(cd "$cikis" && zip -qr9 "$ad.zip" "$ad"); ls -l "$cikis/$ad.zip"
