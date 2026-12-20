import json, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
model, voices, script, outdir = sys.argv[1:5]
k = Kokoro(model, voices)
SR = 24000
GAP = 0.35; HEAD = 0.4; TAIL = 0.9
timing = []
for sc in json.load(open(script)):
    parts = [np.zeros(int(HEAD*SR), dtype=np.float32)]; t = HEAD; caps = []
    for line in sc["lines"]:
        s, sr = k.create(line, voice="am_adam", speed=1.0, lang="en-us")
        assert sr == SR
        caps.append({"text": line, "start": round(t,3), "end": round(t+len(s)/SR,3)})
        parts += [s.astype(np.float32), np.zeros(int(GAP*SR), dtype=np.float32)]
        t += len(s)/SR + GAP
    parts.append(np.zeros(int(TAIL*SR), dtype=np.float32)); t += TAIL
    sf.write(f"{outdir}/scene{sc['id']:02d}.wav", np.concatenate(parts), SR)
    timing.append({"id": sc["id"], "duration": round(t,3), "captions": caps})
    print(sc["id"], round(t,1), flush=True)
json.dump(timing, open(f"{outdir}/timing.json","w"), indent=1)
print("total", round(sum(x["duration"] for x in timing),1))
