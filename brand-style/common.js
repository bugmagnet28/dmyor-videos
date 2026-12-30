// Shared helpers for brand-style prototypes. Each page defines window.seek(t) (seconds) and window.DUR.
const C = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const R = (t, a, b) => C((t - a) / (b - a));
const E = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);   // ease in-out cubic
const EO = t => 1 - Math.pow(1 - t, 3);                                       // ease out cubic
const NS = "http://www.w3.org/2000/svg";
function el(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
// Prepare a stroke for draw-on animation; returns setter p in [0,1].
function drawable(e) {
  const L = e.getTotalLength();
  e.style.strokeDasharray = `${L} ${L}`;
  e.style.strokeDashoffset = L;
  return p => { e.style.strokeDashoffset = L * (1 - p); };
}
function ready() { document.fonts.ready.then(() => { document.body.dataset.ready = 1; }); }
