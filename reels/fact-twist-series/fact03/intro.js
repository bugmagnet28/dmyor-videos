// Brain freeze: ice-cream cone turns icy, frost swirls on "what freezes it is..."
window.INTRO = function (L, SC) { var K = KIT(L), V = L.V, M = L.M, mesh = L.mesh, sm = L.sm, seg = L.seg, lerp = L.lerp, hash = L.hash, eout = L.eout, eio = L.eio, S = K.stage(), c = K.cam(30);
  var waf = K.text(256, 256, function (g) { g.fillStyle = "#D9A15B"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#B07A3A"; g.lineWidth = 8; for (var i = -256; i < 512; i += 40) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 256, 256); g.stroke(); g.beginPath(); g.moveTo(i + 256, 0); g.lineTo(i, 256); g.stroke(); } });
  waf.wrapS = waf.wrapT = THREE.RepeatWrapping; waf.repeat.set(2, 2);
  var g = new THREE.Group(), cone = mesh(new THREE.ConeGeometry(.15, .5, 40, 1, true), M(0xffffff, .7, 0, { map: waf, side: THREE.DoubleSide })); cone.rotation.x = Math.PI; cone.position.y = -.25; g.add(cone);
  var s1M = M(0xFF8FB3, .5), s2M = M(0xFFF4E0, .5), s1 = mesh(new THREE.SphereGeometry(.16, 40, 28), s1M); s1.position.y = .04; g.add(s1); var s2 = mesh(new THREE.SphereGeometry(.13, 40, 28), s2M); s2.position.y = .25; g.add(s2);
  var drip = mesh(new THREE.SphereGeometry(.03, 16, 12), s1M); drip.scale.set(1, 1.6, 1); drip.position.set(.12, -.06, .05); g.add(drip); S.add(g);
  var ICE = new THREE.Color(0xBFE6FF), C1 = new THREE.Color(0xFF8FB3), C2 = new THREE.Color(0xFFF4E0);
  var snow = K.points(S, 260, 0xFFFFFF, .022, true), frost = [];
  for (var i = 0; i < 14; i++) { var f = mesh(new THREE.OctahedronGeometry(.025), new THREE.MeshStandardMaterial({ color: 0xE8F7FF, roughness: .1, transparent: true, opacity: .85 })); var a = i / 14 * 6.28; f.userData = { a: a, y: hash(i) * .4 - .05 }; S.add(f); frost.push(f); }
  SC.intro = { S: S, c: c, u: function (t, A) { var ik = sm(t, CFG.pivot, CFG.twist); g.rotation.y = t * .35; g.position.y = .04 * Math.sin(t * 1.3);
      s1M.color.copy(C1).lerp(ICE, ik * .8); s2M.color.copy(C2).lerp(ICE, ik * .6);
      snow.set(t, function (i) { if (ik <= 0) return null; var a = hash(i) * 6.28 + t * (1 + hash(i * 3)), r = .25 + hash(i * 5) * .4 * (1.2 - ik * .5); return [Math.cos(a) * r, (hash(i * 7) - .5) * .9 + .1 * Math.sin(t * 2 + i), Math.sin(a) * r]; }); snow.m.opacity = ik;
      frost.forEach(function (f, i) { var k = sm(t, CFG.pivot + i * .05, CFG.pivot + .3 + i * .05); f.visible = k > 0; f.scale.setScalar(k); var a = f.userData.a + t * .35; f.position.set(Math.cos(a) * .17, f.userData.y, Math.sin(a) * .17); f.rotation.set(t, t * 1.3, 0); });
      K.orbit(c, t, V(0, .02, 0), 1.6, 20, -20, 14, 32); } };
};
