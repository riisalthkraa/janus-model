# PILOTE — Janus à l'épreuve

Mis à jour : 2026-12-12 (refonte v6, par l'architecte).

## État
- Refonte v6 terminée sur la branche `refonte-v6` (non fusionnée, non poussée sur `main`).
- Le site en ligne (`main`, GitHub Pages) est toujours la v5.1.
- 31 tests de physique verts (`node tests/physique.test.js`). Vérifié dans Chrome, bureau et mobile, sans erreur console, 60 images/s.

## Prochaine action
1. RK relit le site en local (double-clic sur `index.html`) et valide le fond : le site ne « prouve » plus Janus, il le teste, et le verdict DESI est un échec.
2. Si validé : fusionner `refonte-v6` dans `main` et pousser (met le site en ligne).
3. Sinon : noter les corrections demandées ici, section « Décisions ».

## En attente de RK
- RK a demandé « tout » (2026-12-12). Fait : simulation avec expansion, R1 à R4, section « Pistes » du site. Pour H5, H3, H1 : RK doit déposer les catalogues dans `donnees/` (liste dans `HYPOTHESES.md`, section Suite).

## Décisions (datées)
- 2026-12-12 : abandon de la v5.1 (forces réglées à la main, libellés orientés). Raison : aucune formule publiée derrière, voir `AUDIT-ET-REFONTE-V6.md`.
- 2026-12-12 : aucune dépendance externe (plus de Three.js, MathJax, Google Fonts, polyfill.io). Polices auto-hébergées.
- 2026-12-12 : une seule langue (français). Les 4 langues de l'ancienne version PC ne sont pas reprises.
- 2026-12-12 : critère « terminé » = tests verts + JS identique à l'analyse Python de référence + pas d'erreur console + lisible sur mobile. Atteint.

## Garde-fous
- Ne jamais écrire un chiffre de résultat à la main dans le HTML : ils viennent de `js/data.js` (attributs `data-v`) ou du calcul en direct.
- Ne jamais ajouter de coefficient d'ajustement dans `js/cosmo.js` ou `js/nbody.js`. Toute formule doit avoir une référence publiée en commentaire.
- `js/data.js` est généré par `outils/export.py` : ne pas le modifier à la main.
- Garder `.well-known/` et `_config.yml` (vérification BREACHCUT).

## Idées (non décidées) → voir IDEES.md
