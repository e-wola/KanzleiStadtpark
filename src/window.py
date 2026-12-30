# python src/window.py : src/img-raw/fenster-gross.png -> site/img/fassade.webp, the wall with one empty window behind every subpage hero
import numpy as np
from PIL import Image
a = np.asarray(Image.open('src/img-raw/fenster-gross.png').convert('RGB'), float) / 255; H, W, _ = a.shape
L, T, R = 500, 760, 640  # plaster added left, above and right
wall = a[:, 20:620].mean(2); g = np.log(.868) / np.log(np.median(wall)); b = a ** g
k = np.ones(101) / 101; f = lambda v: np.convolve(np.pad(v, 50, 'edge'), k, 'valid')
b *= (.868 / f(np.median(b[:, 20:620].mean(2), 1)))[:, None, None]
col = np.median(b[10:140].mean(2), 0); b *= (.868 / f(col))[None, :, None]
b *= np.array([.8745, .8706, .8549]) / np.median(b[:, 20:620], (0, 1)); b = np.clip(b, 0, 1)
plain = b[:, 40:600]; r = np.concatenate([plain[:, ::-1], plain], 1)[:, :R + 30]; q = np.linspace(0, 1, 30)[None, :, None]
b = np.concatenate([b[:, :-30], b[:, -30:] * (1 - q) + r[:, :30] * q, r[:, 30:]], 1)
b = np.pad(b, ((0, 0), (L, 0), (0, 0)), mode='reflect'); top = np.pad(b[2:140], ((T, 0), (0, 0), (0, 0)), mode='reflect')[:T]; b = np.concatenate([top, b])
h, w, _ = b.shape; Image.fromarray((b * 255).round().astype('uint8')).save('site/img/fassade.webp', quality=82, method=6)
P = lambda x0, y0, x1, y1: [round(v, 3) for v in ((x0 + L) / w * 100, (y0 + T) / h * 100, (x1 - x0) / w * 100, (y1 - y0) / h * 100)]
print('scene', w, h, 'pane', P(716, 207, 1221, 554), 'frame left/top/width/height px', 672 + L, 158 + T, 602, 450)
