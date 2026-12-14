#!/usr/bin/env python3
"""Compare two game screenshots and write visual-review artefacts.

Requires Pillow: python -m pip install Pillow

Outputs side_by_side.png, overlay.png, difference.png, and metrics.json.
Pixel metrics are diagnostic only, not a perceptual quality score.
"""

from __future__ import annotations

import argparse
import json
import math
import sys
from pathlib import Path
from typing import Any

try:
    from PIL import Image, ImageChops, ImageEnhance, ImageStat
except ImportError:
    print(
        "Missing dependency: Pillow. Install it in the active/project-local environment with:\n"
        "  python -m pip install Pillow",
        file=sys.stderr,
    )
    raise SystemExit(2)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("reference", type=Path, help="Original reference screenshot")
    parser.add_argument("build", type=Path, help="Screenshot of the reconstructed game")
    parser.add_argument(
        "--out-dir", type=Path, default=Path("visual-review"),
        help="Output folder (default: visual-review)",
    )
    parser.add_argument(
        "--resize-build", action="store_true",
        help="Resize build to reference dimensions (may hide layout errors)",
    )
    parser.add_argument(
        "--crop", nargs=4, type=int, metavar=("LEFT", "TOP", "WIDTH", "HEIGHT"),
        help="Apply the same crop to both images before comparison",
    )
    parser.add_argument(
        "--overlay-alpha", type=float, default=0.5,
        help="Opacity of build in overlay, from 0 to 1 (default: 0.5)",
    )
    parser.add_argument(
        "--amplify", type=float, default=3.0,
        help="Difference-image brightness multiplier, greater than 0 (default: 3)",
    )
    parser.add_argument(
        "--pixel-threshold", type=int, default=24,
        help="A pixel is counted when any RGB channel difference exceeds this value (0-255)",
    )
    return parser.parse_args()


def open_rgb(path: Path) -> Image.Image:
    if not path.is_file():
        raise FileNotFoundError(f"Image not found: {path}")
    try:
        with Image.open(path) as source:
            return source.convert("RGB")
    except Exception as exc:
        raise ValueError(f"Could not read image '{path}': {exc}") from exc


def apply_crop(image: Image.Image, crop: tuple[int, int, int, int], label: str) -> Image.Image:
    left, top, width, height = crop
    if left < 0 or top < 0 or width <= 0 or height <= 0:
        raise ValueError("--crop requires LEFT/TOP >= 0 and WIDTH/HEIGHT > 0")
    right, bottom = left + width, top + height
    if right > image.width or bottom > image.height:
        raise ValueError(
            f"Crop {crop} exceeds {label} dimensions {image.width}x{image.height}"
        )
    return image.crop((left, top, right, bottom))


def count_changed_pixels(diff: Image.Image, threshold: int) -> int:
    """Count pixels where at least one RGB channel exceeds threshold."""
    red, green, blue = diff.split()
    maximum = ImageChops.lighter(ImageChops.lighter(red, green), blue)
    lookup = [0 if value <= threshold else 255 for value in range(256)]
    binary = maximum.point(lookup)
    return binary.histogram()[255]


def main() -> int:
    args = parse_args()
    if not math.isfinite(args.overlay_alpha) or not 0.0 <= args.overlay_alpha <= 1.0:
        print("--overlay-alpha must be between 0 and 1", file=sys.stderr)
        return 2
    if not math.isfinite(args.amplify) or args.amplify <= 0:
        print("--amplify must be a finite number greater than 0", file=sys.stderr)
        return 2
    if not 0 <= args.pixel_threshold <= 255:
        print("--pixel-threshold must be between 0 and 255", file=sys.stderr)
        return 2

    try:
        reference = open_rgb(args.reference)
        build = open_rgb(args.build)
        reference_size = reference.size
        build_size_original = build.size

        resized = False
        if reference.size != build.size:
            if not args.resize_build:
                raise ValueError(
                    "Image dimensions differ: "
                    f"reference={reference.width}x{reference.height}, "
                    f"build={build.width}x{build.height}.\n"
                    "Recapture at the same viewport, or pass --resize-build intentionally."
                )
            build = build.resize(reference.size, Image.Resampling.LANCZOS)
            resized = True

        crop_tuple = tuple(args.crop) if args.crop else None
        if crop_tuple:
            reference = apply_crop(reference, crop_tuple, "reference")
            build = apply_crop(build, crop_tuple, "build")

        if reference.size != build.size:
            raise ValueError("Internal comparison error: image dimensions still differ")

        args.out_dir.mkdir(parents=True, exist_ok=True)
        diff = ImageChops.difference(reference, build)
        amplified = ImageEnhance.Brightness(diff).enhance(args.amplify)
        overlay = Image.blend(reference, build, args.overlay_alpha)

        width, height = reference.size
        side_by_side = Image.new("RGB", (width * 2, height), (32, 32, 32))
        side_by_side.paste(reference, (0, 0))
        side_by_side.paste(build, (width, 0))

        channel_mae = [round(value, 4) for value in ImageStat.Stat(diff).mean]
        total_pixels = width * height
        changed_pixels = count_changed_pixels(diff, args.pixel_threshold)
        metrics: dict[str, Any] = {
            "reference": str(args.reference),
            "build": str(args.build),
            "reference_dimensions_original": list(reference_size),
            "build_dimensions_original": list(build_size_original),
            "comparison_dimensions": [width, height],
            "build_resized_to_match_reference": resized,
            "crop_left_top_width_height": list(crop_tuple) if crop_tuple else None,
            "overlay_alpha": args.overlay_alpha,
            "pixel_threshold": args.pixel_threshold,
            "mean_absolute_error_rgb_0_to_255": round(sum(channel_mae) / 3.0, 4),
            "mean_absolute_error_per_channel": channel_mae,
            "pixels_above_threshold": changed_pixels,
            "total_pixels": total_pixels,
            "changed_pixel_ratio_percent": round(changed_pixels / total_pixels * 100.0, 4),
            "warning": "Pixel metrics are diagnostic only, not a perceptual similarity score.",
        }

        side_by_side.save(args.out_dir / "side_by_side.png")
        overlay.save(args.out_dir / "overlay.png")
        amplified.save(args.out_dir / "difference.png")
        (args.out_dir / "metrics.json").write_text(
            json.dumps(metrics, indent=2, ensure_ascii=False), encoding="utf-8"
        )
    except (FileNotFoundError, ValueError, OSError) as exc:
        print(str(exc), file=sys.stderr)
        return 2

    print(f"Saved visual review to: {args.out_dir.resolve()}")
    print(f"Comparison size: {width}x{height}")
    print(f"Mean absolute RGB error: {metrics['mean_absolute_error_rgb_0_to_255']}/255")
    print(f"Pixels above threshold: {metrics['changed_pixel_ratio_percent']}%")
    print("Inspect side_by_side.png, overlay.png, and difference.png; metrics alone are not a quality verdict.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
