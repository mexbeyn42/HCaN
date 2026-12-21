#!/bin/sh
# uygulama/ klasörünün son commit'ini GitHub Pages dalına (gh-pages) gönderir.
set -e; cd "$(dirname "$0")/.."
git push origin "$(git subtree split -q --prefix uygulama HEAD):refs/heads/gh-pages"
