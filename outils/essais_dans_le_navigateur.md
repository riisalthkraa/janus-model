# Essais sur catalogues externes (H5, H3)

Ces deux essais ont été calculés le 2026-12-12 dans Chrome, directement sur les sites des catalogues
(l'espace de travail de l'architecte n'a pas d'accès réseau à ces sites). Les résultats sont dans `js/sparc.js`.
Pour refaire le calcul : ouvrir la page indiquée, ouvrir la console (F12), coller le script.

## H5 — Courbes de rotation SPARC
Page : https://astroweb.cwru.edu/SPARC/  — fichier lu : `MassModels_Lelli2016c.mrt`.
Méthode : pour chaque galaxie d'au moins 5 points, V²_baryons = Vgaz|Vgaz| + 0,5·Vdisque² + 0,7·Vbulbe².
- baryons seuls : aucun paramètre ;
- cavité Janus : V² = V²_baryons + K·R², K ≥ 0 ajusté par galaxie (section dorée), puis K unique pour toutes ;
- relation d'accélération radiale observée (McGaugh 2016) : g = g_bar / (1 − exp(−√(g_bar/a0))), a0 = 1,2e-10 m/s², aucun paramètre.
χ² = Σ ((Vobs − Vmodèle)/erreur)², erreur plancher 1 km/s.

## H3 — Supernovae à travers les vides
Page : https://vizier.cfa.harvard.edu (catalogue J/ApJ/835/161, Mao et al. 2017, vides BOSS DR12) + fichier Pantheon+ sur GitHub.
Méthode : chaque vide est une sphère de rayon Reff ; pour chaque supernova (z > 0,2, à moins de 3° d'un vide du catalogue)
on somme la longueur de ligne de visée passée dans les vides, puis on ajuste une droite résidu de Hubble (par rapport à ΛCDM, Ωm = 0,333)
en fonction de cette longueur, pondérée par les erreurs.
Résultat : pente −0,0007 ± 0,0016 mag par 100 Mpc/h. Aucun effet détecté.
