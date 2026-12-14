import os, re, pypdf, pymupdf
SRC = os.path.expanduser("~/_CODE/SITES_NODE_ALWAYSDATA/IOEA/ioea_public/static/pdf/IOEABrochure2024.pdf")
r = pypdf.PdfReader(SRC); page = r.pages[0]
H = float(page.mediabox.height)
xo = page['/Resources']['/XObject']
f = lambda v: f"{v:.3f}".rstrip('0').rstrip('.')
Y = lambda y: H - y

def path_d(content):
    """m/l/c/h/re operators of a clip path, in top-down coordinates"""
    toks = content.split(); st = []; d = []
    for t in toks:
        if t in ('m', 'l', 'c', 're', 'h'):
            n = [float(x) for x in st]; st = []
            if t == 'm': d.append(f"M{f(n[0])} {f(Y(n[1]))}")
            elif t == 'l': d.append(f"L{f(n[0])} {f(Y(n[1]))}")
            elif t == 'c': d.append("C" + " ".join(f"{f(n[i])} {f(Y(n[i+1]))}" for i in (0, 2, 4)))
            elif t == 're': d.append(f"M{f(n[0])} {f(Y(n[1]))}h{f(n[2])}v{f(-n[3])}h{f(-n[2])}Z")
            else: d.append("Z")
        elif t in ('W', 'n', 'q', 'Q'):
            st = []
            if t == 'n': break
        else:
            st.append(t)
    return "".join(d)

def axis(content):
    m = re.search(r'([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+) cm\s+BX /Sh0 sh', content)
    a, b, c, d, e, ff = map(float, m.groups())
    return (e, Y(ff)), (a + e, Y(b + ff))

def sampled(fn, t):
    data = fn.get_data(); n = int(fn['/Size'][0]); i = t * (n - 1)
    lo = min(int(i), n - 2); w = i - lo
    return tuple(((1 - w) * data[3*lo+k] + w * data[3*(lo+1)+k]) / 255 for k in range(3))

def stops(fn, gray=False, per=12):
    fn = fn.get_object(); out = []
    bounds = [0.0] + [float(b) for b in fn['/Bounds']] + [1.0]
    for i, sub in enumerate(fn['/Functions']):
        sub = sub.get_object(); a, b = bounds[i], bounds[i+1]
        if b - a < 1e-6: continue
        for k in range(per + 1):
            u = k / per; t = a + (b - a) * u
            if gray:
                c0, c1 = float(sub['/C0'][0]), float(sub['/C1'][0]); v = c0 + (c1 - c0) * u
                out.append((t, None, v))
            else:
                rgb = sampled(sub, u); out.append((t, '#%02x%02x%02x' % tuple(round(c * 255) for c in rgb), None))
    return out

defs = []; body = []
for idx, name in enumerate(['/Fm0', '/Fm1', '/Fm2']):
    form = xo[name].get_object(); content = form.get_data().decode('latin1')
    res = form['/Resources']; sh = res['/Shading']['/Sh0'].get_object()
    (x1, y1), (x2, y2) = axis(content)
    gid = f"g{idx}"
    defs.append(f'<linearGradient id="{gid}" gradientUnits="userSpaceOnUse" x1="{f(x1)}" y1="{f(y1)}" x2="{f(x2)}" y2="{f(y2)}">' +
                "".join(f'<stop offset="{f(t)}" stop-color="{c}"/>' for t, c, _ in stops(sh['/Function'])) + '</linearGradient>')
    attrs = ''
    smask = res['/ExtGState']['/GS0'].get_object().get('/SMask')
    if smask is not None and smask != '/None':
        g = smask.get_object()['/G'].get_object(); mc = g.get_data().decode('latin1')
        (mx1, my1), (mx2, my2) = axis(mc)
        msh = g['/Resources']['/Shading']['/Sh0'].get_object()
        defs.append(f'<linearGradient id="m{idx}g" gradientUnits="userSpaceOnUse" x1="{f(mx1)}" y1="{f(my1)}" x2="{f(mx2)}" y2="{f(my2)}">' +
                    "".join(f'<stop offset="{f(t)}" stop-color="#fff" stop-opacity="{f(v)}"/>' for t, _, v in stops(msh['/Function'], gray=True, per=2)) + '</linearGradient>')
        defs.append(f'<mask id="m{idx}" maskUnits="userSpaceOnUse" x="0" y="0" width="{f(H)}" height="{f(H)}"><rect width="{f(H)}" height="{f(H)}" fill="url(#m{idx}g)"/></mask>')
        attrs = f' mask="url(#m{idx})"'
    body.append(f'<path class="letter" d="{path_d(content)}" fill="url(#{gid})"{attrs}/>')

# Wordmark text: plain fills drawn on the page, read through MuPDF (top-down coordinates)
doc = pymupdf.open(SRC); p = doc[0]
text = []; colour = None; evenodd = False
for dr in p.get_drawings():
    rr = dr['rect']
    if dr['type'] == 'f' and rr.x0 > 330 and rr.y1 < 130 and rr.y0 > 30:
        colour = colour or '#%02x%02x%02x' % tuple(round(c * 255) for c in dr['fill'])
        d = []; last = None
        for it in dr['items']:
            start = it[1] if it[0] != 're' else None
            if it[0] == 're':
                d.append(f"M{f(it[1].x0)} {f(it[1].y0)}H{f(it[1].x1)}V{f(it[1].y1)}H{f(it[1].x0)}Z"); last = None; continue
            if last is None or abs(start.x - last.x) > 1e-3 or abs(start.y - last.y) > 1e-3:
                if d and last is not None: d.append('Z')
                d.append(f"M{f(start.x)} {f(start.y)}")
            if it[0] == 'l':
                d.append(f"L{f(it[2].x)} {f(it[2].y)}"); last = it[2]
            elif it[0] == 'c':
                d.append("C" + " ".join(f"{f(q.x)} {f(q.y)}" for q in it[2:5])); last = it[4]
        d.append('Z')
        evenodd = evenodd or dr.get('even_odd')
        text.append("".join(d))

rule = 'evenodd' if evenodd else 'nonzero'
# View box around the whole logo
x0, y0, x1, y1 = 135.284, 36.214, 439.087, 124.535
pad = 1
vb = f"{f(x0-pad)} {f(y0-pad)} {f(x1-x0+2*pad)} {f(y1-y0+2*pad)}"
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-labelledby="t">'
       '<title id="t">IOEA - Institutional and Organizational Economics Academy</title>'
       '<style>.letter{mix-blend-mode:color-burn;opacity:.8}</style>'
       f'<defs>{"".join(defs)}</defs>'
       f'<g style="isolation:isolate">{"".join(body)}</g>'
       f'<path fill="{colour}" fill-rule="{rule}" d="{" ".join(text)}"/></svg>')
open('ioea-logo.svg', 'w').write(svg)
print('bytes', len(svg), 'text shapes', len(text), 'colour', colour)
