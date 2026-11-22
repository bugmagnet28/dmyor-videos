// node fbx2clip.mjs <in.fbx> <out.json>
// Mixamo FBX (no skin, X Bot) -> AnimationClip JSON baked onto the three.js example Xbot.glb skeleton (its bone frames differ from the FBX's).
// Per frame: pose the FBX skeleton, take each bone's root-relative rotation delta from rest, apply it to the GLB rest, store GLB local quaternions.
import fs from "fs";
import * as THREE from "three";
globalThis.self = globalThis; globalThis.window = globalThis;
const { FBXLoader } = await import("three/examples/jsm/loaders/FBXLoader.js");
const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
const [,, inp, out] = process.argv;
const ab = (f) => { const b = fs.readFileSync(f); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };
const fbx = new FBXLoader().parse(ab(inp), "");
const glb = await new Promise((res, rej) => new GLTFLoader().parse(ab(new URL("./Xbot.glb", import.meta.url).pathname), "", res, rej));
const G = glb.scene, FB = {}, GB = {};
fbx.traverse(o => { if (o.isBone) FB[o.name.replace("mixamorig:", "").replace("mixamorig", "")] = o; });
G.traverse(o => { if (o.isBone) GB[o.name.replace("mixamorig", "")] = o; });
const order = []; G.traverse(o => { if (o.isBone) { const k = o.name.replace("mixamorig", ""); if (FB[k]) order.push(k); } });
const rel = (root, b) => root.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(b.getWorldQuaternion(new THREE.Quaternion()));
fbx.updateMatrixWorld(true); G.updateMatrixWorld(true);
const RF = {}, RG = {}; order.forEach(k => { RF[k] = rel(fbx, FB[k]).invert(); RG[k] = rel(G, GB[k]); });
const hipsRestY = FB.Hips.getWorldPosition(new THREE.Vector3()).y - fbx.getWorldPosition(new THREE.Vector3()).y;
const clip = fbx.animations[0], mixer = new THREE.AnimationMixer(fbx); mixer.clipAction(clip).play();
const fps = 30, N = Math.max(2, Math.round(clip.duration * fps) + 1), times = [], Q = {}; order.forEach(k => Q[k] = []);
const hips = { times: [], v: [] }; let h0 = null;
for (let i = 0; i < N; i++) { const t = Math.min(clip.duration, i / fps); times.push(t); mixer.setTime(t); fbx.updateMatrixWorld(true);
  const gq = G.getWorldQuaternion(new THREE.Quaternion());
  order.forEach(k => { const d = rel(fbx, FB[k]).multiply(RF[k]), tw = gq.clone().multiply(d.multiply(RG[k])), pq = GB[k].parent.getWorldQuaternion(new THREE.Quaternion());
    GB[k].quaternion.copy(pq.invert().multiply(tw)); GB[k].updateMatrixWorld(true); const q = GB[k].quaternion; Q[k].push(q.x, q.y, q.z, q.w); });
  const hp = FB.Hips.getWorldPosition(new THREE.Vector3()).sub(fbx.getWorldPosition(new THREE.Vector3())); if (!h0) h0 = hp.clone();
  hips.times.push(t); hips.v.push([(hp.x - h0.x) / hipsRestY, hp.y / hipsRestY - 1, (hp.z - h0.z) / hipsRestY]); }
const tracks = order.map(k => new THREE.QuaternionKeyframeTrack("mixamorig" + k + ".quaternion", times, Q[k]));
const name = out.split("/").pop().replace(".json", ""), C = new THREE.AnimationClip(name, clip.duration, tracks), J = THREE.AnimationClip.toJSON(C); J.hips = hips;
fs.writeFileSync(out, JSON.stringify(J)); console.log(name, clip.duration.toFixed(2), tracks.length, "hipsY0", hips.v[0][1].toFixed(2));
