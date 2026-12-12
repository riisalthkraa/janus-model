/* cosmo.js — lois d'expansion et tests statistiques.
 *
 * Toutes les distances sont sans dimension, en unités de c/H0.
 * Aucun coefficient d'ajustement caché : chaque fonction est une formule publiée.
 *
 * Janus : solution exacte « ère de matière » de Petit & D'Agostini,
 *   a(u) = α² ch²(u),  t(u) = (α²/c)(u + sh(2u)/2),  courbure k = −1,
 *   un seul paramètre libre q0 < 0 (q0 = −1 / (2 sh²u0)).
 *   Réf. : D'Agostini & Petit, Astrophys. Space Sci. 363:139 (2018).
 * ΛCDM plat : E²(z) = Ωm(1+z)³ + 1 − Ωm.
 */
(function (root) {
  'use strict';

  // ---------- Janus ----------
  // Distance de luminosité (formule de Mattig, éq. utilisée dans l'article de 2018).
  // Valable tant que 1 + 2·q0·z > 0.
  function janusDL(z, q0) {
    return z + z * z * (1 - q0) / (1 + q0 * z + Math.sqrt(1 + 2 * q0 * z));
  }
  function janusDM(z, q0) { return janusDL(z, q0) / (1 + z); }
  // Taux d'expansion H(z)/H0 : univers de Friedmann ouvert de densité effective négative Ωm = 2·q0.
  function janusE(z, q0) {
    var om = 2 * q0, x = 1 + z;
    return Math.sqrt(om * x * x * x + (1 - om) * x * x);
  }
  // Âge de l'univers × H0 (annexe B de l'article) : H0·t0 = th(u0)·(u0 + sh·ch)/ch².
  function janusH0t0(q0) {
    var sh = Math.sqrt(-1 / (2 * q0)), ch = Math.sqrt(1 + sh * sh), u0 = Math.log(sh + ch);
    return (sh / ch) * (u0 + sh * ch) / (ch * ch);
  }
  // Facteur d'échelle a/a0 en fonction de t/t0 (paramétrique, pour le tracé).
  function janusScale(q0, n) {
    var sh0 = Math.sqrt(-1 / (2 * q0)), u0 = Math.log(sh0 + Math.sqrt(1 + sh0 * sh0));
    var a0 = Math.pow(Math.cosh(u0), 2), t0 = u0 + Math.sinh(2 * u0) / 2, out = [];
    for (var i = 0; i <= n; i++) {
      var u = u0 * i / n;
      out.push([(u + Math.sinh(2 * u) / 2) / t0, Math.pow(Math.cosh(u), 2) / a0]);
    }
    return out;
  }

  // ---------- ΛCDM plat ----------
  function lcdmE(z, om) { var x = 1 + z; return Math.sqrt(om * x * x * x + 1 - om); }
  // Distance comobile par quadrature de Gauss-Legendre (16 points par tranche de Δz ≤ 0,25).
  var GX = [0.0950125098376374, 0.2816035507792589, 0.4580167776572274, 0.6178762444026438,
            0.7554044083550030, 0.8656312023878318, 0.9445750230732326, 0.9894009349916499];
  var GW = [0.1894506104550685, 0.1826034150449236, 0.1691565193950025, 0.1495959888165767,
            0.1246289712555339, 0.0951585116824928, 0.0622535239386479, 0.0271524594117541];
  function integrate(f, a, b) {
    var n = Math.max(1, Math.ceil((b - a) / 0.25)), h = (b - a) / n, s = 0;
    for (var i = 0; i < n; i++) {
      var m = a + (i + 0.5) * h, hh = h / 2;
      for (var k = 0; k < 8; k++) s += GW[k] * hh * (f(m - hh * GX[k]) + f(m + hh * GX[k]));
    }
    return s;
  }
  function lcdmDM(z, om) { return integrate(function (x) { return 1 / lcdmE(x, om); }, 0, z); }
  function lcdmDL(z, om) { return (1 + z) * lcdmDM(z, om); }
  // Âge × H0, forme fermée du modèle plat matière + Λ.
  function lcdmH0t0(om) { var l = 1 - om; return 2 / (3 * Math.sqrt(l)) * Math.asinh(Math.sqrt(l / om)); }

  // ---------- Références ----------
  // Univers vide (Milne) : sert de ligne de base pour tracer les écarts.
  function milneDL(z) { return (1 + z) * Math.sinh(Math.log(1 + z)); }

  // ---------- Statistique ----------
  // χ² d'un vecteur de résidus avec matrice de covariance inverse.
  function quad(r, icov) {
    var n = r.length, s = 0;
    for (var i = 0; i < n; i++) { var row = icov[i], t = 0; for (var j = 0; j < n; j++) t += row[j] * r[j]; s += r[i] * t; }
    return s;
  }
  // Supernovae : la luminosité absolue (et H0) est un décalage inconnu, ajusté analytiquement.
  // Retourne { chi2, offset }.
  function snChi2(sn, dLfun) {
    var n = sn.z.length, r = new Array(n), i, j, num = 0, den = 0;
    for (i = 0; i < n; i++) r[i] = sn.m[i] - 5 * Math.log10(dLfun(sn.z[i]));
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) { num += sn.icov[i][j] * r[j]; den += sn.icov[i][j]; }
    var a = num / den;
    for (i = 0; i < n; i++) r[i] -= a;
    return { chi2: quad(r, sn.icov), offset: a };
  }
  // BAO : la règle étalon r_d (et H0) est inconnue ; β = c/(H0·r_d) est ajusté analytiquement.
  // dM(z) et E(z) décrivent le modèle. Retourne { chi2, beta, model[] }.
  function baoShape(bao, dM, E) {
    return bao.z.map(function (z, i) {
      var dm = dM(z), dh = 1 / E(z);
      return bao.k[i] === 'DM' ? dm : bao.k[i] === 'DH' ? dh : Math.cbrt(z * dm * dm * dh);
    });
  }
  function baoChi2(bao, dM, E) {
    var t = baoShape(bao, dM, E), n = t.length, i, j, tv = 0, tt = 0;
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) { tv += t[i] * bao.icov[i][j] * bao.v[j]; tt += t[i] * bao.icov[i][j] * t[j]; }
    var beta = tv / tt, r = t.map(function (x, k) { return bao.v[k] - beta * x; });
    return { chi2: quad(r, bao.icov), beta: beta, model: t.map(function (x) { return beta * x; }) };
  }
  // Minimisation 1D par section dorée.
  function minimize(f, lo, hi) {
    var g = (Math.sqrt(5) - 1) / 2, c = hi - g * (hi - lo), d = lo + g * (hi - lo), fc = f(c), fd = f(d);
    for (var i = 0; i < 60; i++) {
      if (fc < fd) { hi = d; d = c; fd = fc; c = hi - g * (hi - lo); fc = f(c); }
      else { lo = c; c = d; fc = fd; d = lo + g * (hi - lo); fd = f(d); }
    }
    var x = (lo + hi) / 2; return { x: x, f: f(x) };
  }

  var api = {
    janusDL: janusDL, janusDM: janusDM, janusE: janusE, janusH0t0: janusH0t0, janusScale: janusScale,
    lcdmE: lcdmE, lcdmDM: lcdmDM, lcdmDL: lcdmDL, lcdmH0t0: lcdmH0t0, milneDL: milneDL,
    integrate: integrate, snChi2: snChi2, baoChi2: baoChi2, baoShape: baoShape, minimize: minimize,
    Q0_PUBLIE: -0.087, GYR_PAR_H0: 977.8 // 1/H0 en milliards d'années = 977,8 / H0[km/s/Mpc]
  };
  if (typeof module !== 'undefined') module.exports = api; else root.Cosmo = api;
})(this);
