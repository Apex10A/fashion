"""Cut the garments in assets/raw out of their backgrounds.

Setup:  pip install "rembg[cpu]" pillow
Usage:  python scripts/cutout.py [--model NAME] [--out DIR] [--only 01-shirt | --only model]

Writes transparent WebP files to public/products. Never writes to assets/raw.

Model photos (NN-model.jpg, for "Try it on") are the same man in the same pose,
swapped in place, so they keep their full frame instead of being trimmed: then
they line up with each other and with any same-size photo uploaded in /admin.
"""
import argparse
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from pymatting import estimate_foreground_ml
from rembg import new_session, remove

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "assets" / "raw"
MAX_WIDTH = 900
PADDING = 4
# Alpha below this is background noise, not fabric.
NOISE_FLOOR = 10

# Touch-ups for single images, found by checking the contact sheet.
# Thin dark wires the model drops, as (left, top, right, bottom) in the raw photo.
WIRES = {"02-trousers": (300, 192, 560, 204)}
# Tone curves (above 1 darkens) so a shirt's back matches its front.
GAMMA = {"04-shirt-back": 1.55}


def restore_wire(rgb: np.ndarray, alpha: np.ndarray, box: tuple[int, int, int, int]) -> None:
    """Make pixels in the box opaque in proportion to how dark they are."""
    left, top, right, bottom = box
    luma = rgb[top:bottom, left:right].mean(axis=2)
    wall = np.percentile(luma, 75)
    darkness = np.clip((wall * 0.55 - luma) / (wall * 0.3), 0, 1) * 255
    region = alpha[top:bottom, left:right]
    np.maximum(region, darkness.astype(np.uint8), out=region)


def cut_out(image: Image.Image, session, name: str) -> Image.Image:
    rgb = image.convert("RGB")
    mask = np.asarray(remove(rgb, session=session, only_mask=True).convert("L"))
    alpha = np.where(mask < NOISE_FLOOR, 0, mask).astype(np.uint8)
    if not alpha.any():
        raise ValueError("the model found no garment")
    if name in WIRES:
        restore_wire(np.asarray(rgb), alpha, WIRES[name])

    # Recover the garment's own colour in soft edge pixels, so the grey wall
    # does not show up as a halo on other backgrounds.
    colour = estimate_foreground_ml(np.asarray(rgb) / 255.0, alpha / 255.0)
    colour = np.clip(colour, 0, 1) ** GAMMA.get(name, 1)
    colour = (colour * 255).round().astype(np.uint8)
    return Image.fromarray(np.dstack([colour, alpha]))


def trim(result: Image.Image, box: tuple[int, int, int, int]) -> Image.Image:
    left, top, right, bottom = box
    result = result.crop((
        max(left - PADDING, 0),
        max(top - PADDING, 0),
        min(right + PADDING, result.width),
        min(bottom + PADDING, result.height),
    ))
    if result.width > MAX_WIDTH:
        height = round(result.height * MAX_WIDTH / result.width)
        result = result.resize((MAX_WIDTH, height), Image.Resampling.LANCZOS)
    return result


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--model", default="birefnet-general-lite")
    parser.add_argument("--out", type=Path, default=ROOT / "public" / "products")
    parser.add_argument("--only", default="", help="only files whose name contains this")
    args = parser.parse_args()

    sources = sorted(RAW.glob(f"*{args.only}*.jpg"))
    if not sources:
        sys.exit(f"No matching .jpg files in {RAW}")
    if args.out.resolve().is_relative_to(RAW):
        sys.exit("Refusing to write into assets/raw")

    try:
        session = new_session(args.model, providers=["CPUExecutionProvider"])
    except Exception as error:
        sys.exit(
            f"Could not load model '{args.model}': {error}\n"
            "Check the connection, or try --model isnet-general-use (smaller)."
        )

    args.out.mkdir(parents=True, exist_ok=True)

    def save(stem: str, result: Image.Image) -> None:
        target = args.out / f"{stem}.webp"
        result.save(target, "WEBP", quality=82, alpha_quality=95, method=6)
        print(f"{target.name}: {result.width}x{result.height}, "
              f"{target.stat().st_size / 1024:.0f} KB", flush=True)

    sizes = set()
    for source in sources:
        with Image.open(source) as image:
            result = cut_out(image, session, source.stem)
        if source.stem.endswith("-model"):
            sizes.add(result.size)
            if result.width > MAX_WIDTH:
                height = round(result.height * MAX_WIDTH / result.width)
                result = result.resize((MAX_WIDTH, height), Image.Resampling.LANCZOS)
            save(source.stem, result)
        else:
            save(source.stem, trim(result, result.getchannel("A").getbbox()))
    if len(sizes) > 1:
        print(f"Warning: model photos differ in size {sizes}, so they will not line up.")

if __name__ == "__main__":
    main()
