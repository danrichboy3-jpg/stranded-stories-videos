import json, sys
T = {s["id"]: s for s in json.load(open(sys.argv[1]))}
def c(sc, i): return T[sc]["captions"][i]["start"]
def D(sc): return T[sc]["duration"]
beds, cues = [], []
B = lambda sc, snd, g, **k: beds.append(dict(scene=sc, sound=snd, gain=g, **k))
Q = lambda sc, t, snd, g=0.5: cues.append(dict(scene=sc, t=round(t, 3), sound=snd, gain=g))
# cave: drips + low drone; rushing water = rain hiss + whoosh; lamp buzz = drone; chalk = dig; whistle = ding; footsteps in water = splash/drip
def drips(sc, t0, t1, every=1.3, g=0.25):
    t = t0
    while t < t1: Q(sc, t, "drip", g); t += every
# 1 hook: lapping water, lamp buzz, ticking clock
B(1, "drone", 0.18, fadein=1.0); B(1, "waves", 0.12); drips(1, 0.3, D(1) - 2, 1.1, 0.3)
t = 0.6
while t < D(1) - 1.8: Q(1, t, "tick", 0.28); t += 1.0
for k in range(5): Q(1, c(1, 1) + 0.1 + k * 0.3, "pop", 0.15)  # lamp flicker / tap
Q(1, c(1, 2) - 0.2, "sting", 0.3); Q(1, D(1) - 1.7, "sting", 0.55)
# 2 jungle, the tunnel, the storm, the flooded entrance
B(2, "crickets", 0.22, end=c(2, 2), fadeout=0.4); B(2, "gulls", 0.06, end=c(2, 2)); B(2, "music_calm", 0.12, end=c(2, 4), fadeout=0.5)
Q(2, c(2, 2) + 0.1, "whoosh", 0.3); drips(2, c(2, 2) + 0.3, c(2, 4), 1.4, 0.22)
Q(2, c(2, 2) + 1.0, "rope", 0.3)  # tape measure
B(2, "rain", 0.6, start=c(2, 4) - 0.2, end=c(2, 5), fadein=0.6, fadeout=0.4); B(2, "wind", 0.35, start=c(2, 4), end=c(2, 5), fadeout=0.4)
Q(2, c(2, 4) + 1.2, "thunder", 0.55); B(2, "music_tense", 0.18, start=c(2, 4) + 0.3, fadein=1.0)
t = c(2, 5)
while t < c(2, 5) + 1.0: Q(2, t, "splash", 0.15); t += 0.22
B(2, "rain", 0.3, start=c(2, 5), fadein=0.5); Q(2, c(2, 5) + 1.05, "sting", 0.5); Q(2, c(2, 5) + 1.1, "bigwave", 0.3)
# 3 taking stock
B(3, "drone", 0.07); B(3, "music_calm", 0.1); B(3, "rain", 0.1); drips(3, 0.5, D(3), 1.7, 0.2)
L0 = T[3]["captions"][0]; L1 = T[3]["captions"][1]
for i in range(3): Q(3, L0["start"] + i * (L0["end"] - L0["start"]) / 3, "pop", 0.4)
for i in range(4): Q(3, L1["start"] + i * (L1["end"] - L1["start"]) / 4, "pop", 0.4)
Q(3, c(3, 2) + 0.2, "pop", 0.45); Q(3, c(3, 2) + 0.8, "ding", 0.35)
t = c(3, 3) + 0.2
while t < c(3, 3) + 1.8: Q(3, t, "dig", 0.2); t += 0.25  # chalk scratch
Q(3, c(3, 4) + 0.3, "whoosh", 0.25)
# 4 the dark
B(4, "drone", 0.12); drips(4, 0.5, c(4, 1), 1.2, 0.25); Q(4, c(4, 0) + 1.8, "pop", 0.5)  # click off
B(4, "music_tense", 0.08, start=c(4, 1))
Q(4, c(4, 2) + 0.3, "splash", 0.35); Q(4, c(4, 2) + 1.5, "splash", 0.4)
Q(4, c(4, 3) - 0.1, "pop", 0.5); Q(4, c(4, 4) + 0.3, "sting", 0.6); Q(4, c(4, 4) + 0.4, "eerie", 0.4)
# 5 following the prints
B(5, "drone", 0.12); B(5, "music_tense", 0.1, end=c(5, 4))
for k in range(int((c(5, 2) - c(5, 0)) / 0.75)): Q(5, c(5, 0) + k * 0.75, "thunk", 0.12)  # heartbeat
t = c(5, 1) + 0.3
while t < c(5, 2): Q(5, t, "creak", 0.12); t += 0.9  # squeezing rock
Q(5, c(5, 2) + 0.4, "whoosh", 0.35); B(5, "wind", 0.15, start=c(5, 2)); Q(5, c(5, 3) + 0.3, "eerie", 0.3); drips(5, c(5, 2), D(5), 2.0, 0.3)
# 6 losing ground
B(6, "drone", 0.08); B(6, "waves", 0.12); drips(6, 0.4, c(6, 2), 1.5, 0.2)
Q(6, c(6, 1) + 0.6, "pop", 0.3); Q(6, c(6, 2) + 2.4, "splash", 0.45); Q(6, c(6, 2) + 2.5, "sting", 0.35)
for k in range(3): Q(6, c(6, 3) + 0.2 + k * 1.1, "ding", 0.3)  # whistle blasts
B(6, "music_tense", 0.12, start=c(6, 4), fadein=1.0)
# 7 lights out
B(7, "drone", 0.2, end=c(7, 2), fadeout=0.3); B(7, "waves", 0.18); Q(7, c(7, 2) - 0.3, "pop", 0.35)
B(7, "music_tense", 0.12, end=c(7, 3)); Q(7, c(7, 2), "eerie", 0.35)
for i in range(4): Q(7, c(7, 3) + 0.3 + i * 0.75, "splash", 0.22 + i * 0.06)
Q(7, D(7) - 0.8, "sting", 0.5)
# 8 the breeze and the chimney
B(8, "wind", 0.3, fadein=1.0); B(8, "waves", 0.1, end=c(8, 3))
for i in range(4): Q(8, 0.3 + i * 0.6, "splash", 0.2)
t = c(8, 2) + 0.2
while t < c(8, 3): Q(8, t, "splash", 0.18); t += 0.8
t = c(8, 4) + 0.2
while t < D(8) - 0.3: Q(8, t, "dig", 0.25); t += 0.55  # boots scraping
B(8, "music_hope", 0.08, start=c(8, 4), fadein=2.0)
# 9 out
B(9, "crickets", 0.2); B(9, "gulls", 0.1); B(9, "music_hope", 0.14, start=c(9, 1), fadein=1.0)
Q(9, c(9, 0) + 1.4, "whoosh", 0.35)
for k in range(3): Q(9, c(9, 3) + 0.15 + k * 0.6, "ding", 0.35)
Q(9, c(9, 3) + 2.0, "cheer", 0.3)
# 10 the twist
B(10, "drone", 0.1); drips(10, 0.5, c(10, 3), 1.6, 0.2)
Q(10, c(10, 1) + 0.2, "sting", 0.3); Q(10, c(10, 2) + 0.3, "pop", 0.4); Q(10, c(10, 2) + 1.2, "sting", 0.5)
Q(10, c(10, 3), "eerie", 0.45); Q(10, c(10, 4) + 0.2, "drip", 0.5); Q(10, c(10, 4) + 2.6, "splash", 0.25)
Q(10, c(10, 5) + 0.1, "pop", 0.45); B(10, "wind", 0.15, start=c(10, 5))
json.dump(dict(beds=beds, cues=cues), open(sys.argv[2], "w"), indent=0)
print(len(beds), "beds", len(cues), "cues")
