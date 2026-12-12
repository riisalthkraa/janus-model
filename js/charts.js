/* charts.js — petit traceur sur <canvas>, sans dépendance. */
(function (root) {
  'use strict';
  var INK = '#121A33', GRID = '#D5DBE3', MUTED = '#5B6478';

  function Chart(canvas, o) { this.c = canvas; this.o = o; }

  Chart.prototype.begin = function () {
    var c = this.c, o = this.o, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = c.clientWidth || 600, h = Math.round(w * (w < 520 ? (o.ratioNarrow || 0.8) : (o.ratio || 0.55)));
    c.style.height = h + 'px';
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    var g = this.g = c.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    this.w = w; this.h = h;
    this.m = { l: 54, r: 14, t: 12, b: o.mb || (o.xlabel ? 46 : 30) };
    g.font = '13px "IBM Plex Sans", system-ui, sans-serif'; g.lineJoin = 'round';
    var self = this, i, v, p;
    // grille + graduations
    g.strokeStyle = GRID; g.lineWidth = 1; g.fillStyle = MUTED; g.textBaseline = 'middle'; g.textAlign = 'right';
    (o.yticks || []).forEach(function (v) {
      p = Math.round(self.y(v)) + 0.5; g.beginPath(); g.moveTo(self.m.l, p); g.lineTo(w - self.m.r, p); g.stroke();
      g.fillText(fmt(v, o.ydec), self.m.l - 8, p);
    });
    g.textAlign = 'center'; g.textBaseline = 'top';
    (o.xticks || []).forEach(function (v, k) {
      p = Math.round(self.x(v)) + 0.5; g.beginPath(); g.moveTo(p, self.m.t); g.lineTo(p, h - self.m.b); g.stroke();
      g.fillText(o.xticklabels ? o.xticklabels[k] : fmt(v, o.xdec), p, h - self.m.b + 7);
    });
    if (o.xlabel) { g.fillStyle = INK; g.fillText(o.xlabel, (self.m.l + w - self.m.r) / 2, h - 19); }
    if (o.ylabel) { g.save(); g.translate(13, (self.m.t + h - self.m.b) / 2); g.rotate(-Math.PI / 2); g.fillStyle = INK; g.textBaseline = 'middle'; g.fillText(o.ylabel, 0, 0); g.restore(); }
    g.save(); g.beginPath(); g.rect(this.m.l, this.m.t, w - this.m.l - this.m.r, h - this.m.t - this.m.b); g.clip();
    return this;
  };
  Chart.prototype.end = function () { this.g.restore(); };
  Chart.prototype.x = function (v) {
    var o = this.o, f = o.xlog ? (Math.log(v) - Math.log(o.xmin)) / (Math.log(o.xmax) - Math.log(o.xmin)) : (v - o.xmin) / (o.xmax - o.xmin);
    return this.m.l + f * (this.w - this.m.l - this.m.r);
  };
  Chart.prototype.y = function (v) { var o = this.o; return this.h - this.m.b - (v - o.ymin) / (o.ymax - o.ymin) * (this.h - this.m.t - this.m.b); };
  Chart.prototype.line = function (pts, color, width, dash) {
    var g = this.g, i; g.beginPath(); g.strokeStyle = color; g.lineWidth = width || 2; g.setLineDash(dash || []);
    for (i = 0; i < pts.length; i++) { var X = this.x(pts[i][0]), Y = this.y(pts[i][1]); if (i) g.lineTo(X, Y); else g.moveTo(X, Y); }
    g.stroke(); g.setLineDash([]);
  };
  Chart.prototype.band = function (y0, y1, color) { var g = this.g; g.fillStyle = color; g.fillRect(this.m.l, this.y(y1), this.w - this.m.l - this.m.r, this.y(y0) - this.y(y1)); };
  Chart.prototype.errbar = function (xv, yv, e, color) {
    var g = this.g, X = this.x(xv); g.strokeStyle = color; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(X, this.y(yv - e)); g.lineTo(X, this.y(yv + e)); g.stroke();
    g.fillStyle = color; g.beginPath(); g.arc(X, this.y(yv), 2.6, 0, 7); g.fill();
  };
  Chart.prototype.dot = function (xv, yv, color, r, hollow) {
    var g = this.g; g.beginPath(); g.arc(this.x(xv), this.y(yv), r || 4, 0, 7);
    if (hollow) { g.fillStyle = '#fff'; g.fill(); g.strokeStyle = color; g.lineWidth = 2; g.stroke(); } else { g.fillStyle = color; g.fill(); }
  };
  Chart.prototype.text = function (s, xv, yv, color, align) { var g = this.g; g.fillStyle = color || INK; g.textAlign = align || 'left'; g.textBaseline = 'middle'; g.fillText(s, this.x(xv), this.y(yv)); };

  function fmt(v, dec) { return (dec == null ? String(v) : v.toFixed(dec)).replace('.', ',').replace('-', '−'); }

  root.Chart = Chart; root.fmtFR = fmt;
})(this);
