"""Text side of the picture: telemetry column, self-typing code, event log, small scopes, call-out lines."""
import numpy as np
from PIL import Image, ImageDraw, ImageFont
P = "/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-%s.ttf"
f = lambda s, w="Regular": ImageFont.truetype(P % w, s)
F_CODE, F_LOG, F_TEL, F_TAG = f(19), f(13), f(16), f(13)
ROWS, RH, Y0, JX, JY = 26, 26.6, 1212, 655, 1188
STAGES = [("idle", 31, 0), ("touch", 18, .43), ("spark", 94, 2.05), ("weave", 7, 3.2), ("calm", 62, 4.5), ("weave", 55, 5.1), ("spark", 13, 6.4),
          ("calm", 26, 8.1), ("bloom", 89, 8.72), ("release", 57, 9.15), ("rest", 40, 10.9), ("home", 72, 12.1)]


def stage(t): return max(i for i, s in enumerate(STAGES) if t >= s[2] - 1e-6)


def _lines(r, call):
    v = lambda: r.choice(list("xyzuvwqrsab")); n = lambda a=9, d=2: f"{r.random()*a+.05:.{d}f}"; k = lambda: f"k{r.integers(0,8)}"
    fn = lambda: r.choice(["pull", "lean", "fold", "damp", "skew", "twine", "veil", "comb", "scatter", "drift"])
    sl = lambda: f"[{r.integers(1,40)}:{r.integers(41,99)}]"
    st = [lambda: f"{v()} = {fn()}({v()}, {v()} - {n()})", lambda: f"{v()} += torch.tanh({v()} * {k()}) / {n(5)}", lambda: f"{v()} = {fn()}({v()}, #{n(3)}#)",
          lambda: f"{v()} = {v()}{sl()}.mean()", lambda: f"{v()} -= {v()} - {n(7,3)}", lambda: f"{v()} = {fn()}({fn()}({v()}, {k()}), {n()})",
          lambda: f"{v()} = torch.roll({v()}, #{r.integers(1,64)}#)", lambda: f"{v()} *= {v()} * {n()} + {v()}"]
    s = lambda: r.choice(st)()
    while True:
        b = r.integers(0, 5)
        if b == 0:
            yield 0, f"def {fn()}({v()}, {v()}, {k()}):"; yield 1, s(); yield 1, f"if {v()} * {n()} > {k()}:"; yield 2, s(); yield 1, f"return {v()}{sl()}.mean()"
        elif b == 1:
            yield 0, f"for i, {v()} in enumerate(q):  # #{r.integers(1,64)}#"; yield 1, "@" + call(); yield 1, "@" + call(); yield 1, s()
        elif b == 2:
            yield 0, f"X, Y = show({v()}, #{n(3)}#)"; yield 0, s()
        elif b == 3:
            yield 0, f"while {v()} * {n(4)} < {k()}:"; yield 1, s(); yield 1, s()
        else:
            yield 0, f"if {fn()}({v()}, {k()}) > {n(6)}:"; yield 1, "@" + call(); yield 0, "else:"; yield 1, s()


def script(nf, fps, energy):
    """Code panel state for every frame."""
    r = np.random.default_rng(11); cur = {"t": 0.0}
    call = lambda: f"q[{r.integers(1,99)}] = {STAGES[stage(cur['t'])][0]}({r.choice(list('xyzuvw'))}, {r.integers(100,999)}, {r.integers(100,999)})"
    gen = _lines(r, call); rows = [[*next(gen), 0.0] for _ in range(ROWS)]; cs = [[0, 0.], [9, 0.], [18, 0.]]; pend = [next(gen) for _ in cs]
    log = [f"idle({r.integers(0,99):02d}) {r.integers(100,999)} {r.integers(100,999)}" for _ in range(41)]; out = []
    for i in range(nf):
        t = cur["t"] = i / fps; e = energy[i]
        for j, c in enumerate(cs):
            c[1] += 1.2 + 9 * e * (1 + .3 * j)
            ind, tx = pend[j]
            if c[1] >= len(tx) + 2:
                rows[c[0]] = [ind, tx, t]; c[0] = (c[0] + 1) % ROWS; c[1] = 0; pend[j] = next(gen)
        view = [list(x) + [None] for x in rows]
        for j, c in enumerate(cs): ind, tx = pend[j]; view[c[0]] = [ind, tx[:int(c[1])], t, "cur"]
        for _ in range(int(r.random() < .15 + e) + int(3 * e)):
            log = log[1:] + [f"{STAGES[stage(t)][0]}({r.integers(0,99):02d}) {r.integers(100,999)} {r.integers(100,999)}"]
        out.append((view, list(log)))
    return out


def draw(t, i, state, tel, marks, box, energy, spec):
    """tel: dict of telemetry, marks: [(x, y, label or None)], box: figure frame or None. Returns float layer 0..1."""
    im = Image.new("L", (1080, 1920)); d = ImageDraw.Draw(im); view, log = state; e = energy[i]; sg = stage(t)
    # call-out lines
    hot = [j for j, (ind, tx, bt, c) in enumerate(view) if tx.startswith("@") and len(tx) > 8]
    hot = hot or [j for j, v in enumerate(view) if "return" in v[1]][:1] or [12]
    pts = [(box[0] + box[2]) / 2 + 12] if box else []
    if box: d.rectangle(box, outline=150); d.line([(pts[0], box[3]), (JX, JY)], fill=120)
    for n, (x, y, lab) in enumerate(marks):
        if not (-40 < x < 1120 and -40 < y < JY - 8): continue
        d.line([(x, y), (JX + (n % 3) * 7, JY)], fill=105 if len(marks) > 2 else 150)
        q = 7 if len(marks) < 3 else 4; d.rectangle((x - q, y - q, x + q, y + q), outline=210)
        if q == 7: d.ellipse((x - 2, y - 2, x + 2, y + 2), fill=255)
        if lab: d.text((x + 9, y - 16), lab, 190, F_TAG)
    d.line([(0, JY), (1080, JY)], fill=26)
    # code
    for j, (ind, tx, bt, c) in enumerate(view):
        y = Y0 + j * RH; age = t - bt; lv = int(max(98, 225 - 80 * age)); x = 62 + ind * 34
        d.text((16, y + 3), f"{(j*7+int(t*3))%97:02d}", 62, F_LOG)
        if tx.startswith("@"):
            w = d.textlength(tx[1:], F_CODE); g = int(max(120, 255 - 60 * age))
            if len(tx) > 1: d.rectangle((x - 4, y + 1, x + w + 4, y + RH - 3), fill=g); d.text((x, y), tx[1:], 0, F_CODE)
            x += w + 4
        else:
            for p, part in enumerate(tx.split("#")):
                if p % 2 and part.strip():
                    if part.replace(".", "").isdigit() and "." in part: part = f"{abs(float(part)*(1+.35*np.sin(t*9+j))):.2f}"
                    w = d.textlength(part, F_CODE); d.rectangle((x - 2, y + 2, x + w + 2, y + RH - 4), fill=int(lv * .72)); d.text((x, y), part, 0, F_CODE)
                else: w = d.textlength(part, F_CODE); d.text((x, y), part, lv, F_CODE)
                x += w
        if c: d.rectangle((x + 2, y + 2, x + 12, y + RH - 4), fill=240)
        if j in hot[:4] and (marks or box):
            yy = y + RH / 2; k = hot.index(j) * 7; d.line([(JX + k, JY), (JX + k, yy), (x + 16, yy)], fill=130)
    # log
    for j, l in enumerate(log): d.text((706, Y0 + j * 16.9), l, int(60 + 110 * (j / 41) ** 3 + 60 * e), F_LOG)
    # scopes
    x0, w = 900, 150
    for q in range(2):
        cy = 1262 + q * 104; a = np.linspace(0, 6.283 * (3 + q), 240); rr = 30 + 13 * np.sin(a * (2.3 + q) + t * 3) * (.3 + e)
        d.line([(x0 + 75 + rr[m] * np.cos(a[m] + t), cy + rr[m] * np.sin(a[m] + t) * .9) for m in range(240)], fill=120)
    for q in range(4):
        cy = 1440 + q * 40; xs = np.arange(0, w, 3); k = np.clip(i - (w - xs) // 3, 0, None).astype(int)
        amp = energy[np.minimum(k, len(energy) - 1)]; ys = cy - 16 * amp * np.sin(k * (.9 + .37 * q)) - 3 * np.sin(k * .21 + q)
        d.line(list(zip(x0 + xs, ys)), fill=125); d.line([(x0, cy + 18), (x0 + w, cy + 18)], fill=30)
    for m, h in enumerate(spec): d.line([(x0 + w, 1610 + m * 4.6), (x0 + w - 6 - 140 * h, 1610 + m * 4.6)], fill=int(70 + 90 * h), width=2)
    # telemetry
    y = 34
    for m, (k, v) in enumerate(tel.items()):
        if k.startswith("_"): y += 18; continue
        c = 190 if m < 3 else int(100 + 90 * e); d.text((26, y), k, c - 30, F_TEL); d.text((100, y), v, c, F_TEL); y += 22
    y += 18
    for m, (nm, num, _) in enumerate(STAGES):
        c = 245 if m == sg else 62; d.text((26, y), f"{num:02d}", c, F_TEL); d.text((100, y), nm, c, F_TEL); y += 22
    return np.asarray(im, np.float32) / 255
