// rocket.js: second example. A cardboard rocket takes off, with clouds of crumpled paper. Copy it over assets/scene.js to see it.
import { run, ramp, ease, pop, bounce } from './stage.js';
import { add, group, box, board, plate, poly, layers, tube, crumple, word, backdrop, cloudShape, thread, card, paint, flat, tape, pen, line, write } from './card.js';

// 1. the set
backdrop(44, 26, ['#23285a', '#1c2150', '#2d3470'], 14, -14);
add(board(40, 30, 0.14, card('#ffffff', [8, 6])), 0, -0.07, -2);
const clouds = [[-2.6, 6.4, -4, 0.8], [2.7, 4.6, -5, 0.9]].map(([x, y, z, k]) => { const g = group(x, y, z); add(plate(cloudShape(k), 0.1), 0, 0, 0, g); thread(0, k, 0.05, 12, g); return g; });
const title = add(word('LIFT OFF', { size: 1.4, width: 5.6, colors: ['#ea5f12', '#f6efe0', '#f0a216'].map((c) => paint(c)) }), 0, 9, 0.5);

// 2. the rocket: a box, a cone of folded card, two fins and a window
const rocket = group(0, 0, 0), red = paint('#d9402c');
add(box(1.5, 3, 1.5, { front: (g, w, h) => { tape(g, 0, h * 0.72, w, 0.2); write(g, 'R-1', w / 2, h - 0.2, 0.34); pen(g); line(g, [0.2, 0.25], [w - 0.2, 0.25]); } }), 0, 2.4, 0, rocket);
for (const z of [0.68, -0.76]) add(plate(poly([[-0.85, 0], [0.85, 0], [0, 1.5]]), 0.1, red), 0, 3.9, z, rocket);
for (const s of [-1, 1]) { const roof = board(1.75, 1.6, 0.08, red); roof.rotation.z = -s * 1.05; add(roof, s * 0.43, 4.65, 0, rocket); add(plate(poly([[0, 1.5], [s * 0.95, 0], [s * 0.95, -0.7], [0, 0]]), 0.12, red), s * 0.75, 1.1, 0, rocket); }
add(layers(0.42, 2, 0.08, flat('#8fe3ee')), 0, 3, 0.76, rocket); tube([0, 0.4, 0], [0, 0.95, 0], 0.5, rocket);
const smoke = Array.from({ length: 14 }, (_, i) => add(crumple(0.45, ['#f6efe0', '#d9cbb2', '#f0a216'][i % 3]), 0, -5, 0));

// 3. every pose
function paintPose(t) {
  title.letters.forEach((h, i) => { h.position.y = 8 * (1 - bounce(t, 0.05 + i * 0.07, 0.6)); h.rotation.x = 0.03 * Math.sin(t * 2 + i); });
  clouds.forEach((c, i) => { c.rotation.y = 0.25 * Math.sin(t + i); });
  const shake = ramp(t, 1, 0.8), up = ease(ramp(t, 1.8, 2)) ** 1.5;
  rocket.position.set(0.05 * shake * Math.sin(t * 47), 0.1 + 14 * up, 0.5); rocket.rotation.y = 0.25;
  smoke.forEach((b, i) => { const k = pop(t, 1.1 + i * 0.09, 0.5), a = i * 2.4; b.visible = k > 0; b.scale.setScalar(Math.max(0.01, k * (0.7 + 0.5 * ramp(t, 1.8, 1.5)))); b.position.set(Math.cos(a) * (0.6 + 2.2 * ramp(t, 1.2 + i * 0.05, 2)), 0.4 + (i % 3) * 0.35, 0.6 + Math.sin(a) * 1.1); });
}
run({ paint: paintPose, dur: 4, sounds: [[0.4, 'tick'], [0.6, 'tick'], [0.8, 'tick'], [1, 'wave', 1], [1.8, 'whoosh', 1.2], [2.2, 'wave', 1]] });
