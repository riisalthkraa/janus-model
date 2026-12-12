# Janus à l'épreuve

Site statique qui met le modèle cosmologique Janus (J.-P. Petit) à l'épreuve de calculs réels et de données publiques.

- **Essai 1** : simulation N-corps à deux populations (m+ / m−), méthode particule-grille, calculée dans le navigateur.
- **Essai 2** : loi d'expansion de Janus contre 1 580 supernovae Pantheon+.
- **Essai 3** : la même loi contre les 13 mesures BAO de DESI DR2.
- **Essai 4** : creux de masse négative contre 171 courbes de rotation (SPARC).
- **Bilan** : ce qui passe, ce qui échoue, ce qui n'est pas testé.

Ouvrir `index.html` (double-clic) ou servir le dossier : `python -m http.server`.
Tests : `node tests/physique.test.js` (31 tests).

Documentation : `docs/PILOTE.md` (état et prochaine étape), `docs/DOC-TECHNIQUE.md` (reprise), `docs/AUDIT-ET-REFONTE-V6.md` (pourquoi cette refonte), `docs/HYPOTHESES.md` (pistes et résultats).
