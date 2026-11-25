// Sore muscles: a dumbbell drops on the mat, red ache pulses on "what hurts is..."
window.INTRO = function (L, SC) { var K = KIT(L), V = L.V, M = L.M, mesh = L.mesh, sm = L.sm, seg = L.seg, lerp = L.lerp, hash = L.hash, eout = L.eout, eio = L.eio, S = K.stage(), c = K.cam(30);
  var mat = mesh(new THREE.BoxGeometry(1.4, .03, .8), M(0x2A2D3E, .9)); mat.position.y = -.015; S.add(mat);
  var db = new THREE.Group(), bar = mesh(new THREE.CylinderGeometry(.02, .02, .55, 16), L.STEEL); bar.rotation.z = Math.PI / 2; db.add(bar);
  [-1, 1].forEach(function (s) { for (var j = 0; j < 2; j++) { var w = mesh(new THREE.CylinderGeometry(.12 - j * .02, .12 - j * .02, .05, 40), M(0x1c1d22, .4)); w.rotation.z = Math.PI / 2; w.position.x = s * (.2 + j * .055); db.add(w); } }); S.add(db);
  var bottle = mesh(new THREE.CylinderGeometry(.05, .05, .24, 24), M(0x06D6A0, .3)); bottle.position.set(.45, .12, -.18); S.add(bottle);
  var towel = mesh(new THREE.BoxGeometry(.35, .03, .22), M(0xFFFFFF, .9)); towel.position.set(-.45, .015, -.15); towel.rotation.y = .3; S.add(towel);
  var ache = K.rings(S, 4, 0xFF3B3B, .2), q = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -Math.PI / 2);
  SC.intro = { S: S, c: c, u: function (t, A) { var d = seg(t, 0, .5), y = t < .5 ? lerp(1.2, .12, d * d) : .12 + .06 * Math.max(0, Math.sin((t - .5) * 12)) * Math.exp(-(t - .5) * 6);
      db.position.set(0, y, 0); db.rotation.set(0, .4, t < .5 ? (1 - d) * .6 : 0);
      var ik = sm(t, CFG.pivot, CFG.twist); ache.set(t, 1.6, 2.5 * ik, V(0, .02, 0), q); ache.R.forEach(function (m) { m.material.opacity *= ik; });
      K.orbit(c, t, V(0, .12, 0), 1.7, 25, -10, 22, 32); } };
};
