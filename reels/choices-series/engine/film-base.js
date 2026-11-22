// Shared 2D compositor for the choices series (built from reels/one-thing).
// A reel page defines window.REEL = { hookLines, HITT, P0, SC, OV, cta, capHide, blur, hookChip } and window.SCENES (see lib3d.js),
// with a 3D scene named "hook" (t < HK) and "pay" (t >= P0). Each scene's u(t, A) can set A.focal = [x, y] (screen) for the zoom.
(function () {
var W = 1080, H = 1920, cv = document.getElementById("c"), MAIN = cv.getContext("2d"), X = MAIN, DUR = TL.total, HK = TL.hk, T = 0, RL = window.REEL;
var INK = "#14213D", GREEN = "#06B888", YEL = "#FFBE0B";
function n(x) { return x + HK; }
function cl(v, a, b) { return Math.max(a, Math.min(b, v)); }
function lerp(a, b, k) { return a + (b - a) * k; }
function seg(t, a, b) { return cl((t - a) / (b - a), 0, 1); }
function sm(t, a, b) { var k = seg(t, a, b); return k * k * (3 - 2 * k); }
function eio(k) { return k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
function eout(k) { return 1 - Math.pow(1 - k, 3); }
function back(k) { var c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }
function pop(t, t0, d) { return t < t0 ? 0 : back(seg(t, t0, t0 + (d || .35))); }
function rad(d) { return d * Math.PI / 180; }
function hash(v) { var s = Math.sin(v * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); }
function font(sz, wt) { return (wt || 800) + " " + sz + "px Tight"; }
function rr(x, y, w, h, r) { X.beginPath(); X.moveTo(x + r, y); X.arcTo(x + w, y, x + w, y + h, r); X.arcTo(x + w, y + h, x, y + h, r); X.arcTo(x, y + h, x, y, r); X.arcTo(x, y, x + w, y, r); X.closePath(); }
function text(s, x, y, sz, col, wt, align, alpha, shadow) { X.save(); X.font = font(sz, wt); X.fillStyle = col || "#fff"; X.textAlign = align || "center"; X.textBaseline = "middle"; X.globalAlpha *= alpha == null ? 1 : alpha; if (shadow) { X.shadowColor = "rgba(10,20,60,.55)"; X.shadowBlur = 22; } X.fillText(s, x, y); X.restore(); }
// two-tone line: words in *stars* are yellow
function tone(s, x, y, sz, alpha, base) { X.save(); X.font = font(sz, 800); var parts = s.split("*"), w = X.measureText(parts.join("")).width, cx = x - w / 2; X.textAlign = "left"; X.textBaseline = "middle"; X.globalAlpha *= alpha == null ? 1 : alpha; X.shadowColor = "rgba(10,20,60,.55)"; X.shadowBlur = 24;
  parts.forEach(function (p, i) { X.fillStyle = i % 2 ? YEL : (base || "#FFFFFF"); X.fillText(p, cx, y); cx += X.measureText(p).width; }); X.restore(); }
function scaleAt(x, y, s) { X.translate(x, y); X.scale(s, s); X.translate(-x, -y); }
function chip(s, x, y, a, sz, dot) { if (a <= 0) return; sz = sz || 40; X.save(); X.font = font(sz, 800); var w = X.measureText(s).width + sz * (dot ? 2.0 : 1.3), h = sz * 1.9; X.globalAlpha *= cl(a, 0, 1);
  X.shadowColor = "rgba(0,0,0,.3)"; X.shadowBlur = 24; X.shadowOffsetY = 8; rr(x - w / 2, y - h / 2, w, h, h / 2); X.fillStyle = "#FFFFFF"; X.fill(); X.shadowColor = "transparent"; X.lineWidth = 4; X.strokeStyle = INK; X.stroke();
  if (dot) { X.beginPath(); X.arc(x - w / 2 + sz * .75, y, 8, 0, 7); X.fillStyle = GREEN; X.fill(); } X.restore(); text(s, x + (dot ? sz * .35 : 0), y + 2, sz, INK, 800, "center", cl(a, 0, 1)); }
function popChip(s, p, t, t0, sz, dot, out, dy) { if (!p) return; var k = pop(t, t0); if (k <= 0) return; var a = cl(k, 0, 1) * (out ? 1 - sm(t, out, out + .3) : 1), x = cl(p[0], 170, W - 170), y = p[1] + (dy || 0); X.save(); scaleAt(x, y, .6 + .4 * k); chip(s, x, y, a, sz, dot); X.restore(); }
function check(x, y, s, k, col, lw) { if (k <= 0) return; var P = [[x - .45 * s, y], [x - .12 * s, y + .32 * s], [x + .5 * s, y - .38 * s]], pts = [P[0]];
  if (k < .4) pts.push([lerp(P[0][0], P[1][0], k / .4), lerp(P[0][1], P[1][1], k / .4)]); else { pts.push(P[1]); var q = (k - .4) / .6; pts.push([lerp(P[1][0], P[2][0], q), lerp(P[1][1], P[2][1], q)]); }
  X.beginPath(); X.moveTo(pts[0][0], pts[0][1]); pts.forEach(function (p) { X.lineTo(p[0], p[1]); }); X.lineWidth = lw || 9; X.strokeStyle = col || INK; X.lineCap = "round"; X.lineJoin = "round"; X.stroke(); }
// plain emphasis band: white, navy lines, navy text, optional two buttons
function band(t, t0, lines, btns) { var k = sm(t, t0, t0 + .5); if (k <= 0) return; X.save(); X.fillStyle = "rgba(20,50,120," + .3 * k + ")"; X.fillRect(0, 0, W, H); X.restore();
  var bw = W * eio(k), y0 = 640, y1 = 1260; X.save(); X.fillStyle = "#FFFFFF"; X.fillRect(0, y0, bw, y1 - y0); X.fillStyle = INK; X.fillRect(0, y0, bw, 9); X.fillRect(W - bw, y1 - 9, bw, 9); X.restore();
  lines.forEach(function (l, i) { text(l[0], 540, 810 + i * 100, l[2] || 74, INK, 800, "center", sm(t, l[1], l[1] + .25)); });
  (btns || []).forEach(function (b, i) { var q = pop(t, b[1]); if (q <= 0) return; var cx = btns.length == 1 ? 540 : (i ? 750 : 330); X.save(); scaleAt(cx, 1110, cl(q, 0, 1.1)); rr(cx - 170, 1050, 340, 120, 60); X.fillStyle = i ? "#FFFFFF" : INK; X.fill(); if (i) { X.lineWidth = 6; X.strokeStyle = INK; X.stroke(); } text(b[0], cx, 1112, b[2] || 48, i ? INK : "#FFFFFF", 800); X.restore(); }); }
var U = { W: W, H: H, HK: HK, n: n, cl: cl, lerp: lerp, seg: seg, sm: sm, eio: eio, eout: eout, back: back, pop: pop, rad: rad, hash: hash, font: font, rr: rr, text: text, tone: tone, scaleAt: scaleAt, chip: chip, popChip: popChip, check: check, band: band, INK: INK, GREEN: GREEN, YEL: YEL, get X() { return X; } };
window.U = U;

// ---------- hook + payoff ----------
var BUF = [0, 1, 2].map(function () { var c = document.createElement("canvas"); c.width = W; c.height = H; return { c: c, x: c.getContext("2d") }; });
function render3d(name, t, B, sub) { var A = null; sub = sub || 1; B.x.setTransform(1, 0, 0, 1, 0, 0); B.x.globalAlpha = 1; B.x.filter = "saturate(1.12) contrast(1.06)";
  for (var i = 0; i < sub; i++) { var a = WORLD.render(name, t - (sub > 1 ? .5 / 30 * i / sub : 0)); if (!A) A = a; B.x.globalAlpha = 1 / (i + 1); B.x.drawImage(WORLD.canvas, 0, 0); }
  B.x.globalAlpha = 1; B.x.filter = "none"; return A; }
function hookText(a) { var sz = RL.hookSize || 70; RL.hookLines.forEach(function (l, i) { tone(l, W / 2, 230 + i * sz * 1.28, sz, a); }); }
function hook(t) { var hk = RL.HITT, sub = RL.blur ? RL.blur(t) : 1, B = BUF[2], A = render3d("hook", Math.min(t, HK), B, sub);
  if (t <= hk + .05 || !A.focal) { X.drawImage(B.c, 0, 0); var zb = RL.zoomBlur ? RL.zoomBlur(t) : 0; if (zb > .02) for (var k = 1; k <= 5; k++) { var s = 1 + .025 * k * zb; X.save(); X.globalAlpha = .16 * zb; scaleAt(W / 2, H * .45, s); X.drawImage(B.c, 0, 0); X.restore(); }
    if (RL.hookOverlay) RL.hookOverlay(t, A); hookText(1); return; }
  // straight zoom into the focal point, then a portal opens into the first scene
  var z = Math.pow(seg(t, hk + .05, HK), 1.7), sc = lerp(1, 9, z), f = A.focal;
  X.save(); X.translate(W / 2, H / 2); X.scale(sc, sc); X.translate(-lerp(W / 2, f[0], Math.min(1, z * 3)), -lerp(H / 2, f[1], Math.min(1, z * 3))); X.drawImage(B.c, 0, 0);
  var ok = seg(t, hk + .2, HK); if (ok > 0) { var B0 = BUF[0], first = RL.SC[0][2]; render3d(first, HK, B0); X.beginPath();
    if (A.portal) A.portal.forEach(function (p, i) { if (i) X.lineTo(p[0], p[1]); else X.moveTo(p[0], p[1]); }); else X.arc(f[0], f[1], lerp(2, 60, Math.pow(ok, 2)), 0, 7);
    X.closePath(); X.shadowColor = "rgba(255,240,190,1)"; X.shadowBlur = 40; X.fillStyle = "#FFF2B8"; X.fill(); X.shadowColor = "transparent"; X.clip(); X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(B0.c, 0, 0); }
  X.restore(); var ta = 1 - sm(t, hk + .1, hk + .25); if (ta > 0) { if (RL.hookOverlay) RL.hookOverlay(t, A, ta); hookText(ta); } }
function payoff(t) { var p = t - RL.P0, sub = RL.blur ? RL.blur(t) : 1, B = BUF[2], A = render3d("pay", t, B, sub); X.drawImage(B.c, 0, 0); if (RL.payOverlay) RL.payOverlay(p, A); hookText(1); }

// ---------- CTA (comment keyword or link in bio) ----------
function cta(t) { var c = RL.cta, t0 = c.t0, a = sm(t, t0 - .25, t0 + .15);
  if (c.word) { text("COMMENT", W / 2, 700, 110, "#FFFFFF", 800, "center", a, true);
    var bx = 190, by = 790, bw = 700, bh = 150; X.save(); X.globalAlpha = a; X.shadowColor = "rgba(0,0,0,.35)"; X.shadowBlur = 30; rr(bx, by, bw, bh, 75); X.fillStyle = "#FFFFFF"; X.fill(); X.restore();
    var word = c.word, nc = Math.floor(word.length * seg(t, t0 + .2, t0 + .2 + .12 * word.length)); text(word.slice(0, nc), bx + 70, by + bh / 2 + 3, 80, GREEN, 800, "left", a);
    X.save(); X.font = font(80, 800); if (nc < word.length || Math.floor(T * 2.5) % 2 == 0) { X.globalAlpha = a; X.fillStyle = INK; X.fillRect(bx + 76 + X.measureText(word.slice(0, nc)).width, by + 42, 5, 66); } X.restore();
    var pk = sm(t, t0 + .3 + .12 * word.length, t0 + .55 + .12 * word.length), pul = 1 + .06 * Math.sin(T * 5) * pk; X.save(); X.globalAlpha = a; X.translate(bx + bw - 75, by + bh / 2); X.scale(pul, pul); X.beginPath(); X.arc(0, 0, 52, 0, 7); X.fillStyle = pk > .5 ? GREEN : "#C9C7C0"; X.fill();
    X.fillStyle = "#FFFFFF"; X.beginPath(); X.moveTo(-18, -22); X.lineTo(26, 0); X.lineTo(-18, 22); X.lineTo(-10, 0); X.closePath(); X.fill(); X.restore();
    var b = sm(t, c.t1, c.t1 + .4); text(c.line1, W / 2, 1050, 50, "#FFFFFF", 700, "center", b, true); text(c.line2, W / 2, 1118, 50, YEL, 800, "center", b, true); }
  else { var k = pop(t, t0); X.save(); scaleAt(540, 860, cl(k, 0, 1.1)); X.globalAlpha = cl(k, 0, 1); X.shadowColor = "rgba(0,0,0,.35)"; X.shadowBlur = 30; rr(190, 780, 700, 160, 80); X.fillStyle = "#FFFFFF"; X.fill(); X.restore();
    if (k > 0) { X.save(); scaleAt(540, 860, cl(k, 0, 1.1)); text("LINK IN BIO", 540, 862, 76, INK, 800, "center", cl(k, 0, 1)); X.restore(); }
    var bob = 14 * Math.sin(T * 5); X.save(); X.globalAlpha = sm(t, t0 + .3, t0 + .6); X.translate(540, 640 + bob); X.fillStyle = YEL; X.beginPath(); X.moveTo(-40, 20); X.lineTo(0, -30); X.lineTo(40, 20); X.closePath(); X.fill(); X.fillRect(-14, 18, 28, 50); X.restore();
    text(c.line1 || "", W / 2, 1050, 50, "#FFFFFF", 700, "center", sm(t, c.t1, c.t1 + .4), true); text(c.line2 || "", W / 2, 1118, 50, YEL, 800, "center", sm(t, c.t1, c.t1 + .4), true); }
  text("dmyor", W / 2, 1300, 56, "#FFFFFF", 800, "center", sm(t, c.t1 + .3, c.t1 + .7) * .9, true); }

// ---------- scenes, captions, grade ----------
var SL = .35;
var GR = (function () { var c = document.createElement("canvas"); c.width = c.height = 256; var g = c.getContext("2d"), d = g.createImageData(256, 256); for (var i = 0; i < d.data.length; i += 4) { var v = hash(i * .013) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 14; } g.putImageData(d, 0, 0); return c; })();
function grade(t) { var g = X.createRadialGradient(W / 2, H * .5, H * .25, W / 2, H * .5, H * .75); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(20,40,70,.14)"); X.fillStyle = g; X.fillRect(0, 0, W, H);
  X.save(); var ox = Math.floor(hash(Math.floor(t * 30)) * 256), oy = Math.floor(hash(Math.floor(t * 30) + 3) * 256); X.fillStyle = X.createPattern(GR, "repeat"); X.translate(-ox, -oy); X.fillRect(ox, oy, W, H); X.restore(); }
function caption(t) {
  if (t < HK || t > RL.cta.t0 - .1) return; for (var h = 0; h < (RL.capHide || []).length; h++) if (t > RL.capHide[h][0] && t < RL.capHide[h][1]) return;
  for (var i = TL.subs.length - 1; i >= 0; i--) { var s = TL.subs[i]; if (t >= s[0] && t < s[1]) {
      var a = sm(t, s[0], s[0] + .1) * (1 - sm(t, s[1] - .08, s[1])); X.font = font(50, 800); var w = X.measureText(s[2]).width;
      X.save(); X.globalAlpha = a * .85; rr(W / 2 - w / 2 - 26, 1453, w + 52, 84, 18); X.fillStyle = INK; X.fill(); X.restore(); text(s[2], W / 2, 1497, 50, "#FFFFFF", 800, "center", a); return; } }
}
function border() { var m = 30; X.save(); rr(m, m, W - 2 * m, H - 2 * m, 26); X.lineWidth = 3; X.strokeStyle = "rgba(255,255,255,.28)"; X.stroke(); X.restore(); }
function frame(t) {
  T = t; X = MAIN; X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.fillStyle = "#3A86FF"; X.fillRect(0, 0, W, H);
  if (t < HK) hook(t);
  else if (t >= RL.P0) payoff(t);
  else { var bi = 0; RL.SC.forEach(function (s) { if (t < s[0] || t > s[1]) return; var pi = s[3] ? seg(t, s[0], s[0] + SL) : 1, po = seg(t, s[1] - SL, s[1]), inK = eio(pi), outK = eio(po), B = BUF[bi++ % 2];
      var A = render3d(s[2], t, B); X = B.x; if (RL.OV[s[2]]) RL.OV[s[2]](t, A); if (s[2] == "cta") cta(t); X = MAIN;
      var off = W * (1 - inK) - W * outK, vel = Math.max(s[3] ? Math.sin(Math.PI * pi) : 0, Math.sin(Math.PI * po));
      if (vel < .04) X.drawImage(B.c, off, 0); else { var N = 7; for (var i = 0; i < N; i++) { X.globalAlpha = 1 / (i + 1); X.drawImage(B.c, off + (i / (N - 1) - .5) * 160 * vel, 0); } X.globalAlpha = 1; } }); }
  grade(t); border(); caption(t);
}
window.__duration = DUR;
Promise.all([document.fonts.load("800 60px Tight"), document.fonts.load("700 60px Tight")]).then(function () { return WORLD.init(); }).then(function () {
  window.__seek = function (t) { frame(t); return Promise.resolve(); };
  frame(0);
  var btn = document.getElementById("playBtn");
  if (btn) btn.onclick = function () { btn.style.display = "none"; var a = new Audio("audio_mixed.mp3"); a.play(); var t0 = performance.now();
    (function loop() { var t = (performance.now() - t0) / 1000; if (t > DUR) return; frame(t); requestAnimationFrame(loop); })(); };
});
})();
