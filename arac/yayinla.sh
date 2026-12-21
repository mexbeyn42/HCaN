#!/bin/sh
# uygulama/ klasörünün son commit'teki halini gh-pages dalında yayınlar. Kullanım: sh arac/yayinla.sh
set -e; cd "$(dirname "$0")/.."
git fetch -q --depth=1 origin gh-pages
c=$(git commit-tree "HEAD:uygulama" -p FETCH_HEAD -m "Yayın: $(git log -1 --format=%s)")
git push origin "$c:refs/heads/gh-pages"
