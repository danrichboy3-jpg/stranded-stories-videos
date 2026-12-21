import json, sys
T = {s["id"]: s for s in json.load(open(sys.argv[1]))}
def c(sc, i): return T[sc]["captions"][i]["start"]
def D(sc): return T[sc]["duration"]
beds, cues = [], []
B = lambda sc, snd, g, **k: beds.append(dict(scene=sc, sound=snd, gain=g, **k))
Q = lambda sc, t, snd, g=0.5: cues.append(dict(scene=sc, t=round(t, 3), sound=snd, gain=g))
# blizzard = wind (+ a little rain hiss); stove = fire; snow crunch = dig; door/hatch = thunk/creak; heartbeat = thunk; helicopter = fast thunks + wind
def steps(sc, t0, t1, every=0.55, g=0.2):
    t = t0
    while t < t1: Q(sc, t, "dig", g); t += every
# 1 hook: howling wind, creaking timber, the stove dying, ticking
B(1, "wind", 0.45, fadein=0.3); B(1, "drone", 0.12, fadein=1.0); B(1, "fire", 0.12, start=c(1, 1), end=c(1, 2))
Q(1, 0.1, "thunk", 0.4); Q(1, 0.3, "whoosh", 0.35); Q(1, 1.6, "creak", 0.3)
t = 0.6
while t < D(1) - 1.8: Q(1, t, "tick", 0.25); t += 1.0
Q(1, c(1, 2) + 0.4, "eerie", 0.35); Q(1, D(1) - 1.7, "sting", 0.55)
# 2 the snowmobile, the whiteout, the dead engine, boots in the snow
B(2, "music_calm", 0.12, end=c(2, 2), fadeout=0.6); B(2, "drone", 0.2, end=c(2, 3) + 1.6, fadeout=0.2)  # engine buzz
Q(2, 1.7, "ding", 0.3)  # text to mom
B(2, "wind", 0.5, start=c(2, 2) - 0.3, fadein=1.5); B(2, "music_tense", 0.16, start=c(2, 2) + 0.5, fadein=1.0)
for k in range(4): Q(2, c(2, 3) + 0.25 + k * 0.38, "thunk", 0.35 - k * 0.06)  # cough and sputter
Q(2, c(2, 3) + 1.7, "sting", 0.35)
steps(2, c(2, 4) + 0.6, D(2) - 0.2, 0.6, 0.22)
# 3 into the wall, the match, the stove, rule #5
B(3, "wind", 0.45, end=c(3, 1), fadeout=0.4); steps(3, 0.4, c(3, 1) - 1.4, 0.6, 0.2); Q(3, c(3, 1) - 1.3, "thunk", 0.55)
Q(3, c(3, 1) - 0.3, "creak", 0.4); B(3, "wind", 0.12, start=c(3, 1)); B(3, "music_calm", 0.09, start=c(3, 1), fadein=1.0)
Q(3, c(3, 1) + 0.2, "whoosh", 0.2)  # match strike
for i in range(4): Q(3, c(3, 1) + 0.5 + i * 0.7, "pop", 0.35)
for i in range(4): Q(3, c(3, 2) + 0.2 + i * 0.75, "pop", 0.35)
B(3, "rain", 0.08, start=c(3, 2), end=c(3, 2) + 1.2, fadeout=0.3)  # radio static
Q(3, c(3, 3) + 0.2, "ding", 0.35)
B(3, "fire", 0.3, start=c(3, 5) + 0.3, fadein=0.8); Q(3, c(3, 5) + 0.3, "whoosh", 0.35)
for i in range(3): Q(3, c(3, 5) + 2.6 + i * 0.5, "thunk", 0.2)  # logs stacked
# 4 night 1: crunch, crunch, crunch circling; the morning; the prints; a heartbeat
B(4, "wind", 0.2); B(4, "fire", 0.1, end=c(4, 2)); B(4, "drone", 0.08, end=c(4, 2))
t = c(4, 0) + 1.2
while t < c(4, 2) - 0.3: Q(4, t, "dig", 0.3); t += 0.7
Q(4, c(4, 2) + 0.1, "creak", 0.45); B(4, "music_tense", 0.12, start=c(4, 3), fadein=0.8)
Q(4, c(4, 3) + 0.4, "eerie", 0.35); Q(4, c(4, 4) + 1.6, "thunk", 0.6); Q(4, D(4) - 0.9, "sting", 0.5)
# 5 day 2: door thumping, coughing, wind on the roof, a log dropped
B(5, "wind", 0.15, end=c(5, 2)); B(5, "fire", 0.12, end=c(5, 2)); B(5, "drone", 0.1)
for k in range(5): Q(5, c(5, 1) + 0.3 + k * 0.45, "thunk", 0.45)
for k in range(3): Q(5, c(5, 1) + 2.6 + k * 0.5, "pop", 0.25)  # coughs
B(5, "wind", 0.6, start=c(5, 2), end=c(5, 4), fadein=0.3, fadeout=0.3); Q(5, c(5, 2) + 0.2, "whoosh", 0.4)
for k in range(5): Q(5, c(5, 3) + 1.0 + k * 0.4, "dig", 0.25)  # brushing the pipe
B(5, "fire", 0.12, start=c(5, 4)); Q(5, c(5, 4) + 1.2, "thunk", 0.4); B(5, "music_tense", 0.1, start=c(5, 4), fadein=1.0)
# 6 dusk: the wind drops to a hush, a faint far-off hum, the hatch slams
B(6, "wind", 0.4, end=c(6, 1), fadeout=1.5); B(6, "wind", 0.1, start=c(6, 1)); B(6, "drone", 0.08)
Q(6, c(6, 1) + 0.6, "eerie", 0.4); B(6, "music_tense", 0.12, start=c(6, 1) + 0.5, end=c(6, 5) - 0.3, fadein=1.0, fadeout=0.3)
Q(6, c(6, 3) + 0.5, "eerie", 0.3); Q(6, c(6, 4) + 0.1, "ding", 0.35)
Q(6, c(6, 5) - 0.05, "thunk", 0.65); Q(6, c(6, 5) + 1.1, "creak", 0.3); Q(6, D(6) - 1.0, "sting", 0.45)
# 7 night 2: the stove ticking as it cools, wind, a squeak on the glass
B(7, "fire", 0.15, end=c(7, 1), fadeout=1.5); B(7, "wind", 0.22); B(7, "drone", 0.1, start=c(7, 1), fadein=1.0)
t = 0.5
while t < c(7, 1): Q(7, t, "tick", 0.15); t += 1.3
Q(7, c(7, 2) + 0.2, "creak", 0.5); Q(7, c(7, 3) + 0.4, "creak", 0.35); Q(7, c(7, 3) + 1.2, "creak", 0.3)
Q(7, c(7, 3) + 0.4, "eerie", 0.4); Q(7, D(7) - 0.8, "sting", 0.5)
# 8 boards cracking, the fire catching, the storm cutting to silence, a gasp
B(8, "drone", 0.12, end=c(8, 1)); Q(8, 0.5, "eerie", 0.35); B(8, "wind", 0.2, end=c(8, 2), fadeout=0.2)
for k in range(5): Q(8, c(8, 1) + 0.3 + k * 0.75, "hammer", 0.3)
B(8, "fire", 0.3, start=c(8, 1) + 0.6, end=c(8, 2), fadein=1.0, fadeout=0.2)
B(8, "music_hope", 0.08, start=c(8, 2) + 0.2, fadein=2.0); Q(8, c(8, 3) + 1.6, "whoosh", 0.3)
Q(8, c(8, 4) + 0.6, "sting", 0.55); Q(8, c(8, 4) + 0.7, "eerie", 0.3)
# 9 helicopter thump growing, rotor wash, soft wind
t, g = 0.2, 0.08
while t < c(9, 3) + 1.5:
    Q(9, t, "thunk", min(0.4, g)); t += 0.13; g += 0.004
B(9, "wind", 0.3, fadein=1.0); B(9, "music_hope", 0.14, start=c(9, 1), fadein=1.0); Q(9, c(9, 1) + 0.3, "cheer", 0.2)
# 10 page rustle, a music box note, low drone, silence
B(10, "fire", 0.1, end=c(10, 4)); B(10, "wind", 0.08)
for k in range(6): Q(10, c(10, 1) + 0.2 + k * 0.31, "whoosh", 0.12)
Q(10, c(10, 2) + 0.3, "ding", 0.45); B(10, "drone", 0.14, start=c(10, 2), end=c(10, 5), fadein=1.0, fadeout=0.6)
Q(10, c(10, 3) + 0.2, "eerie", 0.4); Q(10, c(10, 4) + 0.2, "sting", 0.45)
Q(10, c(10, 5) + 0.1, "pop", 0.45)
json.dump(dict(beds=beds, cues=cues), open(sys.argv[2], "w"), indent=0)
print(len(beds), "beds", len(cues), "cues")
