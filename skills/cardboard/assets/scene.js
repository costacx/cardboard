// scene.js: the example. A town of boxes stands up, a parcel opens, a robot comes out and the street lights turn on.
import { run, ease, ramp, pop, bounce } from './stage.js';
import { stage, add, group, box, openBox, board, plate, disc, arch, rect, layers, tube, crumple, thread, bulbs, word, house, tree, backdrop, road, cloudShape, card, paint, flat, tape, thisWayUp, write, pen, line, rnd } from './card.js';
const { sin, cos, PI, abs, floor, max, min, exp } = Math, END = 8, DUR = 11;
const ORANGE = '#ea5f12', CREAM = '#f6efe0', TEAL = '#128a82', YELLOW = '#f0a216', INK = '#22222a';

// ---- the street ----
const street = group(), town = [], clouds = [];
backdrop(44, 26, ['#1f86cf', '#1673b8', '#2f97dc', '#3ea4e4', '#1a7cc4'], 14, -19, street); road(4.1, 40, -8, street);
for (const s of [-1, 1]) add(board(12, 42, 0.14, card('#ffffff', [3.5, 12])), s * 8.05, 0.05, -9, street);
const DOORS = ['#d9582c', '#2f7f86', '#e2a93b', '#7a3b5a'], SIGNS = ['', 'CAFE', '', 'BOOKS', '', 'TOYS'];
[[-4.1, 1.2, 1.9, 3.1, 1.9, 0, 1], [4.1, 0.9, 1.9, 3.7, 1.9, 2, 2], [-4, -1.6, 2, 4.7, 2, 1, 0], [4, -1.9, 2, 2.9, 2, 3, 1], [-3.9, -4.3, 1.8, 3.4, 2, 5, 1], [3.9, -4.7, 2, 5.3, 2.2, 4, 0], [-6.6, -3, 2.2, 6.6, 2, 4, 0], [6.6, -3.6, 2.2, 7, 2, 2, 0], [-3.9, -7, 2, 5.6, 2.2, 3, 2], [3.9, -7.6, 2, 3.9, 2, 1, 1], [-3.7, -10, 2.2, 4.2, 2.2, 2, 1], [3.7, -10.3, 2.2, 6, 2.2, 0, 2], [-6.5, -8, 2.4, 7.6, 2, 3, 2], [6.5, -9, 2.4, 8, 2, 1, 0], [-1.6, -14.5, 2.2, 4.8, 1.6, 4, 0], [1.1, -15, 2.4, 3.6, 1.6, 5, 1]]
  .forEach(([x, z, w, h, d, i, roof]) => { const b = add(house(w, h, d, { style: i % 3, roof, door: DOORS[i % 4], tiles: i % 2 ? '#d9582c' : '#2f7f86', sign: SIGNS[i] }), x, 0.12, z, street); b.rotation.y = rnd(-0.05, 0.05); town.push(b); });
const trees = [[-2.6, 2.9, 1], [2.65, 3.1, 0.9], [2.55, -3.3, 0.8], [-2.5, -6.2, 0.8]].map(([x, z, k]) => { const a = add(tree(k), x, 0.12, z, street); a.size = a.scale.x; return a; });
for (const [x, y, z, k, white] of [[-2.9, 6.1, -5, 0.85], [2.9, 6.3, -7, 0.95, 1], [-5, 9.6, -12, 1.3, 1], [0.6, 8.2, -15, 1.1], [4.6, 11.2, -13, 1.3], [-1.6, 11.6, -15, 1.1, 1], [-7.5, 7, -15, 1.2]]) { const c = group(x, y, z, street); add(plate(cloudShape(k), 0.1, white ? paint(CREAM) : card()), 0, 0, 0, c); thread(-0.2 * k, 0.9 * k, 0.05, 12, c); c.home = [x, y]; clouds.push(c); }
const lights = [bulbs(5, 6.5, -1.5, 9, 0.8, street), bulbs(5, 7.6, -7, 11, 0.8, street)];
const hues = (...c) => c.map((x) => paint(x)), TITLE = [add(word('CARD', { size: 1.8, colors: hues(ORANGE, CREAM, TEAL, YELLOW) }), 0, 9, 0.4, street), add(word('BOARD', { size: 1.47, colors: hues(CREAM, YELLOW, ORANGE, CREAM, TEAL) }), 0, 7.5, 0.4, street)];
/** Letters lowered on their threads; they swing and settle */
function hang(list, y, t, start, gap = 0.07) { list.letters.forEach((h, i) => { const a = start + i * gap, k = bounce(t, a, 0.6), u = max(0, t - a - 0.3); h.position.y = y + 8 * (1 - k); h.rotation.x = h.home.x + 0.3 * exp(-u * 2.2) * sin(u * 9); h.rotation.y = h.home.y + 0.5 * exp(-u * 1.6) * sin(u * 5 + i) + 0.03 * sin(t * 1.6 + i); h.rotation.z = h.home.z + 0.015 * sin(t * 1.9 + i * 1.3); }); }

// ---- the parcel ----
const parcel = add(openBox(3.1, 2.6, 2.1, { front: (g, w, h) => { tape(g, w * 0.43, 0, 0.3, 0.5); thisWayUp(g, 0.25, h - 0.25, 1.35); write(g, 'OPEN ME', w * 0.62, h * 0.52, 0.36, '#5a2d16'); pen(g, '#5a2d16', 0.04); line(g, [w - 1.05, h - 0.62], [w - 0.25, h - 0.62], [w - 0.25, h - 0.22], [w - 1.05, h - 0.22], [w - 1.05, h - 0.62]); for (let i = 0; i < 11; i++) { g.lineWidth = i % 3 ? 0.022 : 0.045; line(g, [w - 0.98 + i * 0.065, h - 0.55], [w - 0.98 + i * 0.065, h - 0.3]); } } }), 0, 0.02, 1.9, street);

// ---- the robot. Feet at y = 0 ----
const bot = group(0, 0.02, 1.9, street), arms = [], part = (x, y, z, parent = bot) => group(x, y, z, parent);
for (const s of [-1, 1]) { tube([s * 0.42, 0.35, 0], [s * 0.42, 1.15, 0], 0.2, bot); add(box(0.72, 0.36, 1, { top: (g, w, h) => tape(g, 0, h * 0.55, w, 0.14) }, '#e8822f'), s * 0.45, 0.18, 0.12, bot); }
add(box(1.75, 1.5, 1.15, { front: (g, w, h) => { tape(g, w * 0.42, 0, 0.26, 0.42); thisWayUp(g, 0.12, h - 0.2); tape(g, w - 0.42, h - 0.24, 0.42, 0.15); }, side: (g, w, h) => tape(g, w / 2 - 0.12, 0, 0.24, 0.6) }, '#cfa470'), 0, 1.85, 0, bot); add(layers(0.3, 2, 0.07, paint(ORANGE)), 0.1, 1.95, 0.58, bot); tube([0, 2.55, 0], [0, 2.85, 0], 0.33, bot);
{ const l = part(-0.85, 2.3, 0); tube([0, 0, 0], [-0.47, -0.65, 0.1], 0.17, l); tube([-0.47, -0.65, 0.1], [-0.45, -1.05, 0.3], 0.17, l); add(crumple(0.27), -0.45, -1.2, 0.34, l); const r = part(0.85, 2.3, 0), f = part(0.65, 0.05, 0.15, r); tube([0, 0, 0], [0.65, 0.05, 0.15], 0.17, r); tube([0, 0, 0], [0.22, 0.8, 0.15], 0.17, f); add(crumple(0.29), 0.26, 1, 0.17, f); arms.push(l, r, f); }
const head = part(0, 3.72, 0), antenna = part(0.05, 1, 0, head), eyes = [], lids = [];
add(box(2.75, 2, 1.7, { front: (g, w, h) => { g.save(); g.lineJoin = 'round'; g.fillStyle = g.strokeStyle = '#20264d'; g.lineWidth = 0.14; g.beginPath(); g.moveTo(0.34, 0.4); g.lineTo(w - 0.36, 0.36); g.lineTo(w - 0.33, h - 0.42); g.lineTo(0.36, h - 0.38); g.closePath(); g.fill(); g.stroke(); g.globalAlpha = 0.16; for (let i = 0; i < 70; i++) { g.strokeStyle = rnd() < 0.6 ? '#5a68b0' : '#0a0c22'; g.lineWidth = rnd(0.012, 0.04); const y = rnd(0.4, h - 0.45), x = rnd(0.32, w - 1); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(0.2, 0.7), y + rnd(-0.02, 0.02)); g.stroke(); } g.restore(); tape(g, 0, 0.02, 0.5, 0.17); tape(g, w - 0.36, h - 0.2, 0.36, 0.17); }, top: (g, w, h) => tape(g, 0, h / 2 - 0.15, w, 0.3), side: (g, w) => tape(g, w / 2 - 0.15, 0, 0.3, 0.55) }, '#d2a874'), 0, 0, 0, head);
for (const s of [-1, 1]) { eyes.push(add(plate(arch(0.34, 0.14), 0.06, flat('#3fe6d6')), s * 0.52, -0.08, 0.86, head)); lids.push(add(plate(rect(0.6, 0.11), 0.05, flat('#3fe6d6')), s * 0.52, 0.02, 0.86, head)); add(plate(disc(0.13), 0.04, flat('#ee8088')), s * 0.93, -0.36, 0.86, head); const e = layers(0.44, 3, 0.1, paint(ORANGE)); e.rotation.y = s * PI / 2; add(e, s * 1.375, 0, 0, head); }
tube([0, 0, 0], [-0.08, 0.5, 0], 0.05, antenna); add(crumple(0.21, '#f0701c'), -0.09, 0.62, 0, antenna);
function robot(t, { arm = 1, wire = 1, wave = 1, turn = 0, nod = 0 } = {}) { arms[0].scale.setScalar(max(0.001, arm)); arms[1].scale.setScalar(max(0.001, arm)); arms[0].rotation.z = 0.08 * sin(t * 4); arms[2].rotation.z = wave * 0.35 * sin(t * 9); antenna.scale.setScalar(max(0.001, wire)); antenna.rotation.z = 0.12 * sin(t * 7); head.rotation.set(-0.03 + nod, -0.06 + turn, 0.045 * sin(t * 2.3)); const shut = t % 1.9 > 1.76; eyes.forEach((e) => { e.visible = !shut; }); lids.forEach((e) => { e.visible = shut; }); }

// ---- the car ----
const car = group(1.45, 0.02, -30, street); { const k = group(0, 0, 0, car); add(box(1.35, 0.55, 2.1, { front: (g, w, h) => write(g, 'CX 01', w / 2, h - 0.08, 0.17, CREAM) }, '#d9582c'), 0, 0.5, 0, k); const glass = (g, w, h) => { g.fillStyle = '#bfe3ea'; g.fillRect(0.12, 0.1, w - 0.24, h - 0.18); pen(g); line(g, [0.12, 0.1], [w - 0.12, 0.1], [w - 0.12, h - 0.08], [0.12, h - 0.08], [0.12, 0.1]); }; add(box(1.15, 0.5, 1.05, { front: glass, side: glass }, '#d0a878'), 0, 1, -0.1, k); k.wheels = []; for (const x of [-1, 1]) for (const z of [-0.65, 0.65]) { const p = group(x * 0.66, 0.3, z, k); p.rotation.y = x * PI / 2; const w = add(layers(0.29, 2, 0.08, paint(INK)), 0, 0, 0, p); add(plate(rect(0.34, 0.07), 0.03, flat(CREAM)), 0, 0, 0.16, w); k.wheels.push(w); } for (const x of [-0.42, 0.42]) add(plate(disc(0.13), 0.05, flat('#ffe08a')), x, 0.55, 1.05, k); k.scale.setScalar(0.82); car.body = k; }

// ---- two flaps close in front of the camera, and the signature ----
const LID = card('#d9b48c'); LID.emissive.set('#ffffff'); LID.emissiveMap = LID.map; LID.emissiveIntensity = 0.32;
const flaps = [-1, 1].map((s) => { const h = group(s * 1.75, 5, 9.2); const p = add(plate(rect(1.76, 6.4), 0.09, LID), 0, 0, 0, h); p.position.x = -s * 0.88; return h; });
const booth = group(), wall = add(plate(rect(16, 18), 0.1, card('#ead9c2', [0.13, 0.13])), 0, 6, -3, booth); add(board(16, 14, 0.1, card('#ffffff', [4, 4])), 0, -0.05, 3.9, booth); add(plate(rect(0.035, 18), 0.02, flat('#4a2f18')), 0, 6, -2.895, booth);
const strip = add(plate(rect(0.8, 14), 0.012, flat('#cfa268')), 0, 6, -2.87, booth), BY = add(word('MADE BY', { size: 1.05, thick: 0.2, colors: hues(CREAM) }), 0, 0, -2.1, booth), NAME = add(word('COSTACX', { size: 1.9, width: 6.7, thick: 0.3, colors: hues(ORANGE, CREAM, TEAL, YELLOW, ORANGE, CREAM, TEAL) }), 0, 0, -2.1, booth), WEB = add(word('costacx.com', { size: 1, width: 5.1, thick: 0.24, gap: 0.05, colors: hues(TEAL), hang: false, mess: 0.4 }), 0, 0, 2.8, booth), base = add(board(5.5, 0.7, 0.1), 0, 0.05, 2.8, booth);

function paintPose(t, { sun, fill, sky, camera }) {
  const u = t - END, out = u >= 0; street.visible = !out; booth.visible = out; if (out !== (bot.parent === booth)) (out ? booth : street).add(bot);
  const dusk = out ? 0 : ease(ramp(t, 4.9, 1.2)); sun.intensity = 640 - 330 * dusk; sky.intensity = 1.35 - 0.45 * dusk; fill.intensity = 26 + 60 * dusk;
  // flaps in front of the lens
  const shut = ease(ramp(t, END - 0.5, 0.45)); flaps.forEach((f, i) => { f.visible = shut > 0 && !out; f.rotation.y = (i ? 1 : -1) * 1.75 * (1 - shut); });
  if (!out) {
    TITLE.forEach((w, i) => hang(w, 0, t, 0.05 + i * 0.3)); clouds.forEach((c, i) => { c.position.y = c.home[1] + 9 * (1 - bounce(t, 0.1 + i * 0.08, 0.8)); c.position.x = c.home[0] + 0.1 * sin(t * 0.9 + i * 2); c.rotation.y = 0.25 * sin(t * 0.8 + i); });
    town.forEach((b, i) => { const k = pop(t, 0.55 + i * 0.085, 0.45); b.visible = k > 0; b.scale.set(1, max(0.01, k), 1); }); trees.forEach((a, i) => { const k = pop(t, 1.5 + i * 0.12, 0.4); a.visible = k > 0; a.scale.setScalar(a.size * max(0.01, k)); a.rotation.z = 0.02 * sin(t * 2 + i); });
    lights.forEach((l, j) => { for (let i = 0; i < l.count; i++) l.light(i, pop(t, 5.3 + i * 0.07 + j * 0.25, 0.2) * (1 + 0.08 * sin(t * 5 + i * 2))); });
    // the parcel drops in, shakes, opens, and its walls fall
    const inside = t < 2.55, shake = ramp(t, 2.0, 0.55), fallen = bounce(t, 3.55, 0.5); parcel.position.y = 0.02 + 9 * (1 - bounce(t, 0.95, 0.6)); parcel.rotation.z = inside && shake > 0 ? 0.05 * sin(t * 44) : 0; parcel.rotation.y = 0.06; parcel.open(ease(ramp(t, 2.55, 0.35))); parcel.fall(t < 3.55 ? 0 : fallen);
    const peek = pop(t, 2.8, 0.35), rise = ease(ramp(t, 3.3, 0.35)), hop = sin(PI * ramp(t, 3.3, 0.5)); bot.visible = t > 2.55; bot.position.set(0, 0.02 - 3.2 + 2 * peek + 1.2 * rise + 0.8 * hop, 1.75); bot.rotation.y = 0.05; const land = t > 3.8 && t < 3.97 ? 0.93 : 1; bot.scale.set(2 - land, land, 2 - land);
    const pass = ramp(t, 5.5, 2.0), look = 0.35 * sin(PI * min(1, pass * 1.25)); robot(t, { arm: pop(t, 3.7, 0.35), wire: pop(t, 3.25, 0.3), turn: (t < 3.3 ? 0.07 * sin(t * 9) * peek : 0) + look, wave: t > 4 ? 1 : 0 });
    car.visible = pass > 0; car.position.z = -17 + 29 * pass; car.body.position.y = 0.025 * abs(sin(t * 20)); car.body.rotation.z = 0.02 * sin(t * 23); car.body.wheels.forEach((w) => { w.rotation.z = -car.position.z * 2.6; });
  } else {
    strip.scale.y = max(0.001, ease(ramp(u, 0, 0.35))); strip.position.y = 13 - 7 * strip.scale.y; hang(BY, 10.7, u, 0.2, 0.03); hang(NAME, 9.35, u, 0.35, 0.06);
    WEB.letters.forEach((h, i) => { const k = pop(u, 0.95 + i * 0.045, 0.3); h.visible = k > 0; h.position.y = 0.1; h.scale.set(1, max(0.01, k), 1); }); base.scale.x = max(0.001, pop(u, 0.75, 0.35));
    bot.visible = true; bot.position.set(0, 0.05 + 7 * (1 - bounce(u, 0.05, 0.6)), -0.5); bot.rotation.y = 0.05; bot.scale.setScalar(1.05); robot(t, { turn: 0.12 * sin(t * 2) });
  }
}
const letters = (n, start, gap) => Array.from({ length: n }, (_, i) => [start + i * gap + 0.28, 'tick', 0.7]);
const sounds = [...letters(4, 0.05, 0.07), ...letters(5, 0.35, 0.07), [1.25, 'thud', 1], ...town.map((_, i) => [0.6 + i * 0.085, 'pop', 0.4]), ...[2, 2.14, 2.28, 2.42].map((a) => [a, 'scratch', 0.7]), [2.55, 'scratch', 1], [2.85, 'blip', 0.7], [3.3, 'whoosh', 0.8], [3.8, 'thud', 1], [3.75, 'pop'], [5.3, 'chime', 0.6], ...Array.from({ length: 9 }, (_, i) => [5.3 + i * 0.07, 'tick', 0.4]), [5.7, 'wave', 1], [END - 0.45, 'scratch', 0.8], [END - 0.1, 'thud', 0.9], [END + 0.02, 'scratch', 1.2], [END + 0.4, 'thud', 0.8], ...letters(7, END + 0.35, 0.06), [END + 1, 'pop'], [END + 1.5, 'chime', 0.7]];   // [second, type, volume]
run({ paint: paintPose, dur: DUR, sounds });
