# python src/house.py : src/img-raw/haus.png (dark) + haus-licht.png (lit) -> site/img/haus*.webp
# Wall brightened, plaster extended by mirroring (PADL left, PADT top) so the scene fills wide and tall screens.
import numpy as np
from PIL import Image
PADL, PADT = 760, 144
def pad(a):  # top: plain wall taken from between the two window rows, blended over 30 rows; left: mirrored wall
    t = np.pad(a[314:448], ((40, 0), (0, 0), (0, 0)), mode='reflect'); t += a[:30].mean(0) - t[-30:].mean(0); k = np.linspace(0, 1, 30)[:, None, None]
    b = np.concatenate([t[:PADT], t[PADT:] * (1 - k) + a[:30] * k, a[30:]]); return np.clip(np.pad(b, ((0, 0), (PADL, 0), (0, 0)), mode='reflect'), 0, 1)
def load(n):
    a = np.asarray(Image.open(f'src/img-raw/{n}.png').convert('RGB'), float) / 255
    a = a ** .5                                    # wall ~153 -> ~197
    a = np.clip(a * np.array([1.075, 1.09, 1.085]), 0, 1)  # to neutral light plaster
    # even out the light: plaster gets the same tone top to bottom and left to right
    ky = np.ones(121) / 121; row = np.convolve(np.pad(np.median(a[:, :540].mean(2), 1), 60, 'edge'), ky, 'valid'); a = a / (row / .868)[:, None, None]
    col = np.median(a[318:444].mean(2), 0); col = np.convolve(np.pad(col, 60, 'edge'), ky, 'valid'); a = np.clip(a / (col / .868)[None, :, None], 0, 1)
    return pad(a)
def warm(n):  # lit rooms keep their natural contrast
    a = np.asarray(Image.open(f'src/img-raw/{n}.png').convert('RGB'), float) / 255
    return pad(np.clip(a ** .86 * 1.1, 0, 1))
save = lambda a, n, q: Image.fromarray((a * 255).round().astype('uint8')).save(f'site/img/{n}.webp', quality=q, method=6)
d, l = load('haus'), warm('haus-licht')
k = np.clip((d.mean(2, keepdims=True) - .74) / .1, 0, 1); l = l * (1 - k) + d * k  # frames keep the wall exposure
m = lambda y: '#%02x%02x%02x' % tuple(int(v) for v in (d[y, -784:].mean((0, 1)) * 255).round()); print('phone edge colours', m(slice(120, 160)), m(slice(870, 900)))
H, W, _ = d.shape; print('scene', W, H)
save(d, 'haus', 84); save(d[:, 1204:], 'haus-m', 82)  # -m: right 900 px, all that phones show
X, Y = [(602, 727), (859, 984), (1120, 1244)], [(92, 273), (481, 663)]
for r, (y0, y1) in enumerate(Y):
    for c, (x0, x1) in enumerate(X):
        x0, x1 = x0 - 3, x1 + 3; k = r * 3 + c
        save(l[y0 + PADT:y1 + PADT, x0 + PADL:x1 + PADL], f'fenster-{k + 1}', 90)
        print(k + 1, [round(v, 3) for v in ((x0 + PADL) / W * 100, (y0 + PADT) / H * 100, (x1 - x0) / W * 100, (y1 - y0) / H * 100)])
print('wall top right', (d[130:200, -780:].mean((0, 1)) * 255).round())
