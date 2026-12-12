/* nbody.js — simulation gravitationnelle à deux populations (méthode « particle-mesh », 2D, boîte périodique).
 *
 * Lois d'interaction du modèle Janus, en limite newtonienne :
 *   m+ attire m+,  m− attire m−,  m+ et m− se repoussent.
 * On résout UNE équation de Poisson par pas :  ∇²φ = ρ+ − ρ−   (4πG = 1, moyenne retirée)
 *   accélération des m+ :  −∇φ        accélération des m− :  +∇φ
 * Les forces ne sont jamais réglées à la main : tout sort de cette équation.
 *
 * Deux cadres :
 *  - boîte statique (comme les simulations de Petit, 1995) ;
 *  - univers en expansion depuis un état dense (« Big Bang »), en coordonnées comobiles.
 *    En 2D la gravité est en 1/r et l'équation de Friedmann newtonienne devient
 *        a'' = (μ − 1) / (2a)        (μ = masse négative totale / masse positive totale, 4πG = 1)
 *    μ > 1 : expansion accélérée ; μ = 1 : expansion à vitesse constante ; μ < 1 : ralentie.
 *    Mouvement propre :  x'' + 2H x' = ∓∇ψ / a²   avec ∇²ψ = ρ+ − ρ− (densités comobiles).
 *    Approximation assumée : les deux populations partagent le même facteur d'échelle a(t),
 *    celui que voient les masses positives. Ce n'est exact que pour μ = 1.
 *
 * Limites assumées : 2D, départ froid.
 */
(function (root) {
  'use strict';

  // ---- FFT radix-2 en place ----
  function makeFFT(n) {
    var rev = new Uint32Array(n), cos = new Float64Array(n / 2), sin = new Float64Array(n / 2), bits = Math.log2(n);
    for (var i = 0; i < n; i++) { var r = 0; for (var b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b); rev[i] = r; }
    for (i = 0; i < n / 2; i++) { cos[i] = Math.cos(2 * Math.PI * i / n); sin[i] = Math.sin(2 * Math.PI * i / n); }
    // transforme re/im (longueur n, pas « stride », départ « off ») ; inv = true pour l'inverse (non normalisée)
    return function (re, im, off, stride, inv) {
      var i, j, k, len, half, step, a, b, wr, wi, tr, ti;
      for (i = 0; i < n; i++) { j = rev[i]; if (j > i) { a = off + i * stride; b = off + j * stride; tr = re[a]; re[a] = re[b]; re[b] = tr; ti = im[a]; im[a] = im[b]; im[b] = ti; } }
      for (len = 2; len <= n; len <<= 1) {
        half = len >> 1; step = n / len;
        for (i = 0; i < n; i += len) for (k = 0; k < half; k++) {
          wr = cos[k * step]; wi = inv ? sin[k * step] : -sin[k * step];
          a = off + (i + k) * stride; b = a + half * stride;
          tr = re[b] * wr - im[b] * wi; ti = re[b] * wi + im[b] * wr;
          re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        }
      }
    };
  }

  // Générateur pseudo-aléatoire reproductible (mulberry32)
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* opts : { grid: 128, side: particules par côté et par population (ex. 128),
   *          mu: masse négative totale / masse positive totale, mode: 'janus' | 'newton', seed } */
  function NBody(opts) {
    var N = this.N = opts.grid || 128, side = opts.side || N;
    this.mode = opts.mode || 'janus';
    this.mu = this.mode === 'janus' ? opts.mu : 0;
    this.np = side * side;                 // particules m+
    this.nn = this.mode === 'janus' ? side * side : 0; // particules m−
    var n = this.np + this.nn, rand = rng(opts.seed || 1), cell = 1 / side, i, s;
    this.x = new Float32Array(n); this.y = new Float32Array(n);
    this.vx = new Float32Array(n); this.vy = new Float32Array(n);
    // Grille régulière + écarts aléatoires : bruit fin et ondulations à grande échelle,
    // tirés indépendamment pour chaque population (aucune séparation n'est imposée au départ). Vitesses nulles.
    for (s = 0; s < 2; s++) {
      if (s === 1 && !this.nn) break;
      var modes = [];
      for (var m = 0; m < 48; m++) {
        var mx = Math.round((rand() - 0.5) * 12), my = Math.round((rand() - 0.5) * 12), kk = Math.hypot(mx, my);
        if (!kk) continue;
        modes.push([2 * Math.PI * mx, 2 * Math.PI * my, 2 * Math.PI * rand(), 0.35 * cell / kk * mx / kk, 0.35 * cell / kk * my / kk]);
      }
      for (i = 0; i < side * side; i++) {
        var k = s * this.np + i, shift = s * 0.5;
        var px = ((i % side) + shift + 0.5) * cell, py = ((i / side | 0) + shift + 0.5) * cell, dxx = 0, dyy = 0;
        for (m = 0; m < modes.length; m++) { var c = Math.cos(modes[m][0] * px + modes[m][1] * py + modes[m][2]) * 6; dxx += c * modes[m][3]; dyy += c * modes[m][4]; }
        px += dxx + (rand() - 0.5) * 0.5 * cell; py += dyy + (rand() - 0.5) * 0.5 * cell;
        this.x[k] = px - Math.floor(px); this.y[k] = py - Math.floor(py);
      }
    }
    this.mp = 1 / this.np;                       // masse d'une particule m+ (masse totale = 1)
    this.mn = this.nn ? this.mu / this.nn : 0;   // |masse| d'une particule m−
    this.re = new Float64Array(N * N); this.im = new Float64Array(N * N);
    this.gx = new Float64Array(N * N); this.gy = new Float64Array(N * N); this.tmp = new Float64Array(N * N);
    this.rhoP = new Float32Array(N * N); this.rhoN = new Float32Array(N * N);
    this.fft = makeFFT(N);
    this.t = 0; this.steps = 0;
    this.exp = !!opts.expansion;
    this.a = this.exp ? (opts.ai || 0.15) : 1; this.ad = this.exp ? Math.sqrt(opts.vi2 || 2.5) : 0; // taille et vitesse d'expansion initiales
    this.dt0 = 0.035 / Math.sqrt(1 + this.mu);   // fraction du temps dynamique 1/√(ρ totale)
    // noyau de Green lissé (longueur ≈ 1,2 maille)
    var kern = this.kern = new Float64Array(N * N), rs = 1.2 / N;
    for (var a = 0; a < N; a++) for (var b = 0; b < N; b++) {
      var kx = 2 * Math.PI * (b < N / 2 ? b : b - N), ky = 2 * Math.PI * (a < N / 2 ? a : a - N), k2 = kx * kx + ky * ky;
      kern[a * N + b] = k2 ? Math.exp(-k2 * rs * rs / 2) / k2 : 0;
    }
    this.field();
  }

  // Dépôt des masses sur la grille (interpolation bilinéaire « cloud-in-cell »).
  NBody.prototype.deposit = function () {
    var N = this.N, x = this.x, y = this.y, rp = this.rhoP, rn = this.rhoN, i, n = this.np + this.nn;
    rp.fill(0); rn.fill(0);
    var wp = this.mp * N * N, wn = this.mn * N * N; // densité en unités de la densité moyenne m+
    for (i = 0; i < n; i++) {
      var fx = x[i] * N, fy = y[i] * N, ix = fx | 0, iy = fy | 0, dx = fx - ix, dy = fy - iy;
      if (ix >= N) ix = N - 1; if (iy >= N) iy = N - 1;
      var jx = ix + 1 === N ? 0 : ix + 1, jy = iy + 1 === N ? 0 : iy + 1;
      var arr = i < this.np ? rp : rn, w = i < this.np ? wp : wn;
      arr[iy * N + ix] += w * (1 - dx) * (1 - dy); arr[iy * N + jx] += w * dx * (1 - dy);
      arr[jy * N + ix] += w * (1 - dx) * dy;       arr[jy * N + jx] += w * dx * dy;
    }
  };

  NBody.prototype.fft2 = function (re, im, inv) {
    var N = this.N, i;
    for (i = 0; i < N; i++) this.fft(re, im, i * N, 1, inv);
    for (i = 0; i < N; i++) this.fft(re, im, i, N, inv);
  };

  // Champ d'accélération g = −∇φ avec ∇²φ = ρ+ − ρ−.
  NBody.prototype.field = function () {
    var N = this.N, M = N * N, re = this.re, im = this.im, i, a, b;
    this.deposit();
    for (i = 0; i < M; i++) { re[i] = this.rhoP[i] - this.rhoN[i]; im[i] = 0; }
    this.fft2(re, im, false);
    // ĝ = i·k·ŝ/k²  ; on garde ŝ·noyau dans (re, im) puis on fabrique gx et gy
    var gxr = this.gx, gyr = this.gy, t = this.tmp, sr, si;
    var gxi = new Float64Array(M), gyi = new Float64Array(M);
    for (a = 0; a < N; a++) for (b = 0; b < N; b++) {
      i = a * N + b;
      var kx = 2 * Math.PI * (b < N / 2 ? b : b - N), ky = 2 * Math.PI * (a < N / 2 ? a : a - N);
      if (b === N / 2) kx = 0; if (a === N / 2) ky = 0; // mode de Nyquist : dérivée nulle
      sr = re[i] * this.kern[i]; si = im[i] * this.kern[i];
      gxr[i] = -kx * si; gxi[i] = kx * sr; gyr[i] = -ky * si; gyi[i] = ky * sr;
    }
    this.fft2(gxr, gxi, true); this.fft2(gyr, gyi, true);
    for (i = 0; i < M; i++) { gxr[i] /= M; gyr[i] /= M; }
  };

  // Un pas « saute-mouton » (kick-drift) à pas de temps adaptatif.
  NBody.prototype.step = function () {
    var N = this.N, n = this.np + this.nn, x = this.x, y = this.y, vx = this.vx, vy = this.vy, gx = this.gx, gy = this.gy, i;
    var vmax = 0;
    for (i = 0; i < n; i++) { var v2 = vx[i] * vx[i] + vy[i] * vy[i]; if (v2 > vmax) vmax = v2; }
    vmax = Math.sqrt(vmax);
    var a = this.a, H = this.ad / a, ia2 = 1 / (a * a);
    var dt = Math.min(this.dt0 * a, vmax > 0 ? 0.4 / (N * vmax) : 1);
    if (this.exp) dt = Math.min(dt, 0.01 * a / this.ad);
    var drag = 1 / (1 + 2 * H * dt); // frottement de Hubble (schéma implicite, stable)
    for (i = 0; i < n; i++) {
      var fx = x[i] * N, fy = y[i] * N, ix = fx | 0, iy = fy | 0, dx = fx - ix, dy = fy - iy;
      if (ix >= N) ix = N - 1; if (iy >= N) iy = N - 1;
      var jx = ix + 1 === N ? 0 : ix + 1, jy = iy + 1 === N ? 0 : iy + 1;
      var w00 = (1 - dx) * (1 - dy), w10 = dx * (1 - dy), w01 = (1 - dx) * dy, w11 = dx * dy;
      var ax = gx[iy * N + ix] * w00 + gx[iy * N + jx] * w10 + gx[jy * N + ix] * w01 + gx[jy * N + jx] * w11;
      var ay = gy[iy * N + ix] * w00 + gy[iy * N + jx] * w10 + gy[jy * N + ix] * w01 + gy[jy * N + jx] * w11;
      var sgn = i < this.np ? 1 : -1;       // les m− voient le champ opposé
      vx[i] = (vx[i] + sgn * ax * ia2 * dt) * drag; vy[i] = (vy[i] + sgn * ay * ia2 * dt) * drag;
      var nx = x[i] + vx[i] * dt, ny = y[i] + vy[i] * dt;
      x[i] = nx - Math.floor(nx); y[i] = ny - Math.floor(ny);
    }
    if (this.exp) { this.ad += (this.mu - 1) / (2 * a) * dt; this.a += this.ad * dt; }
    this.t += dt; this.steps++;
    this.field();
  };

  /* Mesures sur une grille grossière (N/4)² :
   *  corr  : corrélation spatiale entre densités m+ et m− (0 = mélangées, −1 = séparées)
   *  melange : recouvrement des deux populations, Σ min(ρ+/⟨ρ+⟩, ρ−/⟨ρ−⟩) / nombre de cases (1 = mêmes endroits, 0 = séparées)
 *  vides : part de la surface où la densité de m+ est inférieure à 20 % de sa moyenne
   *  amas  : ⟨ρ+²⟩/⟨ρ+⟩² (1 = uniforme)
   *  impulsion : |Σ|m|·v| / Σ|m|·|v|  (doit rester ≈ 0 : action = réaction) */
  NBody.prototype.measure = function () {
    var N = this.N, C = N / 4, P = new Float64Array(C * C), Q = new Float64Array(C * C), i, a, b;
    for (a = 0; a < N; a++) for (b = 0; b < N; b++) { i = (a >> 2) * C + (b >> 2); P[i] += this.rhoP[a * N + b] / 16; Q[i] += this.rhoN[a * N + b] / 16; }
    var mp = 0, mq = 0, M = C * C;
    for (i = 0; i < M; i++) { mp += P[i]; mq += Q[i]; } mp /= M; mq /= M;
    var spp = 0, sqq = 0, spq = 0, voids = 0, p2 = 0, mix = 0;
    for (i = 0; i < M; i++) { var dp = P[i] - mp, dq = Q[i] - mq; spp += dp * dp; sqq += dq * dq; spq += dp * dq; p2 += P[i] * P[i]; if (P[i] < 0.2 * mp) voids++; if (mq > 0) mix += Math.min(P[i] / mp, Q[i] / mq); }
    var px = 0, py = 0, pa = 0, n = this.np + this.nn;
    for (i = 0; i < n; i++) { var m = i < this.np ? this.mp : this.mn; px += m * this.vx[i]; py += m * this.vy[i]; pa += m * Math.hypot(this.vx[i], this.vy[i]); }
    return { corr: this.nn && sqq > 0 ? spq / Math.sqrt(spp * sqq) : 0, vides: voids / M, melange: mix / M, amas: p2 / M / (mp * mp),
             impulsion: pa > 0 ? Math.hypot(px, py) / pa : 0, t: this.t * Math.sqrt(1 + this.mu),
             a: this.a, q: this.exp ? -(this.mu - 1) / (2 * this.ad * this.ad) : 0 };
  };

  // Rendu dans un ImageData carré : m+ ambre, m− bleu, additif.
  // zoom < 1 : la boîte est dessinée à l'échelle zoom, centrée (pour montrer l'expansion).
  NBody.prototype.render = function (img, showP, showN, zoom) {
    var W = img.width, d = img.data, n = this.np + this.nn, i, k, z = zoom || 1, o = (1 - z) / 2;
    var accP = this._accP && this._accP.length === W * W ? this._accP : (this._accP = new Uint16Array(W * W));
    var accN = this._accN && this._accN.length === W * W ? this._accN : (this._accN = new Uint16Array(W * W));
    accP.fill(0); accN.fill(0);
    for (i = 0; i < n; i++) { k = (((o + this.y[i] * z) * W) | 0) * W + (((o + this.x[i] * z) * W) | 0); if (i < this.np) accP[k]++; else accN[k]++; }
    var gain = W * W / this.np * 0.55 * z * z; // même éclat moyen à toutes les tailles : pas de carré blanc saturé au départ // luminosité indépendante de la résolution
    for (i = 0, k = 0; i < W * W; i++, k += 4) {
      var p = showP ? 1 - Math.exp(-accP[i] * gain) : 0, q = showN ? 1 - Math.exp(-accN[i] * gain) : 0;
      d[k]     = 9  + 246 * p + 60 * q;
      d[k + 1] = 14 + 180 * p + 120 * q;
      d[k + 2] = 38 + 40 * p + 217 * q;
      d[k + 3] = 255;
    }
  };

  NBody.makeFFT = makeFFT; // partagé avec bigbang.js
  if (typeof module !== 'undefined') module.exports = { NBody: NBody, makeFFT: makeFFT }; else root.NBody = NBody;
})(this);
