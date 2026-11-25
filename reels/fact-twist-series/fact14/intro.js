// Yawning: a sleepy face yawns wide, a tear rolls, Zzz
window.INTRO = function (L, SC) { var K = KIT(L), V = L.V, M = L.M, mesh = L.mesh, sm = L.sm, seg = L.seg, lerp = L.lerp, hash = L.hash, eout = L.eout, eio = L.eio, S = K.stage(), c = K.cam(30);
  var face = new THREE.Group(), head = mesh(new THREE.SphereGeometry(.3, 48, 32), M(0xFFC93C, .5)); face.add(head);
  var lids = [-1, 1].map(function (s) { var e = mesh(new THREE.SphereGeometry(.045, 24, 16), M(0x3a2a10, .5)); e.scale.set(1, .25, .5); e.position.set(s * .1, .07, .27); face.add(e); return e; });
  var mouth = mesh(new THREE.SphereGeometry(.07, 32, 20), M(0x5a1a10, .7)); mouth.scale.set(1, .2, .4); mouth.position.set(0, -.1, .27); face.add(mouth);
  var tongue = mesh(new THREE.SphereGeometry(.04, 20, 12), M(0xE85A70, .5)); tongue.scale.set(1, .4, .5); tongue.position.set(0, -.13, .28); face.add(tongue);
  var tear = mesh(new THREE.SphereGeometry(.02, 16, 12), new THREE.MeshStandardMaterial({ color: 0xBFE3FF, transparent: true, opacity: .85, roughness: .05 })); tear.scale.set(1, 1.4, 1); face.add(tear); S.add(face);
  var Z = [0, 1, 2].map(function (i) { var s = K.sprite("Z", "#FFFFFF", .1 + i * .04); S.add(s); return s; });
  SC.intro = { S: S, c: c, u: function (t, A) { var y0 = 1.0, y1 = Math.max(1.0, CFG.pivot - .3), yawn = sm(t, y0, y0 + .6) * (1 - sm(t, y1 + .6, y1 + 1.2)), ik = sm(t, CFG.pivot, CFG.twist), y2 = sm(t, CFG.pivot, CFG.pivot + .5);
      var open = Math.max(yawn, y2); mouth.scale.set(1 + .2 * open, .2 + 1.4 * open, .4); tongue.position.y = -.13 - .06 * open; tongue.visible = open > .3; lids.forEach(function (e) { e.scale.y = .25 - .15 * open; });
      face.rotation.set(-.25 * open, .2 * Math.sin(t * .6), .05 * Math.sin(t)); var tr = seg(t, 2.0, 3.2); tear.visible = tr > 0 && tr < 1; tear.position.set(.13, .03 - .2 * tr, .26);
      Z.forEach(function (s, i) { var ph = ((t * .4 + i / 3) % 1); s.position.set(.25 + ph * .2, .3 + ph * .4, 0); s.material.opacity = Math.sin(Math.PI * ph); });
      K.orbit(c, t, V(0, .02, 0), 1.6, 15, -10, 8, 32); } };
};
