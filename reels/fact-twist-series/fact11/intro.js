// Stomach growl: an empty plate, growl waves rumble out of it
window.INTRO = function (L, SC) { var K = KIT(L), V = L.V, M = L.M, mesh = L.mesh, sm = L.sm, seg = L.seg, lerp = L.lerp, hash = L.hash, eout = L.eout, eio = L.eio, S = K.stage(), c = K.cam(30);
  var cloth = K.text(256, 256, function (g) { for (var i = 0; i < 8; i++) for (var j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? "#FFFFFF" : "#E63946"; g.fillRect(i * 32, j * 32, 32, 32); } });
  var tbl = mesh(new THREE.BoxGeometry(1.6, .03, 1.0), M(0xffffff, .9, 0, { map: cloth })); tbl.position.y = -.015; S.add(tbl);
  var plate = mesh(new THREE.CylinderGeometry(.26, .2, .03, 64), M(0xFFFFFF, .35)); plate.position.y = .015; S.add(plate);
  var rim = mesh(new THREE.TorusGeometry(.24, .012, 12, 64), M(0xFFFFFF, .35)); rim.rotation.x = Math.PI / 2; rim.position.y = .03; S.add(rim);
  var crumb = mesh(new THREE.DodecahedronGeometry(.012), M(0xC8955E, .8)); crumb.position.set(.05, .035, .03); S.add(crumb);
  var fork = mesh(new THREE.BoxGeometry(.025, .008, .34), L.STEEL); fork.position.set(-.33, .006, 0); S.add(fork); var knife = mesh(new THREE.BoxGeometry(.03, .008, .36), L.STEEL); knife.position.set(.33, .006, 0); S.add(knife);
  var growl = K.rings(S, 5, 0xFFBE0B, .2), q = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -Math.PI / 2), G = K.sprite("GRRR", "#FFBE0B", .2); S.add(G);
  SC.intro = { S: S, c: c, u: function (t, A) { var ik = sm(t, CFG.pivot, CFG.twist), rum = Math.sin(t * 40) * .004 * (.3 + ik); plate.position.x = rum; rim.position.x = rum; crumb.position.y = .035 + Math.abs(Math.sin(t * 30)) * .01 * (.3 + ik);
      growl.set(t, .9 + ik, 2.5, V(0, .04, 0), q); G.position.set(0, .16 + .02 * Math.sin(t * 25), 0); G.material.opacity = .35 + .65 * ik; G.scale.set(.2 + .06 * ik, .2 + .06 * ik, 1);
      K.orbit(c, t, V(0, .05, 0), 1.6, 20, -15, 35, 32); } };
};
