# Saute-nuage

Un petit jeu de parapente dessiné au crayon : trouve les thermiques, remonte les pentes, enchaîne les figures et pose-toi avant l'orage.

**Jouer : https://pach.github.io/saute-nuage/** (téléphone à l'horizontale, installable, jouable sans connexion)

## Deux modes
- **Arcade** : l'orage te rattrape, chaque figure compte.
- **Au gré du vent** : ni orage ni score, le temps de voler.

## Dans ce dépôt
- `public/` : le jeu. JavaScript et WebGL, sans dépendance ni compilation.
- `atelier/` : dessine toutes les images. `python3 -I atelier/serveur.py`, puis http://localhost:8766/atelier.html?go (ou `?voiles` pour ne refaire que les voiles)
- `servir.py` : essai en local. `python3 -I servir.py`, puis http://localhost:8765
- Essais : `node --test atelier/` et `node atelier/essai-ramassage.mjs`. Dans chaque navigateur du Wi-Fi : `node atelier/essai-moteurs.mjs`, puis l'adresse affichée.
- `serveur/` : pseudos, vérification des vols et classements, avec Convex.
- `publier.sh` : met en ligne le contenu de `public/`.

Réglages de difficulté : `MODES` et `SOURCES` dans `public/jeu/monde.js`, `CRANS` dans `public/jeu/vol.js`. Voiles et sellettes : `public/jeu/ailes.js`. Couleurs, pilotes et bourse : `public/jeu/hangar.js` ; leurs dessins : `MODELES`, `SELLETTES` et `PILOTES` dans `atelier/moteur.js`. Essai sans WebGL : ajouter `?2d` à l'adresse.

## Un vol se rejoue à l'identique
La simulation (`calcul.js`, `outils.js`, `gabarit.js`, `ailes.js`, `monde.js`, `vol.js`) avance par pas de 1/60 s, sans calcul propre au navigateur ni hasard. Avec le numéro du monde, le couple voile-sellette et les gestes notés, `rejeu.js` refait donc exactement le même vol. `horloge.js` relie ces pas aux images de l'écran.

**Tout réglage du vol changé demande un nouveau `REGLES`** dans `rejeu.js`. `atelier/regles.json` garde des vols de référence : ensemble, ils montrent chaque figure, chaque ramassage, chaque incident et chaque fin de vol. Après une modification de ces fichiers, `node atelier/regles.mjs` les refait en une demi-minute, et refuse sans nouveau numéro. Si seule l’écriture du code a changé, ou un prix du hangar : `node atelier/regles.mjs --identique`.

## Le serveur des scores
`public/jeu/enligne.js` est le seul fichier du jeu qui parle au serveur. Sans réseau, le jeu marche pareil et les vols attendent. Le serveur refait chaque vol avec sa propre copie de la simulation (`serveur/convex/regles/`, écrite par `npm run copier`) : seul son résultat compte.

Dans `serveur/`, après `npm install` : `npx convex dev` pour l'essai, `npm run essais` pour les tests.

**Mettre en ligne, toujours dans cet ordre :**
1. `serveur/sauvegarder.sh` : copie la base sur le Mac, hors du dépôt.
2. `cd serveur && npm run deployer` : essais, puis serveur.
3. `./publier.sh` : le site. Il s'arrête si le serveur ne connaît pas les règles de vol du jeu.

**Modérer :** dans le tableau de bord Convex, base de production, Functions, puis Run function. `moderation:masquerJoueur` cache un joueur et tous ses résultats ; `moderation:masquerScore` cache un seul vol. `masque: false` les remet. Les mots interdits dans les pseudos sont dans la variable `MOTS_INTERDITS` du serveur, jamais dans ce dépôt.

**Quotas :** à relire de temps en temps dans le tableau de bord (Usage). Le premier atteint devrait être celui des lectures et écritures de la base.

## Proposer une modification
Les idées et corrections sont les bienvenues. Duplique le dépôt sur GitHub (« fork »), fais ta modification, lance les essais, puis ouvre une « pull request ». Pour un gros changement, ouvre d'abord une « issue » pour en parler. En proposant une modification, tu acceptes les conditions de la partie « Contributions » de la [licence](LICENSE.md).

## Licence
Copyright 2026 pach. Le code, les images et les textes sont sous licence [PolyForm Strict 1.0.0, avec une autorisation pour les contributions](LICENSE.md). Le code source est disponible, mais ce n'est pas une licence open source.

- **Permis :** jouer, lire le code, le modifier pour proposer un changement au projet.
- **Interdit sans autorisation écrite :** tout usage commercial, toute redistribution du jeu ou d'une version modifiée, toute réutilisation dans un autre projet.

Ce résumé ne remplace pas la licence. Pour demander une autorisation, ouvre une [issue](https://github.com/pach/saute-nuage/issues).
