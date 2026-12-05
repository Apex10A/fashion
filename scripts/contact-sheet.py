"""Tile the cut-outs on a checkerboard and a dark background for inspection.

Usage:  python scripts/contact-sheet.py [--src DIR] [--out FILE]

Also prints automatic warnings. They catch obvious faults only: always look at
the sheet as well.
"""
import argparse
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
KINDS = ("shirt-front", "shirt-back", "trousers")
TILE_W, TILE_H, LABEL_H = 400, 520, 26


def checkerboard(size: tuple[int, int], cell: int = 16) -> Image.Image:
    y, x = np.indices((size[1], size[0])) // cell
    return Image.fromarray(np.where((x + y) % 2, 255, 190).astype(np.uint8)).convert("RGB")


def warnings_for(image: Image.Image) -> list[str]:
    alpha = np.asarray(image.getchannel("A"))
    solid = alpha > 128
    found = []

    labels, count = ndimage.label(solid, structure=np.ones((3, 3)))
    if count == 0:
        return ["empty image"]
    sizes = np.bincount(labels.ravel())[1:]
    stray = int((np.delete(sizes, sizes.argmax()) > 20).sum())
    if stray:
        found.append(f"{stray} detached piece(s): broken hook or leftover background")

    # Gaps inside the outline. Gaps around a hanger are normal, so only look
    # below the top quarter.
    holes, _ = ndimage.label(ndimage.binary_fill_holes(solid) & ~solid)
    hole_sizes = np.bincount(holes[image.height // 4:].ravel())[1:]
    if (hole_sizes > 30).any():
        found.append(f"{int((hole_sizes > 30).sum())} hole(s) in the fabric")

    # The hook is thin, so the top rows should be much narrower than the body.
    rows = np.flatnonzero(solid.any(axis=1))
    top = solid[rows[0]:rows[0] + max(1, image.height // 25)]
    if np.ptp(np.flatnonzero(top.any(axis=0))) > image.width * 0.2:
        found.append("hook may be missing")

    soft = ((alpha > 10) & (alpha < 245)).sum() / solid.sum()
    if soft > 0.05:
        found.append(f"soft or see-through areas ({soft:.0%} of garment)")
    return found


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--src", type=Path, default=ROOT / "public" / "products")
    parser.add_argument("--out", type=Path, default=ROOT / "assets" / "contact-sheet.png")
    args = parser.parse_args()

    files = {path.stem: path for path in args.src.glob("*.webp")}
    if not files:
        sys.exit(f"No .webp files in {args.src}. Run cutout.py first.")
    outfits = sorted({name[:2] for name in files})

    row_h = TILE_H + LABEL_H
    sheet = Image.new("RGB", (TILE_W * 6, row_h * len(outfits)), "white")
    draw = ImageDraw.Draw(sheet)
    backgrounds = (checkerboard((TILE_W, TILE_H)), Image.new("RGB", (TILE_W, TILE_H), "#15171c"))

    for row, outfit in enumerate(outfits):
        for col, kind in enumerate(KINDS):
            name = f"{outfit}-{kind}"
            if name not in files:
                print(f"MISSING {name}")
                continue
            with Image.open(files[name]) as opened:
                image = opened.convert("RGBA")
            found = warnings_for(image)
            print(f"{'CHECK  ' if found else 'ok     '} {name} {'; '.join(found)}")

            image.thumbnail((TILE_W - 20, TILE_H - 20), Image.Resampling.LANCZOS)
            for half, background in enumerate(backgrounds):
                x, y = (col * 2 + half) * TILE_W, row * row_h
                draw.text((x + 8, y + 5), name, fill="#b00020" if found else "black", font_size=15)
                sheet.paste(background, (x, y + LABEL_H))
                sheet.paste(image, (x + (TILE_W - image.width) // 2, y + LABEL_H + 10), image)

    args.out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(args.out)
    print(f"Saved {args.out}")


if __name__ == "__main__":
    main()
