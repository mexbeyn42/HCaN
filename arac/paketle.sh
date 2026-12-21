#!/bin/sh
# WordPress'e yüklenecek ZIP'i üretir.
set -e; cd "$(dirname "$0")/.."; rm -rf .paket tekbilgin-ders.zip; mkdir -p .paket/tekbilgin-ders
cp eklenti/* .paket/tekbilgin-ders/; cp -r uygulama .paket/tekbilgin-ders/
(cd .paket && zip -qr ../tekbilgin-ders.zip tekbilgin-ders); rm -rf .paket; ls -la tekbilgin-ders.zip
