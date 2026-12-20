import json, sys
T = {s["id"]: s for s in json.load(open(sys.argv[1]))}
def c(sc, i): return T[sc]["captions"][i]["start"]
def D(sc): return T[sc]["duration"]
beds, cues = [], []
B = lambda sc, snd, g, **k: beds.append(dict(scene=sc, sound=snd, gain=g, **k))
Q = lambda sc, t, snd, g=0.5: cues.append(dict(scene=sc, t=round(t, 3), sound=snd, gain=g))
# storm roar = loud wind + rain hiss + drone; engine = drone; radio static = rain; sand slide = soft whoosh;
# rocks = thunk; gravel steps = dig; scratching metal = creak; blink tone = tick; breathing = soft whoosh
# 1 hook: wind over sand, breathing, ticking clock
B(1, "wind", 0.3); B(1, "drone", 0.15, fadein=1.5); Q(1, 0.25, "whoosh", 0.4)
t = 0.6
while t < D(1) - 1.8: Q(1, t, "tick", 0.3); t += 1.0
for k in range(4): Q(1, c(1, 1) + 0.3 + k * 1.1, "whoosh", 0.18)
Q(1, c(1, 2) - 0.2, "sting", 0.3); Q(1, D(1) - 1.7, "sting", 0.55)
# 2 the drive, the wall of sand, stuck
stop = c(2, 4) + 2.0
B(2, "drone", 0.22, end=stop, fadeout=0.6)  # engine
B(2, "music_calm", 0.12, end=c(2, 3), fadeout=0.5); B(2, "wind", 0.15, end=c(2, 3))
Q(2, c(2, 1) + 0.1, "whoosh", 0.35)
B(2, "wind", 0.6, start=c(2, 3), end=c(2, 5) - 0.2, fadein=2.0, fadeout=0.6)
B(2, "rain", 0.35, start=c(2, 4) - 0.5, end=c(2, 5) - 0.2, fadein=0.8, fadeout=0.6)  # sand hissing on metal
B(2, "music_tense", 0.2, start=c(2, 3) + 0.5, end=c(2, 6), fadein=1.0, fadeout=0.6)
Q(2, c(2, 3) + 1.6, "sting", 0.45); Q(2, c(2, 4) + 0.2, "thunder", 0.6); Q(2, stop, "thunk", 0.5)
B(2, "wind", 0.15, start=c(2, 5)); Q(2, c(2, 5) + 0.3, "eerie", 0.3)
B(2, "rain", 0.22, start=c(2, 6) + 0.2, end=D(2) - 0.2, fadein=0.2, fadeout=0.3)  # radio static
for k in range(3): Q(2, c(2, 6) + 0.25 + k * 0.45, "thunk", 0.25)
# 3 taking stock
B(3, "wind", 0.15); B(3, "drone", 0.07); B(3, "music_calm", 0.1)
Q(3, 0.5, "creak", 0.55); Q(3, 1.8, "hammer", 0.3); Q(3, 2.4, "hammer", 0.25); Q(3, c(3, 0) + 2.6, "sting", 0.2)
L1 = T[3]["captions"][1]; L2 = T[3]["captions"][2]
for i in range(5): Q(3, L1["start"] + i * (L1["end"] - L1["start"]) / 5, "pop", 0.4)
for i in range(4): Q(3, L2["start"] + i * (L2["end"] - L2["start"]) / 4, "pop", 0.4)
Q(3, c(3, 3) + 0.2, "pop", 0.45); Q(3, c(3, 3) + 0.8, "ding", 0.35); Q(3, c(3, 4) + 0.2, "pop", 0.35)
Q(3, c(3, 5) - 0.4, "rope", 0.45); Q(3, c(3, 5) + 0.3, "whoosh", 0.3)
# 4 the cold night
B(4, "wind", 0.4); B(4, "crickets", 0.25, end=c(4, 1) + 0.4); B(4, "drone", 0.15, start=c(4, 1))
Q(4, c(4, 1) + 0.5, "whoosh", 0.35); Q(4, c(4, 1) + 1.4, "pop", 0.25)  # sand slide, flashlight click
Q(4, c(4, 2) + 0.2, "sting", 0.6); Q(4, c(4, 2) + 0.3, "eerie", 0.4)
# 5 following the tracks
B(5, "wind", 0.3); B(5, "music_tense", 0.1, end=c(5, 4))
t = c(5, 1)
while t < c(5, 2) + 0.8: Q(5, t, "dig", 0.3); t += 0.42
Q(5, c(5, 2) + 1.0, "sting", 0.4); B(5, "music_hope", 0.12, start=c(5, 4), fadein=1.0)
Q(5, c(5, 4) + 0.6, "ding", 0.3); Q(5, c(5, 5) + 0.1, "rope", 0.35)  # map rustle
# 6 signals
B(6, "wind", 0.2)
L = T[6]["captions"][1]; t = L["start"] + 0.3
while t < c(6, 2) - 0.3: Q(6, t, "thunk", 0.35); t += 0.55
B(6, "drone", 0.18, start=c(6, 2), end=c(6, 5), fadein=1.5, fadeout=2.5)  # propeller
Q(6, c(6, 2) + 0.3, "cheer", 0.2)
for k in range(5): Q(6, c(6, 3) + 0.2 + k * 0.5, "ding", 0.18)  # mirror glints
Q(6, c(6, 4) + 0.5, "eerie", 0.3)
for k in range(3): Q(6, c(6, 5) + 0.4 + k * 0.4, "drip", 0.35)  # hollow bottle taps
Q(6, c(6, 5) + 1.8, "sting", 0.45)
# 7 the note, the walk, the second storm
B(7, "wind", 0.25, end=c(7, 4)); B(7, "music_tense", 0.1, end=c(7, 2))
for k in range(5): Q(7, c(7, 1) + 0.4 + k * 0.35, "creak", 0.3)
for k in range(9): Q(7, c(7, 1) + 2.2 + k * 0.11, "thunk", 0.2)
B(7, "crickets", 0.25, start=c(7, 2), end=c(7, 3))
t = c(7, 2) + 0.2
while t < c(7, 3): Q(7, t, "dig", 0.22); t += 0.6
B(7, "music_calm", 0.12, start=c(7, 3), end=c(7, 4) + 0.5, fadeout=0.5)
B(7, "wind", 0.6, start=c(7, 4), fadein=2.5); for_k = [Q(7, c(7, 4) + 0.2 + k * 0.4, "rope", 0.35) for k in range(4)]
B(7, "rain", 0.25, start=c(7, 5) - 0.5, fadein=1.5); Q(7, c(7, 5) + 0.3, "sting", 0.55); Q(7, c(7, 5) + 0.6, "thunder", 0.4)
# 8 riding out the storm, then the light
B(8, "wind", 0.75, end=c(8, 2) + 0.6, fadeout=0.5); B(8, "rain", 0.35, end=c(8, 2) + 0.4, fadeout=0.4); B(8, "drone", 0.2, end=c(8, 2) + 0.4, fadeout=0.4)
for k in range(4): Q(8, 0.8 + k * 1.2, "whoosh", 0.18)
B(8, "wind", 0.12, start=c(8, 2) + 0.8, fadein=1.5); B(8, "music_tense", 0.1, start=c(8, 3))
t = c(8, 4) + 0.35
while t < D(8) - 0.3: Q(8, t, "tick", 0.3); t += 1.96  # blink tone, one per light flash
B(8, "music_hope", 0.12, start=c(8, 4) + 1.0, fadein=1.5)
# 9 rescue
B(9, "crickets", 0.2, end=c(9, 2)); B(9, "wind", 0.15)
t = 0.5
while t < c(9, 3): Q(9, t, "dig", 0.22 if t < c(9, 2) else 0.4); t += 0.85
B(9, "drone", 0.25, start=c(9, 3), end=c(9, 4) + 0.5, fadein=1.0, fadeout=0.5)  # pickup engine
Q(9, c(9, 3) + 1.8, "whoosh", 0.5); Q(9, c(9, 3) + 2.2, "thunk", 0.5)
Q(9, c(9, 4) + 1.4, "drip", 0.5); Q(9, c(9, 4) + 1.7, "drip", 0.4); B(9, "music_hope", 0.15, start=c(9, 3) + 2.0, fadein=1.0)
# 10 the twist
B(10, "drone", 0.1); B(10, "wind", 0.1)
Q(10, c(10, 1) + 0.2, "sting", 0.35); Q(10, c(10, 2) + 1.5, "sting", 0.5); Q(10, c(10, 3), "eerie", 0.5)
Q(10, c(10, 4) + 0.1, "pop", 0.5); B(10, "wind", 0.35, start=c(10, 5) + 1.0, fadein=0.5); Q(10, c(10, 5) + 1.0, "sting", 0.45)
json.dump(dict(beds=beds, cues=cues), open(sys.argv[2], "w"), indent=0)
print(len(beds), "beds", len(cues), "cues")
