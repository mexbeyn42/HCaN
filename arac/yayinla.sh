#!/bin/sh
# uygulama/ klasörünün son commit'teki halini gh-pages dalında yayınlar. Kullanım: sh arac/yayinla.sh
# Yalnız hazırlayıp bakmak için: sh arac/yayinla.sh hazirla <boş klasör>
set -e; node "$(dirname "$0")/csp.js" denetle
cd "$(dirname "$0")/.."
# Konu eklenince: node arac/paylas.js
kl="${2:-$(mktemp -d)}"; mkdir -p "$kl"
git archive HEAD:uygulama | tar -x -C "$kl"
# sw.js'e sürüm yazılır: tarayıcı yeni yayını bu sayede fark eder.
sed -i.bak "s/__SURUM__/$(git rev-parse --short HEAD)/" "$kl/sw.js"; rm -f "$kl/sw.js.bak"
python3 arac/resim.py "$kl" || true
node arac/paket.js "$kl"
[ "$1" = hazirla ] && exit 0
git fetch -q --depth=5 origin gh-pages
# Eski index.html birkaç dakika daha tarayıcı önbelleğinde kalabilir: bir önceki yayının ve son 1 saattekilerin paketi de durur.
for c in $( (git rev-list -1 FETCH_HEAD; git rev-list -4 --since="1 hour ago" FETCH_HEAD) | sort -u); do
  p=$(git show "$c:index.html" | grep -o 'paket-[0-9a-f]*\.js' | head -1 || true)
  if [ -n "$p" ] && [ ! -f "$kl/$p" ]; then git show "$c:$p" > "$kl/$p"; fi
done
export GIT_INDEX_FILE="$(mktemp -u)"
gd="$(git rev-parse --absolute-git-dir)"
(cd "$kl" && git --git-dir="$gd" --work-tree=. add -A -f .)
agac=$(git write-tree); rm -f "$GIT_INDEX_FILE"; unset GIT_INDEX_FILE
c=$(git commit-tree "$agac" -p FETCH_HEAD -m "Yayın: $(git log -1 --format=%s)")
git push origin "$c:refs/heads/gh-pages"
rm -rf "$kl"
