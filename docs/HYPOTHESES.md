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

### R3. H4 testée : la séparation ne crée pas l'accélération (limite newtonienne)
Script `outils/boule_3d_h4.c` : boule isolée 3D, 3 000 m+ et 3 000 m−, vitesses de Hubble initiales, sommation directe.
Comparaison du rayon médian des m+ entre une version lisse (sans grumeaux) et une version grumeleuse :
- μ = 0,5 : 3,00 contre 2,92 à t = 3 ; μ = 2 : 5,11 contre 5,35. Écart ≤ 5 %, aucun changement de régime.
- Découverte annexe : les deux populations n'ont pas la même expansion. Pour μ = 2, les m+ s'envolent (accélération) pendant que les m− calent puis se recontractent. Un facteur d'échelle commun n'est exact que pour μ = 1.
Conclusion : en gravité newtonienne, l'expansion moyenne ne dépend que de la densité nette. H4 ne peut survivre que par un effet proprement relativiste (couplage des deux métriques), hors de portée d'une simulation N-corps.

### R4. Simulation avec expansion depuis un état dense (dans le site)
Univers 2D cohérent : a'' = (μ − 1)/(2a). Résultat : avec μ > 1 la toile se forme tôt puis se fige (q ≈ −0,16 en fin de course) ; à μ = 1 expansion à vitesse constante et amas qui grossissent ; en gravité ordinaire, expansion ralentie.

## Hypothèses à tester (signatures propres à Janus)

### H1. Des vides plus répulsifs que le vide
Un vide ordinaire ne peut pas être « plus vide que vide » (contraste ≥ −1) : la vitesse de fuite des galaxies autour a un plafond calculable. Un amas de masse négative peut le dépasser.
Test : profils de vitesse autour des grands vides (Cosmicflows-4, distorsions DESI) comparés au plafond. Un seul dépassement net serait une signature ; aucun dépassement borne la masse négative par vide.

### H2. Lentilles divergentes
Une masse négative dévie la lumière vers l'extérieur. Calculer le cisaillement attendu autour d'un vide contenant un amas m−, comparer aux mesures publiées (DES, KiDS, Euclid). Donne une borne chiffrée sur la masse négative.

### H3. Supernovae vues à travers les vides
Si les vides contiennent de la masse négative, une supernova vue à travers beaucoup de vides doit paraître plus faible. Test : résidus Pantheon+ en fonction de la part de vide traversée (catalogues de vides SDSS/DESI). ΛCDM prédit un effet minuscule.

### H4. L'accélération comme effet de la séparation (pari théorique) — TESTÉE, voir R3 : non confirmée
Idée : tant que m+ et m− sont mêlées, leurs effets se compensent et l'univers ralentit comme un univers de matière. Quand elles se séparent (formation des structures, z ≈ 1), nous ne mesurons plus l'expansion que depuis nos filaments, bordés de vides répulsifs : expansion apparente accélérée. La transition coïnciderait naturellement avec la formation des structures.
Test : simulation avec expansion, mesure de l'expansion effective vue depuis les régions m+, puis confrontation aux BAO. Spéculatif ; c'est la seule piste qui attaque l'échec DESI de front.

### H5. Courbes de rotation : la densité de masse négative est-elle universelle ?
Galaxie dans une cavité de m− : accélération supplémentaire g = (4πG/3)|ρ−| r. Ajuster les 175 galaxies du catalogue SPARC avec une seule valeur de ρ− pour toutes. Si chaque galaxie réclame sa valeur, l'explication tombe.

### H6. Le fond diffus
Calculer la taille angulaire de l'horizon sonore dans la géométrie de Janus (univers ouvert). Sans ce calcul, le modèle reste hors course face au test le plus précis.

## Résultats du 2026-12-12 (suite) — tous dans le site, V7

### R5. H5 Courbes de rotation SPARC : échec
171 galaxies, 3 375 mesures. χ² total : matière visible 1 372 326 ; creux à densité unique 709 905 ; creux ajusté par galaxie 300 220 ; relation observée (aucun paramètre) 132 684.
Densité réclamée : médiane 36 000 ρ_crit (7 000 à 100 000), 7 fois plus dans les petites galaxies que dans les grandes, environ 160 000 fois la moyenne cosmique tirée de q0 publié.

### R6. H1 Vide local : à la limite
Tully (2008) : fuite à 260 km/s ; un vide totalement vide s'étend à 16 km/s/Mpc, il faut donc un diamètre d'au moins 45 Mpc, à peu près la taille estimée. Pas de dépassement du plafond. Non fait : profils de vitesse Cosmicflows-4 sur d'autres vides.

### R7. H2 Lentilles des vides : contraint
Amplitude observée / ΛCDM : 0,79 ± 0,12 (Kovács 2022), 1,03 ± 0,22 et 1,02 ± 0,17 (Demirbozan 2024). Janus, sans matière noire, doit donc loger dans les vides l'équivalent du déficit de matière noire (Ω− ≈ 0,25, ordre de grandeur).

### R8. H3 Supernovae à travers les vides : rien détecté
565 SNe Pantheon+ (z > 0,2) dans l'empreinte BOSS, 1 228 vides (Mao 2017). Pente −0,0007 ± 0,0016 mag par 100 Mpc/h. Test trop peu sensible pour trancher (effet attendu ΛCDM ≈ 0,002 mag).

### R9. Pesée de la masse négative : incohérence
Ω− réclamé : expansion publiée 0,22 ; supernovae 0,09 ; DESI ≤ 0,05 ; lentilles des vides ≈ 0,25 ; galaxies 36 000 (local). Point favorable : expansion publiée et lentilles s'accordent, près de la densité de matière noire du modèle standard.

### R10. Big Bang libre en 2D (dans le site, `js/bigbang.js`)
Amas isolé, même vitesse de Hubble initiale pour les deux populations, rien de prescrit ensuite. μ = 8 : m+ en coquille accélérée (q ≈ −0,27), m− groupée au centre (taille × 0,8). μ = 1 : cellules mêlées, les deux populations grandissent ensemble. Gravité ordinaire : toile, expansion ralentie (q ≈ +0,45). Confirme R3 en 2D : pas d'expansion commune dès que μ ≠ 1.

### H6 Fond diffus : non calculable avec la solution publiée (elle s'arrête à z_max, voir R2).

## Ce qui resterait à faire (non décidé)
- Cosmicflows-4 : profils de vitesse autour de plusieurs vides (H1 complet).
- Profil de masse négative autour d'une galaxie déduit d'une simulation 3D, puis re-test SPARC.
- Suivre les publications de l'équipe Janus sur l'ère primordiale (pour H6).
