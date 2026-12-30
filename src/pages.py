# python src/pages.py : park, laden, tuer -> site/img. The door wall gets the same light tone as the house in the hero.
import numpy as np
from PIL import Image
for n in ('park', 'laden'):
    i = Image.open(f'src/img-raw/{n}.png').convert('RGB')
    for w in (800, 1248): i.resize((w, round(i.height * w / i.width)), Image.LANCZOS).save(f'site/img/{n}-{w}.webp', quality=82, method=6)
a = np.asarray(Image.open('src/img-raw/tuer.png').convert('RGB'), float) / 255; H, W, _ = a.shape
wall = np.median(a[int(H * .1):int(H * .75), :int(W * .5)], (0, 1)); g = np.log(.872) / np.log(wall.mean())
b = a ** g; row = np.convolve(np.pad(np.median(b[:int(H * .8), :int(W * .5)].mean(2), 1), 45, 'edge'), np.ones(91) / 91, 'valid'); b[:len(row)] *= (.868 / row)[:, None, None]; b[len(row):] *= .868 / row[-1]; b *= np.array([.8745, .8706, .8549]) / np.median(b[int(H * .05):int(H * .75), :int(W * .5)], (0, 1)); k = np.clip((a.mean(2, keepdims=True) - .3) / .25, 0, 1)
b = np.clip(b * k + np.clip(a ** .8 * 1.08, 0, 1) * (1 - k), 0, 1)  # door and hallway keep their depth
b = np.concatenate([np.pad(b[:110], ((300, 0), (0, 0), (0, 0)), mode='reflect'), b[110:]])  # more wall above the door
Image.fromarray((b * 255).round().astype('uint8')).save('site/img/tuer.webp', quality=84, method=6); print('door', W, H, wall.round(2), round(g, 2))
Image.open('site/img/tuer.webp').crop((620, 290, 1190, 1056)).save('site/img/tuer-hoch.webp', quality=86, method=6)  # beside the bell panel
