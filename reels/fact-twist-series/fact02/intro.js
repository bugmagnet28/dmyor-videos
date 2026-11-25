// Onion: chopping on a board, a tear falls on "what makes you cry is..."
window.INTRO = function (L, SC) { var K = KIT(L), V = L.V, M = L.M, mesh = L.mesh, sm = L.sm, seg = L.seg, lerp = L.lerp, hash = L.hash, eout = L.eout, eio = L.eio, S = K.stage(), c = K.cam(30);
  var board = mesh(new THREE.BoxGeometry(1.3, .06, .8), M(0xC8955E, .7)); board.position.y = -.03; S.add(board);
  var ON = M(0x8E3A59, .45), onion = mesh(new THREE.SphereGeometry(.2, 40, 28), ON); onion.scale.set(1, 1.08, 1); onion.position.set(-.32, .2, 0); S.add(onion);
  var tip = mesh(new THREE.ConeGeometry(.035, .12, 16), M(0xB9A27A, .7)); tip.position.set(-.32, .44, 0); S.add(tip);
  var rt = K.text(256, 256, function (g) { g.fillStyle = "#F3E6EE"; g.fillRect(0, 0, 256, 256); for (var r = 120; r > 0; r -= 16) { g.strokeStyle = "#B56A8E"; g.lineWidth = 5; g.beginPath(); g.arc(128, 128, r, 0, 7); g.stroke(); } });
  var half = new THREE.Group(), hs = mesh(new THREE.SphereGeometry(.19, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2), ON); hs.scale.y = 1.05; half.add(hs);
  var face = mesh(new THREE.CircleGeometry(.19, 48), M(0xffffff, .5, 0, { map: rt })); face.rotation.x = -Math.PI / 2; face.position.y = .002; half.add(face); half.rotation.x = Math.PI / 2 - .5; half.position.set(.18, .13, .08); S.add(half);
  var slices = []; for (var i = 0; i < 4; i++) { var sl = mesh(new THREE.CylinderGeometry(.16, .16, .025, 40), M(0xffffff, .5, 0, { map: rt })); sl.rotation.z = Math.PI / 2 - .35; sl.position.set(.5 + i * .045, .12, .05); sl.visible = false; S.add(sl); slices.push(sl); }
  var knife = new THREE.Group(), blade = mesh(new THREE.BoxGeometry(.5, .11, .008), L.STEEL); blade.position.x = -.05; knife.add(blade); var hnd = mesh(new THREE.BoxGeometry(.2, .05, .03), M(0x1c1a1f, .5)); hnd.position.x = .3; knife.add(hnd); S.add(knife);
  var tear = new THREE.Group(), td = mesh(new THREE.SphereGeometry(.035, 24, 16), new THREE.MeshStandardMaterial({ color: 0xBFE3FF, roughness: .05, metalness: .1, transparent: true, opacity: .8 })); tear.add(td); var tc = mesh(new THREE.ConeGeometry(.034, .06, 24), td.material); tc.position.y = .045; tear.add(tc); S.add(tear);
  SC.intro = { S: S, c: c, u: function (t, A) { var ch = [.6, 1.2, 1.8, 2.4], dn = 0; ch.forEach(function (c0, i) { var d = t - c0; if (d > -.25 && d < .2) dn = Math.max(dn, d < 0 ? sm(d, -.25, 0) : 1 - sm(d, .05, .2)); slices[i].visible = t > c0; });
      knife.position.set(.5 + .045 * Math.min(4, Math.floor(t / .6)), .32 - .2 * dn, .05); knife.rotation.set(0, 0, -.35);
      var tk = seg(t, CFG.pivot, CFG.twist); tear.visible = tk > 0; tear.position.set(.05, .8 - 1.0 * tk * tk, .25); tear.scale.setScalar(1 + .3 * tk);
      K.orbit(c, t, V(.15, .15, 0), 1.9, 25, -15, 22, 32); } };
};
