# Tile several pixelfx sprite sheets into one labelled grid: an animated GIF and a still PNG.
# usage: python grid.py OUT_BASENAME COLS SCALE "label=path/to/sheet.png" ...
import sys, json
from PIL import Image, ImageDraw, ImageFont
out, cols, k = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
items = []
for arg in sys.argv[4:]:
    label, png = arg.split("=", 1)
    meta = json.load(open(png[:-4] + ".json"))
    sheet = Image.open(png).convert("RGBA")
    frames = [sheet.crop((f["frame"]["x"], f["frame"]["y"], f["frame"]["x"] + f["frame"]["w"], f["frame"]["y"] + f["frame"]["h"])) for f in meta["frames"]]
    items.append((label, frames))
fw, fh = items[0][1][0].size
n = max(len(f) for _, f in items)
assert all(len(f) == n for _, f in items), "all loops must have the same frame count"
try: font = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 9 * k // 2)
except OSError: font = ImageFont.load_default()
LAB = 10 * k // 2 + 6
rows = (len(items) + cols - 1) // cols
W, H = cols * fw * k, rows * (fh * k + LAB)
BG = (22, 20, 30, 255)
out_frames = []
for i in range(n):
    img = Image.new("RGBA", (W, H), BG); d = ImageDraw.Draw(img)
    for j, (label, frames) in enumerate(items):
        x, y = (j % cols) * fw * k, (j // cols) * (fh * k + LAB)
        img.alpha_composite(frames[i].resize((fw * k, fh * k), Image.NEAREST), (x, y))
        d.text((x + fw * k // 2, y + fh * k + 2), label, fill=(236, 230, 240, 255), font=font, anchor="mt")
    out_frames.append(img.convert("RGB"))
out_frames[0].save(out + ".gif", save_all=True, append_images=out_frames[1:], duration=1000 // 12, loop=0, optimize=False)
out_frames[n // 4].save(out + ".png")
print(out + ".gif", out + ".png", f"{W}x{H}", n, "frames")
