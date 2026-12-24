#!/bin/sh
# AdMob'lu Blog ve Forum uygulamasını derler. Kullanım: sh yap.sh blog|forum <anahtar.p12> <şifre dosyası> <çıkış.apk>
# Önce admob.properties doldurulur. Yalnız denemek için: gradle -p . assembleBlogDeneme (ayrı uygulama olarak kurulur, deneme reklamı gösterir).
# Gereken: JDK 17+, gradle 8.11+, ANDROID_HOME içinde platforms/android-36 ve build-tools.
set -e; k="$(cd "$(dirname "$0")" && pwd)"; u="$1"; t="$(ls -d "$ANDROID_HOME"/build-tools/* | tail -1)"
case "$u" in blog) U=Blog;; forum) U=Forum;; *) echo "blog ya da forum yaz (Bilgin reklamsızdır: ../yap.sh)"; exit 1;; esac
gradle -q --no-daemon -p "$k" "assemble${U}Release"; h="$k/build/outputs/apk/$u/release/reklam-$u-release-unsigned.apk"
[ -f "$h" ] || h="$(ls "$k/build/outputs/apk/$u/release/"*-unsigned.apk)"
"$t/zipalign" -f -P 16 4 "$h" "$4.ham"; "$t/apksigner" sign --ks "$2" --ks-pass "file:$3" --ks-key-alias bilgin --out "$4" "$4.ham"; rm -f "$4.ham" "$4.idsig"
"$t/apksigner" verify "$4"; "$t/aapt2" dump badging "$4" | grep -E "^package|^application:|^targetSdk"
