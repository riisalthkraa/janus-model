/* app.js — branche l'interface sur les calculs (cosmo.js, nbody.js) et les données (data.js). */
(function () {
  'use strict';
  var D = JANUS_DATA, C = Cosmo, $ = function (id) { return document.getElementById(id); };
  var JANUS = '#2F5FE0', LCDM = '#121A33', EDS = '#9AA3B5', DATA = '#D98A00';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fr = function (v, d) { return v.toFixed(d).replace('.', ',').replace('-', '−').replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };

  // ───────── Nombres issus de l'analyse complète (data.js), jamais recopiés à la main ─────────
  var ref = D.ref; ref.dsn = ref.sn_full.janus.chi2 - ref.sn_full.lcdm.chi2;
  document.querySelectorAll('[data-v]').forEach(function (el) {
    var v = el.getAttribute('data-v').split('.').reduce(function (o, k) { return o[k]; }, ref);
    el.textContent = fr(v, +el.getAttribute('data-d'));
  });

  // ───────── État partagé : un seul q0 et un seul Ωm pour toute la page ─────────
  var state = { q0: C.Q0_PUBLIE, om: 0.315 };
  var snJ = function (q) { return C.snChi2(D.sn, function (z) { return C.janusDL(z, q); }); };
  var snL = function (o) { return C.snChi2(D.sn, function (z) { return C.lcdmDL(z, o); }); };
  var snE = C.snChi2(D.sn, function (z) { return C.lcdmDL(z, 0.99999); });
  var baoJ = function (q) { return C.baoChi2(D.bao, function (z) { return C.janusDM(z, q); }, function (z) { return C.janusE(z, q); }); };
  var baoL = function (o) { return C.baoChi2(D.bao, function (z) { return C.lcdmDM(z, o); }, function (z) { return C.lcdmE(z, o); }); };
  var best = {
    q0sn: C.minimize(function (q) { return snJ(q).chi2; }, -0.2, -0.002).x,
    omsn: C.minimize(function (o) { return snL(o).chi2; }, 0.1, 0.6).x,
    q0bao: C.minimize(function (q) { return baoJ(q).chi2; }, -0.2, -0.002).x,
    ombao: C.minimize(function (o) { return baoL(o).chi2; }, 0.1, 0.6).x,
    q0pub: C.Q0_PUBLIE, omplanck: 0.315
  };
  var offRef = snL(best.omsn).offset; // les points sont placés une fois pour toutes ; chaque courbe garde son propre décalage ajusté

  // ───────── Graphique : taille de l'univers ─────────
  var chScale = new Chart($('chartScale'), { xmin: 0, xmax: 16, ymin: 0, ymax: 1.08, xticks: [0, 4, 8, 12, 16], yticks: [0, 0.25, 0.5, 0.75, 1], ydec: 2,
    xlabel: 'temps depuis le Big Bang (milliards d\'années)', ylabel: 'taille de l\'univers', ratio: 0.72, ratioNarrow: 0.85 });
  function drawScale() {
    var H0 = 70, tJ = C.janusH0t0(C.Q0_PUBLIE) * C.GYR_PAR_H0 / H0, om = 0.315, tL = C.lcdmH0t0(om) * C.GYR_PAR_H0 / H0, pts = [], i;
    var k = 1.5 * Math.sqrt(1 - om) * H0 / C.GYR_PAR_H0, amp = Math.pow(om / (1 - om), 1 / 3);
    for (i = 0; i <= 100; i++) { var t = tL * i / 100; pts.push([t, amp * Math.pow(Math.sinh(k * t), 2 / 3)]); }
    chScale.begin();
    chScale.line(pts, LCDM, 2.5);
    chScale.line(C.janusScale(C.Q0_PUBLIE, 100).map(function (p) { return [p[0] * tJ, p[1]]; }), JANUS, 2.5);
    chScale.dot(tL, 1, LCDM, 4.5, true); chScale.dot(tJ, 1, JANUS, 4.5, true);
    chScale.end();
    $('ageJ').textContent = fr(tJ, 1) + ' milliards d\'années'; $('ageL').textContent = fr(tL, 1);
  }

  // ───────── Graphique : supernovae ─────────
  var chSN = new Chart($('chartSN'), { xlog: true, xmin: 0.0095, xmax: 2.5, ymin: -0.5, ymax: 0.45, xticks: [0.01, 0.03, 0.1, 0.3, 1, 2], yticks: [-0.4, -0.2, 0, 0.2, 0.4], ydec: 1,
    xlabel: 'décalage vers le rouge z (plus loin, plus tôt →)', ylabel: 'écart d\'éclat (magnitudes)', ratio: 0.6, ratioNarrow: 0.9 });
  var zs = []; (function () { for (var i = 0; i <= 120; i++) zs.push(0.0095 * Math.pow(2.5 / 0.0095, i / 120)); })();
  function curve(dL, off) { return zs.map(function (z) { return [z, 5 * Math.log10(dL(z) / C.milneDL(z)) + off - offRef]; }); }
  function drawSN() {
    var j = snJ(state.q0), l = snL(state.om);
    chSN.begin();
    chSN.line([[0.0095, 0], [2.5, 0]], '#8892A6', 1, [4, 4]);
    chSN.line(curve(function (z) { return C.lcdmDL(z, 0.99999); }, snE.offset), EDS, 2);
    chSN.line(curve(function (z) { return C.lcdmDL(z, state.om); }, l.offset), LCDM, 2.5);
    chSN.line(curve(function (z) { return C.janusDL(z, state.q0); }, j.offset), JANUS, 2.5);
    D.sn.z.forEach(function (z, i) { chSN.errbar(z, D.sn.m[i] - offRef - 5 * Math.log10(C.milneDL(z)), D.sn.err[i], DATA); });
    chSN.end();
    $('snJ').textContent = fr(j.chi2, 1); $('snL').textContent = fr(l.chi2, 1); $('snE').textContent = fr(snE.chi2, 1);
  }

  // ───────── Graphique : BAO ─────────
  var YM = 12;
  var chBAO = new Chart($('chartBAO'), { xmin: -0.6, xmax: 12.6, ymin: -YM, ymax: YM, yticks: [-10, -5, 0, 5, 10], mb: 54,
    ylabel: 'écart modèle − mesure (barres d\'erreur)', ratio: 0.6, ratioNarrow: 0.95 });
  function drawBAO() {
    var j = baoJ(state.q0), l = baoL(state.om), g, i;
    chBAO.begin(); g = chBAO.g;
    chBAO.band(-2, 2, '#DCEBE3');
    chBAO.line([[-0.6, 0], [12.6, 0]], '#8892A6', 1);
    [[l, LCDM, -0.14], [j, JANUS, 0.14]].forEach(function (s) {
      for (i = 0; i < 13; i++) {
        var pull = (s[0].model[i] - D.bao.v[i]) / D.bao.err[i], x = i + s[2];
        if (Math.abs(pull) <= YM) chBAO.dot(x, pull, s[1], 5);
        else { // hors cadre : triangle + valeur
          var up = pull > 0, X = chBAO.x(x), Y = chBAO.y(up ? YM : -YM) + (up ? 4 : -4);
          g.fillStyle = s[1]; g.beginPath(); g.moveTo(X, Y); g.lineTo(X - 6, Y + (up ? 11 : -11)); g.lineTo(X + 6, Y + (up ? 11 : -11)); g.fill();
          g.textAlign = 'center'; g.textBaseline = up ? 'top' : 'bottom'; g.font = '600 12px "IBM Plex Sans", sans-serif';
          g.fillText(fr(pull, 0), X, Y + (up ? 14 : -14)); g.font = '13px "IBM Plex Sans", sans-serif';
        }
      }
    });
    chBAO.end();
    // étiquettes des colonnes : type de mesure puis z
    g.textAlign = 'center'; g.textBaseline = 'top';
    var narrow = chBAO.w < 520;
    for (i = 0; i < 13; i++) {
      var X2 = chBAO.x(i), yb = chBAO.h - chBAO.m.b + 8, k = D.bao.k[i];
      g.fillStyle = '#121A33'; g.font = (narrow ? '11px' : '13px') + ' "IBM Plex Sans", sans-serif'; g.fillText('D', X2 - 3, yb);
      g.font = (narrow ? '8px' : '10px') + ' "IBM Plex Sans", sans-serif'; g.fillText(k[1], X2 + 5, yb + 6);
      g.fillStyle = '#5B6478'; g.font = (narrow ? '10px' : '12px') + ' "IBM Plex Sans", sans-serif';
      if (!narrow || i % 2 === 0) g.fillText('z ' + fr(D.bao.z[i], 2), X2, yb + 20);
    }
    $('baoJ').textContent = fr(j.chi2, 1); $('baoL').textContent = fr(l.chi2, 1);
  }

  // ───────── Graphique : courbe de rotation (SPARC) ─────────
  var X = JANUS_EXT, SP = X.sparc, G3 = SP.ngc3198, CONV = 1e6 / 3.0857e19, A0 = 1.2e-10;
  var chRot = new Chart($('chartRot'), { xmin: 0, xmax: 46, ymin: 0, ymax: 215, xticks: [0, 10, 20, 30, 40], yticks: [0, 50, 100, 150, 200],
    xlabel: 'distance au centre (kiloparsecs)', ylabel: 'vitesse de rotation (km/s)', ratio: 0.6, ratioNarrow: 0.9 });
  function vb2(p) { return p[3] * Math.abs(p[3]) + 0.5 * p[4] * Math.abs(p[4]) + 0.7 * p[5] * Math.abs(p[5]); }
  function drawRot() {
    chRot.begin();
    chRot.line(G3.pts.map(function (p) { return [p[0], Math.sqrt(Math.max(vb2(p), 0))]; }), EDS, 2);
    chRot.line(G3.pts.map(function (p) { var gb = Math.max(vb2(p), 1e-6) / p[0] * CONV, g = gb / (1 - Math.exp(-Math.sqrt(gb / A0))); return [p[0], Math.sqrt(g * p[0] / CONV)]; }), LCDM, 2.5);
    chRot.line(G3.pts.map(function (p) { return [p[0], Math.sqrt(Math.max(vb2(p) + G3.K * p[0] * p[0], 0))]; }), JANUS, 2.5);
    G3.pts.forEach(function (p) { chRot.errbar(p[0], p[1], p[2], DATA); });
    chRot.end();
  }
  $('rotB').textContent = fr(SP.chi2.bary, 0); $('rotU').textContent = fr(SP.chi2.cavite_univ, 0); $('rotK').textContent = fr(SP.chi2.cavite_indiv, 0); $('rotR').textContent = fr(SP.chi2.rar, 0);
  $('rotBins').innerHTML = SP.binsR.map(function (b) { return '<tr><th scope="row">' + b[0] + ' à ' + b[1] + ' kpc</th><td>' + fr(b[4] * X.RHO_PAR_K / X.RHO_CRIT / 1000, 0) + ' 000 ×</td></tr>'; }).join('');
  var rhoMed = SP.K_med * X.RHO_PAR_K / X.RHO_CRIT;
  $('rotRho').textContent = fr(Math.round(rhoMed / 1000) * 1000, 0); $('rotRatio').textContent = fr(Math.round(rhoMed / 0.22 / 10000) * 10000, 0);

  // ───────── Curseurs et boutons ─────────
  function sync() {
    ['q0', 'q0b'].forEach(function (id) { $(id).value = state.q0; }); ['om', 'omb'].forEach(function (id) { $(id).value = state.om; });
    $('q0Out').textContent = $('q0Out2').textContent = fr(state.q0, 3); $('omOut').textContent = $('omOut2').textContent = fr(state.om, 3);
    drawSN(); drawBAO();
  }
  ['q0', 'q0b'].forEach(function (id) { $(id).addEventListener('input', function (e) { state.q0 = +e.target.value; sync(); }); });
  ['om', 'omb'].forEach(function (id) { $(id).addEventListener('input', function (e) { state.om = +e.target.value; sync(); }); });
  document.querySelectorAll('[data-set]').forEach(function (b) {
    b.addEventListener('click', function () { var k = b.getAttribute('data-set'), v = Math.round(best[k] * 1000) / 1000; if (k[0] === 'q') state.q0 = v; else state.om = v; sync(); });
  });
  function drawAll() { drawScale(); drawRot(); sync(); }
  drawAll();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawAll);
  var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(drawAll, 120); });

  // ───────── Simulations ─────────
  function SimView(canvas, cfg) {
    var self = this; this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.cfg = cfg;
    this.img = this.ctx.createImageData(canvas.width, canvas.height);
    this.playing = !reduced; this.visible = false; this.showP = this.showN = true; this.frame = 0;
    this.reset();
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { self.visible = e[0].isIntersecting; self.kick(); }, { threshold: 0.05 }).observe(canvas);
    else { this.visible = true; this.kick(); }
    document.addEventListener('visibilitychange', function () { self.kick(); });
  }
  SimView.prototype.reset = function () {
    var mu = this.cfg.mode === 'janus' ? this.cfg.mu : 0, ai = 0.05;
    if (this.cfg.bigbang) { this.sim = new BigBang({ side: 128, mu: this.cfg.mu, mode: this.cfg.mode, seed: (Math.random() * 1e9) | 0, rstop: 10 });
      this.hold = 0; this.done = false; this.draw(); if (this.cfg.onreset) this.cfg.onreset(this); return; }
    // vitesse d'expansion initiale : faible, juste suffisante pour atteindre la taille finale quand l'expansion ralentit (μ < 1)
    this.sim = new NBody({ grid: 128, side: 128, mu: this.cfg.mu, mode: this.cfg.mode, seed: (Math.random() * 1e9) | 0,
      expansion: this.cfg.expansion, ai: ai, vi2: 0.5 + Math.max(0, 1 - mu) * Math.log(1 / ai) });
    this.hold = 0;
    this.done = false; this.draw(); if (this.cfg.onreset) this.cfg.onreset(this);
  };
  SimView.prototype.time = function () { return this.sim.t * Math.sqrt(1 + this.sim.mu); };
  SimView.prototype.finished = function () { return this.sim.isBB ? this.sim.finished() : this.sim.exp ? this.sim.a >= 1 : this.time() >= this.cfg.tmax; };
  SimView.prototype.draw = function () { this.sim.render(this.img, this.showP, this.showN, this.sim.exp && !this.cfg.comobile ? Math.min(1, this.sim.a) : 1); this.ctx.putImageData(this.img, 0, 0); };
  SimView.prototype.kick = function () {
    var self = this; if (this.raf || !this.playing || !this.visible || this.done || document.hidden) return;
    this.raf = requestAnimationFrame(function tick() {
      self.raf = 0; if (!self.playing || !self.visible || self.done || document.hidden) return;
      self.frame++;
      if (self.cfg.slow && self.frame % 2) { self.raf = requestAnimationFrame(tick); return; }
      if (self.hold) { if (--self.hold === 0) self.reset(); self.raf = requestAnimationFrame(tick); return; }
      self.sim.step(); self.draw();
      if (self.cfg.ontick) self.cfg.ontick(self);
      if (self.finished()) { if (self.cfg.loop) self.hold = 420; else { self.done = true; if (self.cfg.ondone) self.cfg.ondone(self); } }
      self.raf = requestAnimationFrame(tick);
    });
  };

  // ouverture : le même Big Bang libre que l'essai 1 (μ = 8), en boucle
  var hero = new SimView($('heroSim'), { mu: 8, mode: 'janus', tmax: 4.4, loop: true, bigbang: true });
  if (reduced) { // pas d'animation : on avance jusqu'à la toile, puis image fixe
    (function adv(n) { for (var i = 0; i < 28; i++) hero.sim.step(); hero.draw(); if (n > 1) setTimeout(function () { adv(n - 1); }, 0); })(11);
  }

  // essai 1
  function regime(q, v) { return v < 0 ? 'se recontracte' : q == null ? '' : q < -0.03 ? 'accélère' : q > 0.03 ? 'ralentit' : 'vitesse constante'; }
  function readout(v) {
    var m = v.sim.measure(), bb = !!m.bb, ex = v.sim.exp;
    ['bbP', 'bbN'].forEach(function (id) { $(id).hidden = !bb; }); if (bb && !v.sim.nn) $('bbN').hidden = true;
    $('tRow').hidden = bb || ex; $('aRow').hidden = $('qRow').hidden = $('gaugeRow').hidden = !ex;
    $('mixRow').hidden = bb || !v.sim.nn; $('voidRow').hidden = bb;
    $('mP').textContent = m.impulsion < 1e-6 ? '0' : m.impulsion.toExponential(0).replace('.', ',');
    if (bb) { $('mSP').textContent = fr(m.sizeP, 1); $('mQP').textContent = regime(m.qP, m.vP); $('mSN').textContent = fr(m.sizeN, 1); $('mQN').textContent = regime(m.qN, m.vN); return; }
    $('mA').textContent = fr(Math.min(1, m.a) * 100, 0);
    $('gauge').style.width = Math.min(1, m.a) * 100 + '%'; $('gaugeTxt').textContent = fr(Math.min(1, m.a) * 100, 0) + ' %';
    $('mQ').textContent = (m.q < -0.005 ? 'accélère' : m.q > 0.005 ? 'ralentit' : 'vitesse constante') + ' (q = ' + fr(m.q, 2) + ')';
    $('mT').textContent = fr(m.t, 1); $('mMix').textContent = fr(m.melange * 100, 0); $('mVoid').textContent = fr(m.vides * 100, 0);
  }
  var lab = new SimView($('labSim'), { mu: 8, mode: 'janus', tmax: 6, bigbang: true, comobile: true,
    ontick: function (v) { if (v.frame % 6 === 0) readout(v); else if (v.sim.exp && !v.sim.isBB) $('gauge').style.width = Math.min(1, v.sim.a) * 100 + '%'; },
    ondone: function (v) { readout(v); $('simOver').hidden = false; $('simPlay').disabled = true; },
    onreset: function (v) { if ($('simOver')) { $('simOver').hidden = true; $('simPlay').disabled = false; readout(v); } } });
  function playLabel() { $('simPlay').textContent = lab.playing ? 'Pause' : (lab.sim.steps ? 'Reprendre' : 'Lancer'); }
  function restart() {
    lab.cfg.mode = document.querySelector('input[name=mode]:checked').value; lab.cfg.mu = +$('mu').value;
    var cadre = document.querySelector('input[name=cadre]:checked').value; lab.cfg.expansion = cadre === 'expansion'; lab.cfg.bigbang = cadre === 'bigbang';
    var newton = lab.cfg.mode === 'newton';
    $('muField').hidden = $('showNLabel').hidden = newton;
    lab.reset(); if (!reduced) lab.playing = true; playLabel(); lab.kick();
  }
  document.querySelectorAll('input[name=mode], input[name=cadre]').forEach(function (r) { r.addEventListener('change', restart); });
  $('mu').addEventListener('change', restart); $('simReset').addEventListener('click', restart); $('simAgain').addEventListener('click', restart);
  $('simPlay').addEventListener('click', function () { lab.playing = !lab.playing; playLabel(); lab.kick(); });
  $('showP').addEventListener('change', function (e) { lab.showP = e.target.checked; lab.draw(); });
  $('showN').addEventListener('change', function (e) { lab.showN = e.target.checked; lab.draw(); });
  playLabel(); readout(lab);

  // ───────── Navigation : section en cours ─────────
  if ('IntersectionObserver' in window) {
    var links = {}; document.querySelectorAll('.top nav a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { for (var k in links) links[k].classList.toggle('on', k === e.target.id); } }); }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('section[id]').forEach(function (s) { io.observe(s); });
  }
  window.__janus = { hero: hero, lab: lab, state: state, best: best }; // pour les tests
})();
