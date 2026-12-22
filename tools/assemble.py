"""Build the final files for one episode from per-scene renders.
usage: python3 tools/assemble.py EP
Reads  episodes/EP/timing.json, build/EP/mix.wav, build/EP/h_sceneNN.mp4, build/EP/v_sceneNN.mp4, build/EP/end_pN.mp4
Writes out/EP/full.mp4 (16:9) and out/EP/part1.mp4..part3.mp4 (9:16).
Parts of ep1-ep5 are padded to at least 61 s (the strategy v1 baseline). From ep6 on (experiment X2,
every Part under 60 s) a Part is its scenes plus the 2.5 s end card, with no padding.
From ep8 (strategy v3, 4-5 minute episodes) the 3 Shorts are highlights: meta.json parts[k].scenes lists the
scene ids of Short k (in order, not necessarily next to each other). Each highlight's narration must be at most
HIGHLIGHT_MAX seconds; a longer one stops the build with a message saying which scenes to drop.
Opt-in (Editor, 2026-12-22, prepared for E2, not a default): a highlight part with "open_on_hook": true starts
at the caption of its first scene that begins with the part's "hook" text, so the Short's first frame is the
hook line instead of the scene's lead-in; "start": seconds sets the cut by hand. Without either, nothing changes.
"""
import json, math, os, re, subprocess, sys

EP = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = f"{ROOT}/build/{EP}"; O = f"{ROOT}/out/{EP}"; os.makedirs(O, exist_ok=True)
FONT = os.path.expanduser(os.environ.get("STRANDED_CACHE", "~/.cache/stranded")) + "/LuckiestGuy.ttf"
T = json.load(open(f"{ROOT}/episodes/{EP}/timing.json"))
t0 = {}; acc = 0
for s in T: t0[s["id"]] = acc; acc += s["duration"]
TOTAL = acc
EP_NUM = int(''.join(c for c in EP if c.isdigit()) or 0)
MIN_PART = 61.0 if EP_NUM < 6 else 0.0  # X2: no padding from ep6 on

def run(cmd): subprocess.run(cmd, check=True)
def dur(f): return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True).stdout)

def concat(files, out):
    lst = out + ".txt"
    open(lst, "w").write("".join(f"file '{f}'\n" for f in files))
    run(["ffmpeg", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", out])

# full episode
concat([f"{B}/h_scene{s['id']:02d}.mp4" for s in T], f"{B}/full_video.mp4")
run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{B}/full_video.mp4", "-i", f"{B}/mix.wav", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
     "-shortest", "-movflags", "+faststart", f"{O}/full.mp4"])

ids = [s["id"] for s in T]
D = {s["id"]: s["duration"] for s in T}
M = json.load(open(f"{ROOT}/episodes/{EP}/meta.json"))
HIGHLIGHT_MAX = 55.5  # + 2.5 s end card = 58 s, under the 60 s of experiment X2
HIGHLIGHTS = EP_NUM >= 8
CAPS = {s["id"]: s.get("captions", []) for s in T}
def norm(x): return re.sub(r"[^a-z0-9]+", " ", x.lower()).strip()
def part_start(part, first):
    """Seconds to cut from the start of a highlight's first scene (0 unless the part opts in)."""
    if "start" in part: return max(0.0, min(float(part["start"]), D[first] - 1.0))
    if not part.get("open_on_hook"): return 0.0
    h = norm(part.get("hook", ""))[:24]
    for c in CAPS[first]:
        n = norm(c["text"])
        # first whole frame at or after the voice: scenes cut their shots on caption starts, so cutting earlier shows one frame of the old shot
        if h and (n.startswith(h) or h.startswith(n[:24])): return math.ceil(c["start"] * 24 - 1e-6) / 24
    print(f"WARNING open_on_hook: hook {part.get('hook')!r} is not a caption of scene {first}; the Short starts at the scene start", file=sys.stderr)
    return 0.0
starts = [0.0, 0.0, 0.0]
if HIGHLIGHTS:
    # 3 highlight Shorts chosen by the Story Writer (meta.json parts[k].scenes)
    groups = [list(p["scenes"]) for p in M["parts"]]
    assert len(groups) == 3, "meta.json needs 3 parts, each with scenes"
    for k, g in enumerate(groups, 1):
        bad = [i for i in g if i not in D]
        assert not bad, f"part {k}: scenes {bad} are not in timing.json"
        starts[k - 1] = part_start(M["parts"][k - 1], g[0])
        L = sum(D[i] for i in g) - starts[k - 1]
        if L > HIGHLIGHT_MAX:
            sys.exit(f"part {k}: scenes {g} run {L:.1f} s, over {HIGHLIGHT_MAX} s. Drop or swap a scene in meta.json "
                     f"parts[{k-1}].scenes (durations: {[(i, round(D[i], 1)) for i in g]}), then re-run produce.sh.")
    label = lambda p: f"DAY {M['day']}" if M.get("day") else ""
else:
    # split into 3 parts at scene boundaries closest to thirds
    def nearest_cut(target):
        return min(ids[1:], key=lambda i: abs(t0[i] - target))
    c1 = nearest_cut(TOTAL / 3); c2 = nearest_cut(2 * TOTAL / 3)
    if c2 <= c1: c2 = ids[min(len(ids) - 1, ids.index(c1) + 1)]
    groups = [[i for i in ids if i < c1], [i for i in ids if c1 <= i < c2], [i for i in ids if i >= c2]]
    label = lambda p: f"PART {p}/3"
# Top label (PART k/3 or DAY N) for the first 3.5 s. Scenes draw their own top titles at TOPY (200 of 1280,
# i.e. about 12-16% of the height); at 96 px / 8% the label touched them (ep9-ep10 "DAY 3" over "3 MATCHES").
# From ep11 it is smaller and higher so the two never meet; ep1-10 keep the old look if re-assembled.
LABEL_SIZE, LABEL_Y, LABEL_BORDER = (96, 0.08, 8) if EP_NUM <= 10 else (76, 0.058, 7)
meta = []
for p, g in enumerate(groups, 1):
    S0 = starts[p - 1]
    L = sum(D[i] for i in g) - S0
    pad = max(0.0, MIN_PART - (L + 2.5))
    clips = [f"{B}/v_scene{i:02d}.mp4" for i in g]
    if S0 > 0:  # open_on_hook / start: re-encode the first scene from the cut (exact frame, not the nearest keyframe)
        run(["ffmpeg", "-loglevel", "error", "-y", "-ss", f"{S0:.3f}", "-i", clips[0], "-an", "-c:v", "libx264", "-preset", "veryfast",
             "-crf", "18", "-pix_fmt", "yuv420p", "-r", "24", f"{B}/part{p}_head.mp4"])
        clips[0] = f"{B}/part{p}_head.mp4"
    concat(clips + [f"{B}/end_p{p}.mp4"], f"{B}/part{p}_video.mp4")
    vf = (f"tpad=stop_mode=clone:stop_duration={pad:.2f},fps=24,scale=1080:1920:flags=lanczos"
          + (f",drawtext=fontfile={FONT}:text='{label(p)}':fontsize={LABEL_SIZE}:fontcolor=white:borderw={LABEL_BORDER}:bordercolor=black:x=(w-text_w)/2:y=h*{LABEL_Y}:enable='lt(t,3.5)'" if label(p) else ""))
    # narration audio: one trimmed segment per scene (scenes may be apart in highlight Shorts)
    segs = "".join(f"[1:a]atrim=start={t0[i] + (S0 if j == 0 else 0)}:end={t0[i] + D[i]},asetpts=PTS-STARTPTS[s{j}];" for j, i in enumerate(g))
    af = (segs + "".join(f"[s{j}]" for j in range(len(g))) + f"concat=n={len(g)}:v=0:a=1,afade=t=out:st={L - 0.15:.2f}:d=0.15[m];"
          f"anoisesrc=color=brown:amplitude=0.02:r=48000:d={2.5 + pad:.2f}[n];[m][n]concat=n=2:v=0:a=1,aformat=channel_layouts=stereo[a]")
    out = f"{O}/part{p}.mp4"
    run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{B}/part{p}_video.mp4", "-i", f"{B}/mix.wav", "-filter_complex", f"[0:v]{vf}[v];{af}",
         "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out])
    meta.append({"part": p, "scenes": g, "seconds": round(dur(out), 1), **({"start": round(S0, 2)} if S0 else {})})
json.dump({"full_seconds": round(dur(f"{O}/full.mp4"), 1), "parts": meta}, open(f"{O}/files.json", "w"), indent=1)
print(json.dumps(meta))
