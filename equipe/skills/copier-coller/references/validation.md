# Validation and acceptance checks

Use this checklist before describing a reconstruction as ready. Only mark checks that were actually performed.

## Acceptance matrix

| Area | Check | Pass condition |
|---|---|---|
| Launch | Run the real project command | Starts without a blocking error |
| Visual frame | Capture at the reference viewport | Correct game viewport, crop, composition, and scale |
| Major geometry | Inspect reference and build side by side | Major regions and objects are positioned and sized coherently |
| Palette/style | Inspect major colours, outlines, shapes, and typography | No major visible mismatch remains unreported |
| Controls | Test each requested input | Input is recognised in the correct state |
| Gameplay | Play through core loop | Requested actions change real game state correctly |
| UI | Activate each visible control | Every control has an appropriate action or is clearly unavailable |
| State lifecycle | Pause, resume, transition, restart | State is restored or transitioned correctly |
| Responsive | Resize or test target viewport | No major clipping, distortion, or unusable controls |
| Stability | Inspect console/build output | No known blocking error is hidden or left unreported |

## Screenshot comparison protocol

1. Record reference dimensions and the exact game-viewport crop.
2. Capture the build at the same dimensions and device scale.
3. Match the same screen, camera position, and gameplay state.
4. Use side-by-side inspection, then an overlay and difference image.
5. Stabilise or pause random particles, timers, blinking cursors, and animations when feasible.
6. Fix the three most important visible differences, then recapture.
7. Treat pixel metrics as diagnostics, not as a perceptual similarity score.

The helper script can generate review artefacts:

```bash
python scripts/compare_images.py reference.png build.png --out-dir visual-review
```

If both screenshots contain the same external border or mockup, crop them identically:

```bash
python scripts/compare_images.py reference.png build.png --crop 40 60 960 540
```

Use `--resize-build` only when an intentional resize is part of the comparison. Prefer recapturing at equal dimensions because resizing can hide layout mistakes.

## Honest handoff

Report separately:
- checks run and passed;
- checks failed and what remains to fix;
- checks not possible in this environment;
- visible differences that remain;
- assumptions made because the reference did not show a state.

Never infer a successful runtime test from code reading alone. Never use a single pixel metric as the overall quality score.
