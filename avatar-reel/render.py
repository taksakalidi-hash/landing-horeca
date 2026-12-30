"""python render.py [--avatar photo.png] [--out reel.mp4] [--still 0,2.5,9.0]"""
import argparse, mmap, subprocess, tempfile, time
import os; os.environ.setdefault('NUMBA_NUM_THREADS', '1'); os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
from multiprocessing import Pool
import numpy as np, cv2, numba as nb
import sim as S, hud
from sim import FPS, DUR, FLOOR, lin, ss
W, H, SH, CX, CY, FOC = 1080, 1920, 1188, 540.0, 600.0, 1500.0
NF = int(round(FPS * DUR)); G = {}


@nb.njit(fastmath=True, cache=True)
def splat(img, p, q, b, sk):
    """Add each point as a short streak from q to p."""
    h, w = img.shape
    for i in range(p.shape[0]):
        if b[i] < 1e-3: continue
        dx, dy = p[i, 0] - q[i, 0], p[i, 1] - q[i, 1]; L = np.sqrt(dx * dx + dy * dy)
        m = min(int(L / 1.6) + 1, 26); e = b[i] / (1.0 + sk * (m - 1))
        for j in range(m):
            f = (j + 1) / m; x = q[i, 0] + dx * f; y = q[i, 1] + dy * f
            ix, iy = int(np.floor(x)), int(np.floor(y))
            if ix < 0 or iy < 0 or ix >= w - 1 or iy >= h - 1: continue
            fx, fy = x - ix, y - iy
            img[iy, ix] += e * (1 - fx) * (1 - fy); img[iy, ix + 1] += e * fx * (1 - fy)
            img[iy + 1, ix] += e * (1 - fx) * fy; img[iy + 1, ix + 1] += e * fx * fy


def cam(t):
    a = lin(t, 0, 0, .5, 0, 2, .5, 3.4, .1, 5, -.55, 7, .6, 8.2, .1, 9, 0, 11.2, 0, 14.4, 0)
    z = lin(t, 0, 1, .5, 1, 1.2, .92, 2.4, 1, 3.4, 1.0, 5.2, 1.12, 6.2, 1.02, 7.6, 1.18, 8.3, 1, 8.8, 1, 9.3, 1.05, 11, 1, 14.4, 1)
    z *= 1 + .05 * np.exp(-((t - 9.1) / .12) ** 2); sh = 9 * np.exp(-max(t - 9.05, 0) * 5) * (t > 9.05) + 5 * np.exp(-max(t - 12.12, 0) * 6) * (t > 12.12)
    return a, z, sh * np.sin(t * 91), sh * np.cos(t * 77)


def proj(x, t):
    a, z, sx, sy = cam(t); c, s = np.cos(a), np.sin(a)
    X = x[:, 0] * c + x[:, 2] * s; Z = -x[:, 0] * s + x[:, 2] * c; k = z * FOC / np.clip(FOC - Z, 300, None)
    return np.stack([CX + sx + X * k, CY + sy - x[:, 1] * k], -1).astype(np.float32), Z


def rain(t, r):
    n = len(r); p = np.empty((n, 3), np.float32); sp = 500 + 700 * r[:, 2]
    p[:, 0] = (r[:, 0] - .5) * 2 * 520 * (.3 + r[:, 4]); p[:, 2] = (r[:, 3] - .5) * 700
    p[:, 1] = FLOOR + 900 * ((r[:, 1] - t * np.round(sp * DUR / 900) / DUR) % 1.0); return p


def frame(i):
    t = i / FPS; D = G["pos"]; f = lambda k: D[max(k, 0)].astype(np.float32)
    x0, x1, x2 = f(i + 2), f(i + 1), f(i); b = G["bri"][i].astype(np.float32); n = len(b)
    img = np.zeros((SH, W), np.float32)
    P0, Z = proj(x0, t); P1, _ = proj(x1, t - 1 / FPS); P2, _ = proj(x2, t - 2 / FPS)
    blur = G["jit"][:, :2] * (np.abs(Z)[:, None] * .0045 + .35); P0 += blur; P1 += blur; P2 += blur
    b = b * np.clip(1 + Z / 900, .35, 1.8)
    sk = .55; splat(img, P0, P1, b, sk); splat(img, P1, P2, b * .38, sk)
    fl = max(1 - ss(.75, 1.2, t), ss(11.6, 12.0, t))
    yf = proj(np.array([[0, FLOOR, 0]]), t)[0][0, 1]
    if fl > .01:                                                       # reflection in the floor
        sel = (x0[:, 1] > FLOOR + 1) & (G["u"] < .5); m = np.zeros_like(img)
        Q = P0[sel].copy(); Q1 = P1[sel].copy(); dy = yf - Q[:, 1]
        for q, pp in ((Q, P0), (Q1, P1)): q[:, 1] = 2 * yf - q[:, 1] + 6; q[:, 0] += G["jit"][sel, 2] * dy * .035 + 5 * np.sin(dy * .07 + 5 * t) * np.clip(dy / 200, 0, 1); q[:, 1] += np.abs(G["jit"][sel, 1]) * 5
        splat(m, Q, Q1, b[sel] * .62 * fl * np.exp(-np.clip(dy, 0, None) / 330), sk); img += m
    ra = max(1 - ss(.6, 1.6, t), ss(11.4, 12.4, t), .16) * (1 - .8 * np.exp(-((t - 8.5) / .25) ** 2)); r = G["rain"]
    A, zz = proj(rain(t, r), t); B, _ = proj(rain(t - .55 / FPS, r), t); ok = A[:, 1] > B[:, 1]
    tw = (.4 + .6 * np.sin(t * 6.2832 / DUR * np.round(20 + 30 * r[:, 4]) + 50 * r[:, 0])).clip(0); splat(img, A[ok], B[ok], (ra * 9.0 * tw * np.exp(-((A[:, 0] - CX) / 330) ** 2))[ok].astype(np.float32), .9)
    if t > 11.0 or t < 1:                                              # drops hitting the floor
        d = r[:900]; a = (d[:, 1] + t * 28 / DUR) % 1; ro = (3 + 26 * a); an = np.arange(0, 6.28, .5)
        q = np.stack([(CX + (d[:, :1] - .5) * 1100 + ro[:, None] * np.cos(an)).ravel(), (yf + 10 + d[:, 3:4] ** 1.5 * 250 + ro[:, None] * .22 * np.sin(an)).ravel()], -1).astype(np.float32)
        splat(img, q, q, (np.repeat(.55 * (1 - a) * (d[:, 4] > .55), len(an)) * fl).astype(np.float32), 1.0)
    ex = lin(t, 0, .50, .42, .50, .6, .42, 2, .55, 3.1, .60, 4.4, .55, 5.2, .72, 8.1, .75, 8.3, .30, 8.65, .22, 8.8, .5, 9.05, .42, 9.6, .55, 10.8, .58, 11.4, .40, 12.1, .32, 12.6, .46, 13.4, .50, 14.4, .50)
    g1 = cv2.GaussianBlur(img, (0, 0), 2.2)
    sm = cv2.resize(img, (W // 4, SH // 4), interpolation=cv2.INTER_AREA); g2 = cv2.resize(cv2.GaussianBlur(sm, (0, 0), 5), (W, SH)); g3 = cv2.resize(cv2.GaussianBlur(sm, (0, 0), 24), (W, SH))
    L = img * .80 + g1 * .30 + g2 * .16 + g3 * .10
    v = sm[sm > .03]; pk = np.percentile(v, 96) if v.size > 50 else 1.0; ex = ex * 1.25; ex /= 1 + max(ex * pk - 1.1, 0) / lin(t, 0, 1.5, 8.7, 1.5, 8.85, 5, 9.2, 5, 9.6, 1.6, 14.4, 1.5)   # keep fibres visible in dense shapes
    L = 1 - np.exp(-ex * L); L = L ** 1.08
    yy = np.linspace(-1, 1, SH)[:, None]; xx = np.linspace(-1, 1, W)[None]; L *= 1 - .38 * np.clip(xx ** 2 * .7 + yy ** 2 * .7, 0, 1) ** 1.6
    # call-outs
    st = hud.stage(t); nm = hud.STAGES[st][0]; mk = []; box = None; c = G["cur"][i]; per = G["per"]
    fw, fh = G["wh"]
    if t < .5 or t > 12.75:
        q, _ = proj(np.array([[-fw / 2 - 18, FLOOR + fh + 20, 0], [fw / 2 + 18, FLOOR - 4, 0]]), t); box = [*q[0], *q[1]]
    elif t < 2.05: h = P0[(c == 1) & (G['lead'] < .02)]; mk = [(*np.median(h, 0), None)] if len(h) else []
    elif t < 8.1 or 8.8 < t < 10.7:
        cnt = int(lin(t, 2.05, 3, 2.5, 16, 3.4, 16, 3.6, 9, 8.1, 14, 8.8, 14, 10.0, 16, 10.7, 3)); st0 = int(t * 1.4) if 3.4 < t < 8.1 else 5
        ids = (np.random.default_rng(st0).permutation(len(b) // per)[:cnt * 3])
        for g in ids:
            k = g * per + (per - 2 if 8.8 < t < 10.7 else 2)
            if len(mk) < cnt and np.isfinite(P0[k]).all(): mk.append((*P0[k], f"{nm}({g % 99})" if len(mk) % 3 == 0 else None))
    elif t < 12.1:
        y = 30 if t < 9 else (lin(t, 10.7, 50, 10.9, 60, 11.2, 200, 11.75, 215, 12, 0, 12.1, FLOOR)); mk = [(*proj(np.array([[0, y, 0]]), t)[0][0], None)]
    e = G["en"]; sp = P0[::97] - P1[::97]; R = lambda q: f"{q:.1f}"
    tel = {"time": f"{t:05.2f}", "frame": f"{i:03d}", "_a": "", "veil": str(int(240 + 640 * e[i])), "still": f"{.06 + .4 * e[i]:.2f}", "trace": R(13 + 55 * e[i]), "spark": str(int(15 + 80 * e[i])),
           "weave": str(int(155 + 760 * e[i])), "bloom": str(int(155 + 640 * e[i] ** 2)), "core": R(13 + 30 * e[i]), "_b": "",
           **{f"x{k}": f"{v:+.1f}" for k, v in enumerate(sp[5:12, 0] - 26 + 40 * e[i])}, "_c": "", **{f"r{k}": R(abs(v) / 4 + 3.6) for k, v in enumerate(sp[20:25, 1])}}
    hist = np.histogram(P0[:, 1], 62, (0, SH), weights=b)[0]; hist = (hist / (hist.max() + 1e-6)) ** .6
    T = hud.draw(t, i, G["code"][i], tel, mk, box, e, hist)
    out = np.zeros((H, W), np.float32); out[:SH] = L; out = 1 - (1 - out) * (1 - T * .92)
    out += np.random.default_rng(i).normal(0, .012, (H // 2, W // 2)).repeat(2, 0).repeat(2, 1)
    return (np.clip(out, 0, 1) * 255).astype(np.uint8)


def _shared(shape, dt):
    n = int(np.prod(shape)); return np.frombuffer(mmap.mmap(-1, n * np.dtype(dt).itemsize), dt, n).reshape(shape)


def _sim_part(a):
    k, n, upto = a; s = G["sim"].part(k, n); m = np.where(s.m)[0]; en = np.zeros(NF)
    s.t = 0; s.cur0 = None; tg = s.target(0); s.x = tg.copy(); s.tb = tg; s.cur0 = s.cur; G["pos"][0][m] = G["pos"][1][m] = s.x; s.t = -1 / FPS
    for i in range(upto):
        p = s.step(); G["pos"][i + 2][m] = s.x; G["bri"][i][m] = s.bright(s.t); G["cur"][i][m] = s.cur; en[i] = np.linalg.norm((s.x - p)[::29], axis=1).mean()
    return en


def simulate(avatar, upto):
    s = G["sim"] = S.Sim(avatar); N = s.n
    G.update(pos=_shared((NF + 2, N, 3), np.float16), bri=_shared((NF, N), np.float16), cur=_shared((NF, N), np.int8), jit=s.jit, u=s.u[:, 1].copy(), lead=s.u[:, 0].copy(), per=N // s.G, wh=s.fig_wh, path=s.path)
    with Pool(4) as p: en = np.mean(p.map(_sim_part, [(k, 4, upto) for k in range(4)]), 0)
    en = 1 - np.exp(-np.convolve(en, np.ones(5) / 5, "same") / 24)
    k = np.arange(NF) / FPS; en = np.clip(en * (1 - .85 * np.exp(-((k - 8.5) / .2) ** 4)) + .16 * ((k > 3.3) & (k < 8.1)), 0.02, 1)
    G.update(en=en, rain=np.random.default_rng(5).random((5200, 5)).astype(np.float32), code=hud.script(NF, FPS, en))


def segment(a):
    k, idx, path = a
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "gray", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-threads", "1", "-preset", "medium", "-crf", "17",
                          "-pix_fmt", "yuv420p", path], stdin=subprocess.PIPE)
    for i in idx: p.stdin.write(frame(i).tobytes())
    p.stdin.close(); return p.wait()


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--avatar"); ap.add_argument("--out", default="reel.mp4"); ap.add_argument("--audio"); ap.add_argument("--still"); a = ap.parse_args()
    t0 = time.time(); st = [float(x) for x in a.still.split(",")] if a.still else None
    simulate(a.avatar, NF if not st else min(NF, int(max(st) * FPS) + 2))
    print("sim", round(time.time() - t0, 1), flush=True); splat(np.zeros((4, 4), np.float32), np.zeros((1, 2), np.float32), np.zeros((1, 2), np.float32), np.zeros(1, np.float32), .5)
    cv2.setNumThreads(1)
    with Pool(4) as pool:                                              # fork: workers share the simulated frames
        if st:
            ims = pool.map(frame, [int(x * FPS) for x in st]); s = [cv2.resize(x, (540, 960), interpolation=cv2.INTER_AREA) for x in ims]
            cv2.imwrite(a.out, np.vstack([np.hstack((s + [s[0] * 0] * 5)[k:k + 5]) for k in range(0, len(s), 5)]) if len(s) > 1 else ims[0])
        else:
            d = tempfile.mkdtemp(); n = 24; parts = np.array_split(np.arange(NF), n); fs = [f"{d}/{k:02d}.mp4" for k in range(n)]
            assert not any(pool.imap_unordered(segment, [(k, parts[k], fs[k]) for k in range(n)]))
            open(f"{d}/l.txt", "w").write("".join(f"file '{x}'\n" for x in fs))
            au = ["-i", a.audio, "-c:a", "aac", "-b:a", "192k", "-shortest"] if a.audio else []
            subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{d}/l.txt", *au, "-c:v", "copy", "-movflags", "+faststart", a.out])
    print("done", round(time.time() - t0, 1))
