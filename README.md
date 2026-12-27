# Cardboard

**A cardboard animation skill for AI agents.** Real 3D sets built from boxes, corrugated edges, packing tape, paint and marker, under warm studio light. All in code: no image generator, no filter, no footage.

<p align="center"><img src="media/demo.webp" width="300" alt="A town of cardboard boxes stands up, a parcel opens, a robot jumps out, the street lights turn on and a car drives by"></p>

<p align="center"><a href="media/demo.mp4">Watch the full video with sound</a></p>

<p align="center"><img src="media/storyboard.jpg" width="800" alt="Ten frames of the example video"></p>

## Install

```bash
npx skills add costacx/cardboard
```

Or copy `skills/cardboard/` into your agent's skills folder. In the Claude app, zip that folder and upload it as a skill.

## Ask for it

> Use the cardboard skill. Vertical 8-second video for my online shop: a parcel drops onto a doorstep, opens by itself and paper flowers grow out of it. Title "FREE DELIVERY" on hanging letters.

> Use the cardboard skill. A cardboard dinosaur made of boxes and tubes walks through a small town and stops at a traffic light. 10 seconds, warm evening light.

More prompts, and a step-by-step guide, in the [mini manual](skills/cardboard/MANUAL.md).

## What it does

- **Real 3D cardboard:** boxes, plates, tubes and boards, with the zigzag of the corrugated edge in view.
- **Boxes that open:** flaps, walls that fall flat, tape, shipping marks and worn corners.
- **Drawn details:** windows of glued paper, doors and signs in marker, poster paint laid with a wide brush.
- **Letters cut out of thick card,** hanging on threads or standing on the floor, accents included.
- **A town in a few lines:** houses, trees of crumpled paper, a road, painted sky and strings of light bulbs.
- **Studio light** with soft shadows, from noon to evening.
- **MP4 export** in any size, with simple synthesised sounds.

## Frames

| | | |
|---|---|---|
| ![The robot coming out of the parcel](media/frame-1.jpg) | ![The street in the evening, with the lights on](media/frame-2.jpg) | ![The signature, inside a sealed box](media/frame-3.jpg) |

## Try it without an agent

You need Python, Chrome and ffmpeg.

```bash
pip install -r skills/cardboard/scripts/requirements.txt
python3 skills/cardboard/scripts/capture.py skills/cardboard/assets sheet   # contact sheet
python3 skills/cardboard/scripts/capture.py skills/cardboard/assets video   # 1080x1920 MP4
```

To play it live, run `python3 -m http.server -d skills/cardboard/assets` and open `http://localhost:8000`.

## Credits

Made by Ricardo Xalma, [CostaCX](https://costacx.com), with [three.js](https://threejs.org). Same family: [needle-felting](https://github.com/costacx/needle-felting), [pixel-art](https://github.com/costacx/pixel-art), [linocut](https://github.com/costacx/linocut), [cubism](https://github.com/costacx/cubism) and [claymation](https://github.com/costacx/claymation).

MIT licensed. See [NOTICE](NOTICE.md) for three.js, the font and the CostaCX brand.
