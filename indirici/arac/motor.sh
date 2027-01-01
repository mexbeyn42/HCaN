#!/usr/bin/env bash
# Güncel yt-dlp'yi (YouTube çözücüsüyle) tek dosya yapıp uygulamaya gömer: res/raw/ytdlp
set -euo pipefail
cikis="$(cd "$(dirname "$0")/.." && pwd)/app/src/main/res/raw"
gec="$(mktemp -d)"; trap 'rm -rf "$gec"' EXIT
pip download -q --no-deps --only-binary :all: -d "$gec/w" yt-dlp
surum=$(unzip -p "$gec"/w/yt_dlp-*.whl '*/METADATA' | sed -n 's/^Requires-Dist: yt-dlp-ejs==\([0-9.]*\);.*default.*/\1/p')
pip download -q --no-deps --only-binary :all: -d "$gec/w" "yt-dlp-ejs==$surum"
for w in "$gec"/w/*.whl; do unzip -qo "$w" 'yt_dlp*' -x '*.dist-info/*' -d "$gec/k"; done
cp "$gec/k/yt_dlp/__main__.py" "$gec/k/__main__.py"
(cd "$gec/k" && zip -qr9 ../y.zip .)
mkdir -p "$cikis"
{ echo '#!/usr/bin/env python3'; cat "$gec/y.zip"; } > "$cikis/ytdlp"
echo "yt-dlp gömüldü: $(ls "$gec"/w | tr '\n' ' ')"
