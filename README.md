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
- Essais : `node --test atelier/`
- `publier.sh` : met en ligne le contenu de `public/`.

Réglages de difficulté : `MODES` et `SOURCES` dans `public/jeu/monde.js`, `CRANS` dans `public/jeu/vol.js`. Voiles, sellettes, couleurs, pilotes et prix : `public/jeu/hangar.js` ; leurs dessins : `MODELES`, `SELLETTES` et `PILOTES` dans `atelier/moteur.js`. Essai sans WebGL : ajouter `?2d` à l'adresse.
