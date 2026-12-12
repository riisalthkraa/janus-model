# Documentation technique de reprise

## Installation
Aucune. Site 100 % statique, sans compilation ni dépendance. Ouvrir `index.html` ou servir le dossier.
Hébergement : GitHub Pages sur la branche `main` du dépôt `riisalthkraa/janus-model`.

## Architecture
```
index.html            page unique (contenu en français)
css/site.css          styles ; couleurs et polices en variables en tête de fichier
fonts/                Bricolage Grotesque + IBM Plex Sans (licence OFL, fichiers de licence joints)
js/data.js            données réelles + résultats de référence (GÉNÉRÉ, ne pas éditer)
js/sparc.js           résultats des essais sur catalogues externes (SPARC, vides BOSS) (GÉNÉRÉ)
js/cosmo.js           lois d'expansion Janus et ΛCDM, χ² supernovae et BAO, minimisation
js/nbody.js           simulation particule-grille à deux populations + FFT + mesures + rendu
js/bigbang.js         « Big Bang » libre : système isolé, positions et vitesses physiques, aucune expansion prescrite
js/charts.js          traceur de graphiques sur canvas
js/app.js             interface : curseurs, graphiques, boucles de simulation
tests/physique.test.js  37 tests (node, sans dépendance)
outils/analyse_complete.py  analyse de référence sur les 1 580 SNe (covariance complète) + BAO
outils/essais_dans_le_navigateur.md  méthode des essais SPARC et vides (calculés dans Chrome)
outils/hypothese_deux_fluides.py, outils/boule_3d_h4.c  pistes explorées
outils/export.py      regroupe les SNe en 34 intervalles, projette la covariance, écrit js/data.js
docs/                 cette documentation
```

## Régénérer les données
Nécessite Python 3 avec numpy, scipy, pandas. Télécharger dans un dossier `data/` :
- `Pantheon+SH0ES.dat` et `Pantheon+SH0ES_STAT+SYS.cov` (github.com/PantheonPlusSH0ES/DataRelease, dossier `4_DISTANCES_AND_COVAR`) → renommer `pantheon.dat` et `pcov.dat` ;
- `desi_gaussian_bao_ALL_GCcomb_mean.txt` et `..._cov.txt` (github.com/CobayaSampler/bao_data, dossier `desi_bao_dr2`) → préfixer `dr2_`.

Adapter la variable `D` en tête des deux scripts, puis : `python outils/analyse_complete.py` (écrit `fit.json`), `python outils/export.py` (écrit `data.js`), copier `data.js` dans `js/`, relancer les tests.

## Clés / configuration
Aucune clé, aucun service externe, aucun cookie, aucune collecte.

## Exploitation
- Avant toute mise en ligne : `node tests/physique.test.js` doit afficher 0 échec.
- `window.__janus` expose les deux simulations et l'état des curseurs pour le débogage.
- Performances : un pas de simulation ≈ 4 ms (grille 128², 32 768 particules). Les simulations s'arrêtent hors écran et onglet masqué.
- Accessibilité : `prefers-reduced-motion` respecté (pas de lecture automatique).
