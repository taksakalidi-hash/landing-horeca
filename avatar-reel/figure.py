"""Turns an avatar picture into a cloud of points (or builds a neutral stand-in figure)."""
import numpy as np, cv2


def _mannequin(h=640, w=360):
    """Neutral standing person, sphere-traced from capsules. Used only until a real avatar is given."""
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
    x = (xs - w / 2) / (h / 2.0) * 1.03
    y = -(ys - h / 2) / (h / 2.0) * 1.03
    parts = []  # (a, b, ra, rb)
    for s in (-1, 1):
        parts += [((s*.10, -.05, 0), (s*.125, -.50, .01), .098, .066),
                  ((s*.125, -.50, .01), (s*.135, -.92, -.03), .064, .038),
                  ((s*.135, -.955, -.02), (s*.165, -.965, .12), .040, .030),
                  ((s*.215, .52, -.01), (s*.285, .20, -.03), .064, .048),
                  ((s*.285, .20, -.03), (s*.275, -.09, .05), .046, .032),
                  ((s*.275, -.09, .05), (s*.265, -.19, .07), .034, .024),
                  ((s*.02, .60, -.01), (s*.205, .53, -.01), .062, .066)]
    parts += [((-.03, .42, 0), (-.02, .20, 0), .165, .150), ((.03, .42, 0), (.02, .20, 0), .165, .150), ((0, .22, 0), (0, .00, 0), .158, .150),
              ((-.07, .44, .02), (.07, .44, .02), .135, .135), ((-.05, -.02, 0), (.05, -.02, 0), .125, .125),
              ((0, .58, 0), (0, .70, .01), .066, .058), ((0, .775, .02), (0, .85, 0), .076, .100)]

    def sdf(p):
        d = None
        for a, b, ra, rb in parts:
            a, b = np.array(a, np.float32), np.array(b, np.float32)
            ba = b - a
            t = np.clip(((p - a) @ ba) / (ba @ ba), 0, 1)
            di = np.linalg.norm(p - a - t[..., None] * ba, axis=-1) - (ra + (rb - ra) * t)
            if d is None: d = di
            else:
                k = .045; hh = np.clip(.5 + .5 * (d - di) / k, 0, 1)
                d = d * (1 - hh) + di * hh - k * hh * (1 - hh)
        return d
    p = np.stack([x, y, np.full_like(x, .5)], -1)
    for _ in range(26):
        p[..., 2] -= np.clip(sdf(p), 0, .2) * .9
    hit = (sdf(p) < .006) & (p[..., 2] > -.4)
    e = .004
    n = np.stack([sdf(p + np.eye(3, dtype=np.float32)[i] * e) - sdf(p - np.eye(3, dtype=np.float32)[i] * e) for i in range(3)], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-6
    L = np.array([-.55, .6, .58]); L /= np.linalg.norm(L)
    lum = .75 * np.clip(n @ L, 0, 1) + .75 * (1 - np.clip(n[..., 2], 0, 1)) ** 2.2 + .06
    folds = .5 + .5 * np.sin(38 * p[..., 1] + 9 * p[..., 0] + 3 * np.sin(17 * p[..., 0]))
    lum *= .78 + .3 * folds
    return np.clip(lum, 0, 1) * hit, hit.astype(np.float32), p[..., 2] * hit


def _from_photo(path):
    im = cv2.imread(path, cv2.IMREAD_UNCHANGED)
    if im is None: raise SystemExit(f"cannot read {path}")
    if im.ndim == 2: im = cv2.cvtColor(im, cv2.COLOR_GRAY2BGR)
    s = 1100 / max(im.shape[:2]); im = cv2.resize(im, None, fx=s, fy=s, interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC)
    if im.shape[2] == 4 and im[..., 3].min() < 250:
        a = im[..., 3].astype(np.float32) / 255; bgr = im[..., :3]
    else:
        bgr = im[..., :3].copy(); h, w = bgr.shape[:2]
        m = np.zeros((h, w), np.uint8)
        cv2.grabCut(bgr, m, (int(w*.06), int(h*.03), int(w*.88), int(h*.96)), np.zeros((1, 65)), np.zeros((1, 65)), 8, cv2.GC_INIT_WITH_RECT)
        a = np.isin(m, (1, 3)).astype(np.uint8)
        n, lab, st, _ = cv2.connectedComponentsWithStats(a)
        if n > 1: a = (lab == 1 + st[1:, 4].argmax()).astype(np.uint8)
        a = cv2.GaussianBlur(cv2.morphologyEx(a, cv2.MORPH_CLOSE, np.ones((9, 9))).astype(np.float32), (0, 0), 1.5)
    ys, xs = np.where(a > .5)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    a, bgr = a[y0:y1, x0:x1], bgr[y0:y1, x0:x1]
    g = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    g = cv2.createCLAHE(3.0, (6, 6)).apply(g).astype(np.float32) / 255
    lo, hi = np.percentile(g[a > .5], (3, 98)); g = np.clip((g - lo) / (hi - lo + 1e-6), 0, 1)
    det = np.clip(np.abs(g - cv2.GaussianBlur(g, (0, 0), 6)) * 2.2, 0, 1)
    edge = np.clip(cv2.GaussianBlur(a, (0, 0), 5), 0, 1); rim = np.clip(4 * edge * (1 - edge), 0, 1) * a
    lum = np.clip(.10 + .80 * g ** 1.4 + .35 * det + .30 * rim, 0, 1) * a
    z = cv2.GaussianBlur(a, (0, 0), 40) * .18
    return lum, a, z


def cloud(n, rng, avatar=None, height=600):
    """n points as (x, y, z) in px; y = 0 at the feet, x centred. Returns points and (w, h)."""
    lum, a, z = _from_photo(avatar) if avatar else _mannequin()
    ys, xs = np.where(a > .5)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    lum, z = lum[y0:y1, x0:x1], z[y0:y1, x0:x1]
    h, w = lum.shape
    sc = min(height / h, 760 / w)
    p = (lum ** 1.5).ravel(); p /= p.sum()
    k = rng.choice(h * w, n, p=p)
    yy, xx = np.divmod(k, w)
    pts = np.stack([(xx + rng.random(n) - w / 2) * sc, (h - yy - rng.random(n)) * sc,
                    z.ravel()[k] * height * .45], -1).astype(np.float32)
    return pts, (w * sc, h * sc)


if __name__ == "__main__":
    import sys
    pts, wh = cloud(200000, np.random.default_rng(1), sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] != "-" else None)
    im = np.zeros((700, 800), np.float32)
    np.add.at(im, ((650 - pts[:, 1]).astype(int).clip(0, 699), (400 + pts[:, 0]).astype(int).clip(0, 799)), 1)
    cv2.imwrite(sys.argv[2], (255 * (1 - np.exp(-im * .6))).astype(np.uint8)); print(wh)
