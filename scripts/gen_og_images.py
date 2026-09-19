"""
Generate the OG (Open Graph) share images referenced by lib/metadata.ts
(`/og/<tool-slug>.png`) and app/blog/[slug]/layout.tsx (`/og/blog-<slug>.png`).

These files were referenced in metadata but never existed in public/, so
every social/search share preview for a calculator or blog post was a
broken image. This script renders simple, branded, on-brand placeholder
cards so every OG reference resolves to a real 1200x630 image.

Run: python3 scripts/gen_og_images.py
"""
import os
import textwrap
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "public", "og")
os.makedirs(OUT_DIR, exist_ok=True)

W, H = 1200, 630

BG = (15, 23, 42)          # slate-900
GREEN = (34, 197, 94)      # green-500
GREEN_LIGHT = (134, 239, 172)  # green-300
WHITE = (248, 250, 252)
GRAY = (148, 163, 184)     # slate-400

FONT_DIR = "/usr/share/fonts/truetype/dejavu"
font_bold_lg = ImageFont.truetype(f"{FONT_DIR}/DejaVuSans-Bold.ttf", 64)
font_bold_md = ImageFont.truetype(f"{FONT_DIR}/DejaVuSans-Bold.ttf", 30)
font_bold_sm = ImageFont.truetype(f"{FONT_DIR}/DejaVuSans-Bold.ttf", 24)
font_reg_md = ImageFont.truetype(f"{FONT_DIR}/DejaVuSans.ttf", 28)

CALCULATORS = [
    ("loan-calculator", "Loan Calculator"),
    ("mortgage-calculator", "Mortgage Calculator"),
    ("personal-loan-calculator", "Personal Loan Calculator"),
    ("car-loan-calculator", "Car Loan Calculator"),
    ("emi-calculator", "EMI Calculator"),
    ("compound-interest-calculator", "Compound Interest Calculator"),
    ("simple-interest-calculator", "Simple Interest Calculator"),
    ("savings-calculator", "Savings Calculator"),
    ("retirement-savings-calculator", "Retirement Savings Calculator"),
]

BLOG_POSTS = [
    ("car-loan-vs-personal-loan-buying-a-car", "Car Loan vs Personal Loan: Buying a Car"),
    ("compound-interest-vs-simple-interest", "Compound Interest vs Simple Interest"),
    ("how-much-should-you-save-each-month-50-30-20-rule", "How Much Should You Save Each Month?"),
    ("how-rising-interest-rates-affect-mortgages-2026", "How Rising Rates Affect Mortgages (2026)"),
    ("personal-loan-vs-mortgage-which-to-choose", "Personal Loan vs Mortgage: Which to Choose"),
]


def draw_pill(draw, xy, text, font, fg, bg, pad_x=18, pad_y=10):
    x, y = xy
    bbox = draw.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    box = [x, y, x + tw + pad_x * 2, y + th + pad_y * 2]
    draw.rounded_rectangle(box, radius=(th + pad_y * 2) // 2, fill=bg)
    draw.text((x + pad_x, y + pad_y - bbox[1]), text, font=font, fill=fg)
    return box[2] - box[0]  # width consumed


def render_card(title: str, kicker: str, out_path: str):
    img = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(img)

    # subtle top-left accent bar
    draw.rectangle([0, 0, W, 10], fill=GREEN)

    # wordmark
    draw.text((70, 56), "MoneyToolsLab", font=font_bold_md, fill=WHITE)
    draw.text((70, 96), "moneytoolslab.com", font=font_reg_md, fill=GRAY)

    # kicker (e.g. "CALCULATOR" or "ARTICLE")
    draw.text((70, 170), kicker.upper(), font=font_bold_sm, fill=GREEN_LIGHT)

    # title, wrapped
    wrapped = textwrap.wrap(title, width=22)[:3]
    ty = 210
    for line in wrapped:
        draw.text((70, ty), line, font=font_bold_lg, fill=WHITE)
        ty += 76

    # badges row near the bottom
    by = H - 110
    x = 70
    x += draw_pill(draw, (x, by), "FREE", font_bold_sm, BG, GREEN) + 16
    x += draw_pill(draw, (x, by), "2026", font_bold_sm, WHITE, (30, 41, 59)) + 16
    draw_pill(draw, (x, by), "NO SIGN-UP", font_bold_sm, WHITE, (30, 41, 59))

    img.save(out_path, "PNG")


def main():
    for slug, title in CALCULATORS:
        render_card(title, "Calculator", os.path.join(OUT_DIR, f"{slug}.png"))

    for slug, title in BLOG_POSTS:
        render_card(title, "Article", os.path.join(OUT_DIR, f"blog-{slug}.png"))

    # generic fallback / homepage OG image
    render_card("Free Finance & Money Calculators", "MoneyToolsLab", os.path.join(OUT_DIR, "default.png"))

    print(f"Wrote {len(CALCULATORS) + len(BLOG_POSTS) + 1} OG images to {OUT_DIR}")


if __name__ == "__main__":
    main()
