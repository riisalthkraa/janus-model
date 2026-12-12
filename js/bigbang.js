/* bigbang.js — « Big Bang » newtonien : un disque de matière dense lancé en expansion, sans rien imposer ensuite.
 *
 * Différence avec nbody.js : ici il n'y a NI boîte périodique NI facteur d'échelle a(t) prescrit.
 * Les particules ont des positions et des vitesses physiques ; l'expansion n'est que leur mouvement,
 * freiné ou accéléré par la gravité calculée à chaque pas.
 *
 * Gravité 2D (champ en 1/r) avec les lois de Janus :  ∇²φ = ρ+ − ρ−,  m+ subit −∇φ, m− subit +∇φ.
 * Système isolé : le champ est obtenu par convolution de la carte des masses avec le noyau exact
 *     g(r) = −r / (2π (r² + ε²))
 * sur une grille 256² dont les particules n'occupent que le carré central 128² (méthode de Hockney-Eastwood :
 * aucune image périodique ne contamine le résultat). La grille suit la taille du système.
 *
 * Conditions initiales : disque uniforme de rayon 1, mêmes petites irrégularités que dans nbody.js,
 * même vitesse d'expansion initiale v = H0·r pour les deux populations.
 * Limites assumées : 2D, système fini (il a un bord), départ froid.
 */
(function (root) {
  'use strict';
  var makeFFT = (typeof module !== 'undefined' ? require('./nbody.js') : root.NBody).makeFFT;
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  var G = 256, HALF = 128, EPS = 1.5, kern = null; // noyau partagé (indépendant de la simulation, en unités de maille)
  function buildKernel(fft2) {
    var kxr = new Float64Array(G * G), kxi = new Float64Array(G * G), kyr = new Float64Array(G * G), kyi = new Float64Array(G * G);
    for (var a = 0; a < G; a++) for (var b = 0; b < G; b++) {
      var dx = b < G / 2 ? b : b - G, dy = a < G / 2 ? a : a - G, r2 = dx * dx + dy * dy + EPS * EPS;
      kxr[a * G + b] = -dx / (2 * Math.PI * r2); kyr[a * G + b] = -dy / (2 * Math.PI * r2);
    }
    fft2(kxr, kxi, false); fft2(kyr, kyi, false);
    return { kxr: kxr, kxi: kxi, kyr: kyr, kyi: kyi };
  }

  /* opts : { side: particules par diamètre (ex. 128), mu, mode: 'janus' | 'newton', seed, rstop: taille finale (en rayons initiaux) } */
  function BigBang(opts) {
    var side = opts.side || 128, rand = rng(opts.seed || 1), cell = 2 / side, s, i, m;
    this.isBB = true; this.exp = false;
    this.mode = opts.mode || 'janus'; this.mu = this.mode === 'janus' ? opts.mu : 0;
    this.Rstop = opts.rstop || 10;
    // vitesse d'expansion initiale : faible ; en gravité ordinaire, juste de quoi atteindre la taille finale
    this.H0 = Math.sqrt((0.5 + Math.max(0, 1 - this.mu) * Math.log(this.Rstop)) / Math.PI);
    var px = [], py = [], sp = [];
    for (s = 0; s < (this.mode === 'janus' ? 2 : 1); s++) {
      var modes = [];
      for (m = 0; m < 48; m++) {
        var mx = Math.round((rand() - 0.5) * 12), my = Math.round((rand() - 0.5) * 12), kk = Math.hypot(mx, my);
        if (!kk) continue;
        modes.push([Math.PI * mx, Math.PI * my, 2 * Math.PI * rand(), 0.35 * cell / kk * mx / kk, 0.35 * cell / kk * my / kk]);
      }
      for (i = 0; i < side * side; i++) {
        var x = -1 + ((i % side) + 0.5 * s + 0.5) * cell, y = -1 + ((i / side | 0) + 0.5 * s + 0.5) * cell;
        if (x * x + y * y > 1) continue;
        var dx = 0, dy = 0;
        for (m = 0; m < modes.length; m++) { var c = Math.cos(modes[m][0] * x + modes[m][1] * y + modes[m][2]) * 6; dx += c * modes[m][3]; dy += c * modes[m][4]; }
        px.push(x + dx + (rand() - 0.5) * 0.5 * cell); py.push(y + dy + (rand() - 0.5) * 0.5 * cell); sp.push(s);
      }
    }
    var n = px.length; this.np = sp.filter(function (v) { return v === 0; }).length; this.nn = n - this.np;
    this.x = new Float32Array(n); this.y = new Float32Array(n); this.vx = new Float32Array(n); this.vy = new Float32Array(n);
    for (i = 0; i < n; i++) { this.x[i] = px[i]; this.y[i] = py[i]; this.vx[i] = this.H0 * px[i]; this.vy[i] = this.H0 * py[i]; } // m+ d'abord (s = 0), puis m−
    this.mp = 1 / this.np; this.mn = this.nn ? this.mu / this.nn : 0; // masse + totale = 1, masse − totale = μ
    this.re = new Float64Array(G * G); this.im = new Float64Array(G * G);
    this.gx = new Float64Array(G * G); this.gxi = new Float64Array(G * G); this.gy = new Float64Array(G * G); this.gyi = new Float64Array(G * G);
    var f = makeFFT(G); this.fft2 = function (re, im, inv) { var k; for (k = 0; k < G; k++) f(re, im, k * G, 1, inv); for (k = 0; k < G; k++) f(re, im, k, G, inv); };
    if (!kern) kern = buildKernel(this.fft2);
    this.t = 0; this.steps = 0; this.hist = [];
    this.r0 = this.meanR(); this.field();
    var p = this.momentum(); this.p0 = [p[0], p[1]];
  }
  // rayons moyens des deux populations
  BigBang.prototype.meanR = function () {
    var a = 0, b = 0, i, n = this.np + this.nn;
    for (i = 0; i < n; i++) { var r = Math.hypot(this.x[i], this.y[i]); if (i < this.np) a += r; else b += r; }
    return [a / this.np, this.nn ? b / this.nn : 0];
  };
  BigBang.prototype.momentum = function () {
    var px = 0, py = 0, pa = 0, i, n = this.np + this.nn;
    for (i = 0; i < n; i++) { var m = i < this.np ? this.mp : this.mn; px += m * this.vx[i]; py += m * this.vy[i]; pa += m * Math.hypot(this.vx[i], this.vy[i]); }
    return [px, py, pa];
  };
  // champ g sur la grille (unités physiques) ; la grille couvre un carré de côté L centré sur l'origine
  BigBang.prototype.field = function () {
    var n = this.np + this.nn, i, rmax = 0, x = this.x, y = this.y, re = this.re, im = this.im, M = G * G;
    for (i = 0; i < n; i++) { var r = Math.max(Math.abs(x[i]), Math.abs(y[i])); if (r > rmax) rmax = r; }
    var L = this.L = 2.06 * rmax, h = this.h = L / (HALF - 2), off = G / 2;
    re.fill(0); im.fill(0);
    for (i = 0; i < n; i++) {
      var fx = x[i] / h + off, fy = y[i] / h + off, ix = Math.floor(fx), iy = Math.floor(fy), dx = fx - ix, dy = fy - iy, w = i < this.np ? this.mp : -this.mn, k = iy * G + ix;
      re[k] += w * (1 - dx) * (1 - dy); re[k + 1] += w * dx * (1 - dy); re[k + G] += w * (1 - dx) * dy; re[k + G + 1] += w * dx * dy;
    }
    this.fft2(re, im, false);
    var gx = this.gx, gxi = this.gxi, gy = this.gy, gyi = this.gyi, K = kern, sc = 1 / (h * M);
    for (i = 0; i < M; i++) {
      var a = re[i], b = im[i];
      gx[i] = (a * K.kxr[i] - b * K.kxi[i]) * sc; gxi[i] = (a * K.kxi[i] + b * K.kxr[i]) * sc;
      gy[i] = (a * K.kyr[i] - b * K.kyi[i]) * sc; gyi[i] = (a * K.kyi[i] + b * K.kyr[i]) * sc;
    }
    this.fft2(gx, gxi, true); this.fft2(gy, gyi, true);
  };
  BigBang.prototype.accel = function (i) { // interpolation bilinéaire du champ à la position de la particule i
    var h = this.h, off = G / 2, fx = this.x[i] / h + off, fy = this.y[i] / h + off, ix = Math.floor(fx), iy = Math.floor(fy), dx = fx - ix, dy = fy - iy, k = iy * G + ix;
    var w00 = (1 - dx) * (1 - dy), w10 = dx * (1 - dy), w01 = (1 - dx) * dy, w11 = dx * dy, s = i < this.np ? 1 : -1;
    return [s * (this.gx[k] * w00 + this.gx[k + 1] * w10 + this.gx[k + G] * w01 + this.gx[k + G + 1] * w11),
            s * (this.gy[k] * w00 + this.gy[k + 1] * w10 + this.gy[k + G] * w01 + this.gy[k + G + 1] * w11)];
  };
  BigBang.prototype.step = function () {
    var n = this.np + this.nn, i, vmax = 0, vx = this.vx, vy = this.vy;
    for (i = 0; i < n; i++) { var v2 = vx[i] * vx[i] + vy[i] * vy[i]; if (v2 > vmax) vmax = v2; }
    var dt = Math.min(0.4 * this.h / Math.sqrt(vmax), 0.05 * this.L / Math.sqrt(1 + this.mu));
    for (i = 0; i < n; i++) { var a = this.accel(i); vx[i] += a[0] * dt; vy[i] += a[1] * dt; this.x[i] += vx[i] * dt; this.y[i] += vy[i] * dt; }
    this.t += dt; this.steps++;
    this.field();
    if (this.steps % 4 === 0) { var r = this.meanR(); this.hist.push([this.t, r[0], r[1]]); if (this.hist.length > 400) this.hist.shift(); }
  };
  BigBang.prototype.finished = function () { var r = this.meanR(); return 1.5 * r[0] >= this.Rstop || this.steps > 5000; };
  // q = −R·R''/R'² mesuré sur l'histoire récente du rayon moyen (colonne c : 1 = m+, 2 = m−)
  BigBang.prototype.qOf = function (c) {
    var H = this.hist, n = H.length; if (n < 31) return null;
    var p0 = H[n - 31], p1 = H[n - 16], p2 = H[n - 1], d1 = (p1[c] - p0[c]) / (p1[0] - p0[0]), d2 = (p2[c] - p1[c]) / (p2[0] - p1[0]);
    var v = (p2[c] - p0[c]) / (p2[0] - p0[0]), acc = (d2 - d1) / ((p2[0] - p0[0]) / 2);
    return Math.abs(v) < 1e-9 ? null : -p1[c] * acc / (v * v);
  };
  BigBang.prototype.measure = function () {
    var r = this.meanR(), p = this.momentum();
    return { bb: true, sizeP: r[0] / this.r0[0], sizeN: this.nn ? r[1] / this.r0[1] : 0, qP: this.qOf(1), qN: this.nn ? this.qOf(2) : null,
             vP: this.hist.length > 1 ? Math.sign(this.hist[this.hist.length - 1][1] - this.hist[this.hist.length - 2][1]) : 1,
             vN: this.hist.length > 1 ? Math.sign(this.hist[this.hist.length - 1][2] - this.hist[this.hist.length - 2][2]) : 1,
             impulsion: p[2] > 0 ? Math.hypot(p[0] - this.p0[0], p[1] - this.p0[1]) / p[2] : 0, t: this.t };
  };
  // Caméra fixe : la fenêtre montre toujours la même région (rayon Rstop), le système y grandit.
  BigBang.prototype.render = function (img, showP, showN) {
    var W = img.width, d = img.data, n = this.np + this.nn, i, k, sc = W / (2.1 * this.Rstop), c = W / 2;
    var accP = this._accP && this._accP.length === W * W ? this._accP : (this._accP = new Uint16Array(W * W));
    var accN = this._accN && this._accN.length === W * W ? this._accN : (this._accN = new Uint16Array(W * W));
    accP.fill(0); accN.fill(0);
    for (i = 0; i < n; i++) { var X = (c + this.x[i] * sc) | 0, Y = (c + this.y[i] * sc) | 0; if (X < 0 || Y < 0 || X >= W || Y >= W) continue; if (i < this.np) accP[Y * W + X]++; else accN[Y * W + X]++; }
    var gain = 0.9 * Math.PI * (W / 2.1) * (W / 2.1) / this.np / 8; // dense = éclatant, dilué = sombre : pas de correction d'éclat
    for (i = 0, k = 0; i < W * W; i++, k += 4) {
      var p = showP ? 1 - Math.exp(-accP[i] * gain) : 0, q = showN ? 1 - Math.exp(-accN[i] * gain) : 0;
      d[k] = 9 + 246 * p + 60 * q; d[k + 1] = 14 + 180 * p + 120 * q; d[k + 2] = 38 + 40 * p + 217 * q; d[k + 3] = 255;
    }
  };
  if (typeof module !== 'undefined') module.exports = { BigBang: BigBang }; else root.BigBang = BigBang;
})(this);
