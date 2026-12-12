# Audit des anciennes versions et refonte v6

Date : 2026-12-12.

## Ce qui existait
- **Version PC** (dossier « Modèle Janus J-P Petit », déc. 2025) : site multi-pages, 4 langues, Three.js.
- **Version GitHub** (`main`, v5.1) : une page `index.html`, simulation 3D de galaxies.

## Constat
Aucune des deux ne calculait le modèle Janus.

| Problème | Où | Détail |
|---|---|---|
| Loi d'expansion inventée | PC, `Constants.js` `H_Janus` | `E² = |Ω+ (1+z)³ − 0,1·Ω−(1+z)³(1+0,5 ln(1+z))| + 0,7`, « +0,7 pour normalisation ». Aucune source. |
| Forces réglées à la main | GitHub, `computeJanusForces` | « pression différentielle », coefficients 0,05 / 0,1 / 0,6 / 2,0 choisis pour que ça tienne. |
| Modèle standard saboté | GitHub, `computeStandardForces` | terme « FAKE » ajouté puis libellé « ΛCDM + triche ». |
| Verdicts écrits d'avance | GitHub, interface | « Stable ✓ », « S'effondre », « Janus prédit exactement cela ! » affichés quel que soit le calcul. |
| Affirmation fausse | les deux | Janus ne prédit pas l'énergie noire évolutive vue par DESI ; rien de publié en ce sens. |
| Données inventées | PC, `supernovaeData` | 8 points « Pantheon+ » qui ne viennent pas du catalogue. |
| Dépendances fragiles | PC | `polyfill.io` (domaine compromis en 2024), MathJax, Google Fonts, Three.js par CDN. |

## Ce que fait la v6
- Loi d'expansion : solution exacte publiée (D'Agostini & Petit 2018), vérifiée contre une intégration numérique et contre l'âge publié (15,0 Ga).
- Données : Pantheon+ (1 580 SNe, covariance complète) et DESI DR2 (13 mesures, covariance), téléchargées depuis les dépôts publics.
- Simulation : équation de Poisson résolue par FFT, lois d'interaction Janus, aucun réglage. Impulsion conservée à 1e-9.
- Même traitement pour ΛCDM : un paramètre libre, mêmes paramètres de nuisance.

## Résultats (analyse complète, `outils/analyse_complete.py`)
| | Janus | ΛCDM |
|---|---|---|
| Supernovae, χ² (1 580 SNe) | 1432,8 (q0 = −0,021 ± 0,015) ; 1456,0 à q0 = −0,087 | 1386,4 (Ωm = 0,333 ± 0,018) |
| BAO DESI DR2, χ² (13 mesures) | 2317 à q0 = −0,087 ; 569 au mieux (q0 → 0) | 10,3 (Ωm = 0,297) |

Conséquence assumée : le site ne peut pas « prouver » Janus. Il montre honnêtement ce qui passe (structures, âge, supernovae de façon passable) et ce qui échoue (BAO).
