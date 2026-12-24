# Saute-nuage

Un petit jeu de parapente dessiné au crayon : trouve les thermiques, remonte les pentes, enchaîne les figures et pose-toi avant l'orage.

**Jouer : https://pach.github.io/saute-nuage/** (téléphone à l'horizontale, installable, jouable sans connexion)

## Deux modes
- **Arcade** : l'orage te rattrape, chaque figure compte.
- **Au gré du vent** : ni orage ni score, le temps de voler.

## Dans ce dépôt
- `public/` : le jeu. JavaScript et WebGL, sans dépendance ni compilation.
- `atelier/` : dessine toutes les images. `python3 -I atelier/serveur.py`, puis http://localhost:8766/atelier.html?go
- `servir.py` : essai en local. `python3 -I servir.py`, puis http://localhost:8765
- Essais : `node --test atelier/` et `node atelier/essai-ramassage.mjs`. Dans chaque navigateur du Wi-Fi : `node atelier/essai-moteurs.mjs`, puis l'adresse affichée.
- `publier.sh` : met en ligne le contenu de `public/`.

Réglages de difficulté : `MODES` et `SOURCES` dans `public/jeu/monde.js`, `CRANS` dans `public/jeu/vol.js`. Voiles et sellettes : `public/jeu/ailes.js`. Couleurs, pilotes et bourse : `public/jeu/hangar.js` ; leurs dessins : `MODELES`, `SELLETTES` et `PILOTES` dans `atelier/moteur.js`. Essai sans WebGL : ajouter `?2d` à l'adresse.

## Un vol se rejoue à l'identique
La simulation (`calcul.js`, `outils.js`, `gabarit.js`, `ailes.js`, `monde.js`, `vol.js`) avance par pas de 1/60 s, sans calcul propre au navigateur ni hasard. Avec le numéro du monde, le couple voile-sellette et les gestes notés, `rejeu.js` refait donc exactement le même vol. `horloge.js` relie ces pas aux images de l'écran.

**Tout réglage du vol changé demande un nouveau `REGLES`** dans `rejeu.js`. `atelier/regles.json` garde des vols de référence : ensemble, ils montrent chaque figure, chaque ramassage, chaque incident et chaque fin de vol. Après une modification de ces fichiers, `node atelier/regles.mjs` les refait en une demi-minute, et refuse sans nouveau numéro. Si seule l’écriture du code a changé, ou un prix du hangar : `node atelier/regles.mjs --identique`.
