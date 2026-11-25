// Sunburn: a cool sun in sunglasses over a beach towel; heat rings on "what burns is..."
window.INTRO = function (L, SC) { var K = KIT(L), V = L.V, M = L.M, mesh = L.mesh, sm = L.sm, seg = L.seg, lerp = L.lerp, hash = L.hash, eout = L.eout, eio = L.eio, S = K.stage(), c = K.cam(30);
  var sun = new THREE.Group(), core = mesh(new THREE.SphereGeometry(.32, 48, 32), M(0xFFC233, .4, 0, { emissive: 0xFF9F1C, emissiveIntensity: .7 })); sun.add(core);
  var rays = []; for (var i = 0; i < 12; i++) { var r = mesh(new THREE.ConeGeometry(.05, .16, 16), M(0xFFB000, .4, 0, { emissive: 0xFF9F1C, emissiveIntensity: .6 })); var a = i / 12 * 6.283; r.position.set(Math.cos(a) * .44, Math.sin(a) * .44, 0); r.rotation.z = a - Math.PI / 2; sun.add(r); rays.push(r); }
  var gl = new THREE.Group(); [-1, 1].forEach(function (s) { var l = mesh(new THREE.CylinderGeometry(.09, .09, .02, 32), M(0x111111, .1, .6)); l.rotation.x = Math.PI / 2; l.position.set(s * .1, .05, .3); gl.add(l); }); var br = mesh(new THREE.BoxGeometry(.06, .015, .015), M(0x111111, .2)); br.position.set(0, .08, .31); gl.add(br); sun.add(gl);
  var smile = mesh(new THREE.TorusGeometry(.09, .012, 12, 32, Math.PI), M(0x9A4A00, .5)); smile.rotation.z = Math.PI; smile.position.set(0, -.1, .3); sun.add(smile); sun.position.y = .55; S.add(sun);
  var stp = K.text(256, 256, function (g) { for (var i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#FFFFFF" : "#FF5A5F"; g.fillRect(i * 32, 0, 32, 256); } });
  var towel = mesh(new THREE.BoxGeometry(.6, .01, .9), M(0xffffff, .9, 0, { map: stp })); towel.position.set(0, -.4, .1); S.add(towel);
  var heat = K.rings(S, 5, 0xFF4D2E, .35);
  SC.intro = { S: S, c: c, u: function (t, A) { sun.rotation.z = t * .15; gl.rotation.z = -t * .15; smile.rotation.z = Math.PI - t * .15; sun.position.y = .55 + .03 * Math.sin(t * 1.4);
      var ik = sm(t, CFG.pivot, CFG.twist); core.material.emissiveIntensity = .7 + .6 * ik; core.material.color.setHex(ik > .5 ? 0xFF7A1A : 0xFFC233);
      heat.set(t, 1.2, 2.2 * ik, sun.position, null); heat.R.forEach(function (m) { m.material.opacity *= ik; });
      K.orbit(c, t, V(0, .15, 0), 2.3, 15, -12, 8, 32); } };
};
