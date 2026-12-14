# Visual fidelity and reference analysis

Use this guide when the user supplies screenshots, screenshots from several game states, or other visual references.

## 1. Establish what must be matched

Separate the **game viewport** from anything around it: phone/device frames, browser chrome, decorative borders, ads, promotional text, and montage backgrounds. Include surrounding framing only when the user explicitly wants it recreated.

For each reference, record:
- image dimensions and game-viewport crop;
- aspect ratio and camera framing;
- menu/HUD/playfield/overlay regions;
- approximate bounding boxes and anchor points for major elements;
- relative scale, margins, gaps, alignment, and layering order;
- palette, contrast, outline weight, corner shape, shadow, gradient, and texture;
- typography hierarchy, alignment, line spacing, and wrapping;
- character/object silhouettes, proportions, and visible poses;
- visible UI state and any animation frame or motion that can actually be observed.

Use normalized coordinates (0–1) when the target viewport may vary. Mark estimated values as estimates. Sample colours from the image when tools permit instead of guessing.

## 2. Handle multiple references carefully

Treat each image as evidence of a particular screen, level, camera, or state. Make a small screen/state inventory and map each reference to it. If two references conflict, follow the user's stated priority; otherwise prefer the reference that most directly depicts the requested state and note the assumption. Never invent unseen screens or mechanics as facts.

A single still image does not reveal exact physics, timing, hidden menus, full animation loops, or interaction rules. Recreate only what is visible or specified; use restrained, clearly identified assumptions for the rest.

## 3. Rebuild in visual priority order

1. Viewport ratio, crop, camera, and overall composition.
2. Large regions and major geometry.
3. Scale, proportions, alignment, and spacing.
4. Palette, contrast, and outline treatment.
5. Typography and icons.
6. Fine details, shadows, texture, and decorative effects.
7. Motion and state transitions demonstrated by the references.

Correcting a large position or scale error usually matters more than tuning a tiny shadow. Build the layout around stable anchors instead of scattering arbitrary pixel offsets throughout the code.

## 4. Assets and originality

Use user-supplied assets when they are available and authorised. Otherwise create original assets that resemble the reference's visual language (shape, colour, mood, and composition) without extracting inaccessible assets or copying proprietary source code. Keep temporary placeholders tracked and replace them before handoff where practical. Do not imply that a substitute asset is the original asset.

## 5. Responsive behaviour

Do not stretch sprites or text simply to fill a different screen. Choose one of:
- fixed logical canvas with uniform scaling and letterboxing/pillarboxing;
- responsive layout around a fixed gameplay canvas;
- genuinely responsive reflow when the game design supports it.

Test at the reference viewport plus at least one narrower or wider viewport when responsive behaviour is expected. On touch devices, maintain usable touch targets and avoid accidental page scrolling during active play.

## 6. Animation fidelity

For visible motion, estimate only what the evidence shows:
- start/end poses and direction;
- approximate duration and frame cadence;
- easing and loop behaviour;
- properties that change (position, scale, rotation, opacity, sprite frame);
- whether the animation is idle, input-driven, or state-driven.

Do not infer a complete animation from one still. Mark approximations as such and keep timing deterministic during screenshot comparison when feasible.

## 7. Compare equivalent captures

For a useful comparison, match:
- viewport dimensions and device scale/zoom;
- game state, camera, and player position;
- crop and inclusion/exclusion of surrounding framing;
- font and asset loading state;
- animation frame, timer, particles, and other dynamic content where possible.

Use side-by-side inspection first, then overlay and difference images. Numerical pixel metrics can help track a change, but are affected by antialiasing, font rendering, compression, and browser differences. Never treat them as a perceptual score.

## 8. Prioritise and report

Record the three largest remaining differences and address them before minor polish. Report the comparison viewport and method used. Describe concrete mismatches (for example, "HUD is too low" or "character is about 10% wider") instead of making unsupported claims such as "98% identical" or "pixel-perfect".
