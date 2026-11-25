// Helpers for the fact-twist intro scenes (calm documentary part, t < CFG.twist).
window.KIT = function (L) {
  var V = L.V, M = L.M, mesh = L.mesh, hash = L.hash;
  var K = {};
  K.stage = function (fog) { var S = L.stage({ bg: 0x3A86FF, floor: false, shadow: 3 }); S.fog.near = fog || 8; S.fog.far = (fog || 8) + 10; return S; };
  K.cam = function (fov) { return new THREE.PerspectiveCamera(fov || 30, 1080 / 1920, .01, 80); };
  // slow documentary orbit; pushes in during "what X is..." (CFG.pivot -> CFG.twist)
  K.orbit = function (c, t, tgt, dist, az0, az1, el, fov) { var push = L.sm(t, CFG.pivot, CFG.twist), k = L.seg(t, 0, CFG.twist), az = L.rad(L.lerp(az0, az1, k)), e = L.rad(el - 4 * push), d = dist * 1.65 * (1 - .32 * push);
    var p = V(tgt.x + Math.sin(az) * Math.cos(e) * d, tgt.y + Math.sin(e) * d, tgt.z + Math.cos(az) * Math.cos(e) * d); L.look(c, p, tgt, (fov || 30) - 3 * push); return push; };
  K.skin = function () { return M(0xE9B48F, .55); };
  K.foot = function () { var g = new THREE.Group(), SK = K.skin();
    var sole = mesh(new THREE.SphereGeometry(.1, 32, 20), SK); sole.scale.set(1.05, .55, 2.0); sole.position.set(0, .055, .05); g.add(sole);
    var heel = mesh(new THREE.SphereGeometry(.085, 24, 16), SK); heel.position.set(0, .07, -.13); g.add(heel);
    var ank = mesh(new THREE.CylinderGeometry(.065, .07, .35, 24), SK); ank.position.set(0, .25, -.12); g.add(ank);
    var toes = [];[[-.062, .028, .042], [-.03, .026, .034], [.0, .024, .03], [.03, .022, .027], [.058, .02, .024]].forEach(function (p, i) { var tg = mesh(new THREE.SphereGeometry(p[2], 20, 14), SK); tg.position.set(p[0], .035, .235 - i * .008 - Math.abs(p[0]) * .3); tg.scale.set(1, .85, 1.2); g.add(tg); toes.push(tg);
      var nail = mesh(new THREE.SphereGeometry(p[2] * .55, 14, 10), M(0xF6D3C2, .3)); nail.scale.set(1, .35, 1); nail.position.copy(tg.position).add(V(0, p[2] * .62, p[2] * .35)); g.add(nail); });
    g.userData.toes = toes; return g; };
  K.sprite = function (txt, col, px, font) { var c = document.createElement("canvas"); c.width = c.height = 256; var g = c.getContext("2d"); g.font = (font || "800 180px Tight"); g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 14; g.strokeStyle = "rgba(20,33,61,.9)"; g.strokeText(txt, 128, 136); g.fillStyle = col || "#fff"; g.fillText(txt, 128, 136);
    var t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.setScalar(px || .2); return s; };
  // particle cloud: returns {pts, set(t, fn)} where fn(i, t) -> [x,y,z] or null
  K.points = function (S, n, col, size, add) { var g = new THREE.BufferGeometry(), P = new Float32Array(n * 3); g.setAttribute("position", new THREE.BufferAttribute(P, 3));
    var m = new THREE.PointsMaterial({ color: col, size: size || .02, transparent: true, opacity: .9, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }), pts = new THREE.Points(g, m); pts.frustumCulled = false; S.add(pts);
    return { pts: pts, m: m, set: function (t, fn) { for (var i = 0; i < n; i++) { var p = fn(i, t) || [0, -99, 0]; P[i * 3] = p[0]; P[i * 3 + 1] = p[1]; P[i * 3 + 2] = p[2]; } g.attributes.position.needsUpdate = true; } }; };
  // expanding pulse rings (flat, facing +z unless rotated)
  K.rings = function (S, n, col, r) { var R = []; for (var i = 0; i < n; i++) { var m = new THREE.Mesh(new THREE.RingGeometry((r || .3) * .92, r || .3, 64), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); S.add(m); R.push(m); }
    return { R: R, set: function (t, rate, amp, pos, face) { R.forEach(function (m, i) { var ph = ((t * rate + i / n) % 1); m.position.copy(pos); if (face) m.quaternion.copy(face); m.scale.setScalar(1 + ph * (amp || 2)); m.material.opacity = (1 - ph) * .7; }); } }; };
  K.text = function (w, h, draw) { var c = document.createElement("canvas"); c.width = w; c.height = h; var g = c.getContext("2d"); draw(g, w, h); var t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t; };
  return K;
};
