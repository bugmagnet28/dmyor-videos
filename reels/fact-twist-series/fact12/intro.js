// Stubbed toe: a foot slides into a table leg, stars burst
window.INTRO = function (L, SC) { var K = KIT(L), V = L.V, M = L.M, mesh = L.mesh, sm = L.sm, seg = L.seg, lerp = L.lerp, hash = L.hash, eout = L.eout, eio = L.eio, S = K.stage(), c = K.cam(30);
  var floor = mesh(new THREE.BoxGeometry(2.2, .02, 1.6), M(0xC8955E, .7)); floor.position.y = -.01; S.add(floor);
  var leg = mesh(new THREE.BoxGeometry(.12, 1.2, .12), M(0x5e3b20, .6)); leg.position.set(0, .6, .42); S.add(leg); var top = mesh(new THREE.BoxGeometry(1.0, .06, .7), M(0x8A5A34, .6)); top.position.set(-.3, 1.2, .2); S.add(top);
  var foot = K.foot(); S.add(foot); var STARS = []; for (var i = 0; i < 5; i++) { var s = K.sprite("★", "#FFBE0B", .12); S.add(s); STARS.push(s); }
  var glow = mesh(new THREE.SphereGeometry(.05, 20, 14), new THREE.MeshBasicMaterial({ color: 0xFF2D2D, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); S.add(glow);
  SC.intro = { S: S, c: c, u: function (t, A) { var HIT = 1.2, k = seg(t, 0, HIT), z = t < HIT ? lerp(-.6, .12, k * k) : .12 - .06 * Math.exp(-(t - HIT) * 6) * Math.abs(Math.sin((t - HIT) * 18));
      foot.position.set(0, .0, z); foot.rotation.set(0, Math.PI, 0); foot.rotation.y = 0; var toe = V(0, .06, z + .24);
      STARS.forEach(function (s, i) { var d = t - HIT, a = i / 5 * 6.283 + d * 2; s.visible = d > 0; s.position.set(toe.x + Math.cos(a) * (.1 + .05 * Math.sin(d * 3)), toe.y + .15 + Math.sin(a) * .06, toe.z - .02); s.material.opacity = d > 0 ? 1 : 0; });
      var ik = sm(t, CFG.pivot, CFG.twist); glow.position.copy(toe); glow.scale.setScalar(1 + 2 * ik * (.6 + .4 * Math.sin(t * 10))); glow.material.opacity = t > HIT ? .5 + .4 * ik : 0;
      K.orbit(c, t, V(0, .15, .25), 1.35, 100, 80, 14, 32); } };
};
