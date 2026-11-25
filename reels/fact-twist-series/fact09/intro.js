// Goosebumps: a forearm, snow drifts; bumps rise and hairs stand up on "it's..."
window.INTRO = function (L, SC) { var K = KIT(L), V = L.V, M = L.M, mesh = L.mesh, sm = L.sm, seg = L.seg, lerp = L.lerp, hash = L.hash, eout = L.eout, eio = L.eio, S = K.stage(), c = K.cam(30);
  var SKM = K.skin(), arm = mesh(new THREE.CapsuleGeometry ? new THREE.CapsuleGeometry(.32, 2.6, 12, 48) : new THREE.CylinderGeometry(.32, .32, 2.6, 48), SKM); arm.rotation.z = Math.PI / 2; S.add(arm);
  var NB = 420, bumps = new THREE.InstancedMesh(new THREE.SphereGeometry(.012, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), SKM, NB), hairs = new THREE.InstancedMesh((function () { var g = new THREE.CylinderGeometry(.0008, .0003, .05, 3); g.translate(0, .025, 0); return g; })(), M(0x7a5a40, .8), NB), O = new THREE.Object3D(), HB = [];
  for (var i = 0; i < NB; i++) HB.push([(hash(i * 1.7) - .5) * 1.6, (hash(i * 2.3) - .5) * 1.6]); S.add(bumps); S.add(hairs);
  var snow = K.points(S, 220, 0xFFFFFF, .02, true);
  SC.intro = { S: S, c: c, u: function (t, A) { var ik = sm(t, CFG.pivot, CFG.twist);
      HB.forEach(function (p, i) { var a = p[1], n = V(0, Math.cos(a), Math.sin(a)); O.position.set(p[0], Math.cos(a) * .32, Math.sin(a) * .32); O.quaternion.setFromUnitVectors(V(0, 1, 0), n); O.scale.set(1, .15 + 1.2 * ik, 1); O.updateMatrix(); bumps.setMatrixAt(i, O.matrix);
        O.scale.set(1, 1, 1); var lay = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), lerp(-1.3, -.1, ik)); O.quaternion.multiply(lay); O.position.addScaledVector(n, .006 * ik); O.updateMatrix(); hairs.setMatrixAt(i, O.matrix); });
      bumps.instanceMatrix.needsUpdate = true; hairs.instanceMatrix.needsUpdate = true;
      snow.set(t, function (i) { var ph = ((t * .12 + hash(i)) % 1); return [(hash(i * 3) - .5) * 2, 1.0 - ph * 1.6, (hash(i * 7) - .5) * 1.2 + .3]; });
      K.orbit(c, t, V(0, .3, .1), 1.2, 25, -10, 25, 32); } };
};
