// Knuckles: a fist, little air bubbles pop at the knuckles
window.INTRO = function (L, SC) { var K = KIT(L), V = L.V, M = L.M, mesh = L.mesh, sm = L.sm, seg = L.seg, lerp = L.lerp, hash = L.hash, eout = L.eout, eio = L.eio, S = K.stage(), c = K.cam(30);
  var SK = K.skin(), fist = new THREE.Group(), palm = mesh(new THREE.SphereGeometry(.13, 32, 24), SK); palm.scale.set(1.25, 1, .75); fist.add(palm);
  var KN = []; for (var i = 0; i < 4; i++) { var f = mesh(new THREE.CapsuleGeometry ? new THREE.CapsuleGeometry(.036, .09, 8, 16) : new THREE.CylinderGeometry(.036, .036, .14, 16), SK); f.rotation.z = Math.PI / 2; f.position.set(0, .1 - i * .065, .085); fist.add(f); var kn = V(.06, .1 - i * .065, .11); KN.push(kn); }
  var th = mesh(new THREE.CapsuleGeometry ? new THREE.CapsuleGeometry(.033, .1, 8, 16) : new THREE.CylinderGeometry(.033, .033, .15, 16), SK); th.rotation.set(0, 0, .3); th.position.set(-.05, -.07, .12); fist.add(th);
  var wrist = mesh(new THREE.CylinderGeometry(.085, .09, .3, 24), SK); wrist.rotation.z = Math.PI / 2; wrist.position.set(-.25, 0, 0); fist.add(wrist); fist.rotation.y = -.6; S.add(fist);
  var BM = new THREE.MeshStandardMaterial({ color: 0xE8F6FF, roughness: .05, transparent: true, opacity: .5 }), BUB = []; for (var i = 0; i < 18; i++) { var b = mesh(new THREE.SphereGeometry(.012, 14, 10), BM, false); S.add(b); BUB.push(b); }
  var POPS = [1.0, 1.4, 1.8, 2.2], P = POPS.map(function () { var s = K.sprite("POP", "#FFBE0B", .09); S.add(s); return s; });
  SC.intro = { S: S, c: c, u: function (t, A) { fist.position.y = .02 * Math.sin(t * 1.3); fist.updateMatrixWorld(); var ik = sm(t, CFG.pivot, CFG.twist);
      P.forEach(function (s, i) { var d = t - POPS[i]; s.visible = d > 0 && d < .6; var w = KN[i].clone().applyMatrix4(fist.matrixWorld); s.position.copy(w).add(V(0, .08 + d * .15, .05)); s.scale.setScalar(.09 * (1 + .4 * Math.min(1, d * 6))); s.material.opacity = 1 - seg(d, .3, .6); });
      BUB.forEach(function (b, i) { var k = i % 4, w = KN[k].clone().applyMatrix4(fist.matrixWorld), ph = ((t * .8 + hash(i)) % 1); b.visible = ik > 0 && ph < .85; b.position.copy(w).add(V((hash(i * 3) - .5) * .05, ph * .12, .02 + hash(i) * .03)); b.scale.setScalar((.6 + ph * 1.4) * ik); });
      K.orbit(c, t, V(0, .02, .04), 1.1, 30, -5, 10, 32); } };
};
