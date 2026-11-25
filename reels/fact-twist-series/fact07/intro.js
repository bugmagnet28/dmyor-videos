// Jellyfish: pulsing dome and wavy tentacles, bubbles; tentacles crackle on "what hurts is..."
window.INTRO = function (L, SC) { var K = KIT(L), V = L.V, M = L.M, mesh = L.mesh, sm = L.sm, seg = L.seg, lerp = L.lerp, hash = L.hash, eout = L.eout, eio = L.eio, S = K.stage(), c = K.cam(30);
  var JM = new THREE.MeshStandardMaterial({ color: 0xFF9ED2, roughness: .2, transparent: true, opacity: .65, emissive: 0xFF6FB5, emissiveIntensity: .25, side: THREE.DoubleSide });
  var jf = new THREE.Group(), dome = mesh(new THREE.SphereGeometry(.28, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), JM); jf.add(dome);
  var inner = mesh(new THREE.SphereGeometry(.16, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xFFFFFF, transparent: true, opacity: .35, emissive: 0xFFD1EA, emissiveIntensity: .5 })); inner.position.y = .02; jf.add(inner);
  var TN = 9, SEGN = 16, TEN = [], SM = new THREE.MeshStandardMaterial({ color: 0xFFB6DE, transparent: true, opacity: .75, emissive: 0xFF6FB5, emissiveIntensity: .3 });
  for (var i = 0; i < TN; i++) { var arr = []; for (var j = 0; j < SEGN; j++) { var b = mesh(new THREE.SphereGeometry(.014 - j * .0006, 10, 8), SM, false); jf.add(b); arr.push(b); } TEN.push(arr); }
  S.add(jf); var bub = K.points(S, 60, 0xFFFFFF, .025, false);
  SC.intro = { S: S, c: c, u: function (t, A) { var pulse = .5 + .5 * Math.sin(t * 3), ik = sm(t, CFG.pivot, CFG.twist); dome.scale.set(1 + .08 * pulse, 1 - .1 * pulse, 1 + .08 * pulse); jf.position.y = .25 + .08 * Math.sin(t * 1.5); jf.rotation.y = t * .2;
      TEN.forEach(function (arr, i) { var a = i / TN * 6.283, r0 = .2 * (1 + .08 * pulse); arr.forEach(function (b, j) { var d = j * .045, w = .05 * Math.sin(t * 2.4 - j * .5 + i); b.position.set(Math.cos(a) * (r0 - j * .004) + w * Math.cos(a + 1.5), -d, Math.sin(a) * (r0 - j * .004) + w * Math.sin(a + 1.5)); }); });
      SM.emissiveIntensity = .3 + 1.6 * ik * (hash(Math.floor(t * 20)) > .4 ? 1 : .2); SM.emissive.setHex(ik > .3 ? 0xFFF27A : 0xFF6FB5);
      bub.set(t, function (i) { var ph = ((t * .2 + hash(i)) % 1); return [(hash(i * 3) - .5) * 1.4, -.6 + ph * 1.8, (hash(i * 7) - .5) * .8 - .2]; });
      K.orbit(c, t, V(0, .05, 0), 2.1, 10, -15, 6, 32); } };
};
