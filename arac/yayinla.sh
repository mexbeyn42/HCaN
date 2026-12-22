#!/bin/sh
# uygulama/ klasörünün son commit'teki halini gh-pages dalında yayınlar. Kullanım: sh arac/yayinla.sh
set -e; node "$(dirname "$0")/csp.js" denetle
set -e; cd "$(dirname "$0")/.."
git fetch -q --depth=1 origin gh-pages
# Konu eklenince: node arac/paylas.js
# sw.js'e sürüm yazılır: tarayıcı yeni yayını bu sayede fark eder.
export GIT_INDEX_FILE="$(mktemp -u)"
git read-tree "HEAD:uygulama"
blob=$(git show HEAD:uygulama/sw.js | sed "s/__SURUM__/$(git rev-parse --short HEAD)/" | git hash-object -w --stdin)
git update-index --cacheinfo "100644,$blob,sw.js"
agac=$(git write-tree); rm -f "$GIT_INDEX_FILE"; unset GIT_INDEX_FILE
c=$(git commit-tree "$agac" -p FETCH_HEAD -m "Yayın: $(git log -1 --format=%s)")
git push origin "$c:refs/heads/gh-pages"
