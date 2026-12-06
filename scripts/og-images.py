"""Make JPEG copies of the cut-outs for link previews, which cannot read WebP.

Usage:  python scripts/og-images.py
Writes public/og/<name>.jpg for every shirt front and trousers image, already
on the wall colour from src/brand.ts so they stay small.
"""
import re
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "public" / "products"
TARGET = ROOT / "public" / "og"
HEIGHT = 315  # the height they are drawn at in a 720x378 preview

wall = re.search(r'wall: "(#[0-9a-fA-F]{6})"', (ROOT / "src" / "brand.ts").read_text()).group(1)

TARGET.mkdir(exist_ok=True)
for path in sorted(SOURCE.glob("*.webp")):
    if "shirt-back" in path.stem:
        continue
    with Image.open(path) as image:
        width = round(image.width * HEIGHT / image.height)
        small = image.convert("RGBA").resize((width, HEIGHT), Image.Resampling.LANCZOS)
    flat = Image.new("RGB", small.size, wall)
    flat.paste(small, mask=small.getchannel("A"))
    target = TARGET / f"{path.stem}.jpg"
    flat.save(target, quality=85, optimize=True)
    print(f"{target.name}: {target.stat().st_size / 1024:.0f} KB")
