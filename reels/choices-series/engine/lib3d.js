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
  // a human driven by the X Bot animation rig: the hidden X Bot is animated, its bone rotations are retargeted onto the human every frame.
  // Human = Mixamo "Michelle" (default) or a Grab3D CC0 character (window.CHARS[i] = "man", "woman", ...; skeleton names mapped to Mixamo names).
  var GMAP = { Spine02: "Spine", Spine01: "Spine1", Spine: "Spine2", neck: "Neck" };
  function mixName(nm) { if (/^mixamorig/.test(nm)) return nm.replace(/^mixamorig:?/, ""); return GMAP[nm] || nm; }
  function childBone(b) { for (var i = 0; i < b.children.length; i++) if (b.children[i].isBone) return b.children[i]; return null; }
  // extra Mixamo clips (reels/choices-series/anims/<name>.json from fbx2clip.mjs): rotation tracks + hips height curve
  var ANIM = {}, ANIMP = null;
  function loadAnims() { if (ANIMP) return ANIMP; var names = window.ANIMS || [], base = window.ANIMDIR || "../choices-series/anims/";
    ANIMP = Promise.all(names.map(function (nm) { return fetch(base + nm + ".json").then(function (r) { return r.json(); }).then(function (j) { var clip = THREE.AnimationClip.parse(j); clip.name = nm; ANIM[nm] = { clip: clip, hips: j.hips }; }); })); return ANIMP; }
  function hipsAt(h, t) { if (!h) return [0, 0, 0]; var T = h.times, n = T.length; if (t <= T[0]) return h.v[0]; if (t >= T[n - 1]) return h.v[n - 1]; var lo = 0, hi = n - 1; while (hi - lo > 1) { var m = (lo + hi) >> 1; if (T[m] <= t) lo = m; else hi = m; } var k = (t - T[lo]) / (T[hi] - T[lo]); return [0, 1, 2].map(function (i) { return h.v[lo][i] + (h.v[hi][i] - h.v[lo][i]) * k; }); }
  // timed acting: list of [clip, t0, t1, weight] -> [clip, w, localTime] with 0.3 s blends
  function actAt(t, list) { var best = null; (list || []).forEach(function (e) { if (t < e[1] || t > e[2]) return; var w = sm(t, e[1], e[1] + .3) * (1 - sm(t, e[2] - .3, e[2])) * (e[3] == null ? 1 : e[3]); if (!best || w > best[1]) best = [e[0], w, t - e[1]]; }); return best && best[1] > .01 ? best : null; }
  function parseChar(idx) { var name = (window.CHARS || [])[idx];
    return new Promise(function (res) { var L = new GLTFLoader(); L.parse(b64(XBOT_B64), "", function (xb) {
      function onHuman(hm) {
    var D = xb.scene, Hm = hm.scene, DB = {}, HB = {}, order = [];
    D.traverse(function (o) { if (o.isBone) DB[o.name.replace("mixamorig", "")] = o; });
    Hm.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } if (o.isBone) { var k = mixName(o.name); if (DB[k] && !HB[k]) { HB[k] = o; order.push(k); } } });
    if (name) { Hm.updateMatrixWorld(true); var hp = HB.Head.getWorldPosition(new THREE.Vector3()); Hm.scale.multiplyScalar(1.55 / Math.max(.5, hp.y)); }
    D.updateMatrixWorld(true); Hm.updateMatrixWorld(true); var SR = {}, TR = {};
    var dq = D.getWorldQuaternion(new THREE.Quaternion()).invert(), hq0 = Hm.getWorldQuaternion(new THREE.Quaternion()).invert();
    order.forEach(function (k) { SR[k] = relQ(D, DB[k]).invert(); var tr = relQ(Hm, HB[k]);
      // align the target's rest pose to the source's (A-pose -> T-pose) using the bone-to-child direction
      var sc = childBone(DB[k]), tc = childBone(HB[k]); if (sc && tc && /Arm|ForeArm|Shoulder|UpLeg|Leg$|Hand/.test(k)) {
        var sd = sc.getWorldPosition(new THREE.Vector3()).sub(DB[k].getWorldPosition(new THREE.Vector3())).applyQuaternion(dq).normalize(), td = tc.getWorldPosition(new THREE.Vector3()).sub(HB[k].getWorldPosition(new THREE.Vector3())).applyQuaternion(hq0).normalize();
        tr = new THREE.Quaternion().setFromUnitVectors(td, sd).multiply(tr); }
      TR[k] = tr; });
    var mixer = new THREE.AnimationMixer(D), act = {}; xb.animations.forEach(function (a) { act[a.name] = mixer.clipAction(a); act[a.name].play(); act[a.name].setEffectiveWeight(0); });
    for (var an in ANIM) { act[an] = mixer.clipAction(ANIM[an].clip); act[an].play(); act[an].setEffectiveWeight(0); }
    var hipsH = HB.Hips.getWorldPosition(new THREE.Vector3()).y;
    var c = { hipsH: hipsH, root: Hm, bones: HB, mixer: mixer, act: act, drv: { root: D, bones: DB }, seed: idx * 1.7 + (name ? name.length : 0) };
    c.retarget = function () { D.updateMatrixWorld(true); Hm.updateMatrixWorld(true); var hq = Hm.getWorldQuaternion(new THREE.Quaternion());
      order.forEach(function (k) { var sb = DB[k], tb = HB[k], d = relQ(D, sb).multiply(SR[k]), tw = hq.clone().multiply(d.multiply(TR[k])), pq = tb.parent.getWorldQuaternion(new THREE.Quaternion()); tb.quaternion.copy(pq.invert().multiply(tw)); tb.updateMatrixWorld(true); }); };
    res(c); }
      if (name) L.load((window.CHARDIR || "../choices-series/chars/") + name + ".glb", onHuman); else L.parse(b64(MICH_B64), "", onHuman); }); }); }
  // o: {t, walk:[w, tw], sad:w, shake:[w, ts], agree:[w, ta]}
  function pose(c, o) { var w = { idle: 1, walk: 0, run: 0, sad_pose: 0, headShake: 0, agree: 0 };
    if (o.walk) { w.walk = o.walk[0]; c.act.walk.time = (o.walk[1] % c.act.walk.getClip().duration); }
    if (o.run) { w.run = o.run[0]; c.act.run.time = (o.run[1] % c.act.run.getClip().duration); }
    if (o.sad) w.sad_pose = o.sad; if (o.shake) { w.headShake = o.shake[0]; c.act.headShake.time = cl(o.shake[1], 0, 2.5); } if (o.agree) { w.agree = o.agree[0]; c.act.agree.time = cl(o.agree[1], 0, 1.8); }
    var xa = o.act && ANIM[o.act[0]] ? o.act : null; if (xa) { w[xa[0]] = xa[1]; c.act[xa[0]].time = (o.loop === false ? Math.min(xa[2], ANIM[xa[0]].clip.duration - .001) : xa[2] % ANIM[xa[0]].clip.duration); }
    w.idle = Math.max(0, 1 - w.walk - w.run - w.sad_pose - w.headShake - w.agree - (xa ? xa[1] : 0)); c.act.idle.time = (o.t || 0) % c.act.idle.getClip().duration;
    for (var k in c.act) c.act[k].setEffectiveWeight(w[k] || 0); c.mixer.update(0);
    var tt = (o.t || 0) + c.seed * 3.1, moving = o.walk || o.run;
    if (!o.still) { var db = c.drv.bones; db.Neck.rotateY(.28 * Math.sin(tt * .45) + .12 * Math.sin(tt * 1.1)); db.Neck.rotateX(.05 * Math.sin(tt * .7)); if (!moving) { db.Spine.rotateZ(.035 * Math.sin(tt * .6)); db.Spine1.rotateY(.06 * Math.sin(tt * .5 + 1)); } }
    if (xa) { var hp = hipsAt(ANIM[xa[0]].hips, c.act[xa[0]].time), s2 = c.hipsH * xa[1]; c.root.position.y += hp[1] * s2; if (o.hipsXZ) { c.root.position.x += hp[0] * s2; c.root.position.z += hp[2] * s2; } }
    c.root.updateMatrixWorld(true); c.retarget(); c.root.updateMatrixWorld(true);
    if (!o.still && !moving && !o.shake && !o.agree && !(xa && xa[1] > .3)) gesture(c, tt); }
  // talking-hands gesture: every ~4 s one hand comes up in front of the chest and moves while "speaking"
  function gesture(c, tt) { var per = 4.2, ph = (tt % per) / per, k = Math.sin(Math.PI * Math.min(1, Math.max(0, (ph - .15) / .55))); if (k < .02) return; k = k * k * (3 - 2 * k);
    var side = Math.floor(tt / per) % 2 ? "Left" : "Right", sg = side == "Right" ? 1 : -1, ch = c.bones.Spine2.getWorldPosition(new THREE.Vector3()), q = c.root.getWorldQuaternion(new THREE.Quaternion());
    var fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(q), rt = new THREE.Vector3(-1, 0, 0).applyQuaternion(q), up = new THREE.Vector3(0, 1, 0), s = c.root.scale.x;
    var tg = ch.clone().addScaledVector(fwd, .3 * s).addScaledVector(rt, sg * (.16 + .04 * Math.sin(tt * 3)) * s).addScaledVector(up, (-.08 + .05 * Math.sin(tt * 4.3)) * s), pole = ch.clone().addScaledVector(rt, sg * .6 * s).addScaledVector(up, -.5 * s).addScaledVector(fwd, -.2 * s);
    ikArm(c, side, tg, pole, k * .85); }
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
  // ---------- more reusable props ----------
  function rshape(w, h, r) { var s = new THREE.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return s; }
  function rplane(w, h, r, mat) { var g = new THREE.ShapeGeometry(rshape(w, h, r), 12), uv = g.attributes.uv, ps = g.attributes.position; for (var i = 0; i < uv.count; i++) uv.setXY(i, (ps.getX(i) + w / 2) / w, (ps.getY(i) + h / 2) / h); return new THREE.Mesh(g, mat); }
  function phone() { var ph = new THREE.Group(), body = mesh(new THREE.ExtrudeGeometry(rshape(.82, 1.68, .13), { depth: .07, bevelEnabled: true, bevelSize: .018, bevelThickness: .018, bevelSegments: 4, curveSegments: 16 }), M(0x26282b, .3, .6)); body.geometry.center(); ph.add(body);
    var st = CT(570, 1200), scr = rplane(.76, 1.6, .1, new THREE.MeshBasicMaterial({ map: st.t, toneMapped: false })); scr.position.z = .054; ph.add(scr); return { g: ph, st: st }; }
  // dmyor app screen helper: draws header + whatever fn draws, on the phone's canvas
  function appUI(st, fn) { var g = st.g; g.fillStyle = "#F7FBFF"; g.fillRect(0, 0, 570, 1200); g.fillStyle = "#111"; rrect(g, 215, 22, 140, 34, 17); g.fill(); g.font = F(46); g.textAlign = "center"; g.fillStyle = "#14213D"; g.fillText("dmyor", 285, 140); fn(g); st.t.needsUpdate = true; }
  function cloud(scale) { var c = new THREE.Group(); [[0, 0, .26], [.3, .05, .2], [-.3, .04, .21], [.15, .22, .2], [-.16, .2, .19], [.45, -.08, .15], [-.45, -.07, .15], [0, -.12, .2]].forEach(function (p) { var b = mesh(new THREE.SphereGeometry(p[2], 24, 18), M(0xFFFFFF, .7)); b.position.set(p[0], p[1], 0); b.scale.z = .6; c.add(b); });
    [[.42, -.42, .07], [.55, -.6, .05]].forEach(function (p) { var b = mesh(new THREE.SphereGeometry(p[2], 16, 12), M(0xFFFFFF, .7)); b.position.set(p[0], p[1], 0); c.add(b); }); c.scale.setScalar(scale || 1); return c; }
  function hole(r) { var g = new THREE.Group(), rim = mesh(new THREE.TorusGeometry(r, .05, 12, 64), M(0x7a5a3a, .9)); rim.rotation.x = Math.PI / 2; rim.position.y = .01; g.add(rim);
    var pit = mesh(new THREE.CylinderGeometry(r, r, 1.6, 48, 1, true), M(0x1b1410, 1, 0, { side: THREE.BackSide }), false); pit.position.y = -.8; g.add(pit); var bot = mesh(new THREE.CircleGeometry(r, 48), M(0x0f0b08, 1), false); bot.rotation.x = -Math.PI / 2; bot.position.y = -1.6; g.add(bot);
    var cap = mesh(new THREE.CircleGeometry(r, 48), M(0x120d09, 1), false); cap.rotation.x = -Math.PI / 2; cap.position.y = .006; g.add(cap);
    var inner = mesh(new THREE.RingGeometry(r * .55, r, 48), M(0x2a1d14, 1), false); inner.rotation.x = -Math.PI / 2; inner.position.y = .007; inner.material.transparent = true; inner.material.opacity = .6; g.add(inner); return g; }
  function sign(txt) { var g = new THREE.Group(), post = mesh(new THREE.CylinderGeometry(.025, .025, 1.1, 12), STEEL); post.position.y = .55; g.add(post); var tx = CT(512, 512), q = tx.g; q.clearRect(0, 0, 512, 512);
    q.fillStyle = "#FFBE0B"; q.strokeStyle = "#14213D"; q.lineWidth = 26; q.lineJoin = "round"; q.beginPath(); q.moveTo(256, 40); q.lineTo(480, 450); q.lineTo(32, 450); q.closePath(); q.fill(); q.stroke(); q.fillStyle = "#14213D"; q.font = F(250); q.textAlign = "center"; q.fillText("!", 256, 400); tx.t.needsUpdate = true;
    var pl = new THREE.Mesh(new THREE.PlaneGeometry(.6, .6), M(0xffffff, .6, 0, { map: tx.t, transparent: true, side: THREE.DoubleSide })); pl.position.y = 1.25; pl.castShadow = true; g.add(pl); return g; }
  function bulb() { var g = new THREE.Group(), gl = mesh(new THREE.SphereGeometry(.18, 32, 24), M(0xFFF6D0, .2, 0, { emissive: 0xFFBE0B, emissiveIntensity: 0, transparent: true, opacity: .95 })); g.add(gl); var base = mesh(new THREE.CylinderGeometry(.08, .07, .12, 24), STEEL); base.position.y = -.2; g.add(base);
    var light = new THREE.PointLight(0xFFD36B, 0, 4, 2); g.add(light); g.userData.on = function (k) { gl.material.emissiveIntensity = 1.6 * k; light.intensity = 2.2 * k; }; return g; }
  function plank() { var g = mesh(new THREE.BoxGeometry(1.5, .07, .42), M(0xA0703F, .7)); return g; }
  // flat label card in 3D (white, navy text)
  function card(lines, w, h) { w = w || 1.2; h = h || .5; var tx = CT(Math.round(w * 500), Math.round(h * 500)), q = tx.g; q.fillStyle = "#FFFFFF"; q.fillRect(0, 0, tx.c.width, tx.c.height); q.textAlign = "center";
    lines.forEach(function (l, i) { q.fillStyle = l[2] || "#14213D"; q.font = F(l[1] || 60); q.fillText(l[0], tx.c.width / 2, (i + 1) * tx.c.height / (lines.length + 1) + (l[1] || 60) * .35); }); tx.t.needsUpdate = true;
    var m = mesh(new THREE.BoxGeometry(w, h, .04), [M(0xffffff), M(0xffffff), M(0xffffff), M(0xffffff), M(0xffffff, .8, 0, { map: tx.t }), M(0xffffff)]); return m; }
  var SC = {};
  var L3 = { W: W, H: H, HK: HK, n: n, V: V, hash: hash, cl: cl, lerp: lerp, seg: seg, sm: sm, eout: eout, eio: eio, back: back, pop: pop, rad: rad, lin: lin, M: M, mesh: mesh, CT: CT, F: F, rrect: rrect, shade: shade,
    CLAY: CLAY, INK: INK, SAGE: SAGE, WOOD: WOOD, WOODD: WOODD, STEEL: STEEL, PAPERM: PAPERM, stage: stage, cam: cam, look: look, proj: proj, wp: wp,
    guitarModel: guitarModel, dumbbell: dumbbell, book: book, cameraModel: cameraModel, laptop: laptop, brush: brush, ICONF: ICONF,
    pose: pose, bendHead: bendHead, ANIM: ANIM, actAt: actAt, rshape: rshape, rplane: rplane, phone: phone, appUI: appUI, cloud: cloud, hole: hole, sign: sign, bulb: bulb, plank: plank, card: card, ikArm: ikArm, chart: chart, real: real, cpt: cpt, confetti: confetti, R: R, BLUE: 0x3A86FF };
  function build(chars) { window.SCENES(L3, chars, SC); }
  function render(name, t) { var sc = SC[name], A = {}; sc.S.userData.dust(t); sc.u(t, A); R.render(sc.S, sc.c); return A; }
  function init() { var N = window.NCHARS || 4; return loadAnims().then(function () { var P = []; for (var i = 0; i < N; i++) P.push(parseChar(i)); return Promise.all(P); }).then(function (ch) { build(ch); }); }
  window.WORLD = { canvas: cv, init: init, render: render };
})();
