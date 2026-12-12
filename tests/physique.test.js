/* Tests de la physique — lancer :  node tests/physique.test.js
 * Chaque test compare le code du site à une valeur indépendante (formule fermée, intégration numérique, valeur publiée). */
var C = require('../js/cosmo.js'), D = require('../js/data.js'), NB = require('../js/nbody.js');
var ok = 0, ko = 0;
function near(name, got, want, tol) { var pass = Math.abs(got - want) <= tol; (pass ? ok++ : ko++); console.log((pass ? 'ok   ' : 'ÉCHEC') + '  ' + name + '  obtenu ' + (+got.toPrecision(6)) + '  attendu ' + want + ' ± ' + tol); }

// 1. Janus : la formule fermée de la distance = intégration numérique de l'univers ouvert à densité négative
[0.1, 1, 2.3].forEach(function (z) {
  var q = -0.087, ok_ = 1 - 2 * q, I = C.integrate(function (x) { return 1 / C.janusE(x, q); }, 0, z);
  near('Janus dM(z=' + z + ') formule = intégrale', C.janusDM(z, q), Math.sinh(Math.sqrt(ok_) * I) / Math.sqrt(ok_), 1e-9);
});
// 2. q0 retrouvé par dérivation numérique de E(z) : q0 = dE/dz(0) − 1
near('Janus q0 = E\'(0) − 1', (C.janusE(1e-6, -0.087) - 1) / 1e-6 - 1, -0.087, 1e-5);
// 3. Âge publié : T0 = 1,07/H0 = 15,0 Ga (D'Agostini & Petit 2018, éq. 8, H0 = 70)
near('Janus H0·t0 (publié 1,07)', C.janusH0t0(-0.087), 1.07, 0.005);
near('Janus âge à H0=70 (publié 15,0 Ga)', C.janusH0t0(-0.087) * C.GYR_PAR_H0 / 70, 15.0, 0.05);
// 4. ΛCDM : âge Planck 13,8 Ga à H0 = 67,4, Ωm = 0,315
near('ΛCDM âge (Planck 13,8 Ga)', C.lcdmH0t0(0.315) * C.GYR_PAR_H0 / 67.4, 13.8, 0.05);
// 5. ΛCDM : distance comobile à Ωm→1 = 2(1 − 1/√(1+z))
near('Matière seule dM(z=1)', C.lcdmDM(1, 0.999999), 2 * (1 - 1 / Math.SQRT2), 1e-5);
// 6. Supernovae groupées : on doit retrouver les valeurs de l'analyse de référence (Python, scipy)
var snJ = C.minimize(function (q) { return C.snChi2(D.sn, function (z) { return C.janusDL(z, q); }).chi2; }, -0.2, -0.002);
var snL = C.minimize(function (o) { return C.snChi2(D.sn, function (z) { return C.lcdmDL(z, o); }).chi2; }, 0.1, 0.6);
near('SN groupées : q0 Janus', snJ.x, D.ref.sn_bin.janus.q0, 2e-3); near('SN groupées : χ² Janus', snJ.f, D.ref.sn_bin.janus.chi2, 0.05);
near('SN groupées : Ωm ΛCDM', snL.x, D.ref.sn_bin.lcdm.om, 2e-3);   near('SN groupées : χ² ΛCDM', snL.f, D.ref.sn_bin.lcdm.chi2, 0.05);
near('SN complètes : Ωm = valeur publiée Pantheon+ (0,334 ± 0,018)', D.ref.sn_full.lcdm.om, 0.334, 0.005);
// 7. BAO DESI DR2
var bJ = C.baoChi2(D.bao, function (z) { return C.janusDM(z, -0.087); }, function (z) { return C.janusE(z, -0.087); });
var bL = C.minimize(function (o) { return C.baoChi2(D.bao, function (z) { return C.lcdmDM(z, o); }, function (z) { return C.lcdmE(z, o); }).chi2; }, 0.1, 0.6);
near('BAO : χ² Janus à q0 publié', bJ.chi2, D.ref.bao.janus_paper.chi2, 0.5);
near('BAO : Ωm ΛCDM (DESI publie 0,297 ± 0,009)', bL.x, 0.297, 0.003); near('BAO : χ² ΛCDM', bL.f, D.ref.bao.lcdm.chi2, 0.05);
// 8. FFT : aller-retour
(function () { var n = 64, f = NB.makeFFT(n), re = new Float64Array(n), im = new Float64Array(n), o = [], e = 0, i;
  for (i = 0; i < n; i++) { re[i] = Math.sin(i * 0.7) + i % 5; o.push(re[i]); } f(re, im, 0, 1, false); f(re, im, 0, 1, true);
  for (i = 0; i < n; i++) e = Math.max(e, Math.abs(re[i] / n - o[i])); near('FFT aller-retour', e, 0, 1e-10); })();
// 9. Simulation : action = réaction (impulsion conservée), séparation des populations, signe des forces
(function () { var s = new NB.NBody({ grid: 64, side: 64, mu: 8, mode: 'janus', seed: 5 }), m0 = s.measure(), i; for (i = 0; i < 200; i++) s.step(); var m = s.measure();
  near('Simulation : impulsion totale ≈ 0', m.impulsion, 0, 1e-6);
  near('Simulation : recouvrement initial élevé', m0.melange, 0.75, 0.25);
  console.log((m.melange < 0.25 ? (ok++, 'ok   ') : (ko++, 'ÉCHEC')) + '  Simulation : les populations se séparent (recouvrement final ' + m.melange.toFixed(3) + ' < 0,25)'); })();
(function () { // deux amas : + près d'un amas + doit s'en approcher, − doit s'en éloigner
  var s = new NB.NBody({ grid: 64, side: 8, mu: 1, mode: 'janus', seed: 1 }), i;
  for (i = 0; i < 64; i++) { s.x[i] = 0.5 + (i % 8 - 3.5) * 0.004; s.y[i] = 0.5 + ((i / 8 | 0) - 3.5) * 0.004; } // amas m+ au centre
  for (i = 64; i < 128; i++) { s.x[i] = 0.9; s.y[i] = 0.1 + (i - 64) * 0.001; }                                  // m− au loin
  s.x[0] = 0.62; s.y[0] = 0.5; s.x[64] = 0.38; s.y[64] = 0.5; s.vx.fill(0); s.vy.fill(0); s.field(); s.step();
  console.log((s.vx[0] < 0 ? (ok++, 'ok   ') : (ko++, 'ÉCHEC')) + '  Signe : m+ attirée par un amas m+');
  console.log((s.vx[64] < 0 ? (ok++, 'ok   ') : (ko++, 'ÉCHEC')) + '  Signe : m− repoussée par un amas m+'); })();
// 10. Expansion : la loi de Friedmann 2D  a'² − (μ−1)·ln a  doit rester constante ; l'impulsion aussi
[['janus', 8], ['janus', 1], ['newton', 0]].forEach(function (c) {
  var s = new NB.NBody({ grid: 64, side: 64, mu: c[1], mode: c[0], seed: 2, expansion: true, ai: 0.05, vi2: 0.5 + Math.max(0, 1 - c[1]) * Math.log(20) });
  var e0 = s.ad * s.ad - (s.mu - 1) * Math.log(s.a); while (s.a < 1) s.step();
  near('Expansion ' + c[0] + ' μ=' + c[1] + ' : intégrale de Friedmann conservée', s.ad * s.ad - (s.mu - 1) * Math.log(s.a), e0, 0.02 * (Math.abs(e0) + 1));
  near('Expansion ' + c[0] + ' μ=' + c[1] + ' : impulsion ≈ 0', s.measure().impulsion, 0, 1e-6);
  var q = s.measure().q; console.log(((c[1] > 1 ? q < 0 : c[1] === 1 ? q === 0 : q > 0) ? (ok++, 'ok   ') : (ko++, 'ÉCHEC')) + '  Expansion ' + c[0] + ' μ=' + c[1] + ' : signe de q correct (' + q.toFixed(2) + ')');
});
// 11. Big Bang libre : champ du système isolé = formule exacte du disque uniforme, a_r = −(1 − μ)·r/(2π)
var BB = require('../js/bigbang.js').BigBang;
[['newton', 0], ['janus', 8]].forEach(function (c) {
  var s = new BB({ side: 128, mu: c[1], mode: c[0], seed: 4 }), sum = 0, n = 0, i;
  for (i = 0; i < s.np; i += 7) { var r = Math.hypot(s.x[i], s.y[i]); if (r < 0.3 || r > 0.7) continue; var a = s.accel(i); sum += (a[0] * s.x[i] + a[1] * s.y[i]) / (r * r); n++; }
  var want = -(1 - c[1]) / (2 * Math.PI); near('Big Bang ' + c[0] + ' μ=' + c[1] + ' : gravité initiale', sum / n, want, 0.1 * Math.abs(want));
});
(function () { var s = new BB({ side: 96, mu: 8, mode: 'janus', seed: 3 }); while (!s.finished()) s.step(); var m = s.measure();
  near('Big Bang μ=8 : impulsion conservée', m.impulsion, 0, 1e-6);
  console.log((m.qP < 0 ? (ok++, 'ok   ') : (ko++, 'ÉCHEC')) + '  Big Bang μ=8 : la matière positive accélère (q = ' + m.qP.toFixed(2) + ')');
  console.log((m.sizeN < 2 ? (ok++, 'ok   ') : (ko++, 'ÉCHEC')) + '  Big Bang μ=8 : la masse négative reste groupée (× ' + m.sizeN.toFixed(2) + ')'); })();
(function () { var s = new BB({ side: 96, mu: 0, mode: 'newton', seed: 3 }); while (!s.finished()) s.step(); var m = s.measure();
  console.log((m.qP > 0 ? (ok++, 'ok   ') : (ko++, 'ÉCHEC')) + '  Big Bang gravité ordinaire : l\'expansion ralentit (q = ' + m.qP.toFixed(2) + ')'); })();
console.log('\n' + ok + ' tests réussis, ' + ko + ' en échec'); process.exit(ko ? 1 : 0);
