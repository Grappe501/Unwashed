"""Build six local, share-ready PNG cards using existing pinned Pillow dependency."""
import json
from pathlib import Path
import sys
from PIL import Image, ImageDraw, ImageFont

root = Path(sys.argv[1]) / "downloads"
root.mkdir(parents=True, exist_ok=True)
data = json.loads(Path("website/public-resources.json").read_text(encoding="utf-8"))
posts = data["citizen"]["posts"]
GREEN = "#254f38"
CREAM = "#fbf7eb"
INK = "#183528"
GOLD = "#cbb17d"
MUTED = "#4c594a"
def font(size, bold=False):
    file = "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"
    try:
        return ImageFont.truetype(file, size)
    except OSError:
        return ImageFont.load_default(size=size)

def wrap(draw, text, f, width):
    lines, line = [], ""
    for word in text.split():
        proposed = (line + " " + word).strip()
        if line and draw.textlength(proposed, font=f) > width:
            lines.append(line)
            line = word
        else:
            line = proposed
    if line:
        lines.append(line)
    return lines

def text(draw, xy, value, size, fill, bold=False):
    draw.text(xy, value, font=font(size, bold), fill=fill)

for i, post in enumerate(posts, 1):
    img = Image.new("RGB", (1200, 630), CREAM)
    draw = ImageDraw.Draw(img)
    draw.rectangle((0, 0, 1200, 133), fill=GREEN)
    draw.rectangle((52, 31, 59, 104), fill=GOLD)
    text(draw, (78, 31), "ARKANSAS UNWASHED EGGS", 33, "#ffffff", True)
    text(draw, (80, 83), f"RESEARCH BRIEF  /  {i:02d}", 21, "#f2e4bd", True)
    draw.ellipse((1090, 27, 1154, 105), outline="#f2e4bd", width=3)
    heading = font(53, True)
    lines = wrap(draw, post["title"], heading, 1080)
    if len(lines) > 2:
        raise ValueError("Social title exceeds card budget")
    y = 166
    for line in lines:
        draw.text((60, y), line, font=heading, fill=GREEN)
        y += 65
    draw.rectangle((60, y + 8, 1140, y + 12), fill=GOLD)
    y += 36
    body = post["text"].rstrip(":")
    for size in (33, 31, 29, 27, 25):
        f = font(size)
        bodylines = wrap(draw, body, f, 1060)
        step = size + 10
        if y + step * len(bodylines) <= 493:
            break
    else:
        raise ValueError(f"Social post {i} exceeds card budget")
    for line in bodylines:
        draw.text((60, y), line, font=f, fill=INK)
        y += step
    draw.rectangle((0, 511, 1200, 630), fill="#e7ead9")
    text(draw, (60, 530), "DISCUSSION DRAFT  ·  CURRENT LAW REMAINS IN EFFECT", 24, GREEN, True)
    text(draw, (60, 573), "Read the evidence and limitations  ·  unwashed-eggs.netlify.app", 22, MUTED)
    img.save(root / f"share-post-{i}.png", optimize=True)
print(f"Generated {len(posts)} 1200×630 social cards.")
