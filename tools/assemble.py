"""Build the final files for one episode from per-scene renders.
usage: python3 tools/assemble.py EP
Reads  episodes/EP/timing.json, build/EP/mix.wav, build/EP/h_sceneNN.mp4, build/EP/v_sceneNN.mp4, build/EP/end_pN.mp4
Writes out/EP/full.mp4 (16:9) and out/EP/part1.mp4..part3.mp4 (9:16).
Parts of ep1-ep5 are padded to at least 61 s (the strategy v1 baseline). From ep6 on (experiment X2,
every Part under 60 s) a Part is its scenes plus the 2.5 s end card, with no padding.
From ep8 (strategy v3, 4-5 minute episodes) the 3 Shorts are highlights: meta.json parts[k].scenes lists the
scene ids of Short k (in order, not necessarily next to each other). Each highlight's narration must be at most
HIGHLIGHT_MAX seconds; a longer one stops the build with a message saying which scenes to drop.
"""
import json, os, subprocess, sys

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
if HIGHLIGHTS:
    # 3 highlight Shorts chosen by the Story Writer (meta.json parts[k].scenes)
    groups = [list(p["scenes"]) for p in M["parts"]]
    assert len(groups) == 3, "meta.json needs 3 parts, each with scenes"
    for k, g in enumerate(groups, 1):
        bad = [i for i in g if i not in D]
        assert not bad, f"part {k}: scenes {bad} are not in timing.json"
        L = sum(D[i] for i in g)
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
meta = []
for p, g in enumerate(groups, 1):
    L = sum(D[i] for i in g)
    pad = max(0.0, MIN_PART - (L + 2.5))
    concat([f"{B}/v_scene{i:02d}.mp4" for i in g] + [f"{B}/end_p{p}.mp4"], f"{B}/part{p}_video.mp4")
    vf = (f"tpad=stop_mode=clone:stop_duration={pad:.2f},fps=24,scale=1080:1920:flags=lanczos"
          + (f",drawtext=fontfile={FONT}:text='{label(p)}':fontsize=96:fontcolor=white:borderw=8:bordercolor=black:x=(w-text_w)/2:y=h*0.08:enable='lt(t,3.5)'" if label(p) else ""))
    # narration audio: one trimmed segment per scene (scenes may be apart in highlight Shorts)
    segs = "".join(f"[1:a]atrim=start={t0[i]}:end={t0[i] + D[i]},asetpts=PTS-STARTPTS[s{j}];" for j, i in enumerate(g))
    af = (segs + "".join(f"[s{j}]" for j in range(len(g))) + f"concat=n={len(g)}:v=0:a=1,afade=t=out:st={L - 0.15:.2f}:d=0.15[m];"
          f"anoisesrc=color=brown:amplitude=0.02:r=48000:d={2.5 + pad:.2f}[n];[m][n]concat=n=2:v=0:a=1,aformat=channel_layouts=stereo[a]")
    out = f"{O}/part{p}.mp4"
    run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{B}/part{p}_video.mp4", "-i", f"{B}/mix.wav", "-filter_complex", f"[0:v]{vf}[v];{af}",
         "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out])
    meta.append({"part": p, "scenes": g, "seconds": round(dur(out), 1)})
json.dump({"full_seconds": round(dur(f"{O}/full.mp4"), 1), "parts": meta}, open(f"{O}/files.json", "w"), indent=1)
print(json.dumps(meta))
