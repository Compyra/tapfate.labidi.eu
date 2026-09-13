"""Generate every raster BeeFirst brand asset from one vector description.

The crowned-bee geometry here mirrors `favicon.svg` (512x512 design space) so
the PNGs, the SVG favicon and the Android vector drawables all read as the
same mark.

    ..\\tapfate.labidi.eu\\.venv\\Scripts\\python.exe tools\\build-brand-assets.py
    ..\\tapfate.labidi.eu\\.venv\\Scripts\\python.exe tools\\build-brand-assets.py --play-store ..\\beefirst-apk\\play-store

Everything is drawn 4x oversampled and downsampled with LANCZOS, because
Pillow's primitives are not anti-aliased.
"""

from __future__ import annotations

import argparse
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

SS = 4  # supersampling factor

HIVE_INNER = (42, 33, 16)
HIVE_OUTER = (13, 11, 7)
AMBER = (245, 166, 35)
AMBER_LIGHT = (255, 215, 107)
AMBER_DARK = (184, 118, 12)
HONEY = (255, 210, 0)
HONEY_LIGHT = (255, 229, 138)
STRIPE = (20, 17, 11)
WING = (191, 233, 255)
TEXT = (253, 246, 230)
MUTED = (185, 171, 142)

FONT_CANDIDATES = [
    r"C:\Windows\Fonts\seguibl.ttf",
    r"C:\Windows\Fonts\segoeuib.ttf",
    r"C:\Windows\Fonts\arialbd.ttf",
]


def _font(size: int) -> ImageFont.FreeTypeFont:
    for path in FONT_CANDIDATES:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default(size)


def _radial(size: tuple[int, int], inner, outer) -> Image.Image:
    """A radial gradient the size of `size`, `inner` at the centre."""
    grad = Image.radial_gradient("L").resize(size, Image.LANCZOS)
    return ImageOps.colorize(grad, black=inner, white=outer).convert("RGBA")


def _rounded_mask(size: tuple[int, int], radius: int) -> Image.Image:
    mask = Image.new("L", size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, size[0] - 1, size[1] - 1], radius, fill=255)
    return mask


def _wing(width: int, height: int, angle: float) -> Image.Image:
    layer = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    draw.ellipse([0, 0, width - 1, height - 1], fill=WING + (120,))
    inset = max(2, width // 14)
    draw.ellipse(
        [inset, inset, width - 1 - inset, height - 1 - inset],
        fill=(255, 255, 255, 70),
    )
    return layer.rotate(angle, resample=Image.BICUBIC, expand=True)


def _fit_font(text: str, max_width: int, start: int) -> ImageFont.FreeTypeFont:
    """Largest font at or below `start` whose rendering of `text` fits."""
    size = start
    while size > 8:
        font = _font(size)
        if font.getbbox(text)[2] <= max_width:
            return font
        size -= max(1, size // 20)
    return _font(8)


def draw_bee(canvas: Image.Image, cx: float, cy: float, radius: float) -> None:
    """Draw the crowned bee centred on (cx, cy) with body radius `radius`.

    Coordinates are in real canvas pixels; the caller supersamples. Offsets are
    the favicon.svg geometry relative to its body centre (256, 300), so the
    PNGs and the SVG favicon stay the same mark.
    """
    k = radius / 118.0  # the design was authored with a 118px body radius
    draw = ImageDraw.Draw(canvas)
    blend = ImageDraw.Draw(canvas, "RGBA")

    # Wings sit behind the body, swept up and out from the shoulders.
    wing_w, wing_h = int(128 * k), int(76 * k)
    for dx, angle in ((-114 * k, -24), (114 * k, 24)):
        wing = _wing(wing_w, wing_h, angle)
        canvas.alpha_composite(
            wing,
            (int(cx + dx - wing.width / 2), int(cy - 108 * k - wing.height / 2)),
        )

    # Antennae: a short taper plus a honey-coloured tip, under the crown.
    pen = max(1, int(13 * k))
    for sign in (-1, 1):
        draw.line(
            [
                (cx + sign * 30 * k, cy - 104 * k),
                (cx + sign * 52 * k, cy - 130 * k),
                (cx + sign * 64 * k, cy - 148 * k),
                (cx + sign * 74 * k, cy - 158 * k),
            ],
            fill=AMBER + (255,),
            width=pen,
            joint="curve",
        )
        tip = 14 * k
        draw.ellipse(
            [cx + sign * 74 * k - tip, cy - 158 * k - tip,
             cx + sign * 74 * k + tip, cy - 158 * k + tip],
            fill=HONEY + (255,),
        )

    # Body: a flat disc, then a radial shade to make it read as a sphere.
    box = [cx - radius, cy - radius, cx + radius, cy + radius]
    body_mask = Image.new("L", canvas.size, 0)
    ImageDraw.Draw(body_mask).ellipse(box, fill=255)

    sphere = _radial((int(radius * 2), int(radius * 2)), AMBER_LIGHT, AMBER_DARK)
    sphere = sphere.resize((int(radius * 2.6), int(radius * 2.6)), Image.LANCZOS)
    body = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    body.paste(sphere, (int(cx - radius * 1.55), int(cy - radius * 1.62)))
    flat = Image.new("RGBA", canvas.size, AMBER + (255,))
    body = Image.alpha_composite(flat, body)

    # Stripes on the lower half, clipped to the body, leaving the face clear.
    stripes = ImageDraw.Draw(body)
    for top in (42, 90):
        stripes.rectangle(
            [cx - radius, cy + top * k, cx + radius, cy + (top + 30) * k],
            fill=STRIPE + (255,),
        )

    canvas.paste(body, (0, 0), body_mask)

    # Specular highlight.
    gloss = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    ImageDraw.Draw(gloss).ellipse(
        [cx - 84 * k, cy - 84 * k, cx - 24 * k, cy - 44 * k],
        fill=(255, 255, 255, 70),
    )
    gloss = gloss.filter(ImageFilter.GaussianBlur(radius=8 * k))
    canvas.alpha_composite(Image.composite(gloss, Image.new("RGBA", canvas.size), body_mask))

    # Face: big glossy eyes, rosy cheeks and a smile.
    for sign in (-1, 1):
        eye = 17 * k
        draw.ellipse(
            [cx + sign * 42 * k - eye, cy - 28 * k - eye,
             cx + sign * 42 * k + eye, cy - 28 * k + eye],
            fill=STRIPE + (255,),
        )
        spark = 6 * k
        spark_x = cx + sign * 42 * k - 6 * k
        blend.ellipse(
            [spark_x - spark, cy - 35 * k - spark,
             spark_x + spark, cy - 35 * k + spark],
            fill=(255, 255, 255, 230),
        )
        blend.ellipse(
            [cx + sign * 68 * k - 15 * k, cy + 6 * k - 10 * k,
             cx + sign * 68 * k + 15 * k, cy + 6 * k + 10 * k],
            fill=(255, 143, 90, 115),
        )

    # Smile: a circular arc through (+-20, +4) peaking at (0, +13). Pillow
    # thickens arcs inward from the bounding box, so push the box out by half
    # the pen width to centre the band on the true radius.
    smile_w = max(1, int(10 * k))
    smile_r = 26.7 * k + smile_w / 2
    smile_cy = cy - 13.7 * k
    draw.arc(
        [cx - smile_r, smile_cy - smile_r, cx + smile_r, smile_cy + smile_r],
        start=41.5,
        end=138.5,
        fill=STRIPE + (255,),
        width=smile_w,
    )
    cap = 5 * k
    for sign in (-1, 1):
        draw.ellipse(
            [cx + sign * 20 * k - cap, cy + 4 * k - cap,
             cx + sign * 20 * k + cap, cy + 4 * k + cap],
            fill=STRIPE + (255,),
        )

    # The winner's crown: BeeFirst goes first.
    crown = [
        (cx - 46 * k, cy - 104 * k),
        (cx - 40 * k, cy - 170 * k),
        (cx - 16 * k, cy - 144 * k),
        (cx, cy - 182 * k),
        (cx + 16 * k, cy - 144 * k),
        (cx + 40 * k, cy - 170 * k),
        (cx + 46 * k, cy - 104 * k),
    ]
    draw.polygon(crown, fill=HONEY + (255,))
    draw.line(
        crown + [crown[0]],
        fill=AMBER_DARK + (255,),
        width=max(1, int(8 * k)),
        joint="curve",
    )
    ball = 9 * k
    for bx, by in ((-40, -172), (0, -184), (40, -172)):
        draw.ellipse(
            [cx + bx * k - ball, cy + by * k - ball,
             cx + bx * k + ball, cy + by * k + ball],
            fill=HONEY_LIGHT + (255,),
        )


def icon(size: int, *, radius_ratio: float | None, safe: float = 0.62) -> Image.Image:
    """Square app icon. `radius_ratio=None` gives full-bleed (maskable/iOS)."""
    n = size * SS
    canvas = _radial((n, n), HIVE_INNER, HIVE_OUTER)
    # The art spans ~193 design units above the body centre (crown) and 118
    # below, so centre the content and scale it into the safe circle.
    unit = n * safe / 2 / 180.0
    draw_bee(canvas, n / 2, n / 2 + 37.5 * unit, 118 * unit)
    if radius_ratio is not None:
        canvas.putalpha(_rounded_mask((n, n), int(n * radius_ratio)))
    return canvas.resize((size, size), Image.LANCZOS)


def banner(width: int, height: int) -> Image.Image:
    """Wide promo graphic: bee-ball on the left, wordmark and copy on the right."""
    w, h = width * SS, height * SS
    canvas = _radial((w, h), HIVE_INNER, HIVE_OUTER)

    ball_cx = w * 0.17
    draw_bee(canvas, ball_cx, h * 0.58, h * 0.185)

    text_x = int(w * 0.34)
    max_width = int(w * 0.94) - text_x
    draw = ImageDraw.Draw(canvas)

    f_title = _fit_font("BeeFirst", max_width, int(h * 0.24))
    f_sub = _fit_font(
        "Who goes first? Let the bees decide.", max_width, int(h * 0.085)
    )
    f_foot = _fit_font(
        "Fingers down \u00b7 fair random pick \u00b7 works offline",
        max_width,
        int(h * 0.062),
    )

    draw.text((text_x, h * 0.42), "BeeFirst", font=f_title, fill=TEXT, anchor="ls")
    draw.text(
        (text_x + int(w * 0.004), h * 0.57),
        "Who goes first? Let the bees decide.",
        font=f_sub,
        fill=HONEY,
        anchor="ls",
    )
    draw.text(
        (text_x + int(w * 0.004), h * 0.70),
        "Fingers down \u00b7 fair random pick \u00b7 works offline",
        font=f_foot,
        fill=MUTED,
        anchor="ls",
    )
    return canvas.resize((width, height), Image.LANCZOS)


def flatten(image: Image.Image) -> Image.Image:
    """Play Store assets must not carry an alpha channel."""
    bg = Image.new("RGB", image.size, HIVE_OUTER)
    bg.paste(image, (0, 0), image)
    return bg


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--play-store", help="also write Play Store graphics here")
    args = parser.parse_args()

    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    icons = os.path.join(root, "icons")
    os.makedirs(icons, exist_ok=True)

    written = []

    def save(image: Image.Image, path: str) -> None:
        image.save(path, optimize=True)
        written.append(os.path.relpath(path, root))

    save(icon(192, radius_ratio=0.203), os.path.join(icons, "icon-192.png"))
    save(icon(512, radius_ratio=0.203), os.path.join(icons, "icon-512.png"))
    # Maskable: full-bleed background, art inside the 80% safe circle.
    save(icon(512, radius_ratio=None, safe=0.52), os.path.join(icons, "icon-512-maskable.png"))
    save(icon(180, radius_ratio=None), os.path.join(icons, "apple-touch-icon.png"))
    save(banner(1200, 630), os.path.join(icons, "og-image.png"))

    if args.play_store:
        out = os.path.abspath(args.play_store)
        os.makedirs(out, exist_ok=True)
        flatten(icon(512, radius_ratio=None)).save(
            os.path.join(out, "icon-512.png"), optimize=True
        )
        flatten(banner(1024, 500)).save(
            os.path.join(out, "feature-graphic-1024x500.png"), optimize=True
        )
        written.append(f"{out}\\icon-512.png")
        written.append(f"{out}\\feature-graphic-1024x500.png")

    for path in written:
        print("wrote", path)


if __name__ == "__main__":
    main()
