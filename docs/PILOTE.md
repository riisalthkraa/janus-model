# PILOTE — Janus à l'épreuve

Mis à jour : 2026-12-12 (V7, par l'architecte).

## État
- V7 terminée : 4 essais (structures avec expansion, supernovae, DESI, galaxies SPARC), bilan, pesée de la masse négative, pistes.
- 31 tests de physique verts (`node tests/physique.test.js`). Vérifié dans Chrome, bureau et mobile, sans erreur console.
- RK a demandé le 2026-12-12 : pousser, remplacer l'ancien site, supprimer les anciennes versions.

## Prochaine action
- Aucune tâche en cours. Idées dans `IDEES.md` et « Ce qui resterait à faire » de `HYPOTHESES.md`.

## Décisions (datées)
- 2026-12-12 : abandon de la v5.1 (forces réglées à la main, libellés orientés). Raison : aucune formule publiée derrière, voir `AUDIT-ET-REFONTE-V6.md`.
- 2026-12-12 : aucune dépendance externe (plus de Three.js, MathJax, Google Fonts, polyfill.io). Polices auto-hébergées.
- 2026-12-12 : une seule langue (français). Les 4 langues de l'ancienne version PC ne sont pas reprises.
- 2026-12-12 : critère « terminé » = tests verts + JS identique à l'analyse Python de référence + pas d'erreur console + lisible sur mobile. Atteint.

- 2026-12-12 : dépôt renommé `janus-model` (minuscules). Adresse du site : https://riisalthkraa.github.io/janus-model/ . Fiche du Labo de RK Développement mise à jour.
- 2026-12-12 : V7 poussée sur `main`, ancienne version supprimée du PC.

## Garde-fous
- `js/sparc.js` contient des résultats calculés hors site (voir `outils/essais_dans_le_navigateur.md`) : ne pas modifier à la main.
- Ne jamais écrire un chiffre de résultat à la main dans le HTML : ils viennent de `js/data.js` (attributs `data-v`) ou du calcul en direct.
- Ne jamais ajouter de coefficient d'ajustement dans `js/cosmo.js` ou `js/nbody.js`. Toute formule doit avoir une référence publiée en commentaire.
- `js/data.js` est généré par `outils/export.py` : ne pas le modifier à la main.
- Garder `.well-known/` et `_config.yml` (vérification BREACHCUT).

## Idées (non décidées) → voir IDEES.md
