#!/bin/sh
# Envoie le code, puis met en ligne le dossier public/ (branche gh-pages). À lancer après un commit.
set -e
cd "$(dirname "$0")"
[ -z "$(git status --porcelain)" ] || { echo "Il reste des changements à enregistrer (git commit)."; exit 1; }
git push origin main
parent=$(git rev-parse -q --verify refs/heads/gh-pages || true)
site=$(git commit-tree "HEAD:public" ${parent:+-p "$parent"} -m "Mise en ligne de $(git rev-parse --short HEAD)")
git update-ref refs/heads/gh-pages "$site"
git push origin gh-pages
