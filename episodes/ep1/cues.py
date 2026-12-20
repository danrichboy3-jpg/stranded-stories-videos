import json, sys
T = {s["id"]: s for s in json.load(open(sys.argv[1]))}
def c(sc, i): return T[sc]["captions"][i]["start"]
def D(sc): return T[sc]["duration"]
beds, cues = [], []
B = lambda sc, snd, g, **k: beds.append(dict(scene=sc, sound=snd, gain=g, **k))
Q = lambda sc, t, snd, g=0.5: cues.append(dict(scene=sc, t=round(t, 3), sound=snd, gain=g))
# 1 hook
B(1, "waves", 0.35); B(1, "drone", 0.25, fadein=1.5); Q(1, 0.25, "whoosh", 0.4); Q(1, c(1, 2) - 0.2, "sting", 0.55); Q(1, D(1) - 1.6, "splash", 0.3)
# 2 storm
B(2, "waves", 0.3, end=c(2, 3)); B(2, "gulls", 0.5, end=c(2, 3)); B(2, "music_calm", 0.18, end=c(2, 3), fadeout=0.4)
B(2, "wind", 0.45, start=c(2, 3) - 0.3, end=c(2, 6) - 0.3); B(2, "rain", 0.35, start=c(2, 3) - 0.2, end=c(2, 6) - 0.3); B(2, "music_tense", 0.25, start=c(2, 3), end=c(2, 6))
for x in [c(2, 3) + 0.2, c(2, 4) + 0.9, c(2, 5) + 0.2]: Q(2, x, "thunder", 0.7)
Q(2, c(2, 4) + 0.5, "creak", 0.5); Q(2, c(2, 5) + 0.3, "bigwave", 0.8); Q(2, c(2, 5) + 2.2, "splash", 0.7)
B(2, "waves", 0.3, start=c(2, 6), fadein=2.0); B(2, "gulls", 0.4, start=c(2, 7))
# 3 day 1
B(3, "waves", 0.28); B(3, "gulls", 0.35, end=c(3, 5)); B(3, "music_calm", 0.15)
Q(3, 0.2, "whoosh", 0.35)
cap4 = T[3]["captions"][4]; n = 5
for i in range(n): Q(3, cap4["start"] + i * (cap4["end"] - cap4["start"]) / n, "pop", 0.45)
Q(3, c(3, 5) + 0.2, "pop", 0.4); Q(3, c(3, 5) + 1.0, "ding", 0.4); Q(3, c(3, 6) + 1.2, "sting", 0.25)
for k in range(6): Q(3, c(3, 7) + 0.3 + k * 0.45, "dig", 0.5)
Q(3, c(3, 8) + 0.4, "drip", 0.6); Q(3, c(3, 9) + 0.2, "drip", 0.5)
# 4 night
B(4, "crickets", 0.5, end=c(4, 4) - 0.3); B(4, "waves", 0.22); B(4, "drone", 0.15, start=c(4, 1)); Q(4, c(4, 1) + 0.4, "splash", 0.25); Q(4, c(4, 2), "sting", 0.45)
B(4, "gulls", 0.35, start=c(4, 4)); Q(4, c(4, 4) + 2.0, "sting", 0.4)
# 5 markers
B(5, "waves", 0.28); B(5, "drone", 0.18, start=c(5, 3))
Q(5, c(5, 1) - 0.1, "thunk", 0.6); Q(5, c(5, 2) + 0.4, "thunk", 0.6)
t = c(5, 1)
while t < c(5, 3): Q(5, t, "tick", 0.35); t += 0.5
Q(5, c(5, 4), "sting", 0.4); Q(5, c(5, 5) + 0.2, "whoosh", 0.3)
# 6 build / fish / fire
B(6, "waves", 0.25); B(6, "music_hope", 0.14, end=c(6, 3)); B(6, "crickets", 0.4, start=c(6, 3), end=c(6, 4)); B(6, "music_calm", 0.14, start=c(6, 4))
t = 1.0
while t < c(6, 3) - 0.3: Q(6, t, "hammer", 0.4); Q(6, t + 0.3, "hammer", 0.35); t += 2.2
Q(6, c(6, 1) + 1.0, "rope", 0.4)
t = c(6, 4) + 0.3
while t < c(6, 5) + 1.5: Q(6, t, "splash", 0.25); t += 1.26
Q(6, c(6, 5) + 1.6, "cheer", 0.5); Q(6, c(6, 5) + 1.6, "ding", 0.35)
B(6, "fire", 0.4, start=c(6, 6) + 2.0, fadein=1.0)
# 7 storm 2
B(7, "wind", 0.5, end=c(7, 2)); B(7, "rain", 0.4, end=c(7, 2)); B(7, "music_tense", 0.25, end=c(7, 2))
for x in [0.8, c(7, 1) + 0.3, c(7, 1) + 2.6]: Q(7, x, "thunder", 0.7)
Q(7, c(7, 1) + 0.5, "bigwave", 0.7); Q(7, c(7, 1) + 1.0, "creak", 0.5); Q(7, c(7, 1) + 2.0, "splash", 0.6)
B(7, "waves", 0.25, start=c(7, 2)); B(7, "drone", 0.18, start=c(7, 2))
# 8 plan
B(8, "waves", 0.25); B(8, "drone", 0.15, end=c(8, 4)); Q(8, c(8, 1) + 0.2, "sting", 0.3)
Q(8, c(8, 4) + 0.1, "ding", 0.6); B(8, "music_hope", 0.2, start=c(8, 4))
t = c(8, 7)
while t < c(8, 8): Q(8, t, "hammer", 0.35); t += 0.9
for i in range(3): Q(8, c(8, 8) + i * 1.0, "pop", 0.4)
# 9 escape
B(9, "waves", 0.3); B(9, "music_hope", 0.2); Q(9, c(9, 1) + 0.5, "bigwave", 0.4); Q(9, c(9, 2) + 0.2, "whoosh", 0.3); Q(9, c(9, 2) + 1.2, "horn", 0.6); Q(9, c(9, 3), "cheer", 0.4)
# 10 twist
B(10, "drone", 0.2); Q(10, c(10, 1) + 0.5, "eerie", 0.6); Q(10, c(10, 2), "sting", 0.5); Q(10, c(10, 3) + 0.1, "pop", 0.5)
json.dump(dict(beds=beds, cues=cues), open(sys.argv[2], "w"), indent=0)
print(len(beds), "beds", len(cues), "cues")
