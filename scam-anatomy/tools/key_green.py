"""Cut green-screen Gemini sprites into transparent PNGs (+ split multi-object sheets).
python3 key_green.py <in_dir> <out_dir> [NAME ...]
- Backgrounds (B*) are copied as JPG (resized to 1920 wide, 16:9 crop).
- C*/P* are keyed: HSV green mask -> alpha, despill, cropped to content.
- Sheets with several objects (P2, P3, P5, P6) are split into NAME_1, NAME_2, ... left to right.
"""
import sys, os, glob
import cv2, numpy as np
IN, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
ONLY = set(sys.argv[3:])
SPLIT = {"P2", "P3", "P5", "P6"}

def key(img):
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    h, s, v = cv2.split(hsv)
    g = ((h > 35) & (h < 90) & (s > 70) & (v > 60)).astype(np.uint8) * 255
    g = cv2.morphologyEx(g, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    a = 255 - g
    a = cv2.erode(a, np.ones((3, 3), np.uint8))            # eat the green fringe
    a = cv2.GaussianBlur(a, (3, 3), 0)
    b, gg, r = cv2.split(img.astype(np.int16))               # despill: clamp green to max(r,b)
    gg = np.minimum(gg, np.maximum(r, b)); out = cv2.merge([b, gg, r]).clip(0, 255).astype(np.uint8)
    return np.dstack([out, a])

def crop(rgba, pad=8):
    ys, xs = np.where(rgba[..., 3] > 20)
    if not len(xs): return rgba
    x0, x1, y0, y1 = max(0, xs.min() - pad), min(rgba.shape[1], xs.max() + pad), max(0, ys.min() - pad), min(rgba.shape[0], ys.max() + pad)
    return rgba[y0:y1, x0:x1]

def split(rgba):
    m = (rgba[..., 3] > 20).astype(np.uint8)
    m = cv2.dilate(m, np.ones((25, 25), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    parts = [(st[i][0], i) for i in range(1, n) if st[i][4] > 0.01 * m.size]
    out = []
    for _, i in sorted(parts):
        x, y, w, h = st[i][:4]; piece = rgba[y:y + h, x:x + w].copy()
        piece[..., 3] = piece[..., 3] * (lab[y:y + h, x:x + w] == i)
        out.append(crop(piece))
    return out

for f in sorted(glob.glob(os.path.join(IN, "*"))):
    name = os.path.splitext(os.path.basename(f))[0].upper()
    if ONLY and name not in ONLY: continue
    img = cv2.imread(f)
    if img is None: continue
    if name.startswith("B"):
        h, w = img.shape[:2]; th = int(w * 9 / 16)
        if th < h: y0 = (h - th) // 2; img = img[y0:y0 + th]
        else: tw = int(h * 16 / 9); x0 = (w - tw) // 2; img = img[:, x0:x0 + tw]
        img = cv2.resize(img, (1920, 1080), interpolation=cv2.INTER_AREA)
        cv2.imwrite(os.path.join(OUT, name + ".jpg"), img, [cv2.IMWRITE_JPEG_QUALITY, 92]); print(name, "bg"); continue
    if max(img.shape[:2]) > 1600:
        k = 1600 / max(img.shape[:2]); img = cv2.resize(img, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
    rgba = key(img)
    if name in SPLIT:
        for i, p in enumerate(split(rgba), 1):
            cv2.imwrite(os.path.join(OUT, f"{name}_{i}.png"), p); print(f"{name}_{i}", p.shape[1], p.shape[0])
    else:
        p = crop(rgba); cv2.imwrite(os.path.join(OUT, name + ".png"), p); print(name, p.shape[1], p.shape[0])
