"""Genera los íconos y pantallas de inicio de la app Android a partir del diseño de icons/icon.svg.
Uso: python3 tools/iconos_android.py  (requiere Pillow)"""
from pathlib import Path
from PIL import Image, ImageDraw

AZUL = (15, 61, 94, 255)
AMARILLO = (242, 169, 0, 255)
# Rayo de icons/icon.svg (viewBox 512): M290 60 140 290h100l-30 162 162-240H268z
RAYO = [(290, 60), (140, 290), (240, 290), (210, 452), (372, 212), (268, 212)]
RES = Path(__file__).resolve().parent.parent / 'android/app/src/main/res'
DENS = {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}
SS = 4  # sobremuestreo para bordes suaves


def rayo(draw, cx, cy, alto):
    k = alto / 392  # alto del rayo en el viewBox
    draw.polygon([(cx + (x - 256) * k, cy + (y - 256) * k) for x, y in RAYO], fill=AMARILLO)


def lienzo(w, h, fondo=(0, 0, 0, 0)):
    im = Image.new('RGBA', (w * SS, h * SS), fondo)
    return im, ImageDraw.Draw(im)


def guardar(im, ruta, w, h, rgb=False):
    im = im.resize((w, h), Image.LANCZOS)
    if rgb:
        im = im.convert('RGB')
    ruta.parent.mkdir(parents=True, exist_ok=True)
    im.save(ruta)


for d, f in DENS.items():
    # Ícono clásico (cuadrado redondeado) y redondo: 48 dp
    n = round(48 * f)
    im, dr = lienzo(n, n)
    dr.rounded_rectangle([0, 0, n * SS - 1, n * SS - 1], radius=n * SS * 0.1875, fill=AZUL)
    rayo(dr, n * SS / 2, n * SS / 2, n * SS * 0.62)
    guardar(im, RES / f'mipmap-{d}/ic_launcher.png', n, n)
    im, dr = lienzo(n, n)
    dr.ellipse([0, 0, n * SS - 1, n * SS - 1], fill=AZUL)
    rayo(dr, n * SS / 2, n * SS / 2, n * SS * 0.58)
    guardar(im, RES / f'mipmap-{d}/ic_launcher_round.png', n, n)
    # Primer plano del ícono adaptable: 108 dp, rayo dentro de la zona segura de 66 dp
    n = round(108 * f)
    im, dr = lienzo(n, n)
    rayo(dr, n * SS / 2, n * SS / 2, n * SS * 0.48)
    guardar(im, RES / f'mipmap-{d}/ic_launcher_foreground.png', n, n)

# Pantallas de inicio (Android 11 o anterior): fondo azul con el rayo al centro
for p in sorted(RES.glob('drawable*/splash.png')):
    w, h = Image.open(p).size
    im, dr = lienzo(w, h, AZUL)
    rayo(dr, w * SS / 2, h * SS / 2, min(w, h) * SS * 0.28)
    guardar(im, p, w, h, rgb=True)
print('Íconos y pantallas de inicio generados en', RES)
