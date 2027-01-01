#!/bin/sh
# Reklamsız derleme (Bilgin hep böyle derlenir; reklamlı Blog ve Forum: reklam/yap.sh).
# Chrome'dan bağımsız "Tek Bilgin" uygulamasını derler. Kullanım: sh yap.sh <anahtar.p12> <şifre dosyası> <çıkış.apk>
# Doğrudan forumu açan sürüm için başına UYGULAMA=forum, Bilgin için UYGULAMA=bilgin yazılır.
# Gereken: JDK ve ~/.cache/bilgin-android içinde android-15 (derleme araçları) ile sdk/platforms/android-36.
set -e; k="$(cd "$(dirname "$0")" && pwd)"; a="${ANDROID_ARAC:-$HOME/.cache/bilgin-android}"; t="$a/android-15"; j="$a/sdk/platforms/android-36/android.jar"; g="$(mktemp -d)"
cp -r "$k/res" "$g/res"; p=com.tkbilgin.uygulama; r=site/res; ad=Blog; adres=https://www.tkbilgin.com/
case "${UYGULAMA:-}" in
  forum) p=com.tkbilgin.forumuygulama; r=forum/res; ad=Forum; adres=https://www.tkbilgin.com/forum/;;
  bilgin) p=com.tkbilgin.bilginuygulama; r=app/src/main/res; ad=Bilgin; adres=https://bilgin.tkbilgin.com/;;
esac
for x in drawable mipmap; do mkdir -p "$g/res/$x-xxxhdpi"; cp "$k/../$r/$x-xxxhdpi/"* "$g/res/$x-xxxhdpi/"; done
sed -i "s#>Tek Bilgin<#>$ad<#; s#>https://www.tkbilgin.com/<#>$adres<#" "$g/res/values/degerler.xml"
"$t/aapt2" compile --dir "$g/res" -o "$g/res.zip"
"$t/aapt2" link -I "$j" --manifest "$k/AndroidManifest.xml" --min-sdk-version 23 --target-sdk-version 35 --version-code 10 --version-name 1.9 --rename-manifest-package $p --java "$g/r" -o "$g/ham.apk" "$g/res.zip"
mkdir "$g/sinif" "$g/dex"; javac -nowarn -Xlint:-options -encoding UTF-8 -source 8 -target 8 -bootclasspath "$j:$t/core-lambda-stubs.jar" -d "$g/sinif" "$k"/src/com/tkbilgin/uygulama/*.java "$k/reklamsiz/com/tkbilgin/uygulama/Reklam.java" "$g/r/com/tkbilgin/uygulama/R.java"
"$t/d8" --release --min-api 23 --lib "$j" --output "$g/dex" $(find "$g/sinif" -name '*.class')
(cd "$g/dex" && jar uf "$g/ham.apk" classes.dex 2>/dev/null || python3 -c "import zipfile,sys;zipfile.ZipFile(sys.argv[1],'a',8).write('classes.dex')" "$g/ham.apk")
"$t/zipalign" -f -P 16 4 "$g/ham.apk" "$g/hiz.apk"
"$t/apksigner" sign --ks "$1" --ks-pass "file:$2" --ks-key-alias bilgin --min-sdk-version 23 --out "$3" "$g/hiz.apk"; rm -f "$3.idsig"
"$t/apksigner" verify --min-sdk-version 23 "$3"; "$t/zipalign" -c -P 16 4 "$3"; "$t/aapt2" dump badging "$3" | grep -E "^package|launchable|^targetSdk|^application:"; ls -l "$3"
