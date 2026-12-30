# python src/logo/trace.py : original-logo.png / original-icon.png -> polygons (logo.json). Marching squares at half coverage + line simplification
import json, numpy as np
from PIL import Image
def cover(f):
    i = Image.open(f).convert('RGBA'); a = np.asarray(i, float); al = a[..., 3:] / 255; rgb = a[..., :3] * al + 255 * (1 - al)
    print(f, i.size, 'alpha', al.min(), al.max()); T, G = np.array([6, 56, 60.]), np.array([196, 155, 74.]); W = np.array([255, 255, 255.]); d = W - rgb
    k = lambda c: np.clip((d @ (W - c)) / ((W - c) @ (W - c)), 0, 1)          # how much ink, seen as teal or as gold
    gold = (rgb[..., 0] - rgb[..., 2]) > 40 * np.clip(d.max(2) / 180, .15, 1)     # warm pixels
    return np.where(gold, 0, k(T)), np.where(gold, k(G), 0)
def contours(m, lv=.5):
    m = np.pad(m, 1); H, W = m.shape; seg = {}
    b = m >= lv; cells = np.argwhere(~((b[:-1, :-1] == b[:-1, 1:]) & (b[:-1, 1:] == b[1:, :-1]) & (b[1:, :-1] == b[1:, 1:])))
    f = lambda p, q: (lv - p) / (q - p) if p != q else .5
    for y, x in cells:
        a, c, e, g = m[y, x], m[y, x + 1], m[y + 1, x + 1], m[y + 1, x]; s = (a >= lv) * 8 + (c >= lv) * 4 + (e >= lv) * 2 + (g >= lv)
        t, r, u, l = ('h', y, x), ('v', y, x + 1), ('h', y + 1, x), ('v', y, x)
        P = {t: (x + f(a, c), y), r: (x + 1, y + f(c, e)), u: (x + f(g, e), y + 1), l: (x, y + f(a, g))}
        for p, q in {1: [(l, u)], 2: [(u, r)], 3: [(l, r)], 4: [(r, t)], 5: [(l, t), (r, u)], 6: [(u, t)], 7: [(l, t)], 8: [(t, l)], 9: [(t, u)], 10: [(t, r), (u, l)], 11: [(t, r)], 12: [(r, l)], 13: [(r, u)], 14: [(u, l)]}[int(s)]: seg[p] = (q, P[p])
    out = []
    while seg:
        k = next(iter(seg)); c = []
        while k in seg: k, pt = seg.pop(k); c.append((pt[0] - .5, pt[1] - .5))
        out.append(np.array(c))
    return out
def rdp(p, e):
    if len(p) < 3: return p
    a, b = p[0], p[-1]; d = b - a; n = np.hypot(*d); v = p - a; dist = np.abs(d[0] * v[:, 1] - d[1] * v[:, 0]) / n if n else np.hypot(*v.T); i = int(dist.argmax())
    return np.concatenate([rdp(p[:i + 1], e)[:-1], rdp(p[i:], e)]) if dist[i] > e else np.array([a, b])
def simp(c, e):
    i = int(np.hypot(*(c - c.mean(0)).T).argmax()); c = np.roll(c, -i, 0); j = int(np.hypot(*(c - c[0]).T).argmax()); q = np.concatenate([rdp(c[:j + 1], e)[:-1], rdp(np.concatenate([c[j:], c[:1]]), e)[:-1]]); return q
area = lambda c: abs(np.dot(c[:, 0], np.roll(c[:, 1], 1)) - np.dot(c[:, 1], np.roll(c[:, 0], 1))) / 2
if __name__ == '__main__':
    R = {}
    for n, f, e, mn in (('icon', 'src/logo/original-icon.png', 2.2, 60), ('logo', 'src/logo/original-logo.png', .32, 6)):
        t, g = cover(f)
        R[n] = {k: [np.round(simp(c, e), 2).tolist() for c in contours(m) if area(c) > mn] for k, m in (('teal', t), ('gold', g))}
        for k in R[n]: print(n, k, [(len(c), round(area(np.array(c)))) for c in R[n][k]])
    json.dump(R, open('src/logo/logo.json', 'w')); print(json.dumps(R['icon']))
