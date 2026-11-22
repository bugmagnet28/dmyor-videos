// 3D world for "One thing" (same look as the hook): warm dark stage, clay mannequin (Mixamo X Bot), lit props.
// WORLD.init() -> Promise. WORLD.render(name, t) renders scene `name` at film time t into WORLD.canvas and returns screen anchors.
(function () {
  var W = 1080, H = 1920, HK = TL.hk;
  function n(x) { return x + HK; }
  var cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  var R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true });
  R.setPixelRatio(1); R.setSize(W, H, false); R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.0;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  var V = function (x, y, z) { return new THREE.Vector3(x, y, z); };
  function hash(v) { var s = Math.sin(v * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); }
  function cl(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function seg(t, a, b) { return cl((t - a) / (b - a), 0, 1); }
  function sm(t, a, b) { var k = seg(t, a, b); return k * k * (3 - 2 * k); }
  function eout(k) { k = cl(k, 0, 1); return 1 - Math.pow(1 - k, 3); }
  function eio(k) { k = cl(k, 0, 1); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  function back(k) { k = cl(k, 0, 1); var c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }
  function pop(t, t0, d) { return t < t0 ? 0 : back(seg(t, t0, t0 + (d || .4))); }
  function rad(d) { return d * Math.PI / 180; }
  function lin(c) { return new THREE.Color(c).convertSRGBToLinear(); }
  function M(c, r, m, o) { var p = { color: lin(c), roughness: r == null ? .6 : r, metalness: m || 0 }; if (o && o.emissive != null) o.emissive = lin(o.emissive); for (var k in o || {}) p[k] = o[k]; return new THREE.MeshStandardMaterial(p); }
  var CLAY = M(0xFBFAF6, .55), INK = M(0x14213D, .5), SAGE = M(0x06D6A0, .45), SAGEL = M(0x8FE3B8, .5), WOOD = M(0xa0703f, .55), WOODD = M(0x5e3b20, .6), STEEL = M(0x8c9096, .3, .85), PAPERM = M(0xFFFFFF, .9);
  function mesh(g, m, sh) { var o = new THREE.Mesh(g, m); o.castShadow = sh !== false; o.receiveShadow = true; return o; }
  function CT(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; var g = c.getContext("2d"), t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return { c: c, g: g, t: t }; }
  function F(sz, wt) { return (wt || 800) + " " + sz + "px Tight"; }
  function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  // ---------- stage: warm dark void, key + rim light, platform, floating dust ----------
  function shade(hex, k) { var c = new THREE.Color(hex); if (k > 0) c.lerp(new THREE.Color(0xffffff), k); else c.multiplyScalar(1 + k); return c; }
  var BGT = {}; function bgTex(hex) { if (BGT[hex]) return BGT[hex]; var c = document.createElement("canvas"); c.width = 16; c.height = 512; var g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, "#" + shade(hex, -.3).getHexString()); gr.addColorStop(.6, "#" + shade(hex, 0).getHexString()); gr.addColorStop(1, "#" + shade(hex, .4).getHexString()); g.fillStyle = gr; g.fillRect(0, 0, 16, 512); var t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return BGT[hex] = t; }
var DUSTTEX = (function () { var c = document.createElement("canvas"); c.width = c.height = 64; var g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,240,220,1)"); gr.addColorStop(.4, "rgba(255,240,220,.3)"); gr.addColorStop(1, "rgba(255,240,220,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  function stage(o) {
    o = o || {}; var S = new THREE.Scene(); var BG = o.bg || 0x3A86FF; S.background = bgTex(BG); S.fog = new THREE.Fog(lin(shade(BG, .05)), (o.fog0 || 8) + 14, (o.fog1 || 24) + 30);
    S.add(new THREE.HemisphereLight(lin(shade(BG, .55)), lin(shade(BG, -.3)), .6));
    var key = new THREE.DirectionalLight(0xfff3e2, o.key || 1.6); key.position.set(-3, 6, 4.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
    var sc = key.shadow.camera, e = o.shadow || 5; sc.left = -e; sc.right = e; sc.top = e; sc.bottom = -e; sc.near = .5; sc.far = 25; key.shadow.bias = -.0005; S.add(key); S.add(key.target);
    var rim = new THREE.DirectionalLight(0xbfd6ff, 1.3); rim.position.set(3.5, 3, -4); S.add(rim);
    if (o.floor !== false) { var fl = mesh(new THREE.PlaneGeometry(60, 60), M(shade(BG, -.5), 1), false); fl.rotation.x = -Math.PI / 2; fl.position.y = -.07; S.add(fl);
      var disk = mesh(new THREE.CylinderGeometry(o.disk || 2.4, (o.disk || 2.4) + .05, .14, 96), M(shade(BG, -.38), .75)); disk.position.y = -.07; S.add(disk); }
    var N = 260, g = new THREE.BufferGeometry(), P = new Float32Array(N * 3), seed = []; for (var i = 0; i < N; i++) seed.push([hash(i * 1.3) * 8 - 4, hash(i * 2.9) * 5, hash(i * 4.1) * 7 - 4, hash(i * 8.3)]);
    g.setAttribute("position", new THREE.BufferAttribute(P, 3)); var d = new THREE.Points(g, new THREE.PointsMaterial({ map: DUSTTEX, size: .045, color: 0xffffff, transparent: true, opacity: .5, depthWrite: false })); S.add(d);
    S.userData.dust = function (t) { for (var i = 0; i < N; i++) { var s = seed[i]; P[i * 3] = s[0] + .1 * Math.sin(t * .3 + s[3] * 9); P[i * 3 + 1] = s[1] + ((t * .04 + s[3]) % 1) * .8; P[i * 3 + 2] = s[2]; } g.attributes.position.needsUpdate = true; };
    S.userData.key = key; return S;
  }
  function cam(fov) { return new THREE.PerspectiveCamera(fov || 34, W / H, .05, 80); }
  function look(c, p, t, fov, roll) { c.position.copy(p); if (fov) { c.fov = fov; c.updateProjectionMatrix(); } c.up.set(Math.sin(roll || 0), Math.cos(roll || 0), 0); c.lookAt(t); c.updateMatrixWorld(true); }
  function proj(c, v) { var p = v.clone().project(c); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
  function wp(o) { return o.getWorldPosition(new THREE.Vector3()); }

  // ---------- props ----------
  function guitarModel() { var g = new THREE.Group(), body = M(0x5A2E14, .4), top = M(0xC07A35, .45);
    var lb = mesh(new THREE.CylinderGeometry(.2, .2, .1, 48), body); lb.rotation.x = Math.PI / 2; g.add(lb);
    var ub = mesh(new THREE.CylinderGeometry(.155, .155, .1, 48), body); ub.rotation.x = Math.PI / 2; ub.position.y = .25; g.add(ub);
    var wa = mesh(new THREE.BoxGeometry(.24, .2, .1), body); wa.position.y = .13; g.add(wa);
    var tp = mesh(new THREE.CircleGeometry(.195, 48), top, false); tp.position.z = .051; g.add(tp); var tp2 = mesh(new THREE.CircleGeometry(.15, 48), top, false); tp2.position.set(0, .25, .051); g.add(tp2); var tp3 = mesh(new THREE.PlaneGeometry(.23, .2), top, false); tp3.position.set(0, .13, .051); g.add(tp3);
    var hole = mesh(new THREE.CircleGeometry(.055, 32), M(0x1a120c, .9), false); hole.position.set(0, .17, .053); g.add(hole);
    var bridge = mesh(new THREE.BoxGeometry(.12, .025, .015), WOODD); bridge.position.set(0, -.06, .058); g.add(bridge);
    var neck = mesh(new THREE.BoxGeometry(.055, .5, .035), WOODD); neck.position.set(0, .63, .03); g.add(neck);
    var head = mesh(new THREE.BoxGeometry(.075, .14, .03), WOODD); head.position.set(0, .94, .03); head.rotation.x = -.15; g.add(head);
    for (var i = 0; i < 6; i++) { var s = mesh(new THREE.CylinderGeometry(.0018, .0018, .98, 4), STEEL, false); s.position.set(-.017 + i * .0068, .43, .057); g.add(s); }
    for (var i = 0; i < 3; i++) [-1, 1].forEach(function (sd) { var p = mesh(new THREE.CylinderGeometry(.008, .008, .03, 8), STEEL); p.rotation.z = Math.PI / 2; p.position.set(sd * .05, .9 + i * .035, .03); g.add(p); });
    return g; }
  function dumbbell() { var g = new THREE.Group(), b = mesh(new THREE.CylinderGeometry(.022, .022, .46, 16), STEEL); b.rotation.z = Math.PI / 2; g.add(b);
    [-1, 1].forEach(function (s) { for (var k = 0; k < 2; k++) { var p = mesh(new THREE.CylinderGeometry(.12 - k * .025, .12 - k * .025, .05, 32), M(0x1a1a1a, .7)); p.rotation.z = Math.PI / 2; p.position.x = s * (.17 + k * .05); g.add(p); } }); return g; }
  function book() { var g = new THREE.Group(); [-1, 1].forEach(function (s) { var c = mesh(new THREE.BoxGeometry(.3, .016, .4), M(0xC62828, .55)); c.position.set(s * .15, 0, 0); c.rotation.z = s * .14; g.add(c); var p = mesh(new THREE.BoxGeometry(.28, .03, .38), PAPERM); p.position.set(s * .145, .022, 0); p.rotation.z = s * .14; g.add(p); });
    g.rotation.x = 1.1; return g; }
  function cameraModel() { var g = new THREE.Group(); g.add(mesh(new THREE.BoxGeometry(.42, .26, .16), M(0x1c1c1e, .45))); var l = mesh(new THREE.CylinderGeometry(.085, .095, .12, 32), STEEL); l.rotation.x = Math.PI / 2; l.position.z = .13; g.add(l);
    var gl = mesh(new THREE.CircleGeometry(.06, 32), M(0x1b2a33, .1, .5), false); gl.position.z = .192; g.add(gl); var tp = mesh(new THREE.BoxGeometry(.14, .06, .1), M(0x1c1c1e, .45)); tp.position.y = .16; g.add(tp); var bt = mesh(new THREE.CylinderGeometry(.025, .025, .03, 16), M(0xE53935, .4)); bt.position.set(.14, .145, 0); g.add(bt); return g; }
  function laptop() { var g = new THREE.Group(); var b = mesh(new THREE.BoxGeometry(.52, .025, .36), M(0xC4C8CE, .3, .75)); g.add(b); var sg = new THREE.Group(); sg.position.set(0, .012, -.18); sg.rotation.x = -.28; g.add(sg);
    var s = mesh(new THREE.BoxGeometry(.52, .36, .02), M(0xC4C8CE, .3, .75)); s.position.y = .18; sg.add(s); var sc = mesh(new THREE.PlaneGeometry(.47, .31), M(0x0d2a5c, .3, 0, { emissive: 0x3A86FF, emissiveIntensity: .8 }), false); sc.position.set(0, .18, .011); sg.add(sc); g.rotation.x = .35; return g; }
  function brush() { var g = new THREE.Group(); var h = mesh(new THREE.CylinderGeometry(.022, .03, .42, 16), WOOD); g.add(h); var f = mesh(new THREE.CylinderGeometry(.034, .034, .09, 16), STEEL); f.position.y = .25; g.add(f);
    var tip = mesh(new THREE.ConeGeometry(.036, .13, 16), M(0xFB5607, .5)); tip.position.y = .36; g.add(tip); g.rotation.z = -.6; return g; }
  var ICONF = [guitarModel, dumbbell, book, cameraModel, laptop, brush];

  // ---------- character (Mixamo X Bot, recoloured clay + sage joints) ----------
  var GLB = null;
  function b64(x) { return Uint8Array.from(atob(x), function (c) { return c.charCodeAt(0); }).buffer; }
  function relQ(root, bone) { return root.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(bone.getWorldQuaternion(new THREE.Quaternion())); }
  // a human (Mixamo "Michelle") driven by the X Bot animation rig: the hidden X Bot is animated, its bone rotations are retargeted onto the human every frame
  var ANIM = {}, ANIMS = ["shrug", "sad_walk", "sad_idle", "think"];
  function loadAnims() { return Promise.all(ANIMS.map(function (nm) { return fetch("../choices-series/anims/" + nm + ".json").then(function (r) { return r.json(); }).then(function (j) { var c = THREE.AnimationClip.parse(j); c.name = nm; ANIM[nm] = { clip: c, hips: j.hips }; }); })); }
  function hipsAt(h, t) { if (!h) return [0, 0, 0]; var T = h.times, n = T.length; if (t <= T[0]) return h.v[0]; if (t >= T[n - 1]) return h.v[n - 1]; var lo = 0, hi = n - 1; while (hi - lo > 1) { var m = (lo + hi) >> 1; if (T[m] <= t) lo = m; else hi = m; } var k = (t - T[lo]) / (T[hi] - T[lo]); return [0, 1, 2].map(function (i) { return h.v[lo][i] + (h.v[hi][i] - h.v[lo][i]) * k; }); }
  function actAt(t, list) { var best = null; (list || []).forEach(function (e) { if (t < e[1] || t > e[2]) return; var w = sm(t, e[1], e[1] + .3) * (1 - sm(t, e[2] - .3, e[2])) * (e[3] == null ? 1 : e[3]); if (!best || w > best[1]) best = [e[0], w, t - e[1]]; }); return best && best[1] > .01 ? best : null; }
  function parseChar() { return new Promise(function (res) { var L = new GLTFLoader(); L.parse(b64(XBOT_B64), "", function (xb) { L.parse(b64(MICH_B64), "", function (hm) {
    var D = xb.scene, Hm = hm.scene, DB = {}, HB = {}, order = [];
    D.traverse(function (o) { if (o.isBone) DB[o.name] = o; });
    Hm.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } if (o.isBone) { HB[o.name.replace("mixamorig", "")] = o; order.push(o.name); } });
    D.updateMatrixWorld(true); Hm.updateMatrixWorld(true); var SR = {}, TR = {}; order.forEach(function (nm) { if (DB[nm]) { SR[nm] = relQ(D, DB[nm]).invert(); TR[nm] = relQ(Hm, Hm.getObjectByName(nm)); } });
    var mixer = new THREE.AnimationMixer(D), act = {}; xb.animations.forEach(function (a) { act[a.name] = mixer.clipAction(a); act[a.name].play(); act[a.name].setEffectiveWeight(0); });
    for (var an in ANIM) { act[an] = mixer.clipAction(ANIM[an].clip); act[an].play(); act[an].setEffectiveWeight(0); }
    var drvB = {}; for (var k in DB) drvB[k.replace("mixamorig", "")] = DB[k];
    var c = { root: Hm, bones: HB, mixer: mixer, act: act, drv: { root: D, bones: drvB } };
    c.retarget = function () { D.updateMatrixWorld(true); Hm.updateMatrixWorld(true); var hq = Hm.getWorldQuaternion(new THREE.Quaternion());
      order.forEach(function (nm) { var sb = DB[nm]; if (!sb) return; var tb = Hm.getObjectByName(nm), d = relQ(D, sb).multiply(SR[nm]), tw = hq.clone().multiply(d.multiply(TR[nm])), pq = tb.parent.getWorldQuaternion(new THREE.Quaternion()); tb.quaternion.copy(pq.invert().multiply(tw)); tb.updateMatrixWorld(true); }); };
    res(c); }); }); }); }
  // o: {t, walk:[w, tw], sad:w, shake:[w, ts], agree:[w, ta]}
  function pose(c, o) { var w = { idle: 1, walk: 0, sad_pose: 0, headShake: 0, agree: 0 };
    if (o.walk) { w.walk = o.walk[0]; c.act.walk.time = (o.walk[1] % c.act.walk.getClip().duration); }
    if (o.sad) w.sad_pose = o.sad; if (o.shake) { w.headShake = o.shake[0]; c.act.headShake.time = cl(o.shake[1], 0, 2.5); } if (o.agree) { w.agree = o.agree[0]; c.act.agree.time = cl(o.agree[1], 0, 1.8); }
    var xa = o.act && ANIM[o.act[0]] ? o.act : null; if (xa) { w[xa[0]] = xa[1]; c.act[xa[0]].time = xa[2] % ANIM[xa[0]].clip.duration; }
    w.idle = Math.max(0, 1 - w.walk - w.sad_pose - w.headShake - w.agree - (xa ? xa[1] : 0)); c.act.idle.time = (o.t || 0) % c.act.idle.getClip().duration;
    for (var k in c.act) c.act[k].setEffectiveWeight(w[k] || 0); c.mixer.update(0); c.retarget(); c.root.updateMatrixWorld(true); }
  function bendHead(c, x) { c.drv.bones.Neck.rotateX(x * .6); c.drv.bones.Spine2.rotateX(x * .4); c.retarget(); c.root.updateMatrixWorld(true); }
  function aim(bone, childPos, desired) { var p = wp(bone), v1 = childPos.clone().sub(p).normalize(), v2 = desired.clone().sub(p).normalize(); var q = new THREE.Quaternion().setFromUnitVectors(v1, v2);
    var wq = bone.getWorldQuaternion(new THREE.Quaternion()), pq = bone.parent.getWorldQuaternion(new THREE.Quaternion()); bone.quaternion.copy(pq.invert().multiply(q.multiply(wq))); bone.updateMatrixWorld(true); }
  function ikArm(c, side, target, pole, k) { var up = c.bones[side + "Arm"], fo = c.bones[side + "ForeArm"], ha = c.bones[side + "Hand"]; c.root.updateMatrixWorld(true);
    var a = wp(up), b = wp(fo), h = wp(ha); target = h.clone().lerp(target, k == null ? 1 : k); var l1 = a.distanceTo(b), l2 = b.distanceTo(h), d = Math.min(a.distanceTo(target), l1 + l2 - .002), dir = target.clone().sub(a).normalize();
    var x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), hh = Math.sqrt(Math.max(0, l1 * l1 - x * x)), pv = pole.clone().sub(a); pv.sub(dir.clone().multiplyScalar(pv.dot(dir))).normalize();
    var elbow = a.clone().addScaledVector(dir, x).addScaledVector(pv, hh); aim(up, b, elbow); aim(fo, wp(ha), target); }

  // ---------- chart (scenes 2 + 4) ----------
  var CW = 2.2, CH = 2.6, CX0 = -1.1, CY0 = .35;
  function real(x) { return x < .62 ? .05 * x / .62 : .05 + Math.pow((x - .62) / .38, 2.4) * .9; }
  function cpt(x, y) { return V(CX0 + x * CW, CY0 + y * CH, 0); }
  function chart(S) { var g = new THREE.Group(); S.add(g);
    var bt = CT(1100, 1400), q = bt.g; q.fillStyle = "#FFFFFF"; q.fillRect(0, 0, 1100, 1400); q.strokeStyle = "rgba(40,80,120,.10)"; q.lineWidth = 2; for (var i = 0; i < 1100; i += 70) { q.beginPath(); q.moveTo(i, 0); q.lineTo(i, 1400); q.stroke(); } for (var j = 0; j < 1400; j += 70) { q.beginPath(); q.moveTo(0, j); q.lineTo(1100, j); q.stroke(); }
    q.fillStyle = "#14213D"; q.font = F(40); q.textAlign = "right"; q.fillText("DAYS", 1040, 1340); q.save(); q.translate(55, 160); q.rotate(-Math.PI / 2); q.textAlign = "right"; q.fillText("RESULTS", 0, 0); q.restore(); bt.t.needsUpdate = true;
    var board = mesh(new THREE.BoxGeometry(CW + .5, CH + .6, .06), [M(0xF4F8FB), M(0xF4F8FB), M(0xF4F8FB), M(0xF4F8FB), M(0xffffff, .9, 0, { map: bt.t }), M(0xF4F8FB)]); board.position.set(0, CY0 + CH / 2 - .05, -.09); g.add(board);
    var ax = mesh(new THREE.BoxGeometry(CW + .12, .035, .05), INK); ax.position.set(0, CY0, 0); g.add(ax); var ay = mesh(new THREE.BoxGeometry(.035, CH + .1, .05), INK); ay.position.set(CX0, CY0 + CH / 2, 0); g.add(ay);
    var pts = []; for (var i = 0; i <= 80; i++) pts.push(cpt(i / 80, real(i / 80)).add(V(0, 0, .03))); var curve = new THREE.CatmullRomCurve3(pts); var tube = mesh(new THREE.TubeGeometry(curve, 240, .028, 10, false), INK); g.add(tube);
    var dash = []; for (var i = 0; i < 22; i++) { var a = i / 22 * .62, b = a + .018, p0 = cpt(a, a * 1.3), p1 = cpt(b, b * 1.3), d = mesh(new THREE.BoxGeometry(p0.distanceTo(p1) * 1.6, .02, .02), M(0x93A3B5, .7)); d.position.copy(p0.clone().lerp(p1, .5)).add(V(0, 0, .02)); d.rotation.z = Math.atan2(p1.y - p0.y, p1.x - p0.x); g.add(d); dash.push(d); }
    var dot = mesh(new THREE.SphereGeometry(.06, 24, 16), M(0x06D6A0, .35, 0, { emissive: 0x06D6A0, emissiveIntensity: .5 })); g.add(dot);
    var tot = tube.geometry.index.count;
    return { g: g, real: function (k) { tube.geometry.setDrawRange(0, Math.floor(k * 240) * 10 * 6); tube.visible = k > 0; }, exp: function (k) { dash.forEach(function (d, i) { d.visible = i / 22 < k; }); }, dot: dot }; }

  // ---------- confetti ----------
  function confetti(S) { var N = 160, g = new THREE.PlaneGeometry(.05, .028), m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .6 }), im = new THREE.InstancedMesh(g, m, N), cols = [0xFFBE0B, 0xFB5607, 0xFF006E, 0x8338EC, 0x3A86FF, 0x06D6A0];
    for (var i = 0; i < N; i++) im.setColorAt(i, new THREE.Color(cols[i % 6])); im.castShadow = true; S.add(im); var o = new THREE.Object3D();
    return function (dt, origin) { im.visible = dt > 0 && dt < 3.2; if (!im.visible) return; for (var i = 0; i < N; i++) { var side = i % 2 ? 1 : -1, vx = -side * (.6 + hash(i * 3.1) * 1.6), vy = 3.2 + hash(i * 5.7) * 2.4, vz = (hash(i * 7.3) - .5) * 1.5, drag = Math.min(dt, .9) + Math.max(0, dt - .9) * .25;
        o.position.set(origin.x + side * 1.3 + vx * drag, origin.y + vy * drag - 4.9 * drag * drag + Math.max(0, dt - .9) * -.4, origin.z + vz * drag); o.rotation.set(dt * (5 + hash(i) * 9), dt * (3 + hash(i * 2) * 7), dt * 4); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
      im.instanceMatrix.needsUpdate = true; }; }

  // ---------- scenes ----------
  var SC = {}, CH4 = [];
  function build(chars) {
    // ===== S1: six skills, all but one fall away
    (function () { var S = stage({ bg: 0x3A86FF }), c = cam(34), icons = [], C = chars[0]; S.add(C.root); C.root.scale.setScalar(.82);
      ICONF.forEach(function (f, i) { var m = f(); m.scale.setScalar(i == 0 ? .8 : 1); S.add(m); icons.push(m); });
      var ring = new THREE.Mesh(new THREE.TorusGeometry(.95, .02, 8, 2), M(0xFFBE0B, .35, 0, { emissive: 0xFFBE0B, emissiveIntensity: .45 })); ring.position.set(0, 2.05, 0); S.add(ring); var ringK = -1;
      SC.one = { S: S, c: c, u: function (t, A) { var fall = sm(t, n(2.18), n(2.9)), cx = 0, cy = 2.05;
        icons.forEach(function (m, i) { var an = rad(90 - i * 60), r = 1.0, x = cx + Math.cos(an) * r, y = cy + Math.sin(an) * r * .95, k = pop(t, HK + .15 + i * .12), s = cl(k, 0, 1.25) * (i == 0 ? .55 : .8);
          if (i == 0) { var g = eio(fall); m.position.set(lerp(x, cx, g), lerp(y, cy - .45, g), lerp(0, .3, g)); m.scale.setScalar(s * (1 + 1.1 * g)); m.rotation.set(0, Math.sin(t * .8) * .35 * (1 - g) + Math.sin(t * .6) * .15, 0); return; }
          var ft = Math.max(0, t - n(2.18) - i * .05); m.position.set(x + (i % 2 ? .3 : -.3) * ft, y - 4.9 * ft * ft, ft * .5); m.rotation.set(t * .5 + ft * 4 * (i % 2 ? 1 : -1), t * .7 + i, ft * 3); m.scale.setScalar(s); m.visible = k > 0 && m.position.y > -3; });
        var rk = sm(t, n(3.55), n(4.2)); if (Math.abs(rk - ringK) > .004) { ring.geometry.dispose(); ring.geometry = new THREE.TorusGeometry(1.05, .022, 10, Math.max(2, Math.round(160 * rk)), Math.max(.001, rk * Math.PI * 2)); ringK = rk; } ring.visible = rk > 0; ring.rotation.z = Math.PI / 2; ring.position.set(0, cy - .45 + .45, .3);
        var ap = sm(t, n(4.3), n(4.9)); C.root.position.set(lerp(1.9, .72, ap), 0, .9); C.root.rotation.y = lerp(-1.3, -.5, ap); pose(C, { t: t, walk: ap < 1 ? [1 - ap * ap, t * 1.1] : null, act: actAt(t, [["shrug", n(4.95), n(6.9)]]) });
        look(c, V(.15, 1.85, 8.0 - .5 * sm(t, HK, n(6.85))), V(0, 1.8, 0), 34); A.one = proj(c, V(0, 3.4, 0)); A.q = proj(c, V(.72, 2.25, .9)); } }; })();

    // ===== S2: chart, what we expect vs real results
    (function () { var S = stage({ bg: 0x3580F7, disk: 2.0 }), c = cam(34), ch = chart(S);
      SC.graph = { S: S, c: c, u: function (t, A) { var rk = sm(t, n(7.4), n(8.9)); ch.real(rk); ch.exp(sm(t, n(8.9), n(9.6))); var p = cpt(rk, real(rk)); ch.dot.position.copy(p).add(V(0, 0, .05)); ch.dot.visible = rk > .02;
        var z = sm(t, n(6.5), n(10.2)); look(c, V(.6 - .5 * z, 1.75, 9.4 - .7 * z), V(0, 1.68, 0), 34, -.02); A.exp = proj(c, cpt(.32, .62)); A.real = proj(c, cpt(.8, .98)); } }; })();

    // ===== S3: the guitar story (room, wall calendar, tear-off days)
    (function () { var S = stage({ bg: 0x3F8BFF, disk: 0.01, shadow: 4 }), c = cam(32), C = chars[1]; S.add(C.root);
      var floorT = CT(512, 512), q = floorT.g; q.fillStyle = "#8B5A2B"; q.fillRect(0, 0, 512, 512); for (var i = 0; i < 8; i++) { q.fillStyle = i % 2 ? "#7E5126" : "#94612F"; q.fillRect(0, i * 64, 512, 62); q.fillStyle = "rgba(0,0,0,.25)"; q.fillRect(0, i * 64 + 62, 512, 2); } floorT.t.wrapS = floorT.t.wrapT = THREE.RepeatWrapping; floorT.t.repeat.set(3, 3); floorT.t.needsUpdate = true;
      var fl = mesh(new THREE.PlaneGeometry(7, 6), M(0xffffff, .8, 0, { map: floorT.t }), false); fl.rotation.x = -Math.PI / 2; fl.position.z = -.5; S.add(fl);
      var wall = mesh(new THREE.BoxGeometry(7, 4, .1), M(0x5C9BFF, .95)); wall.position.set(0, 2, -2.2); S.add(wall); var sk = mesh(new THREE.BoxGeometry(7, .12, .04), M(0xFBFAF6, .6)); sk.position.set(0, .06, -2.13); S.add(sk);
      // lamp
      var lamp = new THREE.Group(); lamp.position.set(-1.25, 0, -1.4); S.add(lamp); var lp = mesh(new THREE.CylinderGeometry(.02, .02, 1.5, 12), INK); lp.position.y = .75; lamp.add(lp); var lb = mesh(new THREE.CylinderGeometry(.16, .18, .03, 24), INK); lamp.add(lb);
      var sh = mesh(new THREE.CylinderGeometry(.14, .26, .3, 32, 1, true), M(0xFBFAF6, .8, 0, { side: THREE.DoubleSide, emissive: 0xffc890, emissiveIntensity: .45 })); sh.position.y = 1.55; lamp.add(sh); var pl = new THREE.PointLight(0xffc48a, 1.2, 5, 2); pl.position.y = 1.45; lamp.add(pl);
      // calendar: base pad + tearing page
      function calTex(d) { var t = CT(400, 440), g = t.g; g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 400, 440); g.fillStyle = "#FF006E"; g.fillRect(0, 0, 400, 110); g.fillStyle = "#fff"; g.font = F(54); g.textAlign = "center"; g.fillText("DAY", 200, 78); g.fillStyle = "#14213D"; g.font = F(210); g.fillText(String(d), 200, 360); t.t.needsUpdate = true; return t.t; }
      var CTX = { 1: calTex(1), 10: calTex(10), 11: calTex(11) }, pad = mesh(new THREE.BoxGeometry(.56, .62, .05), M(0xffffff, .8, 0, { map: CTX[1] })), page = mesh(new THREE.PlaneGeometry(.56, .62), M(0xffffff, .8, 0, { map: CTX[1], side: THREE.DoubleSide }));
      var CAL = V(.55, 2.0, -2.13); pad.position.copy(CAL); S.add(pad); var pg = new THREE.Group(); pg.position.copy(CAL).add(V(0, .31, .03)); S.add(pg); page.position.y = -.31; pg.add(page);
      [-1, 1].forEach(function (s) { var r = mesh(new THREE.TorusGeometry(.03, .008, 8, 16), STEEL); r.position.copy(CAL).add(V(s * .16, .31, .04)); S.add(r); });
      var gtr = guitarModel(); S.add(gtr);
      var notes = []; for (var i = 0; i < 5; i++) { var nt = new THREE.Group(), hd = mesh(new THREE.SphereGeometry(.045, 16, 12), INK); hd.scale.set(1.2, .9, .8); nt.add(hd); var st = mesh(new THREE.CylinderGeometry(.008, .008, .2, 8), INK); st.position.set(.045, .1, 0); nt.add(st); var fl2 = mesh(new THREE.BoxGeometry(.07, .025, .01), INK); fl2.position.set(.075, .19, 0); fl2.rotation.z = -.5; nt.add(fl2); S.add(nt); notes.push(nt); }
      var GHOLD = new THREE.Matrix4(), tmpQ = new THREE.Quaternion();
      SC.guitar = { S: S, c: c, u: function (t, A) {
        var day = t < n(14.38) ? 1 : t < n(17.18) ? 10 : 11, prevDay = t < n(14.38) ? 1 : t < n(17.18) ? 1 : 10, tearT = t < n(14.38) ? -9 : t < n(17.18) ? n(14.38) : n(17.18);
        pad.material.map = CTX[day]; var tk = seg(t, tearT, tearT + .9); page.material.map = CTX[prevDay]; pg.visible = tk > 0 && tk < 1; pg.rotation.set(-tk * 2.2, 0, tk * .6); pg.position.set(CAL.x + tk * .4, CAL.y + .31 - 1.6 * tk * tk, CAL.z + .03 + tk * .8);
        var leaveT = n(18.6), turn = sm(t, leaveT, leaveT + .45), walkK = Math.max(0, t - leaveT - .3), wx = -.85 * walkK;
        C.root.position.set(.05 + wx, 0, -.35); C.root.rotation.y = lerp(0, -Math.PI / 2, turn);
        var sad = t > n(14.6) ? .45 * sm(t, n(14.6), n(15.4)) : 0; if (t > n(17.3)) sad = .7;
        pose(C, { t: t, sad: walkK > 0 ? 0 : sad, act: walkK > 0 ? ["sad_walk", sm(walkK, 0, .25), walkK * 1.05] : null });
        bendHead(C, t > n(15.0) && walkK <= 0 ? .25 : 0);
        // guitar: leaning on the floor -> picked up -> held -> thrown down
        var pick = eio(seg(t, n(10.4), n(11.3))), drop = t > n(18.25), spine = C.bones.Spine1; spine.updateMatrixWorld(true);
        var hold = new THREE.Object3D(); hold.position.copy(spine.localToWorld(V(-6, -4, 22))); hold.quaternion.copy(C.root.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(.08, 0, rad(-58)))); hold.position.add(V(0, -.18, 0));
        var floorP = V(.7, .5, -.6), floorQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.25, 0, rad(12)));
        if (!drop) { gtr.position.copy(floorP).lerp(hold.position, pick); gtr.quaternion.copy(floorQ).slerp(hold.quaternion, pick); if (t > n(11.3)) { var sw = Math.sin(t * 6) * .01; gtr.position.y += sw; } }
        else { var dt = t - n(18.25), k = Math.min(1, dt / .42), land = V(.75, .1, .35), p0 = hold.position; gtr.position.set(lerp(p0.x, land.x, k), lerp(p0.y, land.y, k) + Math.sin(k * Math.PI) * .25, lerp(p0.z, land.z, k));
          if (dt > .42) { var b = dt - .42; gtr.position.y = .1 + Math.abs(Math.sin(b * 14)) * .07 * Math.exp(-b * 7); }
          gtr.quaternion.copy(hold.quaternion).slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, rad(70))), eout(k)); }
        gtr.updateMatrixWorld(true);
        // hands follow the guitar while it is held
        var hk = drop ? 1 - sm(t, n(18.25), n(18.45)) : pick; if (hk > 0) { var strum = t > n(11.4) && t < n(18.2) ? Math.sin(t * (t < n(14.38) ? 9 : 15)) * .05 : 0;
          var shake = t > n(13.0) && t < n(14.2) ? Math.sin(t * 70) * .015 : 0;
          ikArm(C, "Left", gtr.localToWorld(V(.0, .62 + shake, .06)), V(.5, .6, -1), hk); ikArm(C, "Right", gtr.localToWorld(V(.02, .02 + strum, .1)), V(-.4, .9, -1), hk); }
        // notes: day 1 clean rise, day 10 crooked and falling
        var bad = t > n(15.4); notes.forEach(function (nt, i) { var ph = ((t - n(11.5)) * .7 + i * .2) % 1, on = t > n(11.5) && t < n(18.2); nt.visible = on; if (!on) return; var base = gtr.localToWorld(V(0, .2, .1));
          nt.position.set(base.x + .3 + ph * .9, base.y + .2 + ph * 1.1 - (bad ? ph * ph * 1.8 : 0), base.z + .1); nt.rotation.z = bad ? ph * 3 : Math.sin(ph * 6) * .2; nt.scale.setScalar(Math.sin(ph * Math.PI) * 1.1); });
        var dolly = sm(t, n(9.85), n(20.9)); look(c, V(1.0 - .5 * dolly, 1.5, 5.0 - .5 * dolly), V(.05 - .5 * walkK * .2, 1.2, -.7), 32);
        A.ouch = proj(c, gtr.localToWorld(V(0, .75, 0)).add(V(-.3, .25, 0))); A.head = proj(c, wp(C.bones.Head).add(V(-.2, .45, 0))); } }; })();

    // ===== S4a: the mini man walks the chart and leaves at the boring part; confetti
    (function () { var S = stage({ bg: 0x3A86FF, disk: 2.0 }), c = cam(34), ch = chart(S), C = chars[2], conf = confetti(S); C.root.scale.setScalar(.3); S.add(C.root); ch.real(1); ch.exp(0); ch.dot.visible = false;
      var mg = guitarModel(); mg.scale.setScalar(.32); mg.position.copy(cpt(.88, real(.88))).add(V(0, .26, .1)); S.add(mg);
      SC.sarc = { S: S, c: c, u: function (t, A) { var w = seg(t, n(20.9), n(23.45)), lv = Math.max(0, t - n(23.5)), x = cl(lerp(0, .36, w) - lv * .12, -.2, 1), turn = sm(t, n(23.45), n(23.8));
        var p = cpt(Math.max(0, x), real(Math.max(0, x))).add(V(0, .03, .03)); if (x < 0) p.x = CX0 + x * CW; if (x < -.02) p.y -= 3 * Math.pow(-x - .02, 1.2) * 6;
        C.root.position.copy(p); C.root.rotation.y = lerp(Math.PI / 2, -Math.PI / 2, turn); pose(C, { t: t, walk: [1, (t - n(20.9)) * 1.05], sad: 0 }); C.root.visible = p.y > -1;
        mg.rotation.y = Math.sin(t * 1.3) * .5; conf(t - n(25.2), V(0, .6, .6));
        look(c, V(.4, 1.8, 9.0 - .5 * sm(t, n(20.6), n(26.3))), V(0, 1.66, 0), 34, .02); A.bor = proj(c, cpt(.3, .3)); A.foryou = proj(c, cpt(.88, real(.88) + .25)); A.b0 = proj(c, cpt(.02, .12)); A.b1 = proj(c, cpt(.6, .12)); } }; })();

    // ===== S4b: five beginnings, each stopped at day 11 (flip-in cards with 3D icons)
    (function () { var S = stage({ bg: 0x3683FA, disk: 0.01 }), c = cam(34), conf = confetti(S), cards = [], titles = ["GUITAR", "GYM", "READING", "PHOTOS", "CODING"];
      titles.forEach(function (ti, i) { var tx = CT(600, 400), g = tx.g; g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 600, 400); g.fillStyle = "#14213D"; g.font = F(64); g.textAlign = "left"; g.fillText("DAY 11", 250, 150); g.fillStyle = "#7D8DA0"; g.font = F(40); g.fillText(ti, 250, 215);
        g.strokeStyle = "#14213D"; g.lineWidth = 10; g.lineCap = "round"; g.beginPath(); g.moveTo(250, 300); g.lineTo(470, 300); g.stroke(); g.beginPath(); g.moveTo(490, 270); g.lineTo(550, 330); g.moveTo(550, 270); g.lineTo(490, 330); g.stroke(); tx.t.needsUpdate = true;
        var grp = new THREE.Group(), card = mesh(new THREE.BoxGeometry(1.2, .8, .05), [M(0xFBFAF6), M(0xFBFAF6), M(0xFBFAF6), M(0xFBFAF6), M(0xffffff, .85, 0, { map: tx.t }), M(0x06D6A0)]); grp.add(card);
        var ic = ICONF[i](); ic.scale.setScalar(i == 0 ? .38 : .7); ic.position.set(-.34, i == 0 ? -.15 : 0, .18); grp.add(ic); var col = i % 2, row = Math.floor(i / 2); grp.position.set(i == 4 ? 0 : (col ? .66 : -.66), 2.9 - row * .95, 0); S.add(grp); cards.push({ g: grp, ic: ic }); });
      SC.cards = { S: S, c: c, u: function (t, A) { cards.forEach(function (cd, i) { var k = sm(t, n(26.8) + i * .28, n(27.25) + i * .28); cd.g.rotation.y = lerp(-Math.PI / 2, 0, eout(k)) + .08 * Math.sin(t * .8 + i); cd.g.visible = k > 0; cd.ic.rotation.y = t * .8; });
        conf(t - n(25.2), V(0, 3.4, .5)); look(c, V(0, 2.0, 8.4 - .4 * sm(t, n(25.95), n(30.4))), V(0, 1.95, 0), 34); A.stamp = proj(c, V(0, .35, 0)); } }; })();

    // ===== S5: two lanes into the distance: results show up late, choices every day
    (function () { var S = stage({ bg: 0x3F8BFF, disk: 0.01, fog0: 5, fog1: 17 }), c = cam(40);
      [-.5, .5].forEach(function (x) { var l = mesh(new THREE.BoxGeometry(.56, .04, 9.5), M(0xF4F8FB, .8)); l.position.set(x, 0, -3.6); S.add(l); [-1, 1].forEach(function (s2) { var r = mesh(new THREE.BoxGeometry(.03, .06, 9.5), x < 0 ? M(0xFFBE0B, .5) : M(0x06D6A0, .5)); r.position.set(x + s2 * .28, .02, -3.6); S.add(r); }); });
      var sh = new THREE.Shape(); for (var i = 0; i < 10; i++) { var r = i % 2 ? .12 : .28, a = Math.PI / 2 + i * Math.PI / 5; if (i) sh.lineTo(Math.cos(a) * r, Math.sin(a) * r); else sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
      var star = mesh(new THREE.ExtrudeGeometry(sh, { depth: .08, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 2 }), M(0xFFBE0B, .35, .1, { emissive: 0xFFBE0B, emissiveIntensity: .5 })); star.geometry.center(); S.add(star);
      var balls = []; for (var i = 0; i < 28; i++) { var b = mesh(new THREE.SphereGeometry(.075, 20, 14), i % 7 == 6 ? M(0xFFBE0B, .4) : M(0x06D6A0, .4)); b.position.set(.5, .11, .5 - i * .3); S.add(b); balls.push(b); }
      SC.time = { S: S, c: c, u: function (t, A) { var k = pop(t, n(32.8)); star.scale.setScalar(Math.max(.001, k)); star.visible = k > 0; star.position.set(-.5, .55 + .05 * Math.sin(t * 2), -7.4); star.rotation.y = t * 1.6;
        balls.forEach(function (b, i) { var q = pop(t, n(33.95) + i * .062, .3); b.scale.setScalar(Math.max(.001, q)); b.visible = q > 0; });
        var z = sm(t, n(30.05), n(36.3)); look(c, V(.05, 1.3, 3.1 - .9 * z), V(0, .15, -3.6), 40); A.res = proj(c, V(-.5, .22, -1.2)); A.cho = proj(c, V(.5, .22, -1.2)); A.late = proj(c, V(-.5, 1.05, -7.4)); A.every = proj(c, V(.5, .55, -2.4)); } }; })();

    // ===== S6: day 11 with ten days behind him he cannot see; then the thought cloud
    (function () { var S = stage({ bg: 0x3580F7, disk: 0.01, fog0: 6, fog1: 18 }), c = cam(34), C = chars[3]; S.add(C.root); var ghosts = [];
      for (var i = 0; i < 10; i++) { var z = -(10 - i) * .62 - .2, gx = -(10 - i) * .26 - .3, m = mesh(new THREE.BoxGeometry(.52, .05, .52), M(0xFFFFFF, .5, 0, { transparent: true, opacity: .3 }), false); m.position.set(gx, .025, z);
        var e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineDashedMaterial({ color: 0xFBFAF6, dashSize: .04, gapSize: .03, transparent: true, opacity: .45 })); e.computeLineDistances(); m.add(e);
        var ck = new THREE.Group(), cm = M(0xFFFFFF, .5, 0, { transparent: true, opacity: .2 }), a1 = mesh(new THREE.BoxGeometry(.13, .02, .035), cm, false), a2 = mesh(new THREE.BoxGeometry(.26, .02, .035), cm, false); a1.position.set(-.07, 0, .04); a1.rotation.y = -.8; a2.position.set(.06, 0, -.01); a2.rotation.y = .75; ck.add(a1, a2); ck.position.y = .04; m.add(ck);
        S.add(m); ghosts.push({ m: m, e: e, cm: cm }); }
      var tt = CT(256, 256); tt.g.fillStyle = "#FFBE0B"; tt.g.fillRect(0, 0, 256, 256); tt.g.fillStyle = "#14213D"; tt.g.font = F(120); tt.g.textAlign = "center"; tt.g.fillText("11", 70, 230); tt.t.needsUpdate = true;
      var t11 = mesh(new THREE.BoxGeometry(1.1, .07, 1.1), [M(0xFFBE0B), M(0xFFBE0B), M(0xffffff, .8, 0, { map: tt.t }), M(0xFFBE0B), M(0xFFBE0B), M(0xFFBE0B)]); t11.position.set(0, .035, .2); S.add(t11);
      var xs = [1, -1].map(function (sd) { var b = mesh(new THREE.BoxGeometry(.6, .025, .05), INK, false); b.position.set(.42, .085, .55); b.scale.y = 1; b.rotation.y = sd * Math.PI / 4; S.add(b); return b; });
      var cloud = new THREE.Group(); [[0, 0, .26], [.3, .05, .2], [-.3, .04, .21], [.15, .22, .2], [-.16, .2, .19], [.45, -.08, .15], [-.45, -.07, .15], [0, -.12, .2]].forEach(function (p) { var b = mesh(new THREE.SphereGeometry(p[2], 24, 18), M(0xFFFFFF, .7)); b.position.set(p[0], p[1], 0); b.scale.z = .6; cloud.add(b); });
      [[.42, -.42, .07], [.55, -.6, .05]].forEach(function (p) { var b = mesh(new THREE.SphereGeometry(p[2], 16, 12), M(0xFFFFFF, .7)); b.position.set(p[0], p[1], 0); cloud.add(b); }); cloud.position.set(-.05, 2.5, .3); S.add(cloud);
      function upd(t, A, mode) { C.root.position.set(0, 0, .2); C.root.rotation.y = 0; pose(C, { t: t, act: actAt(t, mode == "b" ? [["think", n(43.3), n(47.4)]] : [["sad_idle", n(35.8), n(43.9)]]) });
        ghosts.forEach(function (g, i) { var k = pop(t, n(36.5) + i * .05, .3); g.m.scale.setScalar(Math.max(.001, k)); var gl = .15 + .55 * sm(t, n(41.2), n(41.6)) * (.6 + .4 * Math.sin(t * 6 + i)); g.e.material.opacity = .45 + .5 * gl; g.cm.opacity = .25 + .6 * gl; });
        var xk = sm(t, n(37.8), n(38.2)); xs.forEach(function (b, i) { var k = seg(xk, i * .5, i * .5 + .5); b.scale.set(Math.max(.001, k), 1, 1); b.visible = k > 0; }); t11.scale.setScalar(Math.max(.001, pop(t, n(36.9))));
        var ck = mode == "b" ? pop(t, n(43.6), .5) : 0; cloud.visible = ck > 0; cloud.scale.setScalar(Math.max(.001, ck) * .62); cloud.rotation.y = Math.sin(t * .7) * .15;
        if (mode == "a") { var z = sm(t, n(35.95), n(43.8)); look(c, V(2.5 - .3 * z, 3.5, 4.8 - .5 * z), V(-1.0, .45, -2.2), 34); }
        else { var z2 = sm(t, n(43.4), n(47.2)); look(c, V(.55, 2.05, 3.5 - .4 * z2), V(-.05, 2.1, 0), 34, -.03); }
        A.day = proj(c, V(.45, .1, .75)); A.ghost = proj(c, V(-1.6, .45, -3.6)); A.cloud = proj(c, wp(cloud)); }
      SC.headA = { S: S, c: c, u: function (t, A) { upd(t, A, "a"); } }; SC.headB = { S: S, c: c, u: function (t, A) { upd(t, A, "b"); } }; })();

    // ===== S6c: on paper, ten days in a row (pencil ticks)
    (function () { var S = stage({ bg: 0x3A86FF, disk: 0.01, shadow: 2 }), c = cam(38);
      var wt = CT(512, 512), q = wt.g; q.fillStyle = "#9C6B3C"; q.fillRect(0, 0, 512, 512); for (var i = 0; i < 6; i++) { q.fillStyle = i % 2 ? "#8F6234" : "#A57242"; q.fillRect(0, i * 85, 512, 83); q.fillStyle = "rgba(0,0,0,.22)"; q.fillRect(0, i * 85 + 83, 512, 2); } wt.t.needsUpdate = true;
      var top = mesh(new THREE.BoxGeometry(3, .08, 2.2), M(0xffffff, .7, 0, { map: wt.t })); top.position.y = -.04; S.add(top);
      var pt = CT(800, 1060), paper = mesh(new THREE.PlaneGeometry(.8, 1.06), M(0xffffff, .9, 0, { map: pt.t }), false); paper.rotation.set(-Math.PI / 2, 0, .04); paper.position.y = .002; S.add(paper);
      var pen = new THREE.Group(), body = mesh(new THREE.CylinderGeometry(.016, .016, .4, 6), M(0xd9a441, .5)); body.position.y = .24; pen.add(body); var cone = mesh(new THREE.ConeGeometry(.016, .05, 6), M(0xe3c79b, .7)); cone.rotation.x = Math.PI; cone.position.y = .02; pen.add(cone);
      var lead = mesh(new THREE.ConeGeometry(.006, .018, 8), INK); lead.rotation.x = Math.PI; lead.position.y = -.002; pen.add(lead); var er = mesh(new THREE.CylinderGeometry(.017, .017, .04, 12), SAGE); er.position.y = .46; pen.add(er); S.add(pen);
      var mug = mesh(new THREE.CylinderGeometry(.11, .1, .22, 32), M(0xFF006E, .45)); mug.position.set(.62, .11, -.35); S.add(mug); var hdl = mesh(new THREE.TorusGeometry(.06, .015, 8, 16), M(0xFF006E, .45)); hdl.position.set(.73, .12, -.35); S.add(hdl);
      function BX(i) { return [130 + (i % 5) * 120, 420 + Math.floor(i / 5) * 190]; }
      SC.paper = { S: S, c: c, u: function (t, A) { var g = pt.g; g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 800, 1060); g.fillStyle = "#7D8DA0"; g.font = F(46); g.textAlign = "center"; g.fillText("ON PAPER", 400, 250); g.fillStyle = "#14213D"; g.font = F(34, 700); g.fillText("MY ONE THING", 400, 310);
        var cur = -1; for (var i = 0; i < 10; i++) { var b = BX(i), k = seg(t, n(48.0) + i * .14, n(48.12) + i * .14); g.strokeStyle = "#14213D"; g.lineWidth = 7; rrect(g, b[0] - 50, b[1] - 50, 100, 100, 16); g.stroke();
          if (k > 0) { g.strokeStyle = "#06B888"; g.lineWidth = 15; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(b[0] - 28, b[1]); var mid = [b[0] - 8, b[1] + 22], end = [b[0] + 32, b[1] - 26]; if (k < .4) g.lineTo(lerp(b[0] - 28, mid[0], k / .4), lerp(b[1], mid[1], k / .4)); else { g.lineTo(mid[0], mid[1]); var q2 = (k - .4) / .6; g.lineTo(lerp(mid[0], end[0], q2), lerp(mid[1], end[1], q2)); } g.stroke(); }
          if (t > n(48.0) + i * .14 - .07) cur = i; }
        pt.t.needsUpdate = true;
        var ci = Math.max(0, Math.min(9, cur)), b0 = BX(ci), ph = cur < 0 ? 0 : ((t - n(48.0)) / .14) % 1, lift = cur < 0 || cur > 9 || t > n(49.45) ? .12 : (ph < .7 ? 0 : (ph - .7) * .25);
        var px = -.4 + (b0[0] + 10 + (ph < .7 ? ph / .7 * 20 : 20)) / 800 * .8, pz = -.53 + b0[1] / 1060 * 1.06; if (cur < 0) { px = .2; pz = .25; lift = .12; }
        pen.position.set(px, lift, pz); pen.rotation.set(.35, 0, -.45);
        var z = sm(t, n(46.9), n(50.1)); look(c, V(.1, 1.75 - .2 * z, .95 - .15 * z), V(0, 0, -.05), 38); A.row = proj(c, V(0, 0, .62)); } }; })();

    // ===== S7: stop measuring the result; measure the choices
    (function () { var S = stage({ bg: 0x3683FA, disk: 1.8 }), c = cam(34), gauge = new THREE.Group(); gauge.position.set(0, 2.5, 0); S.add(gauge);
      gauge.add(mesh(new THREE.TorusGeometry(.75, .055, 12, 64, Math.PI), M(0xFBFAF6, .5)));
      for (var i = 0; i <= 8; i++) { var a = i / 8 * Math.PI, tk = mesh(new THREE.BoxGeometry(.13, .025, .04), INK); tk.position.set(Math.cos(a) * .62, Math.sin(a) * .62, .02); tk.rotation.z = a; gauge.add(tk); }
      var needle = new THREE.Group(), nb = mesh(new THREE.BoxGeometry(.58, .035, .035), INK); nb.position.x = .29; needle.add(nb); gauge.add(needle); gauge.add(mesh(new THREE.SphereGeometry(.07, 20, 16), INK));
      var lt = CT(512, 128); lt.g.fillStyle = "#FFFFFF"; lt.g.fillRect(0, 0, 512, 128); lt.g.fillStyle = "#14213D"; lt.g.font = F(64); lt.g.textAlign = "center"; lt.g.fillText("RESULT", 256, 88); lt.t.needsUpdate = true;
      var plate = mesh(new THREE.BoxGeometry(1.0, .25, .06), [M(0xFBFAF6), M(0xFBFAF6), M(0xFBFAF6), M(0xFBFAF6), M(0xffffff, .8, 0, { map: lt.t }), M(0xFBFAF6)]); plate.position.set(0, -.25, 0); gauge.add(plate);
      var pole = mesh(new THREE.CylinderGeometry(.05, .07, 2.3, 16), INK); pole.position.y = 1.15; S.add(pole);
      var bar = mesh(new THREE.BoxGeometry(2.1, .14, .09), M(0xFB5607, .4)); S.add(bar);
      var ct = CT(500, 450), cnt = mesh(new THREE.BoxGeometry(1.0, .9, .22), [M(0xFBFAF6), M(0xFBFAF6), M(0xFBFAF6), M(0xFBFAF6), M(0xffffff, .8, 0, { map: ct.t }), M(0xFBFAF6)]); S.add(cnt);
      function drawCnt(v) { var g = ct.g; g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 500, 450); g.fillStyle = "#7D8DA0"; g.font = F(48); g.textAlign = "center"; g.fillText("CHOICES", 250, 90); g.fillStyle = "#14213D"; g.font = F(230); g.fillText(String(v), 250, 360); if (v > 10) { g.strokeStyle = "#06B888"; g.lineWidth = 16; g.lineCap = "round"; g.beginPath(); g.moveTo(400, 70); g.lineTo(425, 95); g.lineTo(470, 45); g.stroke(); } ct.t.needsUpdate = true; }
      var last = -1;
      SC.measure = { S: S, c: c, u: function (t, A) { needle.rotation.z = Math.PI * (1 - .04 - .015 * Math.sin(t * 9));
        var bk = seg(t, n(50.45), n(50.75)); bar.visible = bk > 0; bar.position.set(lerp(2.5, 0, eout(bk)), lerp(3.6, 2.55, eout(bk)), .25); bar.rotation.z = lerp(1.5, .55, eout(bk)) + (bk >= 1 ? .03 * Math.exp(-(t - n(50.75)) * 8) * Math.sin((t - n(50.75)) * 40) : 0);
        var ck = pop(t, n(52.7)); cnt.visible = ck > 0; cnt.scale.setScalar(Math.max(.001, ck)); cnt.position.set(0, 1.0, .3); var fk = seg(t, n(53.15), n(53.55)); cnt.rotation.x = fk * Math.PI * 2; var v = fk > .5 ? 11 : 10; if (v != last) { drawCnt(v); last = v; }
        var z = sm(t, n(49.75), n(58.85)); look(c, V(.4 - .3 * z, 1.85, 6.0 - .4 * z), V(0, 1.75, 0), 34); } }; })();

    // ===== S8: the Dmyor app on a phone
    (function () { var S = stage({ bg: 0x3F8BFF, disk: 1.6 }), c = cam(34), ph = new THREE.Group(); S.add(ph);
      var sh = new THREE.Shape(), w = .82, h = 1.68, r = .13; sh.moveTo(-w / 2 + r, -h / 2); sh.lineTo(w / 2 - r, -h / 2); sh.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); sh.lineTo(w / 2, h / 2 - r); sh.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); sh.lineTo(-w / 2 + r, h / 2); sh.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); sh.lineTo(-w / 2, -h / 2 + r); sh.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
      var body = mesh(new THREE.ExtrudeGeometry(sh, { depth: .07, bevelEnabled: true, bevelSize: .018, bevelThickness: .018, bevelSegments: 4, curveSegments: 16 }), M(0x26282b, .3, .6)); body.geometry.center(); ph.add(body);
      var st = CT(570, 1200), ss = new THREE.Shape(), sw = .76, sh2 = 1.6, sr = .1; ss.moveTo(-sw / 2 + sr, -sh2 / 2); ss.lineTo(sw / 2 - sr, -sh2 / 2); ss.quadraticCurveTo(sw / 2, -sh2 / 2, sw / 2, -sh2 / 2 + sr); ss.lineTo(sw / 2, sh2 / 2 - sr); ss.quadraticCurveTo(sw / 2, sh2 / 2, sw / 2 - sr, sh2 / 2); ss.lineTo(-sw / 2 + sr, sh2 / 2); ss.quadraticCurveTo(-sw / 2, sh2 / 2, -sw / 2, sh2 / 2 - sr); ss.lineTo(-sw / 2, -sh2 / 2 + sr); ss.quadraticCurveTo(-sw / 2, -sh2 / 2, -sw / 2 + sr, -sh2 / 2);
      var sg = new THREE.ShapeGeometry(ss, 12), uv = sg.attributes.uv, ps = sg.attributes.position; for (var i = 0; i < uv.count; i++) uv.setXY(i, (ps.getX(i) + sw / 2) / sw, (ps.getY(i) + sh2 / 2) / sh2);
      var scr = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ map: st.t, toneMapped: false })); scr.position.z = .054; ph.add(scr);
      function ui(t) { var g = st.g; g.fillStyle = "#F7FBFF"; g.fillRect(0, 0, 570, 1200); g.fillStyle = "#111"; rrect(g, 215, 22, 140, 34, 17); g.fill(); g.font = F(46); g.textAlign = "center"; g.fillStyle = "#14213D"; g.fillText("dmyor", 285, 140);
        var vk = cl(back(seg(t, n(61.0), n(61.4))), 0, 1.1); if (vk > 0) { g.save(); g.globalAlpha = cl(vk, 0, 1); g.fillStyle = "#fff"; g.strokeStyle = "#14213D"; g.lineWidth = 5; rrect(g, 40, 190, 490, 170, 26); g.fill(); g.stroke(); g.fillStyle = "#7D8DA0"; g.font = F(26); g.textAlign = "left"; g.fillText("VISION", 72, 240);
          var vt = "Play guitar for real", nc = Math.floor(vt.length * seg(t, n(61.2), n(61.9))); g.fillStyle = "#14213D"; g.font = F(42); g.fillText(vt.slice(0, nc), 72, 312); g.restore(); }
        var ak = seg(t, n(62.5), n(62.95)); if (ak > 0) { g.strokeStyle = "#06B888"; g.lineWidth = 5; g.setLineDash([12, 10]); g.beginPath(); g.moveTo(285, 362); g.lineTo(285, 362 + 60 * ak); g.stroke(); g.setLineDash([]); g.fillStyle = "#06B888"; rrect(g, 320, 372, 90, 44, 22); g.fill(); g.fillStyle = "#fff"; g.font = F(26); g.textAlign = "center"; g.fillText("AI", 365, 403); }
        ["10 min chord practice", "Learn G, C and D", "Play one song slowly"].forEach(function (row, i) { var k = seg(t, n(63.0) + i * .45, n(63.35) + i * .45); if (k <= 0) return; var y = 450 + i * 160, ox = (1 - eout(k)) * 300; g.save(); g.globalAlpha = k; g.translate(ox, 0);
          g.fillStyle = "#fff"; g.strokeStyle = "#14213D"; g.lineWidth = 4; rrect(g, 40, y, 490, 135, 24); g.fill(); g.stroke(); g.fillStyle = "#14213D"; g.font = F(32); g.textAlign = "left"; g.fillText(row, 70, y + 52);
          g.fillStyle = "#14213D"; rrect(g, 70, y + 76, 130, 42, 21); g.fill(); g.fillStyle = "#fff"; g.font = F(22); g.textAlign = "center"; g.fillText("TODAY", 135, y + 104); g.strokeStyle = "#14213D"; g.lineWidth = 3; rrect(g, 215, y + 76, 160, 42, 21); g.stroke(); g.fillStyle = "#14213D"; g.fillText("LET IT WAIT", 295, y + 104); g.restore(); });
        var sk = seg(t, n(65.1), n(65.4)); if (sk > 0) { g.save(); g.globalAlpha = sk; g.fillStyle = "#7D8DA0"; g.font = F(26); g.textAlign = "center"; g.fillText("YOUR CHOICES", 285, 990);
          for (var i = 0; i < 10; i++) { var x = 40 + i * 49, on = seg(t, n(65.4) + i * .11, n(65.5) + i * .11) > .5; g.fillStyle = on ? "#06B888" : "#fff"; g.strokeStyle = "#14213D"; g.lineWidth = 3; rrect(g, x, 1020, 42, 42, 10); g.fill(); g.stroke(); if (on) { g.strokeStyle = "#fff"; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 11, 1041); g.lineTo(x + 19, 1050); g.lineTo(x + 32, 1032); g.stroke(); } } g.restore(); }
        st.t.needsUpdate = true; }
      SC.app = { S: S, c: c, u: function (t, A) { ui(t); var up = eout(seg(t, n(58.9), n(59.7))); ph.position.set(0, lerp(-2.2, 1.8, up) + .03 * Math.sin(t * 1.4), 0); ph.rotation.set(lerp(.6, -.05, up), lerp(-.9, -.14, up) + .05 * Math.sin(t * .6), lerp(.2, 0, up));
        var z = sm(t, n(58.5), n(67.2)); look(c, V(.25, 1.95, 3.9 - .5 * z), V(0, 1.8, 0), 34); } }; })();

    // ===== CTA backdrop: spotlight, slow sage ring
    (function () { var S = stage({ bg: 0x3A86FF, disk: 1.6 }), c = cam(34), ring = mesh(new THREE.TorusGeometry(1.3, .045, 12, 128), M(0xFFBE0B, .35, 0, { emissive: 0xFFBE0B, emissiveIntensity: .5 })); ring.position.set(0, 2.0, -1); S.add(ring);
      SC.cta = { S: S, c: c, u: function (t, A) { ring.rotation.set(.4 + .1 * Math.sin(t * .5), t * .3, 0); look(c, V(0, 1.9, 6), V(0, 1.9, 0), 34); } }; })();
  }
  function render(name, t) { var sc = SC[name], A = {}; sc.S.userData.dust(t); sc.u(t, A); R.render(sc.S, sc.c); return A; }
  function init() { return loadAnims().then(function () { return Promise.all([parseChar(), parseChar(), parseChar(), parseChar()]); }).then(function (ch) { build(ch); }); }
  window.WORLD = { canvas: cv, init: init, render: render };
})();
