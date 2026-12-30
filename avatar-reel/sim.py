"""Particle choreography: one cloud of points that is a person, a comet, sparks, tissue, a bloom, a cell, and a person again."""
import numpy as np, numba as nb
from scipy.interpolate import CubicSpline
from figure import cloud

FPS, DUR = 30, 14.4
FLOOR = -270.0          # y of the floor, scene centre is (0, 0), y up, px
F = np.float32


def ss(a, b, x): x = np.clip((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x)
def key(ts, vs): return CubicSpline(ts, np.array(vs, float), bc_type="clamped")
def lin(t, *kv): return float(np.interp(t, kv[::2], kv[1::2]))


@nb.njit(parallel=True, fastmath=True, cache=True)
def integrate(x, v, tgt, k, c, flow, t, dt, grav):
    for i in nb.prange(x.shape[0]):
        a, b, d = x[i, 0] * .006, x[i, 1] * .006, x[i, 2] * .006
        fx = np.sin(b * 1.7 + t * 1.3) + .6 * np.sin(d * 3.1 - t * 2.1 + b * 2.3) + .4 * np.sin(b * 5.3 + a * 1.1 + t)
        fy = np.sin(d * 1.9 + t * 1.1) + .6 * np.sin(a * 2.9 + t * 1.7 + d * 2.2) + .4 * np.sin(a * 5.7 - d * 1.3 - t)
        fz = np.sin(a * 1.6 - t * 1.2) + .6 * np.sin(b * 3.3 + t * 1.9 + a * 2.1) + .4 * np.sin(b * 4.9 + a * 1.7 + t)
        for j, f in ((0, fx), (1, fy), (2, fz)):
            acc = k[i] * (tgt[i, j] - x[i, j]) - c[i] * v[i, j] + flow * f
            if j == 1: acc -= grav[i]
            v[i, j] += acc * dt
            x[i, j] += v[i, j] * dt


class Sim:
    def __init__(s, avatar=None, strands=900, per=420, seed=7):
        r = s.r = np.random.default_rng(seed)
        n = s.n = strands * per; s.G = strands
        s.g = np.repeat(np.arange(strands), per)              # strand id
        s.s = np.tile((np.arange(per) + .5) / per, strands).astype(F)   # place along the strand
        s.s = np.clip(s.s + r.normal(0, .3 / per, n), 0, 1).astype(F)
        s.u = r.random((n, 4)).astype(F); s.nz = r.normal(0, 1, (n, 3)).astype(F)
        s.gu = r.random((strands, 8)).astype(F); s.gn = r.normal(0, 1, (strands, 3)).astype(F)
        pts, s.fig_wh = cloud(n, r, avatar, 600)
        s.fig = pts; s.fig[:, 1] += FLOOR
        s.vis = r.random(n) < .42                              # points that draw the figure
        s.grain = np.clip(r.lognormal(-.35, .8, n), .1, 6).astype(F)
        s.role = np.digitize(s.gu[:, 0], (.40, .72, .86))      # 0 membrane, 1 bundles, 2 helices, 3 needles
        i = np.arange(strands) + .5; ph = np.arccos(1 - 2 * i / strands); th = np.pi * (1 + 5 ** .5) * i
        s.fib = np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], -1).astype(F)
        s.jit = r.normal(0, 1, (n, 3)).astype(F)
        q = r.normal(size=(n, 3)); q /= np.linalg.norm(q, axis=1, keepdims=True); s.ball = q.astype(F)
        # crater-like cell surface: points pushed out of spots onto their rims
        c = r.normal(size=(15, 3)); c /= np.linalg.norm(c, axis=1, keepdims=True)
        for _ in range(60):
            d = c[:, None] - c[None]; c += .02 * (d / (np.linalg.norm(d, axis=-1, keepdims=True) ** 3 + 1e-3)).sum(1); c /= np.linalg.norm(c, axis=1, keepdims=True)
        rad = r.uniform(.24, .46, 15); w = q.copy()
        for cc, ra in zip(c, rad):
            an = np.arccos(np.clip(w @ cc, -1, 1)); m = an < ra
            t = w[m] - (w[m] @ cc)[:, None] * cc; t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-9
            na = ra * (1 - .16 * r.random(m.sum()) ** 2); w[m] = np.cos(na)[:, None] * cc + np.sin(na)[:, None] * t
        s.cellp = w.astype(F)
        # comet path
        s.path = key([.2, .42, .56, .72, .95, 1.2, 1.5, 1.8, 2.1, 2.4, 2.9],
                     [(900, 40, 0), (180, 30, 0), (-330, 40, 40), (-400, 210, 120), (-130, 330, 60), (190, 200, -120), (260, -60, -60),
                      (0, -170, 100), (-270, -40, 60), (-120, 130, 0), (200, 150, 0)])
        nodes = r.uniform(-1, 1, (7, 5, 3)) * (430, 400, 200); nodes[..., 1] += 20
        nodes[0, :, 0] -= 150; nodes[1, :, 0] += 220; nodes[2, 0] = (-300, 10, 60)
        s.nodes = [key(np.linspace(3.2, 8.5, 5), nn) for nn in nodes]
        s.edges = [(0, 1), (1, 2), (2, 3), (3, 0), (1, 4), (4, 5), (0, 5), (2, 6), (6, 1), (5, 3)]
        s.gst = (s.g, )
        s.stag = (.35 * s.u[:, 1] + .65 * s.gu[s.g, 1]).astype(F)
        s.x = s.fig.copy(); s.v = np.zeros_like(s.x); s.t = 0.0
        s.kv = (.75 + .5 * s.u[:, 2]).astype(F)
        fx = (s.fig[:, 0] - s.fig[:, 0].min()) / np.ptp(s.fig[:, 0]); s.rel = (1 - fx).astype(F)

    def part(s, k, n):
        """Keep every n-th block of strands so that several processes can share the work."""
        m = s.g % n == k
        for a in "g s u nz fig vis grain jit ball cellp stag x v kv rel".split(): setattr(s, a, getattr(s, a)[m])
        s.n = int(m.sum()); s.m = m; return s

    # --- formations -------------------------------------------------------------------------------
    def f_fig(s, t):
        p = s.fig.copy(); p[:, 0] += 1.3 * np.sin(t * 2.2 + p[:, 1] * .011); p += s.jit * 1.0; return p

    def f_comet(s, t):
        lag = (.04 + .62 * s.u[:, 0] ** 1.5).astype(F)
        p = s.path(np.clip(t - lag, .2, 2.9)).astype(F)
        rad = 9 + 120 * (lag / .66) ** .9 * (1 + .45 * np.sin(9 * lag - 3 * t))
        a = 14 * lag + s.gu[s.g, 2] * 6.283 + 2 * t
        off = np.stack([np.cos(a) * .55, np.sin(a), np.cos(a)], -1) * (rad * (.35 + .65 * s.gu[s.g, 3]))[:, None]
        return p + off.astype(F) + s.jit * (1.2 + 9 * (s.u[:, 3:4] > .8))

    def f_spark(s, t):
        """Two counter-twisted sleeves of threads with a brush of needles at the left end."""
        gr = ss(2.05, 2.75, t); g = s.g // 7 * 7 + s.g % 7 // 5
        x = -430 * gr + s.s * (430 + 640) * gr + 60 * (1 - gr)
        env = 22 + 92 * ss(-200, 420, x) * (1 + .25 * np.sin(x * .012 - 3 * t))
        sgn = np.where(g % 2, 1, -1); a = x * .021 * sgn + s.gu[g, 2] * 6.283 + t * 1.4 * sgn
        base = 70 + 55 * np.sin(x * .0045 + t * .9)
        brush = np.clip(-x - 60, 0, None) * (s.gu[g, 4] - .5) * .9
        return np.stack([x + 40 * (s.gu[g, 5] - .5), base + env * np.cos(a) * .8 + brush, env * np.sin(a)], -1).astype(F) + s.jit * .8

    def _sphere_rings(s, c, R, tilt, spin, wob, t):
        g = s.g; th = np.arccos(1 - 2 * ((g * .6180339) % 1)); ph = s.s * 6.2832 * 1.0 + spin * t + g
        rr = R * (1 + wob * (np.sin(3 * ph + t * 2 + th * 2) * .5 + np.sin(5 * th - t * 1.6 + ph) * .5))
        x, y, z = np.sin(th) * np.cos(ph), np.sin(th) * np.sin(ph), np.cos(th)
        ct, st = np.cos(tilt), np.sin(tilt); y, z = y * ct - z * st, y * st + z * ct
        return np.stack([c[0] + rr * x, c[1] + rr * y * .93, c[2] + rr * z], -1)

    def f_tissue(s, t):
        g = s.g; role = s.role[g]; out = np.empty((s.n, 3), F)
        # membranes: large one plus two nuclei
        k = s.gu[g, 6]; m = role == 0
        R1 = lin(t, 3.2, 120, 3.7, 270, 4.4, 330, 5.1, 520, 5.7, 430, 6.1, 300, 6.8, 390, 7.4, 560, 8.2, 420)
        c1 = (lin(t, 3.2, -80, 4.4, -30, 5.6, -40, 6.1, 250, 6.9, 190, 7.6, 60, 8.2, 120), lin(t, 3.2, 60, 5.1, 0, 6.1, -140, 6.9, -60, 8.2, 0), 0)
        a = s._sphere_rings(c1, R1, .5 + .25 * t, .7, .02 + .10 * ss(4.4, 5.4, t), t)
        R2 = lin(t, 4.2, 30, 5.1, 170, 5.8, 150, 6.3, 60, 7.2, 150, 7.7, 170, 8.2, 60)
        c2 = (lin(t, 4.2, 20, 5.4, -230, 6.2, -120, 7.2, -210, 7.7, 210, 8.2, 60), lin(t, 4.2, 90, 5.4, 190, 6.5, 40, 7.3, 80, 7.8, 60, 8.2, 20), 90)
        b = s._sphere_rings(c2, R2, 1.1 - .3 * t, -1.1, .05 + .16 * ss(6.9, 7.2, t) * (1 - ss(7.4, 7.6, t)), t)
        out[m] = np.where((k < .62)[:, None], a, b)[m]
        # bundles pinched at nodes
        m = role == 1; gm = g[m]; sm = s.s[m]
        N = np.stack([nn(t) for nn in s.nodes]); E = np.array(s.edges)[(gm * 7) % len(s.edges)]
        A, B = N[E[:, 0]], N[E[:, 1]]; ed = (gm * 7) % len(s.edges)
        bow = np.stack([np.sin(ed * 2.1 + t * .7), np.cos(ed * 1.7 + t * .6), np.sin(ed * 3.3)], -1) * 150
        w = np.sin(np.pi * sm)[:, None]
        sp = 14 + 85 * s.gu[gm, 4] ** 2 * (1 + .4 * np.sin(t * 1.5 + ed))
        fr = np.clip(sm - .82, 0, 1)[:, None] * s.gn[gm] * 430 * (ed % 3 == 0)[:, None]       # frayed ends
        out[m] = A + (B - A) * sm[:, None] + bow * w + s.gn[gm] * sp[:, None] * w + fr + s.jit[m] * 1.0
        # helices
        m = role == 2; gm = g[m]; sm = s.s[m]; h = gm % 26
        a = h * 2.4; d = np.stack([np.cos(a), np.sin(a) * 1.2, np.sin(h * 1.3) * .4], -1)
        c = np.stack([np.sin(h * 4.1) * 470, np.cos(h * 2.7) * 440, np.sin(h * 1.9) * 160], -1)
        L = 620 * ss(3.9 + .05 * h, 5.2 + .05 * h, t)
        q = np.stack([-d[:, 1], d[:, 0], np.zeros_like(a)], -1); tw = sm * 34 + (gm // 26 % 2) * np.pi + 3 * t + h
        out[m] = c + d * ((sm - .5) * L)[:, None] + q * (15 * np.sin(tw))[:, None] + np.stack([0 * tw, 0 * tw, 15 * np.cos(tw)], -1) + s.jit[m] * .7
        # needles crossing the frame in flocks, drawn as a head with a curved tail
        m = role == 3; gm = g[m]; sm = s.s[m]; fl = (gm * 5) % 9; spd = 1.15 + .5 * s.gu[gm, 5]
        u = (t * .55 * spd + s.gu[gm, 7] * .35 + fl * .11) % 1.0 - sm * .17
        a = fl * 2.2 + .5 * np.sin(fl * 7.0); d = np.stack([np.cos(a), np.sin(a)], -1); q = np.stack([-d[:, 1], d[:, 0]], -1)
        lat = (s.gu[gm, 6] - .5) * 460 + np.sin(fl * 3.7) * 230; curl = 170 * np.sin(u * 4 + fl) * (1 if True else 0)
        xy = d * ((u - .5) * 1250)[:, None] + q * (lat + curl)[:, None]
        out[m] = np.concatenate([xy, ((s.gu[gm, 3] - .5) * 400)[:, None]], 1) + s.jit[m] * .8
        return out

    def f_calm(s, t):
        sq = 1 - ss(8.05, 8.4, t); d = 5 + 260 * (s.u[:, 3] ** .6) * (s.u[:, 0] > .3)
        p = s.ball * d[:, None]; p[:, 1] += 30; return p * (1 + 0 * sq)

    def f_bloom(s, t):
        R = 40 + 330 * ss(8.72, 9.05, t) ** .7 + 1500 * np.clip(t - 9.08, 0, None) ** .8
        d = s.fib[s.g] + s.gn[s.g] * .05; ln = .75 + .35 * s.gu[s.g, 2]
        if t > 9.08: r = R * ln - (1 - s.s) * (330 - 230 * ss(9.1, 9.6, t))
        else: r = R * ln * s.s ** .75
        p = d * r[:, None]; p[:, 1] += 30 - 420 * max(t - 9.08, 0) ** 2 * 1.6; return p.astype(F) + s.jit * 1.0

    def f_cell(s, t):
        R = lin(t, 9.0, 150, 9.5, 225, 10.2, 215, 10.9, 175, 11.25, 185) * (1 + .03 * np.sin(5 * t))
        cy = lin(t, 9.0, 30, 10.4, 20, 10.9, 60, 11.3, 190); cx = 14 * np.sin(1.7 * t)
        q = s.cellp; a = .9 * t; ca, sa = np.cos(a), np.sin(a); cb, sb = np.cos(.5 * t), np.sin(.5 * t)
        x = q[:, 0] * ca + q[:, 2] * sa; z = -q[:, 0] * sa + q[:, 2] * ca; y = q[:, 1] * cb - z * sb; z = q[:, 1] * sb + z * cb
        lay = np.where(s.u[:, 0] < .60, 1.0, np.where(s.u[:, 0] < .82, .50, .22))
        wob = 1 + .05 * np.sin(4 * y + 3 * t) + .04 * np.sin(5 * x - 2 * t)
        p = np.stack([x, y, z], -1) * (R * lay * wob)[:, None]
        ring = s.g % 9 == 0; an = s.s * 6.2832 + s.g; rr = R * 1.02
        p[ring] = np.stack([rr * np.cos(an) + R * .42, rr * np.sin(an) * .98 + R * .12, 40 * np.sin(an + t)], -1)[ring] + s.jit[ring] * 2.5
        core = s.g % 23 == 1; p[core] = s.ball[core] * 9 * s.u[core, 3:4]
        p[:, 0] += cx; p[:, 1] += cy; return p.astype(F)

    def f_drop(s, t):
        q = ss(11.2, 11.6, t); y = lin(t, 11.2, 210, 11.55, 250, 11.75, 215, 12.0, 0, 12.12, FLOOR)
        tail = (s.u[:, 0] ** 2.2) * lin(t, 11.2, 60, 11.6, 260, 12.0, 330, 12.12, 60)
        w = 13 + 26 * (1 - q) + 30 * np.sin(np.clip(tail / 330, 0, 1) * np.pi) * (1 - ss(11.7, 12.0, t))
        p = s.ball * (w * s.u[:, 3] ** .5)[:, None]; p[:, 1] += y + tail; return p.astype(F)

    def f_splash(s, t):
        a = s.gu[s.g, 2] * 6.2832 + s.u[:, 2] * .5; e = max(t - 12.1, 0)
        R = (90 + 900 * (1 - np.exp(-2.4 * e))) * (.12 + .88 * s.u[:, 0] ** .7)
        y = FLOOR + 7 * np.sin(R * .035 - 9 * t + 2 * np.sin(a * 3)) * np.exp(-e * .8) + np.abs(s.nz[:, 1]) * 5 * np.exp(-e)
        return np.stack([R * np.cos(a), y, R * np.sin(a) * .62], -1).astype(F)

    # --- schedule ---------------------------------------------------------------------------------
    def target(s, t):
        st = s.stag
        seq = [(-1, 0, s.f_fig), (.43, 'rel', s.f_comet), (2.05, .55, s.f_spark), (3.2, 1.0, s.f_tissue), (8.0, .25, s.f_calm),
               (8.72, .02, s.f_bloom), (9.0, .3, s.f_cell), (11.2, .3, s.f_drop), (12.1, .05, s.f_splash), (12.18, .55, s.f_fig)]
        cur = np.zeros(s.n, np.int8)
        for i, (t0, d, _) in enumerate(seq):
            if d == 'rel': on = t > t0 + .30 * s.rel + .05 * s.u[:, 1]
            elif i == 6: on = (t > t0 + d * s.u[:, 1]) & ((s.g % 100 < 58) | (t > 10.3 + .8 * s.u[:, 2]))
            elif i == 9: on = (t > t0 + .50 * (s.fig[:, 1] - FLOOR) / 600 + .12 * s.u[:, 1]) & (s.vis | (t > 13.3 + s.u[:, 1]))
            else: on = t > t0 + d * st
            cur[on] = i
        out = np.empty((s.n, 3), F)
        for i in np.unique(cur):
            m = cur == i; out[m] = seq[i][2](t).astype(F)[m]
        s.cur = cur; return out

    def step(s, dt=1 / FPS, sub=3):
        prev = s.x.copy(); t0 = s.t; tb = s.target(t0 + dt); old = s.cur0 if hasattr(s, "cur0") else s.cur
        ta = np.where((old == s.cur)[:, None], getattr(s, "tb", tb), tb); s.tb, s.cur0 = tb, s.cur
        for j in range(sub):
            s.t = t = t0 + dt * (j + 1) / sub; w = F((j + 1) / sub); tg = ta + (tb - ta) * w
            K = np.array([260, 330, 260, 200, 330, 900, 260, 420, 420, 120], F)[s.cur] * s.kv
            C = 2 * np.sqrt(K) * np.array([1, .8, .85, .9, 1.0, .9, .85, .9, .9, 1.0], F)[s.cur]
            fl = lin(t, 0, 60, .5, 700, 2, 900, 3.2, 1100, 5, 2600, 8, 2600, 8.3, 500, 8.7, 300, 9, 1500, 11, 700, 12.2, 1200, 13, 200, 14.4, 60)
            integrate(s.x, s.v, tg, K, C.astype(F), F(fl), F(t), F(dt / sub), np.zeros(s.n, F))
        return prev

    def bright(s, t):
        """Per-point light for the current formation."""
        base = np.array([1.0, .75, .75, .62, .30, 1.25, .62, .8, .55, 1.0], F)[s.cur]
        fig = (s.cur == 0) | (s.cur == 9)
        base = np.where(fig & ~s.vis, .02 + .98 * ss(.40, .52, t) * (t < 5), base)
        base = np.where(fig, base * (.72 + .28 * np.sin(7 * t + 40 * s.u[:, 0])) * s.grain, base)
        sp = s.cur == 8; base = np.where(sp, base * np.exp(-1.15 * max(t - 12.15, 0)) * (1 - ss(13.3, 14.2, t)), base)
        tis = s.cur == 3; r = s.role[s.g]
        base = np.where(tis, base * np.array([.55, 1.25, .8, 1.6], F)[r], base)
        base = np.where(tis & (r == 2), base * (.15 + .85 * ss(4.2, 5.2, t)), base)
        head = (s.s > .93) & (s.cur == 5) | ((s.s < .06) & tis & (r == 3)); base = np.where(head, base * 2.6, base)
        out5 = (s.cur == 5) & (t > 9.2); base = np.where(out5, base * np.exp(-1.6 * (t - 9.2)), base)
        return base.astype(F)
