import json, os, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
# A line in script.json is either a string (Leo, the narrator) or
# {"who": "gus", "text": "..."} for a character's quoted line.
# Voices come from config.json "voices" (who -> voice, speed, caption colour).
model, voices, script, outdir = sys.argv[1:5]
k = Kokoro(model, voices)
SR = 24000
GAP = 0.35; HEAD = 0.4; TAIL = 0.9
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICES = json.load(open(os.path.join(ROOT, "config.json"))).get("voices", {})
NARRATOR = VOICES.get("leo", {"voice": "am_adam", "speed": 1.0})

def speaker(line):
    if isinstance(line, str):
        return line, None, NARRATOR
    who = line["who"].lower()
    if who not in VOICES:
        sys.exit(f"script.json: no voice for '{who}' in config.json voices")
    return line["text"], who, VOICES[who]

timing = []
for sc in json.load(open(script)):
    parts = [np.zeros(int(HEAD*SR), dtype=np.float32)]; t = HEAD; caps = []
    for line in sc["lines"]:
        text, who, v = speaker(line)
        lang = "en-gb" if v["voice"].startswith("b") else "en-us"
        s, sr = k.create(text, voice=v["voice"], speed=v.get("speed", 1.0), lang=lang)
        assert sr == SR
        cap = {"text": text, "start": round(t,3), "end": round(t+len(s)/SR,3)}
        if who:
            cap["who"] = who
            if v.get("color"): cap["color"] = v["color"]
        caps.append(cap)
        parts += [s.astype(np.float32), np.zeros(int(GAP*SR), dtype=np.float32)]
        t += len(s)/SR + GAP
    parts.append(np.zeros(int(TAIL*SR), dtype=np.float32)); t += TAIL
    sf.write(f"{outdir}/scene{sc['id']:02d}.wav", np.concatenate(parts), SR)
    timing.append({"id": sc["id"], "duration": round(t,3), "captions": caps})
    print(sc["id"], round(t,1), flush=True)
json.dump(timing, open(f"{outdir}/timing.json","w"), indent=1)
print("total", round(sum(x["duration"] for x in timing),1))
