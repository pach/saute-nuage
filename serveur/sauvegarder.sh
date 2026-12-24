#!/bin/sh
# Copie la base en ligne sur ce Mac, hors du dépôt public, puis compte les lignes de chaque table.
# À lancer avant chaque changement de structure ou de serveur. La copie contient les empreintes des clés : ne pas la partager.
set -e
cd "$(dirname "$0")"
dossier=/Users/pach/AndroidStudioProjects/JeuParapente/sauvegardes
mkdir -p "$dossier"; chmod 700 "$dossier"
f="$dossier/saute-nuage-$(date +%Y-%m-%d-%H%M%S).zip"
npx convex export --prod --path "$f"
[ -s "$f" ] || { echo "La copie n'a pas été écrite : $f"; exit 1; }
python3 -I - "$f" <<'P'
import sys, zipfile
z = zipfile.ZipFile(sys.argv[1]); mauvais = z.testzip()
if mauvais: sys.exit('Copie abîmée : ' + mauvais)
for n in sorted(z.namelist()):
    if n.endswith('/documents.jsonl') and not n.startswith('_'): print(n.split('/')[0], sum(1 for _ in z.open(n)), sep=' : ')
P
echo "$f"
