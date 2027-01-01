#!/bin/sh
# Chrome tabanlı üç uygulamayı derler ve imzalar. Kullanım: sh yap.sh <anahtar.p12> <şifre dosyası> <çıkış klasörü>
# Gereken: JDK 17+, gradle 8.11+, ANDROID_HOME içinde platforms/android-36 ve build-tools. Yeni sürüm: build.gradle (versionCode, versionName).
set -e; k="$(cd "$(dirname "$0")" && pwd)"; t="$(ls -d "$ANDROID_HOME"/build-tools/* | tail -1)"; b="$k/build/bilgin-res"; mkdir -p "$b" "$3"
cp -r "$k/../app/src/main/res/drawable-xxxhdpi" "$k/../app/src/main/res/mipmap-xxxhdpi" "$b/"
gradle -q --no-daemon -p "$k" assembleRelease
for x in blog:TekBilgin forum:TekBilgin-Forum bilgin:Bilgin; do h="$(ls "$k/build/outputs/apk/${x%%:*}/release/"*-unsigned.apk)"; c="$3/${x#*:}.apk"
  "$t/zipalign" -f -P 16 4 "$h" "$c.ham"; "$t/apksigner" sign --ks "$1" --ks-pass "file:$2" --ks-key-alias bilgin --out "$c" "$c.ham"; rm -f "$c.ham" "$c.idsig"
  "$t/apksigner" verify "$c"; "$t/aapt2" dump badging "$c" | grep -E "^package|^application:|^targetSdk"; ls -l "$c" | cut -d' ' -f5-; done
