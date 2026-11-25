// Can't sleep: a bed at night, coffee steaming on the nightstand, the clock says 3:07
window.INTRO = function (L, SC) { var K = KIT(L), V = L.V, M = L.M, mesh = L.mesh, sm = L.sm, seg = L.seg, lerp = L.lerp, hash = L.hash, eout = L.eout, eio = L.eio, S = K.stage(), c = K.cam(30);
  var bed = new THREE.Group(), frame = mesh(new THREE.BoxGeometry(1.1, .25, 1.6), M(0x8A5A34, .6)); frame.position.y = .125; bed.add(frame);
  var matt = mesh(new THREE.BoxGeometry(1.04, .14, 1.54), M(0xFFFFFF, .8)); matt.position.y = .32; bed.add(matt); var head = mesh(new THREE.BoxGeometry(1.1, .7, .08), M(0x6e4527, .6)); head.position.set(0, .45, -.8); bed.add(head);
  var pil = mesh(new THREE.SphereGeometry(.22, 24, 16), M(0xFFFFFF, .9)); pil.scale.set(1.6, .4, .8); pil.position.set(0, .44, -.58); bed.add(pil);
  var blanket = mesh(new THREE.BoxGeometry(1.08, .08, 1.0), M(0x4F6BD8, .8)); blanket.position.set(0, .42, .2); bed.add(blanket); S.add(bed);
  var ns = mesh(new THREE.BoxGeometry(.4, .45, .4), M(0x6e4527, .6)); ns.position.set(.85, .225, -.6); S.add(ns);
  var mug = mesh(new THREE.CylinderGeometry(.05, .045, .1, 24), M(0xE63946, .4)); mug.position.set(.78, .5, -.55); S.add(mug);
  var ck = K.text(256, 128, function (g) { g.fillStyle = "#14213D"; g.fillRect(0, 0, 256, 128); g.fillStyle = "#FF4D4D"; g.font = "800 84px Tight"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("3:07", 128, 68); });
  var clock = mesh(new THREE.BoxGeometry(.18, .09, .06), [M(0x222222), M(0x222222), M(0x222222), M(0x222222), new THREE.MeshBasicMaterial({ map: ck }), M(0x222222)]); clock.position.set(.92, .5, -.6); clock.rotation.y = -.5; S.add(clock);
  var moon = mesh(new THREE.SphereGeometry(.16, 32, 24), M(0xFFF6D0, .6, 0, { emissive: 0xFFF2B0, emissiveIntensity: .6 })); moon.position.set(-.6, 1.35, -1.0); S.add(moon);
  var steam = K.points(S, 50, 0xFFFFFF, .03, false), eyes = K.sprite("• •", "#FFFFFF", .22); S.add(eyes);
  SC.intro = { S: S, c: c, u: function (t, A) { var ik = sm(t, CFG.pivot, CFG.twist);
      steam.set(t, function (i) { var ph = ((t * .35 + hash(i)) % 1); return [.78 + .03 * Math.sin(ph * 9 + i), .56 + ph * .35, -.55 + .02 * Math.cos(ph * 7 + i)]; }); steam.m.opacity = .5;
      eyes.position.set(0, .62, -.4); eyes.material.opacity = (hash(Math.floor(t * 2)) > .2 ? 1 : 0) * (.6 + .4 * ik);
      K.orbit(c, t, V(.1, .4, -.2), 2.8, 30, 5, 22, 32); } };
};
