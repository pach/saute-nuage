#!/bin/sh
# Envoie le code, puis met en ligne le dossier public/ (branche gh-pages). À lancer après un commit.
# Chaque version porte son numéro dans le nom de ses fichiers de code : un téléphone ne peut pas mélanger deux versions.
# ./publier.sh essai DOSSIER : prépare le site dans DOSSIER (à créer, vide) sans rien envoyer.
set -e
cd "$(dirname "$0")"
[ -z "$(git status --porcelain)" ] || { echo "Il reste des changements à enregistrer (git commit)."; exit 1; }
n=$(git rev-parse --short HEAD)
if [ "$1" != essai ]; then # le serveur doit déjà connaître les règles de vol de cette version, sinon les vols seraient refusés
  regles=$(sed -n 's/^export const REGLES = \([0-9]*\);.*/\1/p' public/jeu/rejeu.js); serveur=$(sed -n "s/^const EN_LIGNE = '\(https:[^']*\)';.*/\1/p" public/jeu/enligne.js)
  [ -n "$regles" ] && [ -n "$serveur" ] || { echo "Règles ou adresse du serveur introuvables (rejeu.js, enligne.js)."; exit 1; }
  connues=$(curl -sS -m 20 -H 'Content-Type: application/json' -d '{"path":"etat:regles","args":{},"format":"json"}' "$serveur/api/query" | python3 -I -c 'import json, sys; print(*[int(n) for n in json.load(sys.stdin)["value"]])' 2>/dev/null) || connues=
  case " $connues " in *" $regles "*) ;; *) echo "Le serveur ne connaît pas les règles $regles. Mets d'abord le serveur à jour : cd serveur && npm run deployer"; exit 1;; esac
fi
if [ "$1" = essai ]; then t=$2; else t=$(mktemp -d); fi
git archive HEAD:public | tar -x -C "$t"
cp -R "$t/jeu" "$t/jeu-$n"; cp "$t/style.css" "$t/style-$n.css"; cp "$t/img/index.json" "$t/img/index-$n.json"
marquer() { sed -e "s/VERSION = 'dev'/VERSION = '$n'/" -e "s#img/index\.json#img/index-$n.json#g" -e "s#style\.css#style-$n.css#g" -e "s#jeu/main\.js#jeu-$n/main.js#g" -e "s#\`jeu/#\`jeu-$n/#g" "$1" > "$t/.tmp" && cat "$t/.tmp" > "$1" && rm "$t/.tmp"; }
marquer "$t/index.html"; marquer "$t/sw.js"; marquer "$t/jeu-$n/main.js"; marquer "$t/jeu/main.js"
for f in "$t/jeu-$n"/*.js "$t"/jeu/*.js "$t/sw.js"; do node --input-type=module --check < "$f" || { echo "Fichier abîmé par la préparation : $f. Rien n'a été envoyé."; exit 1; }; done
[ "$1" = essai ] && { echo "$n"; exit 0; }
git push origin main
parent=$(git rev-parse -q --verify refs/heads/gh-pages || true)
index=$(mktemp -u); export GIT_INDEX_FILE="$index"
depot=$(git rev-parse --absolute-git-dir); (cd "$t" && git --git-dir="$depot" --work-tree=. add -A -f .)
arbre=$(git write-tree); unset GIT_INDEX_FILE; rm -f "$index"
site=$(git commit-tree "$arbre" ${parent:+-p "$parent"} -m "Mise en ligne de $n")
git update-ref refs/heads/gh-pages "$site"
git push origin gh-pages
