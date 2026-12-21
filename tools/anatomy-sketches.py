"""Crude anatomy guides for img2img. Not finished tokens."""

from __future__ import annotations

import math
from pathlib import Path

from PIL import Image, ImageDraw

OUT = Path(__file__).with_name("anatomy-guides")
SIZE = 768
BG = (18, 16, 20)


def canvas() -> tuple[Image.Image, ImageDraw.ImageDraw]:
    im = Image.new("RGB", (SIZE, SIZE), BG)
    return im, ImageDraw.Draw(im)


def beholder() -> None:
    im, d = canvas()
    cx, cy, r = 384, 430, 210
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(168, 132, 96), outline=(90, 64, 40), width=6)
    d.ellipse((cx - 78, cy - 70, cx + 78, cy + 70), fill=(236, 230, 210), outline=(40, 30, 20), width=5)
    d.ellipse((cx - 32, cy - 32, cx + 32, cy + 32), fill=(40, 22, 16))
    d.ellipse((cx - 12, cy - 16, cx + 4, cy), fill=(220, 210, 190))
    d.pieslice((cx - 110, cy + 40, cx + 110, cy + 150), 10, 170, fill=(70, 28, 28), outline=(30, 12, 12), width=4)
    for x in range(cx - 90, cx + 91, 28):
        d.polygon([(x, cy + 92), (x + 10, cy + 128), (x + 20, cy + 92)], fill=(230, 220, 200))
    for i in range(10):
        ang = math.radians(-160 + i * (140 / 9))
        x0 = cx + int(math.cos(ang) * 40)
        y0 = cy - r + 20
        x1 = cx + int(math.cos(ang) * 250)
        y1 = 70 + (i % 3) * 28
        d.line((x0, y0, x1, y1), fill=(120, 78, 58), width=10)
        d.ellipse((x1 - 16, y1 - 16, x1 + 16, y1 + 16), fill=(230, 220, 190), outline=(30, 20, 16), width=3)
        d.ellipse((x1 - 6, y1 - 6, x1 + 6, y1 + 6), fill=(20, 12, 10))
    im.save(OUT / "beholder.png")


def cyclops() -> None:
    im, d = canvas()
    skin = (176, 132, 98)
    fur = (92, 62, 40)
    d.rectangle((292, 520, 356, 720), fill=skin)
    d.rectangle((412, 520, 476, 720), fill=skin)
    d.ellipse((270, 300, 500, 560), fill=fur)
    d.polygon([(280, 340), (190, 500), (270, 470)], fill=skin)
    d.polygon([(490, 340), (590, 500), (500, 470)], fill=skin)
    d.ellipse((188, 470, 230, 520), fill=skin)
    d.ellipse((548, 470, 590, 520), fill=skin)
    # head, one eye only, blank skin where a second eye would be
    d.ellipse((292, 90, 476, 310), fill=skin)
    d.ellipse((318, 70, 450, 150), fill=(70, 48, 32))
    d.ellipse((348, 150, 422, 224), fill=(236, 232, 214), outline=(28, 18, 12), width=5)
    d.ellipse((372, 172, 400, 204), fill=(24, 48, 92))
    d.polygon([(372, 214), (384, 248), (398, 214)], fill=(150, 104, 78))
    d.arc((344, 248, 424, 292), 15, 165, fill=(70, 32, 28), width=5)
    d.line((600, 220, 670, 560), fill=(108, 70, 38), width=24)
    d.ellipse((630, 510, 720, 610), fill=(90, 58, 30))
    im.save(OUT / "cyclops.png")


def displacer() -> None:
    im, d = canvas()
    fur = (62, 64, 78)
    d.ellipse((120, 300, 560, 470), fill=fur)
    d.ellipse((40, 250, 200, 400), fill=(78, 80, 96))
    d.ellipse((78, 300, 104, 326), fill=(210, 190, 60))
    d.polygon([(48, 330), (16, 362), (74, 352)], fill=(48, 48, 60))
    legs = [(160, 440, 140, 680), (220, 450, 210, 690), (290, 455, 280, 695), (370, 455, 360, 695), (450, 450, 440, 690), (520, 440, 530, 680)]
    for x0, y0, x1, y1 in legs:
        d.line((x0, y0, x1, y1), fill=(70, 72, 88), width=26)
        d.ellipse((x1 - 18, y1 - 12, x1 + 20, y1 + 16), fill=(48, 48, 60))
    d.arc((500, 280, 740, 470), 300, 90, fill=(70, 72, 88), width=18)
    d.arc((180, 120, 430, 340), 200, 20, fill=(90, 70, 78), width=16)
    d.arc((260, 100, 560, 330), 180, 8, fill=(90, 70, 78), width=16)
    d.ellipse((390, 130, 434, 174), fill=(120, 40, 40))
    d.ellipse((510, 118, 554, 162), fill=(120, 40, 40))
    im.save(OUT / "displacer-beast.png")


def rokuro() -> None:
    im, d = canvas()
    skin = (214, 180, 150)
    # kimono body and sleeves at bottom
    d.polygon([(310, 540), (250, 730), (520, 730), (460, 540)], fill=(28, 42, 88))
    d.polygon([(250, 560), (140, 700), (250, 680), (300, 580)], fill=(28, 42, 88))
    d.polygon([(520, 560), (630, 700), (520, 680), (470, 580)], fill=(28, 42, 88))
    d.polygon([(350, 540), (320, 610), (450, 610), (420, 540)], fill=(168, 36, 44))
    d.ellipse((338, 500, 432, 560), fill=skin)
    # very long neck from shoulders to the top of the frame
    d.line((385, 520, 385, 150), fill=(224, 190, 160), width=18)
    # head high above the body
    d.ellipse((322, 36, 448, 168), fill=skin)
    d.ellipse((342, 78, 368, 104), fill=(28, 22, 20))
    d.ellipse((402, 78, 428, 104), fill=(28, 22, 20))
    d.arc((352, 108, 418, 142), 20, 160, fill=(120, 48, 48), width=3)
    d.pieslice((318, 28, 452, 120), 180, 360, fill=(22, 18, 26))
    d.ellipse((330, 48, 372, 78), fill=(22, 18, 26))
    d.ellipse((398, 48, 440, 78), fill=(22, 18, 26))
    im.save(OUT / "rokuro-kubi.png")


def goblin_snake() -> None:
    im, d = canvas()
    # coiled snake body
    d.arc((80, 280, 680, 700), 200, 80, fill=(20, 40, 28), width=48)
    d.arc((160, 360, 600, 660), 20, 260, fill=(24, 48, 32), width=42)
    # neck up to goblin head
    d.line((250, 340, 300, 220), fill=(28, 50, 34), width=36)
    d.ellipse((230, 90, 430, 260), fill=(120, 132, 96))
    d.polygon([(240, 140), (170, 90), (250, 170)], fill=(110, 120, 88))
    d.polygon([(420, 140), (500, 90), (410, 170)], fill=(110, 120, 88))
    d.ellipse((280, 150, 320, 190), fill=(220, 200, 60))
    d.ellipse((350, 150, 390, 190), fill=(220, 200, 60))
    d.ellipse((292, 162, 310, 180), fill=(20, 16, 12))
    d.ellipse((362, 162, 380, 180), fill=(20, 16, 12))
    d.polygon([(320, 200), (345, 230), (370, 200)], fill=(70, 60, 40))
    d.arc((290, 200, 390, 250), 20, 160, fill=(40, 20, 16), width=4)
    im.save(OUT / "goblin-snake.png")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    beholder()
    cyclops()
    displacer()
    rokuro()
    goblin_snake()
    print("wrote guides", OUT)


if __name__ == "__main__":
    main()
