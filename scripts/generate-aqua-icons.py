#!/usr/bin/env python3
"""Generate crisp 4x-supersampled Crystal Aqua logo and tray icons for SLPaste."""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SIZE = 1024
SS = 2  # 2048x2048 supersampling for crisp edges and fast generation
W = SIZE * SS


def lerp(a: int, b: int, t: float) -> int:
    return int(round(a + (b - a) * t))


def make_gradient(size: int, c0: tuple[int, int, int], c1: tuple[int, int, int], c2: tuple[int, int, int]) -> Image.Image:
    grad = Image.new("RGBA", (size, size))
    px = grad.load()
    denom = float(2 * (size - 1))
    for y in range(size):
        for x in range(size):
            t = (x * 0.85 + y * 1.15) / denom
            t = max(0.0, min(1.0, t))
            if t < 0.52:
                k = t / 0.52
                r, g, b = lerp(c0[0], c1[0], k), lerp(c0[1], c1[1], k), lerp(c0[2], c1[2], k)
            else:
                k = (t - 0.52) / 0.48
                r, g, b = lerp(c1[0], c2[0], k), lerp(c1[1], c2[1], k), lerp(c1[2], c2[2], k)
            px[x, y] = (r, g, b, 255)
    return grad


def render_main_icon(pad_ratio: float = 0.04) -> Image.Image:
    canvas = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    pad = int(W * pad_ratio)
    box = (pad, pad, W - pad, W - pad)
    radius = int((W - 2 * pad) * 0.235)

    # 1. Deep-ocean to luminous-aqua rounded squircle base
    bg_grad = make_gradient(W, (7, 45, 76), (8, 145, 178), (34, 211, 238))
    mask = Image.new("L", (W, W), 0)
    ImageDraw.Draw(mask).rounded_rectangle(box, radius=radius, fill=255)
    canvas.paste(bg_grad, (0, 0), mask)

    # 2. Top-left crystal ambient glow
    glow = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(glow)
    gdraw.ellipse((int(W * 0.05), int(-W * 0.14), int(W * 0.92), int(W * 0.62)), fill=(165, 243, 252, 66))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=int(W * 0.06)))
    canvas = Image.alpha_composite(canvas, Image.composite(glow, Image.new("RGBA", (W, W), (0, 0, 0, 0)), mask))

    # 3. Crisp luminous cyan inner border
    rim = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    rdraw = ImageDraw.Draw(rim)
    rdraw.rounded_rectangle(
        (pad + 6 * SS, pad + 6 * SS, W - pad - 6 * SS, W - pad - 6 * SS),
        radius=max(10, radius - 6 * SS),
        outline=(186, 245, 255, 130),
        width=6 * SS,
    )
    canvas = Image.alpha_composite(canvas, rim)

    # 4. Subtle back glass sheet (depth cue)
    back_layer = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    bdraw = ImageDraw.Draw(back_layer)
    bdraw.rounded_rectangle(
        (int(W * 0.23), int(W * 0.24), int(W * 0.77), int(W * 0.84)),
        radius=int(W * 0.075),
        fill=(6, 40, 61, 88),
    )
    back_layer = back_layer.filter(ImageFilter.GaussianBlur(radius=16 * SS))
    canvas = Image.alpha_composite(canvas, back_layer)

    # 5. Front frosted crystal clipboard sheet
    sheet = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    sdraw = ImageDraw.Draw(sheet)
    s_left, s_top, s_right, s_bot = int(W * 0.235), int(W * 0.22), int(W * 0.765), int(W * 0.815)
    sdraw.rounded_rectangle(
        (s_left, s_top, s_right, s_bot),
        radius=int(W * 0.072),
        fill=(244, 252, 255, 245),
        outline=(255, 255, 255, 255),
        width=4 * SS,
    )

    # Top crystal clipboard clasp
    c_left, c_top, c_right, c_bot = int(W * 0.365), int(W * 0.145), int(W * 0.635), int(W * 0.265)
    sdraw.rounded_rectangle(
        (c_left, c_top, c_right, c_bot),
        radius=int(W * 0.048),
        fill=(14, 116, 144, 255),
        outline=(186, 245, 255, 235),
        width=5 * SS,
    )
    # Clasp inner jewel dot
    sdraw.rounded_rectangle(
        (int(W * 0.44), int(W * 0.188), int(W * 0.56), int(W * 0.222)),
        radius=int(W * 0.017),
        fill=(207, 250, 254, 255),
    )

    # Crisp aqua text lines inside clipboard sheet
    bar_x0 = int(W * 0.32)
    bar_h = int(W * 0.046)
    bars = [
        (int(W * 0.375), int(W * 0.68), (8, 145, 178, 245)),
        (int(W * 0.475), int(W * 0.63), (14, 165, 233, 225)),
        (int(W * 0.575), int(W * 0.53), (56, 189, 248, 215)),
        (int(W * 0.675), int(W * 0.47), (125, 211, 252, 210)),
    ]
    for y0, x1, col in bars:
        sdraw.rounded_rectangle((bar_x0, y0, x1, y0 + bar_h), radius=bar_h // 2, fill=col)

    canvas = Image.alpha_composite(canvas, sheet)

    # 6. Instant-Paste Aqua Bolt Orb (bottom-right)
    orb_cx, orb_cy, orb_r = int(W * 0.72), int(W * 0.72), int(W * 0.165)
    orb_shadow = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    ImageDraw.Draw(orb_shadow).ellipse(
        (orb_cx - orb_r, orb_cy - orb_r + 8 * SS, orb_cx + orb_r, orb_cy + orb_r + 8 * SS),
        fill=(6, 40, 61, 130),
    )
    orb_shadow = orb_shadow.filter(ImageFilter.GaussianBlur(radius=12 * SS))
    canvas = Image.alpha_composite(canvas, orb_shadow)

    orb = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    odraw = ImageDraw.Draw(orb)
    odraw.ellipse(
        (orb_cx - orb_r, orb_cy - orb_r, orb_cx + orb_r, orb_cy + orb_r),
        fill=(6, 182, 212, 255),
        outline=(236, 254, 255, 255),
        width=8 * SS,
    )
    # Crisp lightning bolt representing 1-click instant paste
    bolt = [
        (orb_cx + int(orb_r * 0.08), orb_cy - int(orb_r * 0.58)),
        (orb_cx - int(orb_r * 0.42), orb_cy + int(orb_r * 0.06)),
        (orb_cx - int(orb_r * 0.04), orb_cy + int(orb_r * 0.06)),
        (orb_cx - int(orb_r * 0.14), orb_cy + int(orb_r * 0.58)),
        (orb_cx + int(orb_r * 0.42), orb_cy - int(orb_r * 0.08)),
        (orb_cx + int(orb_r * 0.04), orb_cy - int(orb_r * 0.08)),
    ]
    odraw.polygon(bolt, fill=(255, 255, 255, 255))
    canvas = Image.alpha_composite(canvas, orb)

    return canvas.resize((SIZE, SIZE), Image.Resampling.LANCZOS)


def render_mac_tray_template() -> Image.Image:
    s = 512
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((100, 96, 412, 444), radius=46, outline=(0, 0, 0, 255), width=34)
    d.rounded_rectangle((184, 56, 328, 128), radius=24, fill=(0, 0, 0, 255))
    d.rounded_rectangle((164, 196, 348, 228), radius=16, fill=(0, 0, 0, 255))
    d.rounded_rectangle((164, 266, 316, 298), radius=16, fill=(0, 0, 0, 255))
    d.rounded_rectangle((164, 336, 276, 368), radius=16, fill=(0, 0, 0, 255))
    return img.resize((256, 256), Image.Resampling.LANCZOS)


def main() -> None:
    main_1024 = render_main_icon(pad_ratio=0.04)
    mac_1024 = render_main_icon(pad_ratio=0.095)
    logo_520 = main_1024.resize((520, 520), Image.Resampling.LANCZOS)
    tray_mac = render_mac_tray_template()

    (ROOT / "public").mkdir(parents=True, exist_ok=True)
    (ROOT / "src-tauri" / "assets").mkdir(parents=True, exist_ok=True)

    logo_520.save(ROOT / "public" / "logo.png", format="PNG", optimize=True)
    mac_1024.save(ROOT / "public" / "logo-mac.png", format="PNG", optimize=True)
    main_1024.save(
        ROOT / "public" / "favicon.ico",
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48)],
    )

    main_1024.save(ROOT / "src-tauri" / "assets" / "logo.png", format="PNG", optimize=True)
    mac_1024.save(ROOT / "src-tauri" / "assets" / "logo-mac.png", format="PNG", optimize=True)
    main_1024.save(
        ROOT / "src-tauri" / "assets" / "tray.ico",
        format="ICO",
        sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)],
    )
    tray_mac.save(
        ROOT / "src-tauri" / "assets" / "tray-mac.ico",
        format="ICO",
        sizes=[(16, 16), (32, 32), (64, 64), (128, 128), (256, 256)],
    )
    print("Generated SLPaste Crystal Aqua icons successfully.")


if __name__ == "__main__":
    main()
