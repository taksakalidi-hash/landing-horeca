"""Original soundtrack, synthesised to the same cue points as the picture. python sound.py out.wav"""
import sys, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR, DUR = 44100, 14.4; N = int(SR * DUR); t = np.arange(N) / SR; r = np.random.default_rng(3); mix = np.zeros((N, 2)); wet = np.zeros((N, 2))
TAU = 2 * np.pi


def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], "band", fs=SR, output="sos"), x, axis=0)
def lp(x, f, o=2): return sosfilt(butter(o, f, "low", fs=SR, output="sos"), x, axis=0)
def env(t0, a, d, p=1.0): u = t - t0; return np.where(u < 0, 0, np.where(u < a, (u / a).clip(0) ** 1.5, np.exp(-(u - a).clip(0) / d))) ** p
def glide(f0, f1, t0, d): f = f1 + (f0 - f1) * np.exp(-(t - t0).clip(0) / d); return np.sin(TAU * np.cumsum(f) / SR)
def add(x, g, pan=0.0, rev=.35):
    s = x if x.ndim == 2 else np.stack([x * np.sqrt(.5 - pan / 2), x * np.sqrt(.5 + pan / 2)], 1) * 1.2
    mix[:] += s * g; wet[:] += s * g * rev
noise = lambda: r.normal(0, 1, (N, 2))
hit = lambda t0, g, f=46, d=.5: (add(glide(f * 3.2, f, t0, .045) * env(t0, .004, d), g, 0, .25), add(lp(noise(), 900) * env(t0, .002, .09)[:, None], g * .35))

# hum of the standing figure; whole number of cycles per loop so that the end meets the start
cyc = lambda f: round(f * DUR) / DUR
drone = sum(np.sin(TAU * cyc(f) * t + p) * a for f, a, p in [(55, .5, 0), (82.5, .3, 1), (110, .28, 2), (165, .13, .4), (220.4, .08, 0), (329.6, .05, 1)])
act = np.interp(t, [0, .4, .6, 2, 3.2, 5.1, 8.1, 8.25, 8.72, 9.05, 10.6, 12.1, 13, 14.4], [.55, .55, .9, .7, 1, 1.3, 1.5, 0, 0, 1.2, .7, .6, .6, .55])
add(drone * act * (1 + .12 * np.sin(TAU * cyc(5.6) * t)), .15, 0, .3)
# touch: stream tears the figure away
sw = noise(); a = bp(sw, 300, 1400); b = bp(sw, 1200, 5200); m = np.exp(-(t - .43).clip(0) / .5)[:, None]
add((b * m + a * (1 - m)) * env(.30, .16, .55)[:, None], .16); hit(.43, .55, 44, .5)
pn = np.sin(TAU * .62 * (t - .5)); w = bp(noise(), 160, 900) * (np.exp(-((t - 1.35) / .55) ** 2))[:, None]; add(w * np.stack([1 - .7 * pn, 1 + .7 * pn], 1), .16)
# sparks: glassy ticks, denser while the picture is busy
rate = np.interp(t[::441], [0, 2.0, 2.05, 3.2, 4.5, 5.1, 7.9, 8.15, 8.2, 9.05, 9.1, 10.3, 11, 12.1, 12.2, 13.4, 14.4], [0, 0, 26, 34, 26, 46, 60, 40, 0, 0, 70, 14, 5, 2, 30, 6, 0]) / 100
for k in np.where(r.random(len(rate)) < rate)[0]:
    n0 = k * 441 + r.integers(0, 441); L = int(SR * r.uniform(.03, .16)); L = min(L, N - n0)
    if L < 100: continue
    u = np.arange(L) / SR; f = r.choice([880, 1174.7, 1318.5, 1760, 2349, 2637, 3520]) * r.choice([1, 1, .5, 1.5]); p = r.uniform(-.8, .8)
    x = np.sin(TAU * f * u + 1.5 * np.sin(TAU * f * 2.76 * u) * np.exp(-u * 60)) * np.exp(-u / (L / SR / 5)) * r.uniform(.2, 1)
    s = np.stack([x * np.sqrt(.5 - p / 2), x * np.sqrt(.5 + p / 2)], 1); mix[n0:n0 + L] += s * .05; wet[n0:n0 + L] += s * .07
hit(2.05, .34, 58, .35); hit(3.2, .62, 41, .7); hit(4.5, .30, 62, .3); hit(5.1, .75, 38, .9); hit(6.4, .38, 52, .4); hit(7.1, .30, 60, .3)
# tissue: moving, grainy texture that swells and is cut dead
g = np.repeat(r.random(int(DUR * 38) + 2), SR // 38 + 1)[:N]; g = lp(g, 60)
tex = bp(noise(), 90, 700) * (.35 + g)[:, None] + bp(noise(), 900, 3200) * (.12 * g ** 2)[:, None]
sh = np.interp(t, [3.15, 3.3, 4.4, 5.1, 6, 8.0, 8.2, 8.23], [0, .7, .5, 1, .8, 1.5, 1.7, 0]); add(tex * sh[:, None], .17, 0, .2)
rise = np.sin(TAU * np.cumsum(np.interp(t, [6.6, 8.2], [70, 420])) / SR) * np.interp(t, [6.6, 8.18, 8.22], [0, 1, 0]) ** 2; add(rise, .10)
# silence, then bloom
add(bp(noise(), 400, 7000) * (np.interp(t, [8.70, 9.03, 9.05], [0, 1, 0]) ** 2.5)[:, None], .22)
hit(9.05, 1.05, 34, 1.15); add(bp(noise(), 60, 2600) * env(9.05, .004, .55)[:, None], .30); add(bp(noise(), 2500, 9000) * env(9.05, .004, .38)[:, None] * (.4 + g)[:, None], .13)
# cell: slow breathing chord
ch = sum(np.sin(TAU * f * t + 1.2 * np.sin(TAU * .7 * t + i)) * (1 + .5 * np.sin(TAU * (.8 + .23 * i) * t)) for i, f in enumerate([220, 329.6, 440, 554.4, 659.3])) / 5
add(ch * np.interp(t, [9.3, 10.1, 11.1, 11.5], [0, 1, .8, 0]), .11, 0, .9)
# drop falls, floor answers, figure returns
add(np.sin(TAU * np.cumsum(np.interp(t, [11.3, 11.7, 12.1], [520, 560, 110])) / SR) * np.interp(t, [11.25, 11.6, 12.08, 12.1], [0, .5, 1, 0]), .11)
hit(12.1, .85, 40, .9); add(bp(noise(), 700, 6000) * env(12.1, .006, .30)[:, None], .13)
home = sum(np.sin(TAU * f * t) * a for f, a in [(110, 1), (164.8, .7), (220, .6), (277.2, .5), (440, .2)]); add(home * np.interp(t, [12.1, 12.7, 13.3, 14.35], [0, 1, .8, 0]), .075, 0, .8)
# room: tail wraps round to the start, so the loop has no seam
L = int(SR * 2.6); ir = r.normal(0, 1, (L, 2)) * np.exp(-np.arange(L) / SR / .55)[:, None]; ir = lp(ir, 5200, 1); ir /= np.sqrt((ir ** 2).sum(0))
gate = np.interp(t, [8.2, 8.26, 8.69, 8.72], [1, .05, .05, 1])
for c in range(2):
    y = fftconvolve(wet[:, c], ir[:, c]); y[:len(y) - N] += y[N:]; mix[:, c] += y[:N] * .9 * gate
mix = np.tanh(mix * 1.5); mix *= .89 / np.abs(mix).max(); wavfile.write(sys.argv[1], SR, (mix * 32767).astype(np.int16)); print("rms", np.round([np.sqrt((mix[int(a*SR):int((a+.4)*SR)]**2).mean()) for a in (0, .5, 1.5, 3.3, 5.2, 7.7, 8.4, 9.1, 10.2, 11.7, 12.2, 13.9)], 3))
