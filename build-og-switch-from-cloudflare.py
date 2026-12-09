#!/usr/bin/env python3
"""
Brand-forward OG card generator — Reasons to Switch from Cloudflare (temporary page, 2026-12-09).
Cloned from build-og-bitcoin-lenders.py; reads fonts from /fonts instead of Google Fonts.
Per STYLE_GUIDE §6.15.1 (Pillow two-tier composite). Right half composited
from the canonical og-synthesis.jpg template (textured atmospheric ₿ + ember +
paper grain); left half procedural grain with the title + italic subtitle.

Cloned from build-og-borrowing-against-your-stack.py (2026-10-01). Differences:
  - The accent is the LAST title line, not the first: "Borrowing against" and
    "bitcoin:" in bright semibold, then "the lenders" in italic amber — the
    page's H1 treatment ("Borrowing against bitcoin: <em>the lenders</em>").
  - Subtitle: two lines, the page's hero-subtitle compressed.
  - Output og-switch-from-cloudflare.jpg.

Run from repo root (where og-synthesis.jpg exists):
    python build-og-borrowing-against-your-stack.py
Outputs: og-switch-from-cloudflare.jpg (1280x720, JPEG q80, ~75-95KB).
Needs: pip install pillow requests   (fetches Cormorant/Inter TTFs at run time;
       requires network access).
"""
import os, re, tempfile, random
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1280, 720
BASE_DARK = (16, 13, 10); TEXT_MUTED = (130, 122, 110); AMBER = (224, 148, 34)
TEXT_BRIGHT = (242, 238, 232); TEXT_DIM = (190, 178, 160)
SEED = 8420; random.seed(SEED)
TEMPLATE = "og-synthesis.jpg"

# Title: first line is the italic-amber accent word, remaining lines are bright.
TITLE_REST_LINES = ["Reasons to", "switch from"]
TITLE_ACCENT = "Cloudflare"
SUBTITLE_LINES = [
    "The record, from its own incident",
    "reports and filings. And the alternatives.",
]
URL_FOOTER = "LASTCOINSTANDING.COM/SWITCH-FROM-CLOUDFLARE"
# Left text column: starts at x=100, the seam gradient begins at x=620. Keep a
# margin so no glyph crowds the composite. Fonts auto-shrink to honour this.
MAX_TEXT_W = 500
TMP = tempfile.gettempdir()


# Fonts: the site's own variable woff2 files in /fonts (no network needed).
from fontTools.ttLib import TTFont
def local_font(name):
    out = os.path.join(TMP, name + ".ttf")
    f = TTFont(os.path.join("fonts", name + ".woff2")); f.flavor = None; f.save(out)
    return out
_cor = local_font("cormorant-garamond-v21-normal-latin")
_cori = local_font("cormorant-garamond-v21-italic-latin")
_int = local_font("inter-v20-normal-latin")
def _var(path, size, wght):
    f = ImageFont.truetype(path, size)
    try: f.set_variation_by_axes([wght])
    except Exception: pass
    return f
cor_semi = (_cor, 600); cor_ital = (_cori, 400); inter_med = (_int, 500)
def F(p, s): return _var(p[0], s, p[1])

# ---- left: procedural grain ----
img = Image.new("RGB", (W, H), BASE_DARK); px = img.load()
for y in range(H):
    for x in range(W):
        n = random.gauss(0, 3.5) + random.gauss(0, 5.0)
        r, g, b = img.getpixel((x, y))
        px[x, y] = (max(0, min(255, int(r + n))), max(0, min(255, int(g + n * 0.85))), max(0, min(255, int(b + n * 0.8))))
wear = Image.new("RGBA", (W, H), (0, 0, 0, 0)); wd = ImageDraw.Draw(wear)
for _ in range(8):
    cx, cy = random.randint(0, 820), random.randint(0, H); rw, rh = random.randint(120, 360), random.randint(80, 220)
    wd.ellipse([cx - rw, cy - rh, cx + rw, cy + rh], fill=(224, 148, 34, 12))
img = Image.alpha_composite(img.convert("RGBA"), wear.filter(ImageFilter.GaussianBlur(2.5))).convert("RGB").filter(ImageFilter.GaussianBlur(0.6))

# ---- right: composite from canonical template ----
if os.path.exists(TEMPLATE):
    tpl = Image.open(TEMPLATE).convert("RGB").resize((W, H))
    seam_mask = Image.new("L", (W, H), 0); sm = ImageDraw.Draw(seam_mask)
    for x in range(620, 820):
        sm.line([(x, 0), (x, H)], fill=int(255 * ((x - 620) / 200)))
    for x in range(820, W):
        sm.line([(x, 0), (x, H)], fill=255)
    img = Image.composite(tpl, img, seam_mask)
else:
    raise SystemExit("ERROR: og-synthesis.jpg not found — run from repo root.")

# ---- text (left half) ----
d = ImageDraw.Draw(img)
def ls_text(xy, text, font, fill, ls):
    x, y = xy
    for ch in text:
        d.text((x, y), ch, font=font, fill=fill); x += d.textlength(ch, font=font) + ls
ls_text((100, 110), "LAST COIN STANDING", F(inter_med, 18), TEXT_MUTED, 5.5)
d.line([(100, 146), (200, 146)], fill=AMBER, width=2)

# Title: two bright semibold lines, then "the lenders" italic-amber (the H1 accent).
# One shared size for all title lines; shrink until the widest fits MAX_TEXT_W.
TITLE_FS = 78
while TITLE_FS > 40:
    _ital = F(cor_ital, TITLE_FS); _semi = F(cor_semi, TITLE_FS)
    widest = max(
        d.textlength(TITLE_ACCENT, font=_ital),
        *[d.textlength(ln, font=_semi) for ln in TITLE_REST_LINES],
    )
    if widest <= MAX_TEXT_W:
        break
    TITLE_FS -= 2
tf_ital = F(cor_ital, TITLE_FS); tf_semi = F(cor_semi, TITLE_FS)
step = int(TITLE_FS * 1.22)
y = 200
for ln in TITLE_REST_LINES:
    d.text((100, y), ln, font=tf_semi, fill=TEXT_BRIGHT); y += step
d.text((100, y), TITLE_ACCENT, font=tf_ital, fill=AMBER); y += step

# Subtitle: two explicit lines, break at the sentence boundary (no word-wrap,
# no em-dash). Shrink until the widest fits MAX_TEXT_W.
SUB_FS = 30
while SUB_FS > 20:
    _sf = F(cor_ital, SUB_FS)
    if max(d.textlength(ln, font=_sf) for ln in SUBTITLE_LINES) <= MAX_TEXT_W:
        break
    SUB_FS -= 1
sf = F(cor_ital, SUB_FS)
sub_step = int(SUB_FS * 1.33)
yy = 512
for ln in SUBTITLE_LINES:
    d.text((100, yy), ln, font=sf, fill=TEXT_DIM); yy += sub_step

ls_text((100, 668), URL_FOOTER, F(inter_med, 18), TEXT_MUTED, 2.6)

# ---- overflow guard: warn if any line crowds the seam (x=620) ----
for ln in TITLE_REST_LINES + [TITLE_ACCENT]:
    fnt = tf_ital if ln == TITLE_ACCENT else tf_semi
    w = d.textlength(ln, font=fnt); print(f"title  '{ln}': {w:.0f}px @{TITLE_FS} -> ends x={100 + w:.0f}" + ("  ** WIDE" if 100 + w > 600 else ""))
for ln in SUBTITLE_LINES:
    w = d.textlength(ln, font=sf); print(f"subtl  '{ln}': {w:.0f}px @{SUB_FS} -> ends x={100 + w:.0f}" + ("  ** WIDE" if 100 + w > 600 else ""))

img.save("og-switch-from-cloudflare.jpg", "JPEG", quality=80, optimize=True)
print("saved og-switch-from-cloudflare.jpg", os.path.getsize("og-switch-from-cloudflare.jpg") // 1024, "KB")
