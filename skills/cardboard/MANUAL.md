# Mini manual

## 1. Make your first cardboard scene

Copy the `assets` folder, and replace `scene.js` with this:

```js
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
```

Look at it: `python3 scripts/capture.py FOLDER sheet 0.8 1.6 2.6`. Render it: `python3 scripts/capture.py FOLDER video`.

The floor is `y = 0`, `x` goes to the right and `z` comes towards the camera. In a vertical video you see about 6 units across and 11 up at `z = 0`. Pieces are ordinary three.js objects, so `position`, `rotation` (radians) and `scale` work as usual.

## 2. The tools

**Pieces**

| Tool | What it makes |
|---|---|
| `box(w, h, d, {front, side, left, top}, tint)` | closed box. Each side is a drawing function `(g, w, h) => { … }` |
| `openBox(w, h, d, {front})` | box with `open(k)` for its flaps and `fall(k)` to come apart |
| `plate(shape, thick, material)` | anything cut out of a sheet, with its corrugated edge |
| `board(w, d, thick, material)` | flat sheet: floors, roofs, shelves |
| `layers(r, n, thick, material)` | discs glued on top of one another: buttons, wheels |
| `tube([x, y, z], [x, y, z], r, group)` | tube from one point to another: arms, legs, trunks |
| `crumple(r, color)` | ball of crumpled paper |
| `word(text, {size, width, colors, hang})` | thick letters, on threads or standing. The letters are in `.letters` |
| `house(w, h, d, {style, roof, door, sign})` · `tree(k)` | ready-made town |
| `bulbs(half, y, z, n)` | string of lights; `light(i, k)` turns one on |
| `backdrop(w, h, colors)` · `road(w, length, z)` | painted sky · road with stripes |

**Shapes for `plate`:** `rect(w, h)` · `disc(r)` · `poly([[x, y], …])` · `arch(r, w)` · `cloudShape(k)`

**Materials:** `card(tint)` plain card · `paint(color, cover)` poster paint · `flat(color)` coloured paper

**On the side of a box** (units of the set, (0, 0) at the top left): `tape(g, x, y, w, h)` · `pen(g, color, width)` and `line(g, [x, y], …)` · `windowOn(g, x, y, w, h, style)` · `thisWayUp(g, x, y)` · `write(g, text, x, y, size)`

**Placing:** `add(piece, x, y, z, parent)` · `group(x, y, z, parent)`

**Time:** `ramp(t, start, length)` 0 to 1 · `ease(x)` · `pop(t, start)` with overshoot · `bounce(t, start)` falls and bounces

`run({ camera: {from, to, lens}, sun: {at, to, power, color} })` changes the point of view and the light.

## 3. Choose the piece

| For | Use |
|---|---|
| Heads, bodies, buildings, cars | `box`, with the face drawn or stuck on |
| Arms, legs, posts, trunks | `tube` |
| Letters, clouds, eyes, fins, animals in profile | `plate` |
| Hands, treetops, smoke, rocks | `crumple` |
| Wheels, buttons, ears | `layers` |
| Water, grass, roads | `board` with `paint`, one sheet over another |

## 4. Prompts to copy

**A delivery**
> Use the cardboard skill. Vertical 8-second video for my online shop: a parcel drops onto a doorstep, opens by itself and paper flowers grow out of it. Title "FREE DELIVERY" on hanging letters.

**A character**
> Use the cardboard skill. A cardboard dinosaur made of boxes and tubes walks through a small town and stops at a traffic light. 10 seconds, warm evening light.

**A logo**
> Use the cardboard skill. Cut my logo out of thick card, paint it navy, and lower it on two threads in front of a wall of stacked boxes. 4 seconds, 1080x1920.

**A story**
> Use the cardboard skill. Tell this in three scenes of 4 seconds each: a child finds a big box, turns it into a rocket, and flies past a cardboard moon. Change scene with box flaps closing in front of the camera.

**A still**
> Use the cardboard skill. One vertical poster for a recycling week: a cardboard tree with birds cut out of old boxes, and the words "USE IT AGAIN".

To correct a result, name the piece and the change: "more tape on the box", "turn the letters so that the edge shows", "camera lower and closer", "less paint".

## 5. If it does not look right

| You see | Do this |
|---|---|
| Brown plastic | Add marks: `tape`, `line`, worn sides, and turn things a little |
| No corrugated edge | Raise `thick` to 0.2 or more, and turn the plate by 0.1 to 0.2 |
| Washed-out paint | Use darker, stronger colours: the lamp is warm and bright |
| Pieces going through each other | Move the joint of the `group`, or turn less |
| A floating character | Its group must have the feet at `y = 0` |
| Slow render | Try `--size 540x960` first, and fewer `crumple` balls |
