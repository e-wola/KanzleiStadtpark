# python src/logo/make.py : writes src/logo/shapes.json (used by build.mjs) and the logo files in site/img
# colours: house, K leg, letters = ink #191f1b (white on dark); K arm and divider = park green #17693f (#5fae86 on dark)
import json, sys, numpy as np; sys.path.insert(0, 'src/logo'); from trace import cover, contours, simp, area
ICON = [[(6.5, 179.5), (227, 45.5), (227, 463), (172, 463), (172, 138), (54.5, 210), (54.5, 463), (6.5, 463)]] + [[(x, y), (x + 20, y), (x + 20, y + 40), (x, y + 40)] for y in (254, 322) for x in (85, 120)] + [[(344.5, 277.5), (508.5, 463), (416.5, 463), (297.5, 327.5)]]
ARM = [(262.5, 339), (262.5, 266), (375.5, 139.5), (475, 92.5), (475, 101.5)]
t, g = cover('src/logo/original-logo.png'); T = [c for c in contours(t) if area(c) > 6]; G = [c for c in contours(g) if area(c) > 6]
mark = [c for c in T if c[:, 0].max() < 215]; words = [simp(c, .15) for c in T if c[:, 0].min() > 260]; m = np.concatenate(mark); x0, x1, y0, y1 = m[:, 0].min(), m[:, 0].max(), m[:, 1].min(), m[:, 1].max()
s = (y1 - y0) / (463 - 45.5); fit = lambda p: [(x0 + (x - 6.5) * s, y0 + (y - 45.5) * s) for x, y in p]; print('mark in logo', x0, x1, 'fitted right edge', fit([(508.5, 463)])[0])
bar = min(G, key=lambda c: np.ptp(c[:, 0])); bx = bar[:, 0].mean(); bw = np.median(np.abs(bar[:, 0] - bx)) * 2; print('bar', bx, bw, bar[:, 1].min(), bar[:, 1].max())
D = lambda ps: ''.join('M' + 'L'.join(f'{x:.1f} {y:.1f}'.replace('.0', '') for x, y in p) + 'z' for p in ps)
S = {'icon': [D(ICON), D([ARM])], 'logo': [D([fit(p) for p in ICON]) + D(words), D([fit(ARM), [(bx - 1.5, bar[:, 1].min()), (bx + 1.5, bar[:, 1].min()), (bx + 1.5, bar[:, 1].max()), (bx - 1.5, bar[:, 1].max())]])]}
json.dump(S, open('src/logo/shapes.json', 'w'))
svg = lambda k, vb, a, b, bg='': f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{bg}<path fill="{a}" fill-rule="evenodd" d="{S[k][0]}"/><path fill="{b}" d="{S[k][1]}"/></svg>'
w = lambda f, x: open('site/' + f, 'w').write(x)
w('img/logo.svg', svg('logo', '0 0 628 184', '#191f1b', '#17693f')); w('img/logo-hell.svg', svg('logo', '0 0 628 184', '#ffffff', '#5fae86')); w('img/icon.svg', svg('icon', '0 0 512 512', '#191f1b', '#17693f'))
w('favicon.svg', svg('icon', '-52 -52 616 616', '#191f1b', '#17693f', '<rect x="-52" y="-52" width="616" height="616" rx="110" fill="#fff"/>')); print({k: len(v[0]) + len(v[1]) for k, v in S.items()})
