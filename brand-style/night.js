// Night garden art kit: one flat dark ground, pastel gradients, living blobs, abstract people, eyes, the JAN 1 moon and the tide window.
// Needs common.js first. Call ngInit(svgElement, ups) once; `ups` is the page's per-frame updater list (fn(t)).
const NG_BG = "#0D0A14", NG_INK = "#F4F0FF", NG_SUB = "#A9A3BF", NG_DIM = "#2A2440";
const NG_PAL = ["#FFB4A2", "#C8B6FF", "#9EF0D0", "#FDFFB6", "#8EC5FF", "#FF8FA3"], NG_GR = ["gPeach", "gLilac", "gMint", "gButter", "gCoral"];
const NG_DEFS = `
<linearGradient id="gPeach" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFD6A5"/><stop offset="1" stop-color="#FF8FA3"/></linearGradient>
<linearGradient id="gLilac" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D7C8FF"/><stop offset="1" stop-color="#8EC5FF"/></linearGradient>
<linearGradient id="gMint" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C8FFD4"/><stop offset="1" stop-color="#72DDF7"/></linearGradient>
<linearGradient id="gButter" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FDFFB6"/><stop offset="1" stop-color="#FFC6A5"/></linearGradient>
<linearGradient id="gCoral" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF8FA3"/><stop offset="1" stop-color="#C77DFF"/></linearGradient>
<radialGradient id="gIris"><stop offset="0" stop-color="#FDFFB6"/><stop offset=".4" stop-color="#FF8FA3"/><stop offset=".75" stop-color="#7B5CFF"/><stop offset="1" stop-color="#2A1B5C"/></radialGradient>
<radialGradient id="halo"><stop offset="0" stop-color="#FF8FA3" stop-opacity=".4"/><stop offset=".55" stop-color="#7B5CFF" stop-opacity=".18"/><stop offset="1" stop-color="#7B5CFF" stop-opacity="0"/></radialGradient>
<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="12" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="glowL" filterUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><feGaussianBlur stdDeviation="10" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="grain" filterUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0"/></filter>
<clipPath id="arch"><path d="M -370 465 V -95 A 370 370 0 0 1 370 -95 V 465 Z"/></clipPath>
<clipPath id="headClip"><path id="headP" d="M 420 1160 C 420 1060 380 1000 370 900 C 355 740 440 560 600 550 C 720 545 790 640 800 730 C 805 770 800 790 815 820 L 850 880 C 858 895 845 905 825 905 C 832 925 828 940 815 945 C 822 965 815 985 790 990 C 760 995 740 1000 735 1040 L 735 1160 Z"/></clipPath>`;
let NG_UPS = [], NG_EID = 0, ngSeed = 7;
const ngRnd = () => (ngSeed = (ngSeed * 16807) % 2147483647) / 2147483647;
const ngVal = (v, t) => (typeof v === "function" ? v(t) : v);
function ngInit(svg, ups) { NG_UPS = ups; let d = svg.querySelector("defs"); if (!d) d = el("defs", {}, svg); d.insertAdjacentHTML("beforeend", NG_DEFS); }
function ngSmooth(p) { const n = p.length, f = v => v.toFixed(1); let d = `M ${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < n; i++) { const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n];
    d += ` C ${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`; } return d + " Z"; }
function ngBlobD(cx, cy, r, seed, wob, t) { const p = []; for (let i = 0; i < 40; i++) { const a = i / 40 * 2 * Math.PI; let k = 1;
  for (let h = 2; h <= 4; h++) k += wob / h * Math.sin(h * a + seed * 1.7 * h + t * (.5 + .25 * h) * (h % 2 ? 1 : -1)); p.push([cx + r * k * Math.cos(a), cy + r * k * Math.sin(a)]); } return ngSmooth(p); }
// living blob; cx, cy, r may be functions of t
function ngBlob(g, o, attrs) { const p = el("path", attrs, g); NG_UPS.push(t => p.setAttribute("d", ngBlobD(ngVal(o.cx, t), ngVal(o.cy, t), Math.max(1, ngVal(o.r, t)), o.seed || 1, o.wob ?? .12, t * (o.speed || 1)))); return p; }
// abstract person (feet at origin): bell body + floating head. p.move(x, y, rot)
function ngPerson(g, x, y, s, body, head, outline = false) { const p = el("g", {}, g), i = el("g", { transform: `scale(${s})` }, p);
  const a = c => outline ? { fill: "none", stroke: c, "stroke-width": 5 / s } : { fill: c };
  el("path", { d: "M -64 0 C -74 -80 -56 -152 0 -152 C 56 -152 74 -80 64 0 Z", ...a(body) }, i); if (head !== "none") el("circle", { cx: 0, cy: -198, r: 36, ...a(head) }, i);
  p.move = (nx, ny, rot = 0) => p.setAttribute("transform", `translate(${nx},${ny}) rotate(${rot})`); p.move(x, y); return p; }
// abstract eye: e.open(k 0..1), e.look(dx, dy, t)
function ngEye(g, cx, cy, w) { const id = "ec" + NG_EID++, h = w * .62, defs = document.querySelector("defs");
  const al = `M ${-w} 0 C ${-w * .5} ${-h} ${w * .5} ${-h} ${w} 0 C ${w * .5} ${h} ${-w * .5} ${h} ${-w} 0 Z`;
  const cpp = el("path", { d: al }, el("clipPath", { id }, defs)); const e = el("g", { transform: `translate(${cx},${cy})` }, g);
  el("circle", { r: w * 1.4, fill: "url(#halo)" }, e);
  const lash = el("g", {}, e); for (let i = 0; i < 11; i++) { const a = Math.PI * (1.12 + i * .076);
    el("line", { x1: Math.cos(a) * w * .92, y1: Math.sin(a) * h * 1.05, x2: Math.cos(a) * w * 1.18, y2: Math.sin(a) * h * 1.55, stroke: NG_PAL[i % 6], "stroke-width": w * .027, "stroke-linecap": "round" }, lash); }
  const lid = el("g", {}, e); el("path", { d: al, fill: "#15102A" }, lid);
  const ir = el("g", {}, el("g", { "clip-path": `url(#${id})` }, e)); el("circle", { r: w * .44, fill: "url(#gIris)" }, ir);
  const ring = el("circle", { r: w * .3, fill: "none", stroke: "#FDFFB6", "stroke-opacity": .5, "stroke-width": w * .013, "stroke-dasharray": `${w * .01} ${w * .04}` }, ir);
  el("circle", { r: w * .15, fill: "#07050D" }, ir); el("circle", { cx: -w * .08, cy: -w * .1, r: w * .05, fill: "#fff" }, ir);
  el("path", { d: al, fill: "none", stroke: "url(#gLilac)", "stroke-width": w * .023 }, lid);
  e.open = k => { const s = `scale(1,${Math.max(.02, k)})`; lid.setAttribute("transform", s); cpp.setAttribute("transform", s); lash.setAttribute("transform", s); lash.setAttribute("opacity", C(k * 1.5)); };
  e.look = (dx, dy, t) => { ir.setAttribute("transform", `translate(${dx},${dy})`); ring.setAttribute("transform", `rotate(${t * 25})`); }; return e; }
const ngBlink = (t, t0) => Math.sin(Math.PI * R(t, t0, t0 + .24));
// JAN 1 moon around its origin
function ngMoon(g, r) { el("circle", { r, fill: "url(#gButter)", filter: "url(#glow)" }, g);
  const tx = (y, s, st) => { const e = el("text", { x: 0, y, style: `font-family:IT;text-anchor:middle;${st}` }, g); e.textContent = s; };
  tx(-r * .47, "JAN", `font-size:${r * .22}px;font-weight:800;fill:#8A5A48;letter-spacing:.24em`); tx(r * .5, "1", `font-size:${r * 1.27}px;font-weight:800;fill:#3A2740`); }
// tide window (arch 740 x 930 around origin). Returns {set(t, pull)}: pull 0..1 raises the moon and the waves.
function ngTide(g) { const w = el("g", { "clip-path": "url(#arch)" }, g); el("rect", { x: -370, y: -470, width: 740, height: 940, fill: "#120E1F" }, w);
  const stars = [...Array(26)].map(() => [el("circle", { cx: -350 + ngRnd() * 700, cy: -450 + ngRnd() * 520, r: 1.5 + ngRnd() * 2.5, fill: NG_INK }, w), ngRnd() * 6]);
  const moon = el("g", {}, w); ngMoon(moon, 118);
  const W = [["url(#gLilac)", .5], ["url(#gMint)", .7], ["url(#gCoral)", .85], ["url(#gPeach)", 1]].map(([f, o]) => el("path", { fill: f, opacity: o }, w));
  const boat = el("g", {}, w); el("path", { d: "M -46 0 L 46 0 L 30 22 L -30 22 Z", fill: NG_INK }, boat); el("path", { d: "M 0 0 V -54 L 34 -6 Z", fill: NG_INK, opacity: .85 }, boat);
  ngPerson(boat, -14, 0, .2, "#3A2740", "#3A2740");
  el("path", { d: "M -370 465 V -95 A 370 370 0 0 1 370 -95 V 465 Z", fill: "none", stroke: "url(#gLilac)", "stroke-width": 5 }, g);
  const wy = (l, x, t, k) => 250 - k * (300 - l * 40) + l * 34 - (16 + 34 * k) * Math.sin(x / (120 - l * 12) + t * (1.1 + l * .25) + l) - 8 * Math.sin(x / 41 - t * 1.7 + l * 3);
  return { set(t, k) { moon.setAttribute("transform", `translate(${40 * Math.sin(t * .4)},${250 - k * 560})`);
    W.forEach((p, l) => { let d = "M -380 470"; for (let x = -380; x <= 380; x += 16) d += ` L ${x} ${wy(l, x, t, k).toFixed(1)}`; p.setAttribute("d", d + " L 380 470 Z"); });
    const bx = 100, by = wy(3, bx, t, k), sl = (wy(3, bx + 10, t, k) - wy(3, bx - 10, t, k)) / 20; boat.setAttribute("transform", `translate(${bx},${by - 14}) rotate(${Math.atan(sl) * 57})`);
    stars.forEach(([c, ph]) => c.setAttribute("opacity", .3 + .7 * Math.abs(Math.sin(t * .9 + ph)))); } }; }
