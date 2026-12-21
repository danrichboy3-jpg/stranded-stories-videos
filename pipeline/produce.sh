#!/bin/bash
# Make every file for one episode. Resumable: finished pieces are skipped on a re-run.
# usage: pipeline/produce.sh ep2            (full quality)
#        QUICK=1 pipeline/produce.sh ep2    (test: stills only, no video)
set -e
EP="$1"; [ -n "$EP" ] || { echo "usage: $0 EP"; exit 1; }
cd "$(dirname "$0")/.."
CACHE="${STRANDED_CACHE:-$HOME/.cache/stranded}"
E="episodes/$EP"; B="build/$EP"; mkdir -p "$B/audio" "out/$EP"
for f in script.json scenes.js cues.py meta.json; do [ -s "$E/$f" ] || { echo "missing $E/$f"; exit 1; }; done
tools/setup.sh

# 1. narration (Adam voice) + timing
if [ ! -s "$E/timing.json" ] || [ "$E/script.json" -nt "$E/timing.json" ]; then
  python3 tools/narrate.py "$CACHE/kokoro.onnx" "$CACHE/voices.bin" "$E/script.json" "$B/audio"
  cp "$B/audio/timing.json" "$E/timing.json"
fi
[ -s "$B/audio/scene01.wav" ] || python3 tools/narrate.py "$CACHE/kokoro.onnx" "$CACHE/voices.bin" "$E/script.json" "$B/audio"

# 2. sound effects + mix
python3 "$E/cues.py" "$E/timing.json" "$B/cues.json"
[ -s "$B/mix.wav" ] && [ "$B/mix.wav" -nt "$B/cues.json" ] || python3 tools/sfx.py "$B/cues.json" "$E/timing.json" "$B/audio" "$B/mix.wav"

# 3. quick check: stills from every scene (always made; the producer bot looks at them)
N=$(python3 -c "import json;print(len(json.load(open('$E/timing.json'))))")
STILLS=""; for i in $(seq 1 $N); do STILLS="$STILLS,$(python3 -c "import json;T=json.load(open('$E/timing.json'));a=sum(s['duration'] for s in T[:$i-1]);d=T[$i-1]['duration'];print(round(a+d*0.5,2))")"; done
node engine/render.js --ep "$EP" --stills "${STILLS#,}" --dir "$B/stills" >/dev/null
node engine/render.js --ep "$EP" --stills 0 --only 99 --dir "$B/stills" >/dev/null && cp "$B/stills/s99_0.jpg" "out/$EP/thumbnail.jpg"
[ -n "$QUICK" ] && { echo "QUICK mode: stills in $B/stills"; exit 0; }

# 4. render every scene, wide and vertical
python3 - "$E/timing.json" > "$B/scenes.txt" <<'PY'
import json,sys
a=0
for s in json.load(open(sys.argv[1])): print(s['id'], round(a,3), round(a+s['duration'],3)); a+=s['duration']
PY
while read id a b; do
  n=$(printf "%02d" $id)
  [ -s "$B/h_scene$n.mp4" ] || { node engine/render.js --ep "$EP" --out "$B/h_scene$n.tmp.mp4" --start $a --end $b | tail -1; mv "$B/h_scene$n.tmp.mp4" "$B/h_scene$n.mp4"; }
  [ -s "$B/v_scene$n.mp4" ] || { node engine/render.js --ep "$EP" --vert --out "$B/v_scene$n.tmp.mp4" --start $a --end $b | tail -1; mv "$B/v_scene$n.tmp.mp4" "$B/v_scene$n.mp4"; }
done < "$B/scenes.txt"
EPNUM=$(echo "$EP" | tr -dc 0-9)
if [ "${EPNUM:-0}" -ge 8 ]; then  # v3: highlight Shorts point to the full episode
  for p in 1 2 3; do [ -s "$B/end_p$p.mp4" ] || node engine/render.js --ep "$EP" --vert --only 98 --start 0 --end 2.5 --out "$B/end_p$p.mp4" --qs "c1=FULL%20EPISODE&c2=ON%20MY%20PAGE" >/dev/null; done
fi
[ -s "$B/end_p1.mp4" ] || node engine/render.js --ep "$EP" --vert --only 98 --start 0 --end 2.5 --out "$B/end_p1.mp4" --qs "c1=PART%202&c2=ON%20MY%20PAGE" >/dev/null
[ -s "$B/end_p2.mp4" ] || node engine/render.js --ep "$EP" --vert --only 98 --start 0 --end 2.5 --out "$B/end_p2.mp4" --qs "c1=PART%203&c2=ON%20MY%20PAGE" >/dev/null
[ -s "$B/end_p3.mp4" ] || node engine/render.js --ep "$EP" --vert --only 98 --start 0 --end 2.5 --out "$B/end_p3.mp4" --qs "c1=FOLLOW%20FOR&c2=THE%20NEXT%20STORY" >/dev/null

# 5. final files
python3 tools/assemble.py "$EP"
ls -la "out/$EP"
