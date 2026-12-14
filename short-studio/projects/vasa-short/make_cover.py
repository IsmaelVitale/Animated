# Viral YouTube Shorts / Reels 9:16 cover generator for "O Navio de Guerra Vasa (1628)"
# Uses a clean 1080x1920 subtitle-free frame from vasa-short-final.mp4 + 2x supersampled cartoon FX & bold PT-BR typography.
import math
import os
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

PROJ = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(PROJ, "out", "cover_frame_clean.png")
OUT = os.path.join(PROJ, "out", "capa.png")
INK = (36, 23, 38, 255)  # exact toon.ts plum ink #241726

W, H = 1080, 1920
S = 2  # 2x supersample for razor-sharp cartoon ink & text


def load_font(name, size):
    return ImageFont.truetype(os.path.join("C:/Windows/Fonts", name), size)


def draw_starburst(draw, cx, cy, r_in, r_out, rays, fill, outline_w):
    pts = []
    for i in range(rays * 2):
        a = (i * math.pi) / rays - 0.15
        r = r_out * (1.0 if i % 4 == 0 else 0.85) if i % 2 == 0 else r_in
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    draw.polygon(pts, fill=fill, outline=INK, width=outline_w)


def draw_outlined_text(img_rgba, text, y_center, font, fill, stroke_w, shadow_off=(10, 14), angle=0.0):
    tmp = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(tmp)
    bbox = d.textbbox((0, 0), text, font=font, stroke_width=stroke_w)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    x = (W * S - tw) / 2 - bbox[0]
    y = y_center * S - th / 2 - bbox[1]

    sh = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0))
    ds = ImageDraw.Draw(sh)
    ds.text(
        (x + shadow_off[0] * S, y + shadow_off[1] * S),
        text, font=font, fill=(20, 12, 24, 220),
        stroke_width=stroke_w + 4, stroke_fill=(20, 12, 24, 220),
    )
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

    canvas = base.resize((W * S, H * S), Image.LANCZOS).convert("RGBA")

    # Subtle top & bottom gradient scrims so typography pops cleanly
    scrim = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0))
    sd = ImageDraw.Draw(scrim)
    for y in range(0, 560 * S):
        t = 1.0 - y / (560 * S)
        a = int(165 * (t ** 1.65))
        sd.line([(0, y), (W * S, y)], fill=(16, 28, 56, a))
    for y in range(1380 * S, H * S):
        t = (y - 1380 * S) / ((H - 1380) * S)
        a = int(145 * (t ** 1.5))
        sd.line([(0, y), (W * S, y)], fill=(18, 22, 36, a))
    canvas = Image.alpha_composite(canvas, scrim)

    # Cartoon starburst + red comic badge highlighting "SÓ UMA BRISA!" near upper-left sail
    fx = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0))
    fd = ImageDraw.Draw(fx)
    # Impact exclamation burst near shocked captain on deck (x=725, y=950)
    draw_starburst(fd, 865 * S, 865 * S, 46 * S, 96 * S, 9, (255, 220, 52, 248), 9)
    f_bang = load_font("ariblk.ttf", 72 * S)
    bb_b = fd.textbbox((0, 0), "?!", font=f_bang, stroke_width=6 * S)
    bx = 865 * S - (bb_b[2] - bb_b[0]) / 2 - bb_b[0]
    by = 865 * S - (bb_b[3] - bb_b[1]) / 2 - bb_b[1]
    fd.text((bx, by), "?!", font=f_bang, fill=(216, 44, 42, 255), stroke_width=6 * S, stroke_fill=INK)

    # Curved red arrow pointing directly toward the shocked captain slipping on the tilting deck!
    arrow_pts = [(485 * S, 1215 * S), (585 * S, 1205 * S), (665 * S, 1135 * S)]
    fd.line(arrow_pts, fill=INK, width=26 * S, joint="curve")
    fd.line(arrow_pts, fill=(236, 62, 52, 255), width=15 * S, joint="curve")
    ah = [(702 * S, 1098 * S), (632 * S, 1112 * S), (676 * S, 1168 * S)]
    fd.polygon(ah, fill=(236, 62, 52, 255), outline=INK, width=9)

    canvas = Image.alpha_composite(canvas, fx)

    # Bold high-CTR Shorts title in upper safe zone (y=185..315) with clean side margins
    f_top = load_font("ariblk.ttf", 68 * S)
    f_big = load_font("ariblk.ttf", 78 * S)
    canvas = draw_outlined_text(canvas, "O NAVIO MAIS CARO...", 185, f_top, (255, 255, 255, 255), stroke_w=12 * S, shadow_off=(7, 10), angle=-1.5)
    canvas = draw_outlined_text(canvas, "AFUNDOU EM 20 MIN!", 308, f_big, (255, 218, 48, 255), stroke_w=14 * S, shadow_off=(9, 13), angle=-1.5)

    # Bottom clean story badge (safe above YouTube Shorts / Reels UI bar: y=1565)
    badge = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0))
    bd = ImageDraw.Draw(badge)
    f_sub = load_font("ariblk.ttf", 38 * S)
    sub_txt = "O DESASTRE REAL DO NAVIO VASA (1628)"
    bb = bd.textbbox((0, 0), sub_txt, font=f_sub)
    bw, bh = bb[2] - bb[0], bb[3] - bb[1]
    px, py = 40 * S, 24 * S
    rx0 = (W * S - bw) / 2 - px
    ry0 = 1565 * S - bh / 2 - py
    rx1 = (W * S + bw) / 2 + px
    ry1 = 1565 * S + bh / 2 + py
    bd.rounded_rectangle([rx0 + 10 * S, ry0 + 12 * S, rx1 + 10 * S, ry1 + 12 * S], radius=28 * S, fill=(20, 12, 24, 215))
    bd.rounded_rectangle([rx0, ry0, rx1, ry1], radius=28 * S, fill=(214, 52, 46, 255), outline=INK, width=10 * S)
    bd.text(((W * S - bw) / 2 - bb[0], 1565 * S - bh / 2 - bb[1]), sub_txt, font=f_sub, fill=(255, 250, 238, 255), stroke_width=4 * S, stroke_fill=INK)
    canvas = Image.alpha_composite(canvas, badge)

    final = canvas.convert("RGB").resize((W, H), Image.LANCZOS)
    final.save(OUT, quality=95)
    print(f"Saved cover: {OUT} ({final.size[0]}x{final.size[1]})")


if __name__ == "__main__":
    main()
