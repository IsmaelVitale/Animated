# Viral YouTube Shorts / Reels 9:16 cover generator for "A Árvore Mais Solitária do Mundo"
# Uses the real 1080x1920 crash frame from arvore-tenere-final.mp4 + 2x supersampled cartoon FX & bold PT-BR typography.
import math
import os
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "out", "tenere", "cap_cand_3.png")
OUT = os.path.join(ROOT, "capa.png")
INK = (36, 23, 38, 255)  # exact toon.ts plum ink #241726

W, H = 1080, 1920
S = 2  # 2x supersample for crisp cartoon ink & text


def load_font(name, size):
    return ImageFont.truetype(os.path.join("C:/Windows/Fonts", name), size)


def draw_starburst(draw, cx, cy, r_in, r_out, rays, fill, outline_w):
    pts = []
    for i in range(rays * 2):
        a = (i * math.pi) / rays - 0.15
        r = r_out * (1.0 if i % 4 == 0 else 0.84) if i % 2 == 0 else r_in
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    draw.polygon(pts, fill=fill, outline=INK, width=outline_w)


def draw_outlined_text(img_rgba, text, y_center, font, fill, stroke_w, shadow_off=(10, 14), angle=0.0):
    # Render onto oversized transparent canvas so rotation & soft drop shadow stay crisp
    tmp = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(tmp)
    bbox = d.textbbox((0, 0), text, font=font, stroke_width=stroke_w)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    x = (W * S - tw) / 2 - bbox[0]
    y = y_center * S - th / 2 - bbox[1]

    # Hard comic offset shadow
    sh = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0))
    ds = ImageDraw.Draw(sh)
    ds.text((x + shadow_off[0] * S, y + shadow_off[1] * S), text, font=font, fill=(20, 12, 24, 215), stroke_width=stroke_w + 4, stroke_fill=(20, 12, 24, 215))
    sh = sh.filter(ImageFilter.GaussianBlur(radius=6))

    d.text((x, y), text, font=font, fill=fill, stroke_width=stroke_w, stroke_fill=INK)
    layer = Image.alpha_composite(sh, tmp)
    if angle:
        layer = layer.rotate(angle, resample=Image.BICUBIC, center=(W * S / 2, y_center * S))
    return Image.alpha_composite(img_rgba, layer)


def main():
    base = Image.open(SRC).convert("RGB").resize((W, H), Image.LANCZOS)
    # Punchy Shorts thumbnail color grade
    base = ImageEnhance.Color(base).enhance(1.16)
    base = ImageEnhance.Contrast(base).enhance(1.08)
    base = ImageEnhance.Sharpness(base).enhance(1.12)

    # Upscale to 2x RGBA canvas for razor-sharp vector-like overlays
    canvas = base.resize((W * S, H * S), Image.LANCZOS).convert("RGBA")

    # Subtle top & bottom gradient scrims so typography pops cleanly without muddying the scene
    scrim = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0))
    sd = ImageDraw.Draw(scrim)
    for y in range(0, 520 * S):
        t = 1.0 - y / (520 * S)
        a = int(145 * (t ** 1.7))
        sd.line([(0, y), (W * S, y)], fill=(18, 28, 52, a))
    for y in range(1380 * S, H * S):
        t = (y - 1380 * S) / ((H - 1380) * S)
        a = int(130 * (t ** 1.5))
        sd.line([(0, y), (W * S, y)], fill=(30, 18, 12, a))
    canvas = Image.alpha_composite(canvas, scrim)

    # Cartoon impact starburst right at the bumper-to-trunk hit point (x=660, y=1215)
    fx = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0))
    fd = ImageDraw.Draw(fx)
    draw_starburst(fd, 670 * S, 1215 * S, 68 * S, 165 * S, 11, (255, 224, 64, 245), 11)
    draw_starburst(fd, 670 * S, 1215 * S, 36 * S, 92 * S, 9, (255, 252, 232, 255), 8)

    # Cartoon red curved arrow pointing from right desert directly to the impact!
    arrow_pts = [(885 * S, 1375 * S), (815 * S, 1340 * S), (765 * S, 1295 * S)]
    fd.line(arrow_pts, fill=INK, width=26 * S, joint="curve")
    fd.line(arrow_pts, fill=(236, 62, 52, 255), width=15 * S, joint="curve")
    # Arrowhead
    ah = [(732 * S, 1264 * S), (796 * S, 1276 * S), (754 * S, 1332 * S)]
    fd.polygon(ah, fill=(236, 62, 52, 255), outline=INK, width=9)

    # Orbiting cartoon stars above driver's shocked head (x=505, y=795)
    for sx, sy, rad in [(385, 810, 26), (515, 760, 30), (635, 815, 25)]:
        draw_starburst(fd, sx * S, sy * S, rad * 0.44 * S, rad * S, 5, (255, 220, 62, 255), 7)

    canvas = Image.alpha_composite(canvas, fx)

    # Bold high-CTR Shorts title in upper safe zone (y=165..390)
    f_top = load_font("ariblk.ttf", 76 * S)
    f_big = load_font("ariblk.ttf", 116 * S)
    canvas = draw_outlined_text(canvas, "400 KM VAZIOS...", 185, f_top, (255, 255, 255, 255), stroke_w=13 * S, shadow_off=(7, 10), angle=-1.6)
    canvas = draw_outlined_text(canvas, "E ELE BATEU!", 315, f_big, (255, 218, 48, 255), stroke_w=16 * S, shadow_off=(9, 13), angle=-1.6)

    # Bottom clean story badge (safe above YouTube Shorts / Reels UI bar: y=1555)
    badge = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0))
    bd = ImageDraw.Draw(badge)
    f_sub = load_font("ariblk.ttf", 40 * S)
    sub_txt = "A ÁRVORE MAIS SOLITÁRIA DO MUNDO"
    bb = bd.textbbox((0, 0), sub_txt, font=f_sub)
    bw, bh = bb[2] - bb[0], bb[3] - bb[1]
    px, py = 44 * S, 24 * S
    rx0 = (W * S - bw) / 2 - px
    ry0 = 1560 * S - bh / 2 - py
    rx1 = (W * S + bw) / 2 + px
    ry1 = 1560 * S + bh / 2 + py
    # Hard offset shadow + crimson pill + plum ink border
    bd.rounded_rectangle([rx0 + 10 * S, ry0 + 12 * S, rx1 + 10 * S, ry1 + 12 * S], radius=28 * S, fill=(20, 12, 24, 210))
    bd.rounded_rectangle([rx0, ry0, rx1, ry1], radius=28 * S, fill=(214, 52, 46, 255), outline=INK, width=10 * S)
    bd.text(((W * S - bw) / 2 - bb[0], 1560 * S - bh / 2 - bb[1]), sub_txt, font=f_sub, fill=(255, 250, 238, 255), stroke_width=4 * S, stroke_fill=INK)
    canvas = Image.alpha_composite(canvas, badge)

    # Downsample 2x -> 1080x1920 crisp PNG
    final = canvas.convert("RGB").resize((W, H), Image.LANCZOS)
    final.save(OUT, quality=95)
    print(f"Saved cover: {OUT} ({final.size[0]}x{final.size[1]})")


if __name__ == "__main__":
    main()
