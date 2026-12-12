# Hypothèses de travail — pousser le modèle plus loin

Date : 2026-12-12. Statut : propositions de l'architecte, aucune n'est décidée. Choix de RK attendu (voir PILOTE.md).

## Déjà calculé le 2026-12-12 (script `outils/hypothese_deux_fluides.py`)

### R1. Ajouter la matière positive à la loi d'expansion ne suffit pas
Famille testée : E²(z) = Ω+ (1+z)³ − Ω− (1+z)^m + Ωk (1+z)², avec Ω+, Ω− ≥ 0 et m libre (façon dont la masse négative se dilue).
χ² total supernovae (34 groupes) + BAO DESI DR2 (13 mesures) :

| Modèle | χ² total |
|---|---|
| ΛCDM plat (Ωm = 0,301) | 56,6 |
| Janus publié (q0 libre) | 650 |
| Deux fluides, meilleur cas | 338 (Ω+ = 0,18 ; Ω− → 0) |

Lecture : les données poussent la composante négative à zéro. Tant que les deux populations se diluent comme de la poussière dans un univers homogène, aucune combinaison ne donne « ralentit puis accélère ». Il faut un ingrédient nouveau (voir H4).

### R2. La solution publiée ne contient pas les galaxies les plus lointaines
Dans a(u) = α² ch²(u), la taille minimale est atteinte en u = 0, donc le décalage maximal est z_max = −1/(2 q0).
- q0 = −0,087 → z_max = 5,7
- pour contenir une galaxie à z = 14,44 (MoM-z14, JWST 2025) il faut q0 > −0,035
- le meilleur ajustement supernovae (−0,021 ± 0,015) respecte cette borne ; la valeur publiée non.
Réserve : les auteurs raccordent cette solution à une ère antérieure ; à vérifier dans l'article avant de l'afficher sur le site.

## Hypothèses à tester (signatures propres à Janus)

### H1. Des vides plus répulsifs que le vide
Un vide ordinaire ne peut pas être « plus vide que vide » (contraste ≥ −1) : la vitesse de fuite des galaxies autour a un plafond calculable. Un amas de masse négative peut le dépasser.
Test : profils de vitesse autour des grands vides (Cosmicflows-4, distorsions DESI) comparés au plafond. Un seul dépassement net serait une signature ; aucun dépassement borne la masse négative par vide.

### H2. Lentilles divergentes
Une masse négative dévie la lumière vers l'extérieur. Calculer le cisaillement attendu autour d'un vide contenant un amas m−, comparer aux mesures publiées (DES, KiDS, Euclid). Donne une borne chiffrée sur la masse négative.

### H3. Supernovae vues à travers les vides
Si les vides contiennent de la masse négative, une supernova vue à travers beaucoup de vides doit paraître plus faible. Test : résidus Pantheon+ en fonction de la part de vide traversée (catalogues de vides SDSS/DESI). ΛCDM prédit un effet minuscule.

### H4. L'accélération comme effet de la séparation (pari théorique)
Idée : tant que m+ et m− sont mêlées, leurs effets se compensent et l'univers ralentit comme un univers de matière. Quand elles se séparent (formation des structures, z ≈ 1), nous ne mesurons plus l'expansion que depuis nos filaments, bordés de vides répulsifs : expansion apparente accélérée. La transition coïnciderait naturellement avec la formation des structures.
Test : simulation avec expansion, mesure de l'expansion effective vue depuis les régions m+, puis confrontation aux BAO. Spéculatif ; c'est la seule piste qui attaque l'échec DESI de front.

### H5. Courbes de rotation : la densité de masse négative est-elle universelle ?
Galaxie dans une cavité de m− : accélération supplémentaire g = (4πG/3)|ρ−| r. Ajuster les 175 galaxies du catalogue SPARC avec une seule valeur de ρ− pour toutes. Si chaque galaxie réclame sa valeur, l'explication tombe.

### H6. Le fond diffus
Calculer la taille angulaire de l'horizon sonore dans la géométrie de Janus (univers ouvert). Sans ce calcul, le modèle reste hors course face au test le plus précis.

## Ordre conseillé
1. H3 puis H1 : données publiques, calcul court, signature unique.
2. H5 : une semaine, verdict net.
3. H4 : le plus ambitieux, à lancer seulement si RK veut un vrai travail de recherche.
