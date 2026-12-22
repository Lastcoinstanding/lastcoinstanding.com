#!/usr/bin/env python3
"""Build the web images for an essay's plates from the raw 16:9 originals.

    python3 scripts/build-essay-plates.py the-bitcoin-migration

Reads   image-sources/<slug>/NN-name.jpg   (raw Grok Imagine downloads, 1792x1008)
Writes  images/<slug>/NN-name-<width>.webp and one NN-name-<width>.jpg fallback.

Nothing is cropped here: the page crops with CSS (aspect-ratio + object-fit),
so a band can be 21:9 on a desktop and 16:9 on a phone from the same file, and
the crop can be moved without rebuilding. See STYLE_GUIDE "Essay plates".

To swap an image: replace its file in image-sources/<slug>/ (same name), run
this script, and commit both folders. Needs Pillow built with WebP.
"""
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent

# kind -> (WebP widths, JPEG fallback width)
SIZES = {
    "band":  ((1792, 960), 1280),   # full-bleed: hero, part openings, closing plate
    "inset": ((1360, 720), 1360),   # inside the 680px reading column (2x and 1x)
}

PLATES = {
    "the-bitcoin-migration": {
        "01-exodus": "band", "02-ledger": "band", "03-vault": "inset",
        "04-fixed-star": "band", "05-gate": "inset", "06-dam": "band",
        "07-debt-spiral": "inset", "08-crossing": "band", "09-beacon": "band",
        "10-heartbeat": "inset", "11-road": "band", "12-last-coin": "band",
    },
}


def main(slug):
    src_dir = ROOT / "image-sources" / slug
    out_dir = ROOT / "images" / slug
    out_dir.mkdir(parents=True, exist_ok=True)
    total = 0
    for name, kind in PLATES[slug].items():
        im = Image.open(src_dir / f"{name}.jpg").convert("RGB")
        webp_widths, jpg_width = SIZES[kind]
        for w in webp_widths:
            w = min(w, im.width)
            out = out_dir / f"{name}-{w}.webp"
            im.resize((w, round(w * im.height / im.width)), Image.LANCZOS).save(
                out, "WEBP", quality=80, method=6)
            total += out.stat().st_size
            print(f"{out.relative_to(ROOT)}  {out.stat().st_size // 1024} KB")
        w = min(jpg_width, im.width)
        out = out_dir / f"{name}-{w}.jpg"
        im.resize((w, round(w * im.height / im.width)), Image.LANCZOS).save(
            out, "JPEG", quality=80, progressive=True)
        print(f"{out.relative_to(ROOT)}  {out.stat().st_size // 1024} KB (fallback)")
    print(f"WebP total: {total // 1024} KB")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "the-bitcoin-migration")
