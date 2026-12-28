---
name: cardboard
description: >-
  Builds cardboard animations, videos, sets and characters in code, in real 3D: boxes with drawn sides, corrugated edges,
  packing tape, poster paint, marker, tubes, crumpled paper and hanging letters under warm studio light, exported as MP4
  (vertical 9:16 or any size). Use when something should look like it is made of cardboard, corrugated card, shipping boxes
  or a handmade cardboard model, or when the user asks for cartón, cajas or maqueta de cartón. Not for flat cut paper or
  for packaging templates.
license: MIT
metadata:
  author: Ricardo Xalma (CostaCX)
  version: "1.1.0"
---

# Cardboard

Cardboard is **thick, and it shows its edge**. This skill builds a tabletop set in real 3D: `assets/card.js` makes the pieces, `assets/stage.js` is the studio (camera, light, clock) and `assets/scene.js` a finished example.

Answer, and write the lettering, in the user's language.

## The seven rules

1. **Show the flutes.** The zigzag of the cut edge is what says "cardboard". Turn letters and plates a little so that it can be seen.
2. **Build with boxes, tubes and plates.** A person, a car or a tree is three to ten simple solids stuck together. No smooth sculpted shapes.
3. **Kraft is the main colour.** Leave more than half of the set unpainted. Add three or four poster-paint colours, laid with a wide brush that lets the card through.
4. **Details are drawn or glued:** windows of paper, doors in marker, shipping marks, tape. Not modelled.
5. **Nothing is quite straight.** Every piece is turned a degree or two, lines wobble, corners are worn.
6. **One warm lamp from the side,** with clear shadows, and soft light from the sky.
7. **Move it like a model on a table:** things drop on threads, stand up from flat, open their flaps, fall over. 12 poses a second.

## Steps

1. **List the pieces** of the scene: which are boxes, which are tubes, which are plates, and what is drawn on each side.
2. **Copy** `assets/` to a working folder. Rewrite `scene.js` for the user's subject: it is a CostaCX example, so change the character, the words and the signature.
3. **Build the set once,** at the top of the file. Put what moves together in a `group()`, with its origin at the joint it turns on.
4. **Move groups in `paint(t)`.** Never create pieces there.
5. **Contact sheet:** `python3 scripts/capture.py FOLDER sheet 1 3 5`. Look at one frame at full size too: `sheet 3 --size 1080x1920 --stills`.
6. **Video:** `python3 scripts/capture.py FOLDER video` writes `video.mp4` with sound. Without a graphics card, count on a few minutes. Watch it before delivering it.

`MANUAL.md` has every tool, a worked example and ready-made prompts.

`references/style.md` has the numbers behind the look, a palette, times and five subjects: read it before you choose colours and speeds. `examples/rocket.js` is a second, shorter scene.

## How it moves

- **Letters and clouds** come down on threads with `bounce()` and keep swinging a little.
- **Houses** grow from the floor: `scale.y` from 0 to 1 with `pop()`, one after another.
- **Boxes** open with `open(k)` and come apart with `fall(k)`.
- **Characters** turn at the joints and squash by 7% for one pose when they land.
- **Change scene** with two flaps that close in front of the lens, or a strip of tape that seals the box.
- **Light tells the time:** lower the sun and turn on the `bulbs()`.

## Before rendering

- [ ] Corrugated edges can be seen in the letters and in at least one big piece.
- [ ] No piece goes through another: check the poses in the middle of a turn.
- [ ] Every thing that stands has its feet on the floor, and throws a shadow.
- [ ] The title reads against what is behind it.
- [ ] Paint covers less than half of the set.
- [ ] For vertical social video: nothing important against the right edge or in the bottom fifth, except the signature.

## Do not

- Put a cardboard photo on smooth 3D models.
- Copy the logos printed on real boxes, or a known character. Draw generic shipping marks.
- Leave "COSTACX", its robot or its website in someone else's video.

## Requirements

`pip install -r scripts/requirements.txt`, Chrome or Chromium, and ffmpeg. The 3D engine and the letters are included, so it works offline.
