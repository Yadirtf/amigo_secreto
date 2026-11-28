"""Play Store phone screenshots (1080x1920) from the emulator captures.

Usage:
  python3 apps/mobile/scripts/store-screenshots.py <dir with store-*.png> <out dir>

The captures come from the E2E Android workflow run with store_shots=true
(.maestro/store-shots.yaml). The reveal screen blocks screen capture on
purpose, so its frame is drawn with the mascot instead.
"""
import math
import random
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[3]
FONTS = ROOT / 'node_modules/@expo-google-fonts'
FREDOKA = str(FONTS / 'fredoka/600SemiBold/Fredoka_600SemiBold.ttf')
NUNITO = str(FONTS / 'nunito/700Bold/Nunito_700Bold.ttf')
MASCOT = ROOT / 'docs/ux/logo-regalo.png'

W, H = 1080, 1920
PLUM = (42, 31, 45)
PLUM_SOFT = (102, 90, 107)
CONFETTI = [(255, 142, 122), (255, 211, 107), (125, 217, 191), (185, 164, 245)]

BACKGROUNDS = {
    'lavender': ((234, 223, 255), (205, 239, 227)),
    'peach': ((255, 227, 220), (243, 237, 255)),
    'mint': ((205, 239, 227), (255, 241, 199)),
    'butter': ((255, 241, 199), (255, 227, 220)),
    'night': ((45, 37, 57), (24, 20, 31)),
}


def gradient(top, bottom):
    img = Image.new('RGB', (W, H))
    d = ImageDraw.Draw(img)
    for y in range(H):
        t = y / (H - 1)
        d.line([(0, y), (W, y)], fill=tuple(round(a + (b - a) * t) for a, b in zip(top, bottom)))
    return img.convert('RGBA')


def confetti(img, seed, dark=False):
    rnd = random.Random(seed)
    layer = Image.new('RGBA', img.size)
    d = ImageDraw.Draw(layer)
    for _ in range(16):
        x, y = rnd.randint(30, W - 30), rnd.randint(30, H - 30)
        # Keep the centre (phone) mostly clear.
        if 160 < x < W - 160 and (520 < y or 90 < y < 420):
            continue
        c = rnd.choice(CONFETTI) + (210 if not dark else 170,)
        if rnd.random() < 0.5:
            r = rnd.randint(8, 14)
            d.ellipse([x - r, y - r, x + r, y + r], fill=c)
        else:
            piece = Image.new('RGBA', (60, 22))
            ImageDraw.Draw(piece).rounded_rectangle([0, 0, 59, 21], 11, fill=c)
            piece = piece.rotate(rnd.randint(0, 180), expand=True, resample=Image.BICUBIC)
            layer.alpha_composite(piece, (x - piece.width // 2, y - piece.height // 2))
    img.alpha_composite(layer)


def text_block(img, title, subtitle, dark=False):
    d = ImageDraw.Draw(img)
    tf = ImageFont.truetype(FREDOKA, 76)
    sf = ImageFont.truetype(NUNITO, 40)
    y = 120
    for line in title.split('\n'):
        w = d.textlength(line, font=tf)
        d.text(((W - w) / 2, y), line, font=tf, fill=(246, 239, 247) if dark else PLUM)
        y += 92
    y += 14
    for line in subtitle.split('\n'):
        w = d.textlength(line, font=sf)
        d.text(((W - w) / 2, y), line, font=sf, fill=(197, 185, 203) if dark else PLUM_SOFT)
        y += 54
    return y


def rounded(im, radius):
    mask = Image.new('L', im.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, im.width - 1, im.height - 1], radius, fill=255)
    out = im.convert('RGBA')
    out.putalpha(mask)
    return out


def phone(img, shot, top, width=780, crop=1.0, dark=False):
    """A phone that bleeds off the bottom edge; `crop` keeps the top part of the shot."""
    shot = shot.convert('RGB')
    if crop < 1:
        # Drop the keyboard and fill the rest with the screen's own background.
        keep = round(shot.height * crop)
        fill = shot.getpixel((8, keep - 8))
        padded = Image.new('RGB', shot.size, fill)
        padded.paste(shot.crop((0, 0, shot.width, keep)), (0, 0))
        shot = padded
    sw = width - 36
    sh = round(shot.height * sw / shot.width)
    shot = shot.resize((sw, sh), Image.LANCZOS)
    bh = sh + 36
    # Soft shadow.
    shadow = Image.new('RGBA', img.size)
    ImageDraw.Draw(shadow).rounded_rectangle(
        [(W - width) // 2 + 10, top + 30, (W + width) // 2 + 10, top + bh + 30], 70,
        fill=(42, 31, 45, 90 if not dark else 160))
    img.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(28)))
    body = Image.new('RGBA', (width, bh))
    ImageDraw.Draw(body).rounded_rectangle([0, 0, width - 1, bh - 1], 70,
                                           fill=(30, 24, 34) if not dark else (70, 60, 82))
    body.alpha_composite(rounded(shot, 52), (18, 18))
    img.alpha_composite(body, ((W - width) // 2, top))


def reveal_frame(out):
    img = gradient(*BACKGROUNDS['night'])
    confetti(img, 7, dark=True)
    bottom = text_block(img, '¿A quién te tocó?', 'Descúbrelo con suspenso,\ncuando nadie esté mirando', dark=True)
    # Glow + mascot.
    glow = Image.new('RGBA', img.size)
    ImageDraw.Draw(glow).ellipse([W / 2 - 360, 640, W / 2 + 360, 1360], fill=(255, 211, 107, 110))
    img.alpha_composite(glow.filter(ImageFilter.GaussianBlur(90)))
    m = Image.open(MASCOT).convert('RGBA')
    mw = 640
    m = m.resize((mw, round(m.height * mw / m.width)), Image.LANCZOS)
    img.alpha_composite(m, ((W - mw) // 2, bottom + 120))
    # Name card.
    d = ImageDraw.Draw(img)
    cy = bottom + 120 + m.height + 60
    d.rounded_rectangle([140, cy, W - 140, cy + 250], 40, fill=(34, 28, 43), outline=(255, 158, 138), width=4)
    f1 = ImageFont.truetype(NUNITO, 40)
    f2 = ImageFont.truetype(FREDOKA, 84)
    t1 = 'Te tocó regalarle a'
    d.text(((W - d.textlength(t1, font=f1)) / 2, cy + 40), t1, font=f1, fill=(197, 185, 203))
    t2 = '• • • • • •'
    d.text(((W - d.textlength(t2, font=f2)) / 2, cy + 105), t2, font=f2, fill=(255, 165, 147))
    img.convert('RGB').save(out, optimize=True)


def framed(out, shot_path, bg, title, subtitle, seed, crop=1.0):
    dark = bg == 'night'
    img = gradient(*BACKGROUNDS[bg])
    confetti(img, seed, dark)
    bottom = text_block(img, title, subtitle, dark)
    phone(img, Image.open(shot_path), bottom + 50, crop=crop, dark=dark)
    img.convert('RGB').save(out, optimize=True)


def main():
    src, dst = Path(sys.argv[1]), Path(sys.argv[2])
    dst.mkdir(parents=True, exist_ok=True)
    frames = [
        ('store-04-group', 'lavender', 'Tu amigo secreto,\nsin papelitos', 'Sorteo justo: ni quien organiza sabe quién le tocó', 1.0),
        ('store-03-invite', 'peach', 'Invita por WhatsApp', 'Con un enlace o un código', 1.0),
        ('store-02-create', 'mint', 'Crea el grupo en un minuto', 'Pon la fecha y el presupuesto, y listo', 1.0),
        (None, 'night', '', '', 1.0),
        ('store-05-wishlist', 'butter', 'Lista de deseos', 'Para que te atinen con el regalo', 1.0),
        ('store-08-chat', 'lavender', 'Pregúntale en secreto', 'Tu amigo secreto no sabe que eres tú', 0.55),
        ('store-10-group-dark', 'night', 'Claro u oscuro', 'Elige cómo quieres ver la app', 1.0),
    ]
    for i, (shot, bg, title, sub, crop) in enumerate(frames, 1):
        out = dst / f'captura-{i}.png'
        if shot is None:
            reveal_frame(out)
        else:
            framed(out, src / f'{shot}.png', bg, title, sub, seed=i, crop=crop)
        print(out)


if __name__ == '__main__':
    main()
