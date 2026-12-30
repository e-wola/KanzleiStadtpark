# python src/images.py : src/img-raw/<name>.png -> site/img/<name>-800.webp and -1248.webp. Names: team besprechung mieter vermieter eigentuemer akte eingang. Then run node build.mjs
import glob, os
from PIL import Image
for f in glob.glob('src/img-raw/*.png'):
    n = os.path.basename(f)[:-4]; i = Image.open(f).convert('RGB')
    for w in (800, 1248): i.resize((w, round(i.height * w / i.width)), Image.LANCZOS).save(f'site/img/{n}-{w}.webp', quality=82, method=6)
