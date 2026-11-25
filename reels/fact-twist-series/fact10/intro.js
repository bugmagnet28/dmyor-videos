// Headache: pill bottle, glass of water; red throbs speed up on "what's pounding is..."
window.INTRO = function (L, SC) { var K = KIT(L), V = L.V, M = L.M, mesh = L.mesh, sm = L.sm, seg = L.seg, lerp = L.lerp, hash = L.hash, eout = L.eout, eio = L.eio, S = K.stage(), c = K.cam(30);
  var tbl = mesh(new THREE.BoxGeometry(1.4, .04, .9), M(0xEDE6DA, .7)); tbl.position.y = -.02; S.add(tbl);
  var bot = mesh(new THREE.CylinderGeometry(.08, .08, .22, 32), new THREE.MeshStandardMaterial({ color: 0xFF8A00, roughness: .2, transparent: true, opacity: .85 })); bot.position.set(-.15, .11, 0); S.add(bot);
  var cap = mesh(new THREE.CylinderGeometry(.085, .085, .05, 32), M(0xFFFFFF, .4)); cap.position.set(.15, .025, .18); cap.rotation.z = Math.PI / 2; S.add(cap);
  var PILLS = []; for (var i = 0; i < 6; i++) { var p = mesh(new THREE.CapsuleGeometry ? new THREE.CapsuleGeometry(.014, .03, 6, 12) : new THREE.CylinderGeometry(.014, .014, .05, 12), M(i % 2 ? 0xFFFFFF : 0xE63946, .4)); p.rotation.set(Math.PI / 2, hash(i) * 3, 0); p.position.set(.0 + hash(i * 3) * .25, .014, .05 + hash(i * 5) * .2); S.add(p); }
  var glass = mesh(new THREE.CylinderGeometry(.07, .06, .2, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0xDDF2FF, roughness: .05, transparent: true, opacity: .35, side: THREE.DoubleSide })); glass.position.set(.25, .1, -.15); S.add(glass);
  var water = mesh(new THREE.CylinderGeometry(.065, .058, .14, 32), new THREE.MeshStandardMaterial({ color: 0x8FD3FF, transparent: true, opacity: .5 })); water.position.set(.25, .07, -.15); S.add(water);
  var thr = K.rings(S, 4, 0xFF2D2D, .25), bolt = K.sprite("⚡", "#FFBE0B", .3);  S.add(bolt);
  SC.intro = { S: S, c: c, u: function (t, A) { var ik = sm(t, CFG.pivot, CFG.twist), rate = .9 + 2.4 * ik; thr.set(t, rate, 2 + ik, V(-.15, .45, 0), null);
      var beat = Math.pow(Math.max(0, Math.sin(t * rate * 6.283)), 8); bot.scale.setScalar(1 + .05 * beat * (.4 + ik)); bolt.position.set(-.15, .55, 0); bolt.material.opacity = ik * beat; bolt.scale.setScalar(.25 + .15 * beat);
      K.orbit(c, t, V(0, .15, 0), 1.5, 25, -15, 25, 32); } };
};
