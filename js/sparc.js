/* sparc.js — résultats des essais sur données externes (généré le 2026-12-12 par les scripts de outils/, exécutés dans le navigateur
   sur les sites des catalogues). Ne pas modifier à la main.
   SPARC : Lelli, McGaugh & Schombert 2016, table MassModels (astroweb.cwru.edu/SPARC). 171 galaxies d'au moins 5 points, 3 375 mesures.
   Rapports masse/lumière fixés : disque 0,5, bulbe 0,7. K = (4πG/3)·ρ− en (km/s/kpc)². */
var JANUS_EXT = {
  sparc: {
    ngal: 171, npts: 3375,
    K_med: 88.5, K_p10: 16.7, K_p90: 249.2, K_univ: 19.98,
    chi2: { bary: 1372326, cavite_indiv: 300220, cavite_univ: 709905, rar: 132684 },
    mieux_que_rar: 70, corr: { r: -0.562, pente: -0.652 },
    // médiane de K selon le rayon de la galaxie : [Rmin, Rmax (kpc), nombre, 16e centile, médiane, 84e centile]
    binsR: [[1, 5, 25, 81, 193, 394], [5, 10, 44, 79, 152, 243], [10, 20, 46, 46, 89, 140], [20, 40, 32, 27, 43, 99], [40, 90, 21, 15, 27, 42]],
    // NGC 3198 : un point sur trois de la courbe (R kpc, Vobs, erreur, Vgaz, Vdisque, Vbulbe en km/s) ; ajustement fait sur les 43 points
    ngc3198: { n: 43, K: 18.29, chi2: { bary: 31723, cavite: 10960, rar: 572 },
      pts: [[0.32,24.4,35.9,0,63.28,0],[1.28,58.5,15.4,0.35,82.7,0],[2.24,82,8.09,-0.47,87.04,0],[3.21,100,5.31,-1.14,93.81,0],[4.17,117,5.21,1.52,115.51,0],[5.15,132,4.34,6.02,129.4,0],[6.1,140,2.84,9.46,139.41,0],[7.06,146,1.57,12.87,140.94,0],[10.04,152,2,23.68,128.1,0],[14.05,157,2,34.48,118.12,0],[20.05,154,2,39.83,96.4,0],[26.1,149,2,43.71,82.67,0],[32.14,147,2,44.56,73.27,0],[38.19,149,2,46.75,66.59,0],[44.08,149,3,47.84,61.63,0]] }
  },
  // Supernovae Pantheon+ vues à travers les vides BOSS (Mao et al. 2017, 1 228 vides) : 565 SNe à z > 0,2 dans l'empreinte du relevé
  vides: { nvoids: 1228, nsn: 565, avec: 391, sans: 174, pente: -0.0007, err: 0.0016, moy_avec: [0.007, 0.011], moy_sans: [-0.014, 0.014] },
  RHO_PAR_K: 3.757e-24, RHO_CRIT: 9.20e-27 // kg/m³ par unité de K ; densité critique pour H0 = 70
};
if (typeof module !== 'undefined') module.exports = JANUS_EXT;
