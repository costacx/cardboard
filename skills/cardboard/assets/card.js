// card.js: cardboard. Kraft paper, corrugated edges, boxes, tubes, tape, paint, marker and crumpled paper, in real 3D.
// One unit is about 10 cm of a tabletop set. The floor is y = 0 and the camera looks from the front (+z).
import * as T from './three.js';
import { EM, GLYPHS } from './glyphs.js';
const { sin, cos, PI, abs, floor, max, min, sqrt, hypot } = Math;
let sd = 11; const R = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
export const rnd = (a = 0, b = 1) => a + (b - a) * R();   // the same numbers every time the page loads: use it to build, never to animate
export const stage = new T.Scene();
export const KRAFT = '#c49a68';
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const texture = (c, repeat) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...repeat); } return t; };

// ---- kraft paper: fibres, stains, the faint lines of the flutes, creases ----
export function kraft(g, w, h, base = KRAFT, { lines = 1 } = {}) {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < w * h / 90; i++) { g.fillStyle = R() < 0.5 ? `rgba(70,40,15,${rnd(0.03, 0.16)})` : `rgba(255,235,200,${rnd(0.03, 0.16)})`; g.save(); g.translate(R() * w, R() * h); g.rotate(R() * PI); g.fillRect(0, 0, rnd(1, 7), rnd(0.5, 1.4)); g.restore(); }
  for (let i = 0; i < w * h / 16000; i++) { const x = R() * w, y = R() * h, r = rnd(30, 130), q = g.createRadialGradient(x, y, 0, x, y, r), c = R() < 0.5 ? '90,55,25' : '255,230,190'; q.addColorStop(0, `rgba(${c},.10)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  if (lines) for (let x = 0; x < w; x += 11) { g.fillStyle = 'rgba(80,45,15,.07)'; g.fillRect(x, 0, 4, h); g.fillStyle = 'rgba(255,235,205,.07)'; g.fillRect(x + 5, 0, 3, h); }
  for (let i = 0; i < 3 * w * h / 2.6e5; i++) { g.strokeStyle = `rgba(80,45,20,${rnd(0.12, 0.3)})`; g.lineWidth = rnd(0.8, 2); const x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-120, 120), y + rnd(-50, 50)); g.stroke(); }
}
const KC = sheet(1024, 1024); kraft(KC.getContext('2d'), 1024, 1024); const KT = texture(KC, [0.32, 0.32]), KB = KT.clone(); KB.colorSpace = T.NoColorSpace;
/** Plain card, tinted */
export const card = (tint = '#ffffff', repeat) => { let map = KT; if (repeat) { map = KT.clone(); map.repeat.set(...repeat); map.needsUpdate = true; } return new T.MeshStandardMaterial({ color: tint, map, bumpMap: KB, bumpScale: 1.2, roughness: 0.95 }); };
const PLAIN = card();
/** Poster paint laid with a wide brush. cover 0..1: how much of the card it hides */
const paints = {};
export function paint(color, cover = 0.9) {
  const key = color + cover; if (paints[key]) return paints[key]; const c = sheet(1024, 1024), g = c.getContext('2d'); kraft(g, 1024, 1024); g.lineCap = 'butt';
  for (let i = 0; i < 620 * cover; i++) { const y = R() * 1080 - 28, x = rnd(-300, 900); g.globalAlpha = rnd(0.35, cover); g.strokeStyle = color; g.lineWidth = rnd(10, 34); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 200, y + rnd(-12, 12), x + rnd(280, 560), y + rnd(-10, 10)); g.stroke(); }
  g.globalAlpha = 0.13; for (let i = 0; i < 900; i++) { g.strokeStyle = R() < 0.5 ? '#fff' : '#000'; g.lineWidth = rnd(0.6, 1.6); const y = R() * 1024, x = R() * 1024; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(40, 220), y + rnd(-5, 5)); g.stroke(); }
  return paints[key] = new T.MeshStandardMaterial({ color: '#f1ece6', map: texture(c, [0.25, 0.25]), bumpMap: KB, bumpScale: 1, roughness: 0.85 });
}
/** Coloured paper or plastic: one flat colour */
export const flat = (color) => new T.MeshStandardMaterial({ color, roughness: 0.8 });
// ---- the corrugated edge ----
const EC = sheet(512, 128); { const g = EC.getContext('2d'); g.fillStyle = '#5f3f22'; g.fillRect(0, 0, 512, 128); g.lineWidth = 15; g.strokeStyle = '#d3a874'; g.beginPath(); for (let x = -4; x <= 516; x += 4) g.lineTo(x, 64 + 40 * sin(x / 512 * PI * 8)); g.stroke(); g.lineWidth = 4; g.strokeStyle = '#f0cd9c'; g.beginPath(); for (let x = -4; x <= 516; x += 4) g.lineTo(x - 2, 60 + 40 * sin(x / 512 * PI * 8)); g.stroke(); g.fillStyle = '#c99c68'; g.fillRect(0, 0, 512, 17); g.fillRect(0, 111, 512, 17); }
const edges = {}, edge = (t) => edges[t] || (edges[t] = new T.MeshStandardMaterial({ map: texture(EC, [1 / (t * 3.6), 1 / t]), roughness: 1 }));

// ---- putting things on the set ----
export const add = (o, x = 0, y = 0, z = 0, parent = stage) => { o.position.set(x, y, z); o.traverse((m) => { if (m.isMesh) m.castShadow = m.receiveShadow = !m.userData.glow; }); parent.add(o); return o; };
export const group = (x = 0, y = 0, z = 0, parent = stage) => add(new T.Group(), x, y, z, parent);

// ---- cut-outs: a shape cut from a sheet, with its corrugated edge in view ----
export const poly = (points) => { const s = new T.Shape(); points.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return s; };
export const rect = (w, h) => poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]);
export const disc = (r) => { const s = new T.Shape(); s.absarc(0, 0, r, 0, PI * 2); return s; };
/** Smiling-eye arch */
export const arch = (r, w) => { const s = new T.Shape(); s.absarc(0, 0, r, 0.06, PI - 0.06, false); s.absarc(0, -0.02, r - w, PI - 0.16, 0.16, true); return s; };
export const cloudShape = (k = 1) => { const s = new T.Shape(); s.moveTo(-1.5 * k, 0); s.absarc(-1 * k, 0.25 * k, 0.42 * k, PI * 1.1, PI * 0.35, true); s.absarc(-0.2 * k, 0.62 * k, 0.62 * k, PI * 0.95, PI * 0.18, true); s.absarc(0.75 * k, 0.35 * k, 0.48 * k, PI * 0.7, -PI * 0.3, true); s.lineTo(-1.5 * k, 0); return s; };
export const plate = (shape, thick = 0.1, front = PLAIN) => new T.Mesh(new T.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false, curveSegments: 16 }), [front, edge(thick)]);
/** Flat board, lying or standing, with corrugated edges on the four sides. face: material of the two big sides (they look along y) */
export const board = (w, d, thick = 0.08, face = PLAIN) => { const e = edge(thick); return new T.Mesh(new T.BoxGeometry(w, thick, d), [e, e, face, PLAIN, e, e]); };
/** Stack of discs that get smaller: buttons, wheels, ears */
export const layers = (r, n, thick, top = PLAIN) => { const g = new T.Group(); for (let i = 0; i < n; i++) add(plate(disc(r * (1 - i * 0.13)), thick, i === n - 1 ? top : PLAIN), 0, 0, i * thick, g); return g; };

// ---- boxes. Each side can be drawn on: fn(g, w, h) with g in set units, (0, 0) at the top left ----
export const tape = (g, x, y, w, h) => { g.fillStyle = 'rgba(222,190,138,.74)'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,250,230,.26)'; if (w > h) g.fillRect(x, y + h * 0.15, w, h * 0.14); else g.fillRect(x + w * 0.15, y, w * 0.14, h); g.strokeStyle = 'rgba(120,80,35,.4)'; g.lineWidth = 0.012; g.strokeRect(x, y, w, h); };
export const pen = (g, color = '#2a1c14', width = 0.045) => { g.strokeStyle = color; g.lineWidth = width; g.lineCap = g.lineJoin = 'round'; };
/** Hand-drawn line through [x, y] points */
export const line = (g, ...p) => { const j = () => rnd(-0.018, 0.018); g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x + j(), y + j()) : g.moveTo(x + j(), y + j())); g.stroke(); };
/** Shipping mark: this way up */
export const thisWayUp = (g, x, y, s = 1, color = '#5a2d16') => { pen(g, color, 0.05 * s); for (const i of [0.12, 0.38]) { line(g, [x + i * s, y], [x + i * s, y - 0.34 * s]); line(g, [x + (i - 0.09) * s, y - 0.24 * s], [x + i * s, y - 0.36 * s], [x + (i + 0.09) * s, y - 0.24 * s]); } line(g, [x, y + 0.06 * s], [x + 0.5 * s, y + 0.06 * s]); };
export const write = (g, text, x, y, size = 0.26, color = '#2a1c14') => { g.font = `900 ${size}px 'Arial Black', Arial, sans-serif`; g.fillStyle = color; g.textAlign = 'center'; g.fillText(text, x, y); };
/** Window: 0 dark paper, 1 white arched paper, 2 drawn with a marker */
export function windowOn(g, x, y, w, h, style = 0) {
  if (style !== 2) { g.save(); g.shadowColor = 'rgba(40,20,5,.5)'; g.shadowBlur = 6; g.shadowOffsetY = 4; g.fillStyle = style ? '#f3ead8' : '#24364d'; g.beginPath(); if (style) { g.moveTo(x, y + h); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, PI, 0); g.lineTo(x + w, y + h); } else g.rect(x, y, w, h); g.fill(); g.restore(); if (!style && R() < 0.45) { g.fillStyle = '#ffd37a'; g.fillRect(x + 0.03, y + 0.03, w - 0.06, h - 0.06); } }
  pen(g, style ? '#2a1c14' : '#efe2c8', 0.034); if (style !== 1) line(g, [x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]); line(g, [x + w / 2, y + 0.02], [x + w / 2, y + h]); line(g, [x, y + h * 0.52], [x + w, y + h * 0.52]);
}
/** One side of a box, at true scale, with worn corners */
export function side(w, h, draw, tint = KRAFT) {
  const k = 150, c = sheet(max(64, floor(w * k)), max(64, floor(h * k))), g = c.getContext('2d'), W = c.width, H = c.height; kraft(g, W, H, tint);
  const e = g.createLinearGradient(0, 0, 0, H); e.addColorStop(0, 'rgba(255,235,200,.12)'); e.addColorStop(0.6, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(50,25,5,.35)'); g.fillStyle = e; g.fillRect(0, 0, W, H);
  if (draw) { g.save(); g.scale(k, k); draw(g, w, h); g.restore(); }
  g.strokeStyle = 'rgba(70,40,15,.35)'; g.lineWidth = 5; g.strokeRect(0, 0, W, H); g.strokeStyle = 'rgba(255,235,205,.35)'; g.lineWidth = 2; g.strokeRect(4, 4, W - 8, H - 8);
  for (let i = 0; i < (W + H) / 40; i++) { const v = R() < 0.5, x = v ? (R() < 0.5 ? 2 : W - 3) : R() * W, y = v ? R() * H : (R() < 0.5 ? 2 : H - 3); g.fillStyle = `rgba(250,222,180,${rnd(0.2, 0.6)})`; g.beginPath(); g.ellipse(x, y, v ? rnd(1, 4) : rnd(4, 20), v ? rnd(4, 20) : rnd(1, 4), 0, 0, 7); g.fill(); }
  return new T.MeshStandardMaterial({ map: texture(c), roughness: 0.95, bumpMap: KB, bumpScale: 1 });
}
/** Closed box. sides: {front, side, left, top} drawing functions */
export function box(w, h, d, sides = {}, tint) { const s = side(d, h, sides.side, tint), t = side(w, d, sides.top, tint); return new T.Mesh(new T.BoxGeometry(w, h, d), [s, sides.left ? side(d, h, sides.left, tint) : s, t, t, side(w, h, sides.front, tint), side(w, h, null, tint)]); }
/** Box you can open. It stands on y = 0. open(k): the top flaps, 0 closed to 1 wide open. fall(k): the four walls drop flat, 0 to 1 */
export function openBox(w, h, d, { front, tint = '#c79d6b', thick = 0.08 } = {}) {
  const G = new T.Group(), flaps = [], walls = [], e = edge(thick), sheetOf = (a, b, draw) => new T.Mesh(new T.BoxGeometry(a, b, thick), [e, e, e, e, side(a, b, draw, tint), side(a, b, null, tint)]);
  [[w, d / 2, 0, front], [d, w / 2, PI / 2], [w, d / 2, PI], [d, w / 2, -PI / 2]].forEach(([a, off, turn, draw], i) => {   // front, right, back, left
    const spin = group(0, 0, 0, G); spin.rotation.y = turn; const hinge = group(0, 0, off, spin), m = add(sheetOf(a, h, draw), 0, h / 2, 0, hinge), top = group(0, h, 0, hinge), long = i % 2 === 0, len = long ? d / 2 : min(d / 2, w * 0.3), f = add(sheetOf(a - 0.02, len, long ? (g, x, y) => tape(g, x * 0.1, i ? 0 : y - 0.13, x * 0.8, 0.13) : null), 0, len / 2, 0, top); walls.push(hinge); flaps.push([top, long]); });
  G.open = (k) => flaps.forEach(([f, long], i) => { const q = min(1, max(0, k * 1.5 - (long ? 0 : 0.5))); f.rotation.x = -PI / 2 + (long ? 0 : -0.02) + q * (PI * (i ? 0.72 : 1.08) + i * 0.07); f.position.y = h + (long ? 0.02 : -0.06) * (1 - q); });
  G.fall = (k) => walls.forEach((x, i) => { x.rotation.x = k * (PI / 2 - (i % 2 ? 0.1 : 0.03)); }); G.open(0); return G;
}

// ---- tubes, paper balls, strings, bulbs ----
const FC = sheet(256, 128); { const g = FC.getContext('2d'); kraft(g, 256, 128, KRAFT, { lines: 0 }); for (let x = 0; x < 256; x += 16) { g.fillStyle = 'rgba(60,30,10,.42)'; g.fillRect(x, 0, 6, 128); g.fillStyle = 'rgba(255,235,200,.3)'; g.fillRect(x + 8, 0, 4, 128); } }
const FLUTED = new T.MeshStandardMaterial({ map: texture(FC, [2, 1]), roughness: 1 });
/** Tube of corrugated paper between two points [x, y, z] */
export function tube(a, b, r, parent) { const A = new T.Vector3(...a), B = new T.Vector3(...b), m = new T.Mesh(new T.CylinderGeometry(r, r, A.distanceTo(B), 28), [FLUTED, edge(0.1), edge(0.1)]); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()); const c = A.add(B).multiplyScalar(0.5); return add(m, c.x, c.y, c.z, parent); }
/** Ball of crumpled paper */
export function crumple(r, color = '#d5ab78') { const g = new T.IcosahedronGeometry(r, 7), p = g.attributes.position, cuts = Array.from({ length: 26 }, () => [new T.Vector3(rnd(-1), rnd(-1), rnd(-1)).normalize(), rnd(-0.6, 0.6), rnd(0.05, 0.13)]), v = new T.Vector3(), n = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); n.copy(v).normalize(); let k = 1.06; for (const [c, o, a] of cuts) k -= a * max(0, 1 - abs(n.dot(c) - o) * 3.6); v.multiplyScalar(k); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return new T.Mesh(g, new T.MeshStandardMaterial({ color, roughness: 0.92, flatShading: true })); }
const THREAD = new T.MeshStandardMaterial({ color: '#efe6d2' });
export const thread = (x, y, z, length = 10, parent) => add(new T.Mesh(new T.CylinderGeometry(0.013, 0.013, length, 5), THREAD), x, y + length / 2, z, parent);
const GC = sheet(64, 64); { const g = GC.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,244,205,1)'); q.addColorStop(0.18, 'rgba(255,206,110,.7)'); q.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); } const GLOW = texture(GC);
/** String of light bulbs from x = -half to half. light(i, k): bulb i, 0 off to 1 on */
export function bulbs(half, y, z, n, sag = 0.8, parent) { const G = group(0, 0, 0, parent), c = new T.CatmullRomCurve3(Array.from({ length: 41 }, (_, i) => { const u = i / 20 - 1; return new T.Vector3(u * half, y - sag * (1 - u * u), z); })), B = []; add(new T.Mesh(new T.TubeGeometry(c, 60, 0.018, 5), flat('#2b2320')), 0, 0, 0, G); for (let i = 0; i < n; i++) { const v = c.getPoint((i + 0.5) / n), b = new T.Mesh(new T.SphereGeometry(0.075, 12, 10), new T.MeshBasicMaterial({ color: '#7d6a4a' })), s = new T.Sprite(new T.SpriteMaterial({ map: GLOW, depthWrite: false, fog: false, toneMapped: false })); b.userData.glow = 1; b.position.set(v.x, v.y - 0.1, v.z); s.position.set(v.x, v.y - 0.1, v.z + 0.1); G.add(b, s); B.push([b, s]); } G.light = (i, k) => { const [b, s] = B[i]; b.material.color.set(k > 0.5 ? '#fff0c0' : '#7d6a4a'); s.visible = k > 0.02; s.scale.setScalar(0.001 + 0.62 * k); }; G.count = n; B.forEach((_, i) => G.light(i, 1)); return G; }

// ---- letters ----
const glyph = (ch, size) => { const [w, d] = GLYPHS[ch], k = size / EM, p = new T.ShapePath(); let x = 0, y = 0; for (const m of d.matchAll(/([MLHVQZ])([^MLHVQZ]*)/g)) { const n = (m[2].match(/-?[\d.]+/g) || []).map((v) => v * k); if (m[1] === 'M' || m[1] === 'L') for (let i = 0; i < n.length; i += 2) { x = n[i]; y = n[i + 1]; if (m[1] === 'M' && !i) p.moveTo(x, y); else p.lineTo(x, y); } else if (m[1] === 'H') for (const v of n) p.lineTo(x = v, y); else if (m[1] === 'V') for (const v of n) p.lineTo(x, y = v); else if (m[1] === 'Q') for (let i = 0; i < n.length; i += 4) { p.quadraticCurveTo(n[i], n[i + 1], n[i + 2], n[i + 3]); x = n[i + 2]; y = n[i + 3]; } } return { w: w * k, shapes: p.toShapes() }; };
/** Word cut out of thick card. Returns a group; group.letters are the letters, each one turning around its top centre (hang) or its foot (stand).
    width: shrinks the word to fit */
export function word(text, { size = 1.6, thick = 0.26, colors = [PLAIN], gap = 0.06, width, hang = true, mess = 1 } = {}) {
  let g = [...text].map((c) => c === ' ' ? { w: size * 0.3 } : glyph(c, size)), W = g.reduce((a, b) => a + b.w + gap, -gap); const G = new T.Group(); if (width && W > width) return word(text, { size: size * width / W, thick: thick * width / W, colors, gap: gap * width / W, hang, mess });
  let x = -W / 2, n = 0; G.letters = []; g.forEach((q) => { if (q.shapes) { const H = group(x + q.w / 2, 0, 0, G), p = plate(q.shapes, thick, colors[n++ % colors.length]); p.castShadow = p.receiveShadow = true; p.position.set(-q.w / 2, hang ? -size * 0.69 : 0, -thick / 2); H.add(p); H.rotation.set(0, rnd(-0.16, 0.16) * mess, rnd(-0.05, 0.05) * mess); if (hang) thread(0, -0.03, 0, 12, H); H.home = H.rotation.clone(); G.letters.push(H); } x += q.w + gap; }); G.width = W; return G;
}

// ---- a small town ----
const TINTS = ['#c79d6b', '#b88b58', '#d0a878', '#ad8050', '#c2935d'];
/** House made from a box. style: windows 0..2. roof: 0 flat, 1 gable, 2 open flaps. It grows from y = 0: use scale.y */
export function house(w, h, d, { style = 0, roof = 0, door = '#d9582c', tiles = '#d9582c', sign = '', tint = TINTS[floor(R() * 5)] } = {}) {
  const wall = (g, a, b) => { const n = max(1, floor(a / 0.62)), m = max(1, floor((b - 1) / 0.85)); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) windowOn(g, (i + 0.5) * a / n - 0.17, 0.35 + j * 0.85, 0.34, 0.5, style); if (door) { g.fillStyle = door; g.fillRect(a / 2 - 0.24, b - 0.78, 0.48, 0.78); pen(g); line(g, [a / 2 - 0.24, b], [a / 2 - 0.24, b - 0.78], [a / 2 + 0.24, b - 0.78], [a / 2 + 0.24, b]); g.fillStyle = '#ffd37a'; g.beginPath(); g.arc(a / 2 + 0.13, b - 0.36, 0.035, 0, 7); g.fill(); } if (sign) write(g, sign, a / 2, b - 0.9); tape(g, a * rnd(0.03, 0.75), 0, 0.2, rnd(0.4, 1.1)); if (R() < 0.6) tape(g, 0, b * rnd(0.3, 0.7), rnd(0.3, 0.6), 0.18); if (R() < 0.5) thisWayUp(g, a - 0.62, b - 0.12, 0.9); };
  const G = new T.Group(), plain = card(tint), e = edge(0.08); add(box(w, h, d, { front: wall, side: wall, left: wall }, tint), 0, h / 2, 0, G);
  if (roof === 1) { for (const z of [d / 2 - 0.05, -d / 2]) add(plate(poly([[-w / 2 - 0.12, 0], [w / 2 + 0.12, 0], [0, w * 0.5]]), 0.09, plain), 0, h, z, G); for (const s of [-1, 1]) { const r = new T.Mesh(new T.BoxGeometry(hypot(w / 2 + 0.14, w * 0.5), 0.08, d + 0.35), [e, e, paint(tiles), PLAIN, e, e]); r.rotation.z = -s * Math.atan2(w * 0.5, w / 2 + 0.12); add(r, s * (w / 4 + 0.05), h + w * 0.25 + 0.05, 0, G); } }
  else if (roof === 2) for (const s of [-1, 1]) { const f = board(w * 0.48, d, 0.07, plain); f.geometry.translate(s * w * 0.24, 0, 0); f.rotation.z = s * rnd(0.5, 1.05); add(f, s * w / 2, h, 0, G); }
  else { add(box(w * 0.45, 0.5, d * 0.45, {}, tint), w * 0.12, h + 0.25, 0, G); add(board(w + 0.16, d + 0.16), 0, h + 0.02, 0, G); }
  return G;
}
/** Tree: a tube and balls of crumpled paper */
export function tree(k = 1, colors = ['#a9763f', '#8d5f30', '#b98a50', '#7f9a45']) { const a = new T.Group(); tube([0, 0, 0], [0.04, 1.1, 0], 0.09, a); for (let i = 0; i < 13; i++) { const q = i * 2.4, u = 1 - i / 13 * 1.6, e = 0.36 * sqrt(max(0, 1 - u * u)); add(crumple(rnd(0.22, 0.32), colors[i % colors.length]), cos(q) * e, 1.5 + u * 0.42, sin(q) * e, a); } a.scale.setScalar(k * 1.15); return a; }
/** Wall painted with a big brush, for the sky. x, y: where its centre is */
export function backdrop(w, h, colors, y = 14, z = -19, parent) { const c = sheet(2048, floor(2048 * h / w)), g = c.getContext('2d'); g.fillStyle = colors[0]; g.fillRect(0, 0, c.width, c.height); for (let i = 0; i < 900; i++) { const Y = R() * c.height, X = R() * c.width; g.globalAlpha = rnd(0.08, 0.3); g.strokeStyle = colors[i % colors.length]; g.lineWidth = rnd(8, 26); g.beginPath(); g.moveTo(X - 200, Y); g.quadraticCurveTo(X, Y + rnd(-20, 20), X + rnd(100, 300), Y + rnd(-14, 14)); g.stroke(); } return add(new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: texture(c), roughness: 1 })), 0, y, z, parent); }
/** Road of dark painted card with card stripes. */
export function road(w, length, z, parent) { const c = sheet(512, 1024); kraft(c.getContext('2d'), 512, 1024, '#33323a', { lines: 0 }); const m = new T.Mesh(new T.PlaneGeometry(w, length), new T.MeshStandardMaterial({ map: texture(c, [1, length / 8]), roughness: 1 })); m.rotation.x = -PI / 2; add(m, 0, 0, z, parent); for (let i = 0; i < length / 1.9; i++) { const p = plate(rect(0.3, 1), 0.05); p.rotation.x = -PI / 2; p.rotation.z = rnd(-0.05, 0.05); add(p, rnd(-0.03, 0.03), 0.01, z + length / 2 - 0.6 - i * 1.9, parent); } return m; }
