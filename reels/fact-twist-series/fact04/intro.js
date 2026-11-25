// Foot asleep: a foot snoozing (Zzz), pins-and-needles sparkles on "what's sleeping is..."
window.INTRO = function (L, SC) { var K = KIT(L), V = L.V, M = L.M, mesh = L.mesh, sm = L.sm, seg = L.seg, lerp = L.lerp, hash = L.hash, eout = L.eout, eio = L.eio, S = K.stage(), c = K.cam(30);
  var foot = K.foot(); foot.rotation.y = -.4; S.add(foot);
  var pillow = mesh(new THREE.SphereGeometry(.3, 32, 20), M(0xFFFFFF, .8)); pillow.scale.set(1.1, .35, .8); pillow.position.set(0, -.08, -.1); S.add(pillow);
  var Z = [0, 1, 2].map(function (i) { var s = K.sprite("Z", "#FFFFFF", .12 + i * .04); S.add(s); return s; });
  var spark = K.points(S, 140, 0xFFE27A, .018, true);
  SC.intro = { S: S, c: c, u: function (t, A) { var ik = sm(t, CFG.pivot, CFG.twist); foot.position.y = .01 * Math.sin(t * 1.6); foot.rotation.z = .03 * Math.sin(t * 1.6);
      Z.forEach(function (s, i) { var ph = ((t * .45 + i / 3) % 1); s.position.set(.12 + ph * .25, .35 + ph * .45, -.1); s.material.opacity = Math.sin(Math.PI * ph) * (1 - ik); });
      spark.set(t, function (i) { if (ik <= 0) return null; var on = hash(i + Math.floor(t * 12) * .37) > .45; if (!on) return null; return [(hash(i) - .5) * .32, .04 + hash(i * 3) * .2, (hash(i * 5) - .5) * .55]; }); spark.m.opacity = ik;
      foot.userData.toes.forEach(function (tg, i) { tg.position.y = .035 + .006 * ik * Math.sin(t * 30 + i); });
      K.orbit(c, t, V(0, .12, .02), 1.3, 35, 5, 20, 32); } };
};
