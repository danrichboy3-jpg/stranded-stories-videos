"""Procedural sound effects + mixer.
usage: python3 sfx.py cues.json timing.json narration_dir out.wav [only_scene]
cues.json: {"beds": [{"scene":1,"sound":"waves","gain":0.3}], "cues": [{"scene":1,"t":0.2,"sound":"pop","gain":0.5}]}
optional "signature": 0.55 -> also plays the signature sting 0.15 s after every caption that says "Rule number" / "Rule #"
(where the RULE #N card appears). Cue it by hand ({"sound":"signature"}) on each appearance of the mystery.
"""
import json, re, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
SR = 48000
rng = np.random.default_rng(1)

def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def env(n, a, d): e = np.ones(n); A = int(a * SR); D = int(d * SR); e[:A] = np.linspace(0, 1, A) if A else 1; e[-D:] *= np.linspace(1, 0, D) if D else 1; return e
def norm(x, p=0.9): m = np.max(np.abs(x)) or 1; return x / m * p
def t_(d): return np.arange(int(d * SR)) / SR

# ---- beds (any length) ----
def waves(d):
    n = rng.standard_normal(int(d * SR)); x = lp(n, 700); tt = t_(d)
    sw = 0.55 + 0.45 * np.sin(2 * np.pi * tt / 6.5) ** 2 * (0.7 + 0.3 * np.sin(2 * np.pi * tt / 17))
    return norm(x * sw + 0.25 * hp(lp(n, 3000), 1500) * sw ** 3, 0.6)
def wind(d):
    n = rng.standard_normal(int(d * SR)); tt = t_(d)
    x = bp(n, 250, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * tt / 3.1) * np.sin(2 * np.pi * tt / 7.3))
    return norm(x + 0.6 * lp(n, 300), 0.6)
def rain(d): n = rng.standard_normal(int(d * SR)); return norm(hp(lp(n, 6000), 1200) + 0.3 * lp(n, 400), 0.5)
def crickets(d):
    tt = t_(d); c = np.sin(2 * np.pi * 4300 * tt) * (np.sin(2 * np.pi * 28 * tt) > 0.3) * (np.sin(2 * np.pi * 0.9 * tt) > 0)
    c2 = np.sin(2 * np.pi * 3900 * tt) * (np.sin(2 * np.pi * 31 * tt + 1) > 0.4) * (np.sin(2 * np.pi * 0.7 * tt + 2) > 0.2)
    return norm(c * 0.5 + c2 * 0.35, 0.25)
def gulls(d):
    x = np.zeros(int(d * SR))
    for s in np.arange(0.7, d - 1, 3.3):
        for k in range(2):
            tt = t_(0.35); f = 1300 + 500 * np.sin(np.pi * tt / 0.35)
            cry = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), 0.03, 0.15)
            i = int((s + k * 0.45) * SR); x[i:i + len(cry)] += cry[:len(x) - i]
    return norm(x, 0.25)
def music_tense(d): return pad(d, [55, 82.4, 110, 130.8], 0.5)
def music_calm(d): return pad(d, [65.4, 98, 130.8, 164.8, 196], 0.4)
def music_hope(d):
    tt = t_(d); base = pad(d, [87.3, 130.8, 174.6, 220, 261.6], 0.45)
    notes = [523.3, 659.3, 784, 659.3, 698.5, 880, 784, 659.3]; x = np.zeros_like(tt)
    for i, s in enumerate(np.arange(0, d - 0.6, 0.5)):
        f = notes[i % len(notes)]; seg = t_(0.6); tone = (np.sin(2 * np.pi * f * seg) + 0.3 * np.sin(4 * np.pi * f * seg)) * np.exp(-seg * 5)
        j = int(s * SR); x[j:j + len(tone)] += tone[:len(x) - j]
    return norm(base + 0.35 * x, 0.6)
def pad(d, freqs, p):
    tt = t_(d); x = sum(np.sin(2 * np.pi * f * tt + i) * (1 + 0.2 * np.sin(2 * np.pi * 0.11 * (i + 1) * tt)) + 0.2 * np.sin(2 * np.pi * f * 2.003 * tt) for i, f in enumerate(freqs))
    return norm(lp(x, 1500), p)
def drone(d): tt = t_(d); return norm(lp(np.sin(2 * np.pi * 41 * tt) + 0.6 * np.sin(2 * np.pi * 61.7 * tt) + 0.3 * rng.standard_normal(len(tt)), 300), 0.6)

# ---- one-shots ----
def pop():
    tt = t_(0.18); f = 500 + 900 * tt / 0.18; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 22)
def ding():
    tt = t_(1.2); return (np.sin(2 * np.pi * 1318 * tt) + 0.5 * np.sin(2 * np.pi * 1976 * tt)) * np.exp(-tt * 4) * 0.7
def sting():
    tt = t_(2.5); x = sum(np.sin(2 * np.pi * f * tt) for f in [110, 116.5, 164.8, 233]) + 0.5 * rng.standard_normal(len(tt)) * np.exp(-tt * 8)
    return norm(lp(x, 2500) * env(len(tt), 0.01, 1.8), 0.8)
def whoosh():
    tt = t_(0.7); n = rng.standard_normal(len(tt)); return norm(bp(n, 300, 2500) * np.sin(np.pi * tt / 0.7) ** 2, 0.6)
def thunder():
    tt = t_(4.0); n = rng.standard_normal(len(tt)); crack = hp(n, 800) * np.exp(-tt * 25)
    rumble = lp(n, 120, 4) * (np.exp(-tt * 0.9)) * (1 + 0.5 * np.sin(2 * np.pi * 3 * tt))
    return norm(crack * 0.5 + rumble * 3, 0.95)
def splash():
    tt = t_(1.5); n = rng.standard_normal(len(tt)); return norm(lp(n, 2500) * env(len(tt), 0.01, 1.3) * np.exp(-tt * 2) + lp(n, 200) * np.exp(-tt * 4), 0.8)
def bigwave():
    tt = t_(3.0); n = rng.standard_normal(len(tt)); return norm(lp(n, 900) * np.sin(np.pi * tt / 3.0) ** 1.5 + 0.5 * lp(n, 150) * np.sin(np.pi * tt / 3) , 0.9)
def creak():
    tt = t_(1.2); f = 120 + 40 * np.sin(2 * np.pi * 1.5 * tt); saw = ((np.cumsum(f) / SR) % 1) * 2 - 1
    return norm(bp(saw, 200, 1500) * np.sin(np.pi * tt / 1.2) * (1 + 0.5 * np.sin(2 * np.pi * 17 * tt)), 0.4)
def dig():
    x = np.zeros(int(0.5 * SR)); n = rng.standard_normal(len(x)); return norm(bp(n, 400, 3000) * np.exp(-t_(0.5) * 12), 0.5)
def thunk():
    tt = t_(0.3); return norm(np.sin(2 * np.pi * 140 * tt) * np.exp(-tt * 20) + 0.3 * rng.standard_normal(len(tt)) * np.exp(-tt * 40), 0.6)
def hammer():
    tt = t_(0.25); return norm(np.sin(2 * np.pi * 900 * tt) * np.exp(-tt * 40) + np.sin(2 * np.pi * 180 * tt) * np.exp(-tt * 25), 0.6)
def drip():
    tt = t_(0.3); f = 900 + 1400 * tt / 0.3; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 18) * 0.6
def fire(d=3.0):
    x = lp(rng.standard_normal(int(d * SR)), 500) * 0.3
    for s in rng.uniform(0, d - 0.05, int(d * 25)): i = int(s * SR); x[i:i + 60] += rng.standard_normal(60) * rng.uniform(0.3, 1)
    return norm(x, 0.4)
def cheer():
    tt = t_(0.6); f = 300 + 250 * np.sin(np.pi * tt / 0.6); return norm(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * env(len(tt), 0.02, 0.3), 0.25)
def horn():
    tt = t_(2.5); x = sum(((np.cumsum(np.full(len(tt), f)) / SR) % 1 * 2 - 1) for f in [98, 147]); return norm(lp(x, 800) * env(len(tt), 0.15, 0.6), 0.8)
def tick():
    tt = t_(0.06); return np.sin(2 * np.pi * 2500 * tt) * np.exp(-tt * 120) * 0.5
def eerie():
    tt = t_(4.0); return norm(lp(np.sin(2 * np.pi * 73.4 * tt) + np.sin(2 * np.pi * 77.8 * tt) + 0.5 * np.sin(2 * np.pi * 146.8 * tt * (1 + 0.003 * np.sin(tt))), 600) * env(len(tt), 0.5, 2.0), 0.7)
def rope():
    tt = t_(0.5); n = rng.standard_normal(len(tt)); return norm(bp(n, 1500, 5000) * np.sin(np.pi * tt / 0.5), 0.35)

def signature():
    # Stranded Stories signature sting (original, Analyst request #2): a short noise rise into a low hit,
    # then three bell notes D5 - A5 - G#5 (the last one a tritone above D: "something is wrong"), with a faint echo.
    # About 1.4 s; mid-range bells so it reads on phone speakers. Same sound every time: no randomness.
    g = np.random.default_rng(7); tt = t_(1.6); x = np.zeros(len(tt)); H = 0.22
    n = g.standard_normal(int(H * SR)); rise = bp(n, 800, 5000) * np.linspace(0, 1, len(n)) ** 2 * env(len(n), 0, 0.03) * 0.35
    x[:len(rise)] += rise
    h = t_(0.6); hit = np.sin(2 * np.pi * (55 + 40 * np.exp(-h * 30)) * h) * np.exp(-h * 7) * env(len(h), 0.004, 0) * 1.1
    i = int(H * SR); x[i:i + len(hit)] += hit
    for k, (f, a) in enumerate([(587.3, 0.8), (880.0, 0.7), (830.6, 0.9)]):
        b = t_(1.6 - H - k * 0.16 - 0.01)
        bell = np.sin(2 * np.pi * f * b + 2.2 * np.exp(-b * 6) * np.sin(2 * np.pi * f * 1.4 * b)) * np.exp(-b * (5 if k < 2 else 2.6)) * env(len(b), 0.004, 0.05) * a
        j = int((H + k * 0.16) * SR); x[j:j + len(bell)] += bell[:len(x) - j]
    e = int(0.19 * SR); x[e:] += 0.25 * x[:-e].copy()
    return norm(x * env(len(x), 0.0, 0.25), 0.85)

BEDS = dict(waves=waves, wind=wind, rain=rain, crickets=crickets, gulls=gulls, music_tense=music_tense, music_calm=music_calm, music_hope=music_hope, drone=drone, fire=fire)
SHOTS = dict(pop=pop, ding=ding, sting=sting, whoosh=whoosh, thunder=thunder, splash=splash, bigwave=bigwave, creak=creak, dig=dig, thunk=thunk,
             hammer=hammer, drip=drip, cheer=cheer, horn=horn, tick=tick, eerie=eerie, rope=rope, signature=signature)

def main():
    cues, timing, ndir, out = sys.argv[1:5]; only = int(sys.argv[5]) if len(sys.argv) > 5 else None
    cues = json.load(open(cues)); timing = json.load(open(timing))
    t0 = {}; acc = 0
    for s in timing: t0[s["id"]] = acc; acc += s["duration"]
    scenes = [s for s in timing if only is None or s["id"] == only]
    base = t0[scenes[0]["id"]]; total = sum(s["duration"] for s in scenes)
    mix = np.zeros(int(total * SR) + SR); voice = np.zeros_like(mix)
    for s in scenes:
        v, sr = sf.read(f"{ndir}/scene{s['id']:02d}.wav"); v = resample_poly(v, SR, sr); i = int((t0[s['id']] - base) * SR); voice[i:i + len(v)] += v[:len(voice) - i]
    for b in cues.get("beds", []):
        if b["scene"] not in [s["id"] for s in scenes]: continue
        d = next(s["duration"] for s in timing if s["id"] == b["scene"]); st = b.get("start", 0); en = b.get("end", d)
        x = BEDS[b["sound"]](en - st) * b.get("gain", 0.3) * env(int((en - st) * SR), b.get("fadein", 0.6), b.get("fadeout", 0.6))
        i = int((t0[b["scene"]] - base + st) * SR); mix[i:i + len(x)] += x[:len(mix) - i]
    if cues.get("signature"):  # opt-in signature sting on every "Rule number N" line
        for s in timing:
            for cap in s.get("captions", []):
                if re.search(r"\brule (number|#)", cap["text"], re.I):
                    cues.setdefault("cues", []).append(dict(scene=s["id"], t=cap["start"] + 0.15, sound="signature", gain=float(cues["signature"])))
    for c in cues.get("cues", []):
        if c["scene"] not in [s["id"] for s in scenes]: continue
        x = SHOTS[c["sound"]]() * c.get("gain", 0.5); i = int((t0[c["scene"]] - base + c["t"]) * SR); mix[i:i + len(x)] += x[:len(mix) - i]
    # duck sfx under voice
    venv = np.convolve(np.abs(voice), np.ones(4800) / 4800, mode='same'); duck = 1 - 0.45 * np.clip(venv / 0.05, 0, 1)
    final = voice * 1.0 + mix * duck
    final = np.tanh(final * 1.1) * 0.92
    sf.write(out, np.stack([final, final], 1).astype(np.float32), SR)
    print("wrote", out, round(len(final) / SR, 1), "s")
main()
