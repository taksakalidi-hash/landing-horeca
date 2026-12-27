#!/usr/bin/env python3
"""Сценарий (.md) или клип (.mp4/.mov) -> готовый вертикальный рилс 1080x1920.

  python reel.py script.md          озвучка, сцены, субтитры, звук
  python reel.py clip.mp4           вырезка пауз, субтитры, звук
  python reel.py clip.mp4 --plan    только план монтажа (edit.json), без рендера
Повторный запуск клипа берёт правки из out/<имя>/edit.json.
"""
import argparse, asyncio, json, os, re, shutil, subprocess, sys, wave
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from pathlib import Path
import numpy as np

os.environ.setdefault("HF_HUB_DISABLE_XET", "1")  # обычная загрузка моделей проходит через большее число сетей

HERE = Path(__file__).resolve().parent
W, H, FPS, SR = 1080, 1920, 30, 48000
VIDEO = {".mp4", ".mov", ".mkv", ".webm", ".m4v"}
ENGINE = "piper"
X264 = ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", str(FPS)]


def die(msg):
    sys.exit(f"Ошибка: {msg}")


def step(msg):
    print(f"▸ {msg}", flush=True)


def ff(*args, cwd=None):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostdin", "-y", *map(str, args)],
                       capture_output=True, text=True, cwd=cwd)
    if r.returncode:
        die("ffmpeg:\n" + r.stderr[-1500:])
    return r.stderr


def probe(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(path)],
                       capture_output=True, text=True)
    if r.returncode:
        die(f"не читается файл {path}")
    return json.loads(r.stdout)


# ───────────── звук ─────────────

def load(path, af=None):
    """Любой звук -> моно float32 48 кГц."""
    cmd = ["ffmpeg", "-v", "error", "-nostdin", "-i", str(path), "-vn"]
    cmd += ["-af", af] if af else []
    r = subprocess.run(cmd + ["-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True)
    if r.returncode:
        die(f"не читается звук {path}: {r.stderr.decode()[-400:]}")
    return np.frombuffer(r.stdout, np.float32).copy()


def save(path, x):
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1), w.setsampwidth(2), w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())


def lowpass(x, hz):
    f = np.fft.rfft(x)
    return np.fft.irfft(f / (1 + (np.fft.rfftfreq(len(x), 1 / SR) / hz) ** 4), len(x))


def whoosh():
    n = int(.38 * SR)
    t = np.linspace(0, 1, n)
    noise = np.random.default_rng(7).standard_normal(n)
    x = lowpass(noise, 900) * (1 - t) + lowpass(noise, 3500) * t
    x *= np.sin(np.pi * t ** .7) ** 2
    return x / np.abs(x).max() * .30


def pop():
    t = np.arange(int(.09 * SR)) / SR
    return np.sin(2 * np.pi * (520 * t + 1800 * t ** 2)) * np.exp(-t * 55) * .30


def bed(dur):
    """Музыкальная подложка, синтезированная здесь же: никаких чужих прав."""
    n = int(dur * SR)
    out = np.zeros(n + SR)
    beat = 60 / 100
    chords = [(57, 60, 64, 67), (53, 57, 60, 64), (48, 55, 60, 64), (55, 59, 62, 66 + 1)]
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)

    def put(at, x):
        i = int(at * SR)
        if i < len(out):
            out[i:i + len(x)] += x[:len(out) - i]

    b = np.arange(int(beat * 4.2 * SR)) / SR
    k = np.arange(int(.3 * SR)) / SR
    p = np.arange(int(.5 * SR)) / SR
    env = np.minimum(1, b / .35) * np.minimum(1, (b[-1] - b) / .3)
    kick = np.sin(2 * np.pi * (48 * k + 5 * (1 - np.exp(-k * 30)))) * np.exp(-k * 13)
    for bar in range(int(dur / (beat * 4)) + 1):
        ch, t0 = chords[bar % 4], bar * beat * 4
        put(t0, sum(np.sin(2 * np.pi * hz(m) * b + d) + .25 * np.sin(4.01 * np.pi * hz(m) * b)
                    for d, m in enumerate(ch)) * env * .05)
        put(t0, np.sin(2 * np.pi * hz(ch[0] - 24) * b) * env * .12)
        for q in (0, 2):
            put(t0 + q * beat, kick * .32)
        for e in range(8):
            put(t0 + e * beat / 2, np.sin(2 * np.pi * hz(ch[(e * 3) % 4] + 12) * p) * np.exp(-p * 9) * .07)
    out = out[:n]
    fade = np.minimum(1, np.minimum(np.arange(n) / (.3 * SR), (n - np.arange(n)) / (.8 * SR)))
    return out * fade


def sound(work, voice, dur, fx, music):
    """Голос + подложка, которая приглушается под речь, + эффекты, -14 LUFS."""
    n = int(dur * SR)
    voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]
    sfx, sounds = np.zeros(n + SR), {"whoosh": (whoosh(), .19), "pop": (pop(), 0)}
    for at, kind in fx:
        x, lead = sounds[kind]
        i = max(0, int((at - lead) * SR))
        if i < n:
            sfx[i:i + len(x)] += x
    save(work / "voice.wav", voice)
    save(work / "sfx.wav", sfx[:n])
    if music == "off":
        save(work / "music.wav", np.zeros(n))
    elif music:
        m = load(music)
        m = np.tile(m, int(np.ceil(n / len(m))))[:n]
        rms = np.sqrt(np.mean(m ** 2)) or 1
        m *= .09 / rms * np.minimum(1, (n - np.arange(n)) / SR)
        save(work / "music.wav", m)
    else:
        save(work / "music.wav", bed(dur))
    mix = ("[0]loudnorm=I=-15:TP=-2,aresample=48000,asplit[v][k];"
           "[1]volume=0.55[m];[m][k]sidechaincompress=threshold=0.03:ratio=6:attack=15:release=350[d];"
           "[v][d][2]amix=3:normalize=0,")
    src = ["-i", "voice.wav", "-i", "music.wav", "-i", "sfx.wav"]
    log = ff(*src, "-filter_complex", mix + "loudnorm=I=-14:TP=-1.5:print_format=json", "-f", "null", "-", cwd=work)
    m = json.loads(log[log.rindex("{"):log.rindex("}") + 1])
    ff(*src, "-filter_complex", mix + "loudnorm=I=-14:TP=-1.5:linear=true:"
       f"measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
       f"measured_thresh={m['input_thresh']}:offset={m['target_offset']},aresample=48000",
       "-ac", 2, "-t", dur, "mix.wav", cwd=work)


# ───────────── субтитры ─────────────

def chunks(words, max_words=3, max_chars=17):
    out, cur = [], []
    for w in words:
        if cur and (len(cur) >= max_words or w["start"] - cur[-1]["end"] > .45 or w.get("br")
                    or len(" ".join(x["w"] for x in cur + [w])) > max_chars
                    or re.search(r"[.!?…:]$", cur[-1]["w"])):
            out.append(cur)
            cur = []
        cur.append(w)
    out += [cur] if cur else []
    # предлог или союз в конце строки переносим к следующему слову
    for a, b in zip(out, out[1:]):
        if (len(a) > 1 and re.fullmatch(r"\w{1,3}", a[-1]["w"]) and not b[0].get("br")
                and b[0]["start"] - a[-1]["end"] < .45
                and len(" ".join(x["w"] for x in [a[-1]] + b)) <= max_chars + 4):
            b.insert(0, a.pop())
    return out


def ass(path, words, dur, y, hook=None):
    ts = lambda t: f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{int(t % 60):02d}.{min(99, int(t * 100 % 100)):02d}"
    esc = lambda s: s.replace("\\", "").replace("{", "(").replace("}", ")")
    lines = ["[Script Info]", "ScriptType: v4.00+", f"PlayResX: {W}", f"PlayResY: {H}", "WrapStyle: 0",
             "ScaledBorderAndShadow: yes", "", "[V4+ Styles]",
             "Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,"
             "Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,"
             "MarginV,Encoding",
             "Style: Cap,Inter ExtraBold,82,&H00FFFFFF,&H00FFFFFF,&H001C240F,&H00000000,0,0,0,0,100,100,-1,0,1,8,0,5,"
             "90,90,0,1",
             "Style: Light,Inter ExtraBold,82,&H00262A2B,&H00262A2B,&H00D6E6ED,&H00000000,0,0,0,0,100,100,-1,0,1,0,0,5,"
             "90,90,0,1",
             "Style: Hook,Inter ExtraBold,70,&H001C240F,&H001C240F,&H00E4F1F6,&H00E4F1F6,0,0,0,0,100,100,-1,0,3,22,0,"
             "8,120,120,300,1",
             "", "[Events]", "Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text"]
    if hook:
        lines.append(f"Dialogue: 1,{ts(0)},{ts(min(3, dur))},Hook,,0,0,0,,{{\\fad(0,150)}}{esc(hook)}")
    groups = chunks(words)
    for g, grp in enumerate(groups):
        style, on, off = ("Light", "1A648F", "262A2B") if grp[0].get("light") else ("Cap", "4DB9F2", "FFFFFF")
        nxt = groups[g + 1][0]["start"] if g + 1 < len(groups) else dur
        for i, w in enumerate(grp):
            a = w["start"]
            b = grp[i + 1]["start"] if i + 1 < len(grp) else min(nxt, w["end"] + .35)
            if b - a < .01:
                continue
            txt = " ".join(f"{{\\c&H{on}&}}{esc(x['w'])}{{\\c&H{off}&}}" if j == i else esc(x["w"])
                           for j, x in enumerate(grp))
            intro = "\\fscx88\\fscy88\\t(0,90,\\fscx100\\fscy100)" if i == 0 else ""
            lines.append(f"Dialogue: 0,{ts(a)},{ts(min(b, dur))},{style},,0,0,0,,{{\\pos({W // 2},{y}){intro}}}{txt}")
    path.write_text("\n".join(lines) + "\n", "utf-8")


# ───────────── режим «сценарий» ─────────────

def parse(path):
    text = path.read_text("utf-8")
    meta = {}
    m = re.match(r"---\n(.*?)\n---\n", text, re.S)
    if m:
        meta = {k.strip(): v.strip() for k, v in (l.split(":", 1) for l in m[1].splitlines() if ":" in l)}
        text = text[m.end():]
    scenes = []
    for block in re.split(r"^## ", text, flags=re.M)[1:]:
        head, *rest = block.splitlines()
        s = dict(title=head.strip(), items=[], chat=[], image=None, say=[])
        for l in map(str.strip, rest):
            if img := re.match(r"!\[.*?\]\((.+?)\)", l):
                p = (path.parent / img[1]).resolve()
                if not p.is_file():
                    die(f"нет картинки {p}")
                s["image"] = p.as_uri()
            elif l.startswith("- "):
                s["items"].append(l[2:])
            elif l.startswith(">>"):
                s["chat"].append({"me": True, "text": l[2:].strip()})
            elif l.startswith(">"):
                s["chat"].append({"me": False, "text": l[1:].strip()})
            elif l:
                s["say"].append(l)
        s["say"] = " ".join(s["say"])
        if not s["say"]:
            die(f"в сцене «{head}» нет текста для озвучки")
        scenes.append(s)
    if not scenes:
        die("в сценарии нет сцен: каждая начинается со строки «## Заголовок»")
    return meta, scenes


def tokens(say):
    """«{1 990 CZK|тысяча девятьсот}» — слева то, что на экране, справа то, что произносится."""
    out = []
    for m in re.finditer(r"\{([^|{}]+)\|([^{}]+)\}(\S*)|(\S+)", say):
        out.append((m[1] + m[3], m[2] + m[3]) if m[1] else (m[4], m[4]))
    # одиночное тире — часть предыдущего слова, а не отдельный субтитр
    res = []
    for shown, said in out:
        if res and not re.search(r"\w", shown):
            res[-1] = (res[-1][0] + " " + shown, res[-1][1] + " " + said)
        else:
            res.append((shown, said))
    return res


def piper_model(meta):
    voice, models = meta.get("voice", "ru_RU-dmitri-medium"), HERE / "models"
    models.mkdir(exist_ok=True)
    if not (models / f"{voice}.onnx").exists():
        subprocess.run([sys.executable, "-m", "piper.download_voices", voice, "--data-dir", str(models)], check=True)
    return voice, models


def speak(text, meta, base):
    """-> (сэмплы, [(текст, начало, конец)])"""
    engine = meta.get("engine", ENGINE)
    if engine == "edge":
        import edge_tts

        async def go():
            marks, audio = [], b""
            c = edge_tts.Communicate(text, meta.get("voice", "ru-RU-DmitryNeural"), rate=meta.get("rate", "+12%"),
                                     boundary="WordBoundary", proxy=os.environ.get("HTTPS_PROXY"))
            async for ev in c.stream():
                if ev["type"] == "audio":
                    audio += ev["data"]
                elif ev["type"] == "WordBoundary":
                    a = ev["offset"] / 1e7
                    marks.append((ev["text"], a, a + ev["duration"] / 1e7))
            return marks, audio
        for attempt in range(3):
            try:
                marks, audio = asyncio.run(go())
                break
            except Exception as e:
                if attempt == 2:
                    die(f"озвучка Edge недоступна ({e}). Для офлайн-голоса поставьте в сценарии «engine: piper»")
        base.with_suffix(".mp3").write_bytes(audio)
        x = load(base.with_suffix(".mp3"))
        if marks:
            return x[:int((marks[-1][2] + .12) * SR)], marks
    elif engine == "piper":
        # каждая фраза отдельно: её границы известны точно, субтитры не уплывают на паузах
        from piper import PiperVoice, SynthesisConfig
        voice, models = piper_model(meta)
        tts = PiperVoice.load(models / f"{voice}.onnx")
        cfg = SynthesisConfig(length_scale=float(meta.get("length", "1.0")))
        parts, marks, t = [], [], .05
        parts.append(np.zeros(int(t * SR), np.float32))
        for phrase in re.findall(r"\S.*?(?:[.!?…]+(?=\s|$)|$)", text):
            raw = np.concatenate([c.audio_float_array for c in tts.synthesize(phrase, cfg)])
            rate = tts.config.sample_rate
            n = round(len(raw) * SR / rate)
            y = np.interp(np.arange(n) * rate / SR, np.arange(len(raw)), raw).astype(np.float32)
            loud = np.flatnonzero(np.abs(y) > .01)
            if not len(loud):
                continue
            y = y[max(0, loud[0] - SR // 50):loud[-1] + SR // 14]
            marks.append((phrase, t + .02, t + len(y) / SR - .07))
            rest = np.zeros(int(.22 * SR), np.float32)
            parts += [y, rest]
            t += (len(y) + len(rest)) / SR
        if not marks:
            die("озвучка получилась пустой")
        return np.concatenate(parts[:-1]), marks
    elif engine == "files":  # готовая озвучка: out/<имя>/voice/0.mp3, 1.mp3…
        found = sorted((base.parent / "voice").glob(f"{base.name}.*"))
        if not found:
            die(f"нет файла озвучки {base.parent / 'voice' / base.name}.mp3")
        x = load(found[0])
    else:
        die(f"неизвестный engine: {engine}")
    loud = np.flatnonzero(np.abs(x) > .01)
    if not len(loud):
        die("озвучка получилась пустой")
    return x, [(text, loud[0] / SR, loud[-1] / SR)]


def align(toks, marks):
    """Время каждого слова по позиции букв: не ломается, если движок бьёт слова иначе."""
    n = lambda s: max(1, len(re.sub(r"\W", "", s)))
    xs, ys, c = [], [], 0
    for t, a, b in marks:
        xs += [c, c + n(t) - 1e-6]
        ys += [a, b]
        c += n(t)
    k = c / sum(n(said) for _, said in toks)
    out, p = [], 0
    for shown, said in toks:
        q = p + n(said)
        out.append(dict(w=shown, start=float(np.interp(p * k, xs, ys)), end=float(np.interp(q * k - 1e-3, xs, ys))))
        p = q
    return out


def appear(texts, words, start, end):
    """Пункт списка появляется, когда его первое значимое слово звучит; иначе — равномерно."""
    out, last = [], start + .3
    stem = lambda s: re.sub(r"\W", "", s.lower())[:5]
    for i, t in enumerate(texts):
        keys = [stem(w) for w in t.split() if len(stem(w)) >= 4]
        hit = next((w["start"] for w in words if w["start"] > last - .05 and keys and stem(w["w"]) == keys[0]), None)
        at = hit if hit is not None else max(last, start + (end - start) * (i + .4) / (len(texts) + .6))
        out.append(round(at, 3))
        last = at + .3
    return out


def shoot(job):
    from playwright.sync_api import sync_playwright
    data, frames, a, b = job
    with sync_playwright() as p:
        exe = "/opt/pw-browsers/chromium"
        br = p.chromium.launch(**({"executable_path": exe} if Path(exe).exists() else {}))
        pg = br.new_page(viewport={"width": W, "height": H})
        pg.goto((HERE / "scene.html").as_uri())
        pg.evaluate("d => setup(d)", data)
        for f in range(a, b):
            pg.evaluate("t => seek(t)", f / FPS)
            pg.screenshot(path=f"{frames}/{f:05d}.jpg", type="jpeg", quality=95)
        br.close()


def from_script(path, work, args):
    meta, scenes = parse(path)
    step(f"сценарий: {len(scenes)} сцен, озвучка")
    voice, words, fx, t = [], [], [], 0.0
    split = [tokens(s["say"]) for s in scenes]
    if meta.get("engine", ENGINE) == "piper":
        piper_model(meta)  # скачать один раз, до параллельного запуска
    with ThreadPoolExecutor(3) as ex:
        spoken = list(ex.map(lambda i: speak(" ".join(b for _, b in split[i]), meta, work / str(i)), range(len(scenes))))
    for i, s in enumerate(scenes):
        toks, (x, marks) = split[i], spoken[i]
        gap = .9 if i == len(scenes) - 1 else .22
        dur = np.ceil((len(x) / SR + gap) * FPS) / FPS
        ws = align(toks, marks)
        for w in ws:
            w["start"] += t
            w["end"] += t
            w["light"] = bool(i % 2) and not s["image"]  # как в scene.html
        ws[0]["br"] = True
        s.update(start=t, end=t + dur)
        rows = s["items"] or [c["text"] for c in s["chat"]]
        s["at"] = appear(rows, ws, t, t + dur)
        fx += [(a, "pop") for a in s["at"]] + ([(t, "whoosh")] if i else [])
        voice.append(np.pad(x, (0, round(dur * SR) - len(x))))
        words += ws
        t += dur
    if t > 90:
        print(f"  внимание: {t:.0f} с — для рилса длинно")
    (work / "timeline.json").write_text(json.dumps(dict(scenes=scenes, words=words), ensure_ascii=False, indent=1), "utf-8")
    step(f"сцены: {t:.1f} с, {round(t * FPS)} кадров")
    frames = work / "frames"
    shutil.rmtree(frames, ignore_errors=True)
    frames.mkdir()
    total, n = round(t * FPS), min(4, os.cpu_count() or 1)
    cut = [total * i // n for i in range(n + 1)]
    data = dict(scenes=scenes, handle=meta.get("handle", ""))
    with ProcessPoolExecutor(n) as ex:
        list(ex.map(shoot, [(data, str(frames), cut[i], cut[i + 1]) for i in range(n)]))
    ff("-framerate", FPS, "-i", frames / "%05d.jpg", *X264, "-crf", 12, "-preset", "veryfast", work / "picture.mp4")
    shutil.rmtree(frames)
    ass(work / "captions.ass", words, t, y=1400)
    return np.concatenate(voice), t, fx, meta.get("music")


# ───────────── режим «клип» ─────────────

def transcribe(path, model, lang):
    from faster_whisper import WhisperModel
    m = WhisperModel(model, device="cpu", compute_type="int8", download_root=str(HERE / "models"))
    raw = subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", str(path), "-vn", "-ac", "1", "-ar", "16000",
                          "-f", "f32le", "-"], capture_output=True, check=True).stdout
    segs, info = m.transcribe(np.frombuffer(raw, np.float32), language=lang, word_timestamps=True, vad_filter=True)
    words = [dict(w=w.word.strip(), start=round(w.start, 3), end=round(w.end, 3))
             for s in segs for w in s.words if w.word.strip()]
    if not words:
        die("в клипе не нашлось речи")
    return words, info.language


FILLER = re.compile(r"^(э+|эм+|мм+|м-м+|а-а+|э-э+|uh+|um+|hmm+|ehm*)$", re.I)


def tighten(x, words, total, gap):
    """Куски, которые остаются. Граница — по словам, уточнённая по реальной громкости."""
    hop = SR // 100
    rms = np.sqrt(np.array([np.mean(x[i:i + hop] ** 2) for i in range(0, len(x) - hop, hop)]) + 1e-12)
    speech, floor = np.percentile(rms, 90), np.percentile(rms, 10)
    loud = rms > max(speech * .06, min(floor * 2.5, speech * .3))
    keep = []
    for w in words:
        if w.get("cut"):
            continue
        a, b = w["start"], w["end"]
        # Whisper растягивает слово на соседнюю тишину — поджимаем к звуку
        idx = np.flatnonzero(loud[int(a * 100):int(b * 100) + 1])
        if len(idx):
            a, b = a + idx[0] / 100, min(b, a + (idx[-1] + 1) / 100)
        a, b = max(0, a - .07), min(total, b + .12)
        if keep and a - keep[-1][1] <= max(0, gap - .19):
            keep[-1][1] = max(b, keep[-1][1])
        else:
            keep.append([a, b])
    # слово, помеченное cut, не должно вернуться через запас соседнего куска
    for w in words:
        if w.get("cut"):
            nxt = []
            for a, b in keep:
                l, r = max(a, w["start"]), min(b, w["end"])
                nxt += [[a, b]] if r - l <= 0 else [p for p in ([a, l], [r, b]) if p[1] - p[0] > .1]
            keep = nxt
    return [[round(a, 3), round(b, 3)] for a, b in keep]


def from_clip(path, work, args):
    info = probe(path)
    if not {"video", "audio"} <= {s["codec_type"] for s in info["streams"]}:
        die("в клипе нужны и видео, и звук")
    total = float(info["format"]["duration"])
    plan = work / "edit.json"
    x = load(path, "highpass=f=80")
    if plan.exists() and not args.fresh:
        step(f"план монтажа взят из {plan}")
        edit = json.loads(plan.read_text("utf-8"))
    else:
        step(f"распознавание речи ({args.model})")
        words, lang = transcribe(path, args.model, args.lang)
        for w in words:
            if FILLER.match(re.sub(r"[^\w-]", "", w["w"])):
                w["cut"] = True
        edit = dict(hook=args.hook, focus=args.focus, gap=args.gap, language=lang, words=words)
    for k in ("hook", "focus", "gap"):
        if getattr(args, k) is not None:
            edit[k] = getattr(args, k)
    focus = .5 if edit.get("focus") is None else float(edit["focus"])
    gap = .35 if edit.get("gap") is None else float(edit["gap"])
    # слова — по одному в строке, чтобы план было удобно править
    body = ",\n".join("  " + json.dumps(w, ensure_ascii=False) for w in edit["words"])
    head = json.dumps({k: v for k, v in edit.items() if k != "words"}, ensure_ascii=False)
    plan.write_text(f'{head[:-1]}, "words": [\n{body}\n]}}\n', "utf-8")
    keep = tighten(x, edit["words"], total, gap)
    if not keep:
        die("после правок в плане ничего не осталось")
    segs, words, t = [], [], 0.0
    for i, (a, b) in enumerate(keep):
        n = max(1, round((b - a) * FPS))
        segs.append((i, a, n))
        for w in edit["words"]:
            mid = (w["start"] + w["end"]) / 2
            if not w.get("cut") and a <= mid < b:
                words.append(dict(w=w["w"], start=t + max(0, w["start"] - a), end=t + min(n / FPS, w["end"] - a)))
        t += n / FPS
    step(f"нарезка: {total:.1f} с → {t:.1f} с, кусков: {len(segs)}")
    if args.plan:
        print(" ".join(w["w"] for w in edit["words"] if not w.get("cut")))
        print(f"План: {plan}\nПометьте лишние слова \"cut\": true и запустите без --plan")
        sys.exit()
    parts = work / "parts"
    shutil.rmtree(parts, ignore_errors=True)
    parts.mkdir()

    def cut(seg):
        i, a, n = seg
        z = 1.1 if i % 2 else 1.0  # чередование крупности прячет склейку
        w, h = int(W * z) // 2 * 2, int(H * z) // 2 * 2
        ff("-ss", f"{a:.3f}", "-i", path, "-an", "-frames:v", n, "-vf",
           f"fps={FPS},scale={w}:{h}:force_original_aspect_ratio=increase,"
           f"crop={W}:{H}:(iw-ow)*{focus}:(ih-oh)*0.4,setsar=1,tpad=stop_mode=clone:stop=-1",
           *X264, "-crf", 14, "-preset", "veryfast", "-threads", 2, parts / f"{i:04d}.mp4")
    with ThreadPoolExecutor(max(1, (os.cpu_count() or 2) // 2)) as ex:
        list(ex.map(cut, segs))
    (parts / "list.txt").write_text("".join(f"file '{i:04d}.mp4'\n" for i, _, _ in segs))
    ff("-f", "concat", "-i", parts / "list.txt", "-c", "copy", work / "picture.mp4")
    shutil.rmtree(parts)
    voice = []
    ramp = np.linspace(0, 1, int(.008 * SR), dtype=np.float32)
    for _, a, n in segs:
        i, m = round(a * SR), n * SR // FPS
        y = np.pad(x[i:i + m], (0, max(0, m - len(x[i:i + m])))).copy()
        y[:len(ramp)] *= ramp
        y[-len(ramp):] *= ramp[::-1]
        voice.append(y)
    ass(work / "captions.ass", words, t, y=1380, hook=edit.get("hook"))
    return np.concatenate(voice), t, [], None


# ───────────── проверка ─────────────

def check(path, dur, work):
    p = probe(path)
    v = next(s for s in p["streams"] if s["codec_type"] == "video")
    log = ff("-i", path, "-vf", "blackdetect=d=0.2:pic_th=0.98", "-af", "ebur128=peak=true", "-f", "null", "-")
    lufs = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", log)[-1])
    peak = float(re.findall(r"Peak:\s+(-?[\d.]+|-inf) dBFS", log)[-1])
    tests = [
        ("размер 1080x1920", (v["width"], v["height"]) == (W, H), f"{v['width']}x{v['height']}"),
        ("длина картинки и звука", abs(float(p["format"]["duration"]) - dur) < .15, f"{float(p['format']['duration']):.2f} с"),
        ("громкость около -14 LUFS", -16 <= lufs <= -12.5, f"{lufs} LUFS"),
        ("нет перегруза", peak <= -.5, f"{peak} dBFS"),
        ("нет чёрных кадров", "black_start" not in log, ""),
    ]
    for name, ok, val in tests:
        print(f"  {'✓' if ok else '✗'} {name} {val}")
    ff("-i", path, "-vf", f"fps=15/{dur:.3f},scale=270:-1,tile=5x3:padding=8", "-frames:v", 1, work / "sheet.jpg")
    return all(ok for _, ok, _ in tests)


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("source", type=Path)
    a.add_argument("--music", help="свой трек или off (по умолчанию — встроенная подложка)")
    a.add_argument("--hook", help="клип: плашка с текстом на первые 3 секунды")
    a.add_argument("--focus", type=float, help="клип: где человек по горизонтали, 0 слева … 1 справа")
    a.add_argument("--gap", type=float, help="клип: паузы длиннее этого вырезаются, секунды (0.35)")
    a.add_argument("--lang", help="клип: язык речи, например ru или cs (иначе определяется сам)")
    a.add_argument("--model", default="small", help="клип: модель Whisper: base, small, medium, large-v3")
    a.add_argument("--plan", action="store_true", help="клип: остановиться после плана монтажа")
    a.add_argument("--fresh", action="store_true", help="клип: забыть edit.json и распознать заново")
    args = a.parse_args()
    src = args.source.resolve()
    if not src.is_file():
        die(f"нет файла {src}")
    work = HERE / "out" / src.stem
    work.mkdir(parents=True, exist_ok=True)
    if src.suffix.lower() in VIDEO:
        voice, dur, fx, music = from_clip(src, work, args)
    elif src.suffix.lower() in {".md", ".txt"}:
        voice, dur, fx, music = from_script(src, work, args)
    else:
        die("нужен сценарий .md или видео .mp4/.mov")
    music = args.music or music
    if music and music != "off":
        music = next((p for p in (Path(music), src.parent / music) if p.is_file()), None) or die(f"нет трека {music}")
    step("звук")
    sound(work, voice, dur, fx, music)
    step("субтитры и сборка")
    fonts = work / "fonts"
    shutil.copytree(HERE / "assets/fonts", fonts, dirs_exist_ok=True)
    ff("-i", "picture.mp4", "-i", "mix.wav", "-vf", "ass=captions.ass:fontsdir=fonts", *X264, "-crf", 19,
       "-preset", "medium", "-c:a", "aac", "-b:a", "192k", "-t", dur, "-movflags", "+faststart", "reel.mp4", cwd=work)
    shutil.rmtree(fonts)
    step("проверка")
    ok = check(work / "reel.mp4", dur, work)
    print(f"Готово: {work / 'reel.mp4'}\nРаскадровка: {work / 'sheet.jpg'}")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
