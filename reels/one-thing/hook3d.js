// Cinematic 3D hook for "One thing": a sledgehammer's 100th swing at a cracked boulder.
// Real-time swing -> speed ramp into deep slow motion + crash zoom -> freeze just before impact.
// HOOK3D.draw(ctx2d, t, mode): mode "hook" (t = 0..HK) or "pay" (t = seconds since payoff start).
(function () {
  function lin(c) { return new THREE.Color(c).convertSRGBToLinear(); }
  var W = 1080, H = 1920;
  var cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  var R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true });
  R.setPixelRatio(1); R.setSize(W, H, false);
  R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.0;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.localClippingEnabled = true;
  var SKYTEX = (function () { var c = document.createElement("canvas"); c.width = 16; c.height = 512; var g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#1F5FE0"); gr.addColorStop(.6, "#3A86FF"); gr.addColorStop(1, "#8DB9FF"); g.fillStyle = gr; g.fillRect(0, 0, 16, 512); var t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; })();
  var S = new THREE.Scene(); S.background = SKYTEX; S.fog = new THREE.Fog(0x6FA4FF, 12, 34);
  var CAM = new THREE.PerspectiveCamera(35, W / H, .05, 60);

  function hash(n) { var s = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); }
  function noise3(x, y, z) { // value noise
    var ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz;
    function h(a, b, c) { return hash(a * 157.1 + b * 113.7 + c * 37.3); }
    function s(t) { return t * t * (3 - 2 * t); }
    var u = s(fx), v = s(fy), w = s(fz), L = function (a, b, k) { return a + (b - a) * k; };
    return L(L(L(h(ix, iy, iz), h(ix + 1, iy, iz), u), L(h(ix, iy + 1, iz), h(ix + 1, iy + 1, iz), u), v),
      L(L(h(ix, iy, iz + 1), h(ix + 1, iy, iz + 1), u), L(h(ix, iy + 1, iz + 1), h(ix + 1, iy + 1, iz + 1), u), v), w);
  }
  function fbm(x, y, z) { return noise3(x, y, z) * .55 + noise3(x * 2.1, y * 2.1, z * 2.1) * .3 + noise3(x * 4.3, y * 4.3, z * 4.3) * .15; }

  // ---- lights
  S.add(new THREE.HemisphereLight(0xb5d0ff, 0x9a6a20, .5));
  var key = new THREE.DirectionalLight(0xfff3e2, 1.45); key.position.set(-3, 5, 4); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); var sc = key.shadow.camera; sc.left = -4; sc.right = 4; sc.top = 4; sc.bottom = -4; sc.near = .5; sc.far = 20; key.shadow.bias = -.0006; key.shadow.radius = 4; S.add(key);
  var rim = new THREE.DirectionalLight(0xbfd6ff, 1.8); rim.position.set(3, 2.5, -4); S.add(rim);
  var fill = new THREE.PointLight(0xffb070, .6, 6); fill.position.set(1.5, .4, 2.5); S.add(fill);

  // ---- ground
  var gGeo = new THREE.PlaneGeometry(30, 30, 120, 120), gp = gGeo.attributes.position;
  for (var i = 0; i < gp.count; i++) { var x = gp.getX(i), y = gp.getY(i); gp.setZ(i, (fbm(x * .8, y * .8, 3) - .5) * .12); }
  gGeo.computeVertexNormals();
  var ground = new THREE.Mesh(gGeo, new THREE.MeshStandardMaterial({ color: lin(0xD4912C), roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -.5; ground.receiveShadow = true; S.add(ground);
  // pebbles
  var pebMat = new THREE.MeshStandardMaterial({ color: lin(0x9a9184), roughness: .95, flatShading: true });
  for (var i = 0; i < 70; i++) { var r = .015 + hash(i * 3.3) * .05, m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), pebMat); var an = hash(i * 7.7) * 6.28, d = .75 + hash(i * 1.9) * 3;
    m.position.set(Math.cos(an) * d, -.5 + r * .6, Math.sin(an) * d * .8); m.rotation.set(hash(i), hash(i * 2), hash(i * 5)); m.castShadow = true; m.receiveShadow = true; S.add(m); }

  // ---- boulder (noise-displaced icosahedron, faceted)
  var RAD = .62;
  function rockGeo() { var g = new THREE.IcosahedronGeometry(RAD, 6), p = g.attributes.position, col = new Float32Array(p.count * 3), v = new THREE.Vector3();
    for (var i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); var d = v.clone().normalize(), k = 1 + .34 * (fbm(d.x * 1.3 + 5, d.y * 1.3, d.z * 1.3) - .5) + .1 * (fbm(d.x * 4, d.y * 4, d.z * 4) - .5) + .035 * (fbm(d.x * 14, d.y * 14, d.z * 14) - .5);
      v.copy(d).multiplyScalar(RAD * k); v.y *= .82; if (v.y < -.42) v.y = -.42 - (v.y + .42) * .15; p.setXYZ(i, v.x, v.y, v.z);
      var c = .42 + .38 * fbm(d.x * 7 + 9, d.y * 7, d.z * 7) - .18 * Math.max(0, -d.y) - (hash(i * .37) < .04 ? .12 : 0); col[i * 3] = c * 1.02; col[i * 3 + 1] = c * .98; col[i * 3 + 2] = c * .92; }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g; }
  var RG = rockGeo();
  var CUTN = new THREE.Vector3(1, .12, .05).normalize(), CUT0 = .16;
  var planeA = new THREE.Plane(CUTN.clone(), -CUT0), planeB = new THREE.Plane(CUTN.clone().negate(), CUT0);
  function rockMat(planes) { return new THREE.MeshStandardMaterial({ color: lin(0x8C8781), vertexColors: true, roughness: .93, metalness: 0, flatShading: true, clippingPlanes: planes || [] }); }
  var rockWhole = new THREE.Mesh(RG, rockMat()); rockWhole.castShadow = rockWhole.receiveShadow = true; S.add(rockWhole);
  var halves = [planeA, planeB].map(function (pl) { var gpr = new THREE.Group(); var m = new THREE.Mesh(RG, rockMat([pl])); m.castShadow = m.receiveShadow = true; gpr.add(m);
    var inner = new THREE.Mesh(new THREE.IcosahedronGeometry(RAD * .86, 3), new THREE.MeshBasicMaterial({ color: lin(0x7a7266), side: THREE.BackSide, clippingPlanes: [pl] })); inner.scale.y = .82; gpr.add(inner); gpr.visible = false; S.add(gpr); return { g: gpr, pl: pl, base: pl.clone() }; });

  // crack: raycast a jagged path onto the front of the boulder
  var ray = new THREE.Raycaster(), CRK = [];
  (function () { var K = [[.40, .40], [.33, .31], [.37, .2], [.27, .08], [.31, -.05], [.2, -.17], [.24, -.3], [.14, -.4]], pts2 = [];
    for (var j = 0; j < K.length - 1; j++) for (var u = 0; u < 6; u++) pts2.push([K[j][0] + (K[j + 1][0] - K[j][0]) * u / 6 + (hash(j * 9 + u) - .5) * .012, K[j][1] + (K[j + 1][1] - K[j][1]) * u / 6]); pts2.push(K[K.length - 1]);
    pts2.forEach(function (q) { ray.set(new THREE.Vector3(q[0], q[1], 5), new THREE.Vector3(0, 0, -1)); var h = ray.intersectObject(rockWhole)[0]; if (h) CRK.push(h.point.clone().add(h.face.normal.clone().multiplyScalar(.004))); }); })();
  var crackMat = new THREE.MeshBasicMaterial({ color: lin(0x0b0908) }), crackMesh = null;
  function setCrack(k, w) { if (crackMesh) { S.remove(crackMesh); crackMesh.geometry.dispose(); } var n = Math.max(2, Math.round(CRK.length * k)); if (k <= 0) return;
    var curve = new THREE.CatmullRomCurve3(CRK.slice(0, n), false, "catmullrom", .1); crackMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, w, 5, false), crackMat); S.add(crackMesh); }

  // ---- sledgehammer: pivot (hands) off-frame right, head on a long handle
  var PIV = new THREE.Vector3(2.45, 1.45, .3), LH = 2.36;
  var HAM = new THREE.Group(); HAM.position.copy(PIV); S.add(HAM);
  var wood = new THREE.MeshStandardMaterial({ color: lin(0x9a6a3c), roughness: .6 }), steel = new THREE.MeshStandardMaterial({ color: lin(0x3c3f44), roughness: .32, metalness: .9 });
  var handle = new THREE.Mesh(new THREE.CylinderGeometry(.026, .032, LH + .3, 16), wood); handle.rotation.z = Math.PI / 2; handle.position.x = (LH - .3) / 2; handle.castShadow = true; HAM.add(handle);
  var head = new THREE.Group(); head.position.x = LH; HAM.add(head);
  var hb = new THREE.Mesh(new THREE.BoxGeometry(.17, .34, .17), steel); hb.castShadow = true; head.add(hb);
  [-1, 1].forEach(function (s) { var f = new THREE.Mesh(new THREE.CylinderGeometry(.095, .1, .05, 24), steel); f.position.y = s * .19; f.castShadow = true; head.add(f); });
  var band = new THREE.Mesh(new THREE.BoxGeometry(.18, .06, .18), new THREE.MeshStandardMaterial({ color: lin(0x8a6a2a), roughness: .4, metalness: .7 })); head.add(band);
  // envmap-ish: a soft room for steel reflections
  var pm = new THREE.PMREMGenerator(R), envS = new THREE.Scene(); envS.background = new THREE.Color(0xdde8f0);
  var lb = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), new THREE.MeshBasicMaterial({ color: lin(0xffe2c0) })); lb.position.set(-3, 4, 3); lb.lookAt(0, 0, 0); envS.add(lb);
  var lb2 = new THREE.Mesh(new THREE.PlaneGeometry(4, 2), new THREE.MeshBasicMaterial({ color: lin(0x9fb8e0) })); lb2.position.set(4, 2, -3); lb2.lookAt(0, 0, 0); envS.add(lb2);
  S.environment = pm.fromScene(envS, .04).texture; steel.envMapIntensity = 1.2;

  // contact geometry: angle where the head's leading face reaches the boulder
  var A0 = rad(130), AHIT = (function () { var lo = rad(150), hi = rad(212), v = new THREE.Vector3();
    for (var it = 0; it < 40; it++) { var m = (lo + hi) / 2; HAM.rotation.z = m; HAM.updateMatrixWorld(true); v.set(0, .21, 0); head.localToWorld(v);
      var inside = (function () { var d = v.clone(); d.y /= .82; return d.length() < RAD * .98; })();
      if (inside) hi = m; else lo = m; } return lo; })();
  function rad(d) { return d * Math.PI / 180; }
  function swingAngle(tau, tHit) { var k = Math.min(1, tau / tHit); return A0 + (AHIT - A0) * Math.pow(k, 1.7); }

  // ---- particles: floating dust (soft sprites) + impact chips
  function spriteTex() { var c = document.createElement("canvas"); c.width = c.height = 64; var g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,240,220,1)"); gr.addColorStop(.4, "rgba(255,240,220,.35)"); gr.addColorStop(1, "rgba(255,240,220,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); var t = new THREE.CanvasTexture(c); return t; }
  var ST = spriteTex(), NDUST = 420, dGeo = new THREE.BufferGeometry(), dPos = new Float32Array(NDUST * 3), DSEED = [];
  for (var i = 0; i < NDUST; i++) DSEED.push([hash(i * 1.3) * 5 - 2, hash(i * 2.9) * 3 - .5, hash(i * 4.1) * 4 - 1.5, hash(i * 8.3)]);
  dGeo.setAttribute("position", new THREE.BufferAttribute(dPos, 3));
  var dust = new THREE.Points(dGeo, new THREE.PointsMaterial({ map: ST, size: .035, transparent: true, opacity: .55, depthWrite: false, color: lin(0xffffff), sizeAttenuation: true })); S.add(dust);
  var NCH = 46, chips = [];
  for (var i = 0; i < NCH; i++) { var r = .012 + hash(i * 5.5) * .05, m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), pebMat); m.castShadow = true; m.visible = false; S.add(m);
    var an = -Math.PI * .1 + hash(i * 3.7) * Math.PI * 1.2, el = hash(i * 9.1) * 1.1, sp = .9 + hash(i * 2.3) * 2.4; chips.push({ m: m, r: r, v: new THREE.Vector3(Math.cos(an) * sp * .8, .6 + el * 2.2, (hash(i * 6.6) - .3) * sp) }); }
  var NB = 60, bGeo = new THREE.BufferGeometry(), bPos = new Float32Array(NB * 3); bGeo.setAttribute("position", new THREE.BufferAttribute(bPos, 3));
  var burst = new THREE.Points(bGeo, new THREE.PointsMaterial({ map: ST, size: .35, transparent: true, opacity: 0, depthWrite: false, color: lin(0xd8c8b0) })); S.add(burst);

  // ---- hook timing: speed ramp. s(t)=1 until 0.30, eases to 0.035 by 0.64, freeze from 2.85
  var RAMP0 = .30, RAMP1 = .64, SLOW = .035, FREEZE = 2.85, HITT = 2.55, UP0 = 2.28, UP1 = 2.46;
  // real speed -> deep slow-mo -> snaps back to speed for the hit at HITT
  function speed(t) { if (t < RAMP0) return 1; if (t < RAMP1) { var k = (t - RAMP0) / (RAMP1 - RAMP0); k = k * k * (3 - 2 * k); return 1 + (SLOW - 1) * k; } if (t < UP0) return SLOW; if (t < UP1) { var q = (t - UP0) / (UP1 - UP0); return SLOW + (1.3 - SLOW) * q * q; } return 1.3; }
  var TAUS = [], DT = 1 / 600; (function () { var tau = 0; for (var t = 0; t <= 3.2; t += DT) { TAUS.push(tau); tau += speed(t) * DT; } })();
  function tauAt(t) { var i = Math.max(0, Math.min(TAUS.length - 1, Math.round(t / DT))); return TAUS[i]; }
  var THIT = tauAt(HITT), TFREEZE = tauAt(1.5);

  function lerp(a, b, k) { return a + (b - a) * k; }
  function sm(t, a, b) { var k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); }
  function eio(k) { k = Math.max(0, Math.min(1, k)); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  var V = function (x, y, z) { return new THREE.Vector3(x, y, z); };
  HAM.rotation.z = AHIT; HAM.updateMatrixWorld(true); var FHIT = V(0, .21, 0); head.localToWorld(FHIT);
  var WIDE = { p: V(.8, 1.15, 7.9), t: V(.62, 1.95, 0), f: 35 }, CT = FHIT.clone().add(V(-.04, .26, 0)), CT2 = FHIT.clone().add(V(0, .13, 0)),
    CLOSE = { p: CT.clone().add(V(.55, .1, 1.3)), t: CT, f: 30 }, CLOSE2 = { p: CT2.clone().add(V(.42, .04, .86)), t: CT2, f: 30 };
  function setCam(a, b, k, roll, shake) { CAM.position.copy(a.p).lerp(b.p, k); var tg = a.t.clone().lerp(b.t, k); CAM.fov = lerp(a.f, b.f, k); CAM.updateProjectionMatrix();
    if (shake) { CAM.position.x += shake * (hash(Math.floor(T * 60)) - .5); CAM.position.y += shake * (hash(Math.floor(T * 60) + 9) - .5); }
    CAM.up.set(Math.sin(roll || 0), Math.cos(roll || 0), 0); CAM.lookAt(tg); }
  var T = 0;
  function dustUpdate(t) { for (var i = 0; i < NDUST; i++) { var s = DSEED[i]; dPos[i * 3] = s[0] + .08 * Math.sin(t * .3 + s[3] * 9); dPos[i * 3 + 1] = s[1] + ((t * .05 + s[3]) % 1) * .6; dPos[i * 3 + 2] = s[2] + .06 * Math.cos(t * .25 + s[3] * 7); } dGeo.attributes.position.needsUpdate = true; }

  // render one sub-frame of the hook at hook-time t
  function hookScene(t) {
    T = t; rockWhole.visible = true; halves.forEach(function (h) { h.g.visible = false; }); chips.forEach(function (c) { c.m.visible = false; }); burst.material.opacity = 0;
    var tau = tauAt(Math.min(t, HITT)); HAM.rotation.z = swingAngle(tau, THIT) - (t > HITT ? rad(5) * (1 - Math.exp(-(t - HITT) * 9)) : 0);
    var glow = sm(t, HITT, HITT + .25); crackMat.color.copy(lin(0x0b0908)).lerp(lin(0xFFF2B8), glow);
    setCrack(t < HITT ? .55 + .3 * sm(t, .6, 2.3) : 1, (.007 + .0025 * Math.max(0, Math.sin(t * 7.5))) * (1 + 2.2 * glow));
    var z = eio((t - RAMP0) / (RAMP1 - RAMP0 + .06)), pulse = 0;[.9, 1.1, 1.9, 2.1].forEach(function (b) { pulse += Math.exp(-Math.pow((t - b) / .06, 2)); });
    var cam = t < RAMP0 ? 0 : z; HAM.updateMatrixWorld(true); var F = V(0, .21, 0); head.localToWorld(F);
    var push = sm(t, RAMP1, FREEZE), tg = F.clone().lerp(FHIT, .55).add(V(0, .34, 0)), off = V(.95, .16, 2.3).lerp(V(.72, .06, 1.7), push), DYN = { p: tg.clone().add(off), t: tg, f: 30 };
    setCam(WIDE, DYN, cam, -.07 * cam - .03 * push, 0);
    CAM.fov -= .9 * pulse; CAM.updateProjectionMatrix();
    if (t > HITT) { // dive into the crack
      var dk = Math.pow(Math.min(1, (t - HITT) / (3.0 - HITT)), 1.6), cp = CRK[2].clone(), from = CAM.position.clone(), dir = from.clone().sub(cp).normalize(), dist = from.distanceTo(cp);
      var shake = .02 * Math.exp(-(t - HITT) * 10); CAM.position.copy(cp).addScaledVector(dir, lerp(dist, .015, dk)); CAM.position.x += shake * (hash(Math.floor(t * 60)) - .5); CAM.position.y += shake * (hash(Math.floor(t * 60) + 4) - .5);
      CAM.fov = lerp(CAM.fov, 18, dk); CAM.updateProjectionMatrix(); CAM.up.set(Math.sin(-.1 - .25 * dk), Math.cos(-.1 - .25 * dk), 0); CAM.lookAt(cp); }
    CAM.updateMatrixWorld(true); dustUpdate(t * (t < RAMP0 ? 1 : .25)); R.render(S, CAM);
  }
  // payoff: p seconds since start. Slow-mo resumes, ramps back to real time, contact at PHIT, the boulder splits
  var PHIT = .42;
  function payScene(p) {
    T = 100 + p; var shake = p > PHIT ? .05 * Math.exp(-(p - PHIT) * 5) : 0;
    var ang = p < PHIT ? lerp(swingAngle(TFREEZE, THIT), AHIT + rad(1.5), Math.pow(p / PHIT, 2.2)) : AHIT + rad(1.5) - rad(9) * (1 - Math.exp(-(p - PHIT) * 6)); HAM.rotation.z = ang;
    var sp = p > PHIT ? 1 - Math.exp(-(p - PHIT) * 3.2) : 0;
    rockWhole.visible = p < PHIT; halves.forEach(function (h, i) { h.g.visible = p >= PHIT; var s = i ? -1 : 1; h.g.position.set(s * .2 * sp, -.03 * sp * sp, s * .02 * sp); h.g.rotation.set(0, s * .1 * sp, -s * .16 * sp);
      h.g.updateMatrixWorld(true); h.pl.copy(h.base).applyMatrix4(h.g.matrixWorld); });
    if (p < PHIT) setCrack(.8 + .2 * (p / PHIT), .0075); else if (crackMesh) { S.remove(crackMesh); crackMesh = null; }
    var dp = p - PHIT, hitPt = FHIT.clone();
    chips.forEach(function (c, i) { c.m.visible = dp > 0 && dp < 2.5; if (!c.m.visible) return; var pos = hitPt.clone().addScaledVector(c.v, dp); pos.y -= 4.9 * dp * dp; if (pos.y < -.5 + c.r) pos.y = -.5 + c.r; c.m.position.copy(pos); c.m.rotation.set(dp * 9 + i, dp * 7, dp * 5); });
    if (dp > 0) { for (var i = 0; i < NB; i++) { var a = hash(i * 4.4) * 6.28, e = hash(i * 7.2), d = (1 - Math.exp(-dp * 2.5)) * (.3 + e * .9); bPos[i * 3] = hitPt.x + Math.cos(a) * d; bPos[i * 3 + 1] = hitPt.y - .2 + Math.abs(Math.sin(a)) * d * .6 + dp * .1; bPos[i * 3 + 2] = hitPt.z + Math.sin(a) * d * .6; }
      bGeo.attributes.position.needsUpdate = true; burst.material.opacity = .5 * Math.exp(-dp * 1.2); burst.material.size = .25 + dp * .5; } else burst.material.opacity = 0;
    var back = sm(p, PHIT + .1, PHIT + 1.7), MID = { p: V(1.0, 1.35, 4.6), t: V(.3, .75, 0), f: 34 };
    var tg0 = FHIT.clone().add(V(0, .34, 0)), C0 = { p: tg0.clone().add(V(.72, .06, 1.7)), t: tg0, f: 30 }; setCam(C0, MID, back, -.1 * (1 - back), shake); dustUpdate(10 + p * .3); R.render(S, CAM);
  }
  // ---- 2D compositing: motion blur (sub-frames), crash-zoom blur, grade, vignette, grain
  var GR = (function () { var c = document.createElement("canvas"); c.width = c.height = 256; var g = c.getContext("2d"), d = g.createImageData(256, 256); for (var i = 0; i < d.data.length; i += 4) { var v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 18; } g.putImageData(d, 0, 0); return c; })();
  var ACC = document.createElement("canvas"); ACC.width = W; ACC.height = H; var AX = ACC.getContext("2d");
  function draw(X, t, mode) {
    var fps = 30, sub = mode == "hook" ? (t < RAMP1 + .05 ? 6 : 2) : (t > PHIT - .15 && t < PHIT + .4 ? 6 : 2), shutter = .5 / fps;
    for (var i = 0; i < sub; i++) { var ts = t - shutter * i / sub; if (mode == "hook") hookScene(Math.max(0, ts)); else payScene(Math.max(0, ts)); AX.globalAlpha = 1 / (i + 1); AX.drawImage(cv, 0, 0); }
    AX.globalAlpha = 1; X.filter = "saturate(1.25) contrast(1.08)"; X.drawImage(ACC, 0, 0); X.filter = "none";
    // crash-zoom radial blur
    var zb = mode == "hook" ? Math.max(Math.sin(Math.PI * Math.max(0, Math.min(1, (t - RAMP0) / (RAMP1 - RAMP0)))), Math.min(1, Math.max(0, (t - HITT) / .3)) * 1.2) : 0;
    if (zb > .02) { for (var k = 1; k <= 5; k++) { var s = 1 + .025 * k * zb; X.save(); X.globalAlpha = .16 * zb; X.translate(W / 2, H * .45); X.scale(s, s); X.translate(-W / 2, -H * .45); X.drawImage(ACC, 0, 0); X.restore(); } }
    // grade + vignette + grain
    
    var g = X.createRadialGradient(W / 2, H * .5, H * .25, W / 2, H * .5, H * .75); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(20,40,70,.16)"); X.fillStyle = g; X.fillRect(0, 0, W, H);
    X.save(); var ox = Math.floor(hash(Math.floor(t * 30)) * 256), oy = Math.floor(hash(Math.floor(t * 30) + 3) * 256); X.fillStyle = X.createPattern(GR, "repeat"); X.translate(-ox, -oy); X.fillRect(ox, oy, W, H); X.restore();
    if (mode == "pay" && t > PHIT) { var f = Math.exp(-(t - PHIT) * 9); X.fillStyle = "rgba(255,248,235," + f + ")"; X.fillRect(0, 0, W, H); }
  }
  window.HOOK3D = { HITT: HITT, crackScreen: function () { return CRK.map(function (p) { var v = p.clone().project(CAM); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }); }, dbg: function (t) { hookScene(t); var v = new THREE.Vector3(0, .21, 0); head.localToWorld(v); return { AHIT: AHIT * 180 / Math.PI, ang: HAM.rotation.z * 180 / Math.PI, face: [v.x, v.y, v.z], tau: tauAt(t), THIT: THIT, crk: CRK.length }; }, draw: draw, PHIT: PHIT, FREEZE: FREEZE, ready: true };
})();
