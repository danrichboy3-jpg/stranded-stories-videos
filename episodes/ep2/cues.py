import json, sys
T = {s["id"]: s for s in json.load(open(sys.argv[1]))}
def c(sc, i): return T[sc]["captions"][i]["start"]
def D(sc): return T[sc]["duration"]
beds, cues = [], []
B = lambda sc, snd, g, **k: beds.append(dict(scene=sc, sound=snd, gain=g, **k))
Q = lambda sc, t, snd, g=0.5: cues.append(dict(scene=sc, t=round(t, 3), sound=snd, gain=g))
# ice groan = low creak; ice crack = thunder (sharp crack + rumble); heartbeat = soft thunks
# 1 hook: wind, lapping water, groan, CRACK on the last line
B(1, "wind", 0.35); B(1, "waves", 0.22); B(1, "drone", 0.22, fadein=1.5); Q(1, 0.25, "whoosh", 0.4)
Q(1, 3.0, "creak", 0.45); cr = c(1, 2) + 1.6; Q(1, cr, "thunder", 0.85); Q(1, D(1) - 1.7, "sting", 0.55)
# 2 boat, fog, the line snaps
B(2, "waves", 0.25); B(2, "gulls", 0.4, end=c(2, 3)); B(2, "music_calm", 0.14, end=c(2, 5), fadeout=0.4)
B(2, "drone", 0.12, end=c(2, 6) - 0.3, fadein=1.0)  # engine idle
Q(2, c(2, 2) + 0.1, "whoosh", 0.35); Q(2, c(2, 3) + 1.0, "horn", 0.5)
B(2, "wind", 0.25, start=c(2, 3))
Q(2, c(2, 5), "thunder", 0.85); Q(2, c(2, 6) + 0.1, "rope", 0.6); Q(2, c(2, 6) + 0.7, "splash", 0.35)
B(2, "music_tense", 0.2, start=c(2, 5) + 0.5, fadein=1.0); Q(2, c(2, 7) + 0.5, "eerie", 0.4)
# 3 taking stock
B(3, "wind", 0.25); B(3, "waves", 0.15); B(3, "music_calm", 0.12)
Q(3, c(3, 1) + 0.3, "rope", 0.45)  # zipper
L = T[3]["captions"][2]; step = (L["end"] - L["start"]) / 6
for i in range(6): Q(3, L["start"] + i * step, "pop", 0.4)
Q(3, c(3, 3) + 0.3, "pop", 0.45); Q(3, c(3, 3) + 0.6, "ding", 0.35)
Q(3, c(3, 4) + 0.2, "pop", 0.4); Q(3, c(3, 4) + 0.9, "ding", 0.35); Q(3, c(3, 5) + 0.4, "sting", 0.2)
B(3, "fire", 0.25, start=c(3, 4), fadein=0.5)  # stove hiss
B(3, "rain", 0.06, start=c(3, 4) + 1.0, end=c(3, 6) + 1.5)  # bubbling
Q(3, c(3, 6) + 2.2, "drip", 0.5)
# 4 the wall, night 1
B(4, "wind", 0.45); B(4, "drone", 0.15, start=c(4, 2))
t = 0.8
while t < c(4, 1) - 0.3: Q(4, t, "dig", 0.45); t += 0.55
Q(4, c(4, 1) + 0.2, "rope", 0.35)
Q(4, c(4, 2) + 0.4, "creak", 0.55); Q(4, c(4, 2) + 2.4, "creak", 0.45)
for k in range(3): Q(4, c(4, 3) + 1.6 + k * 1.1, "whoosh", 0.25)  # breathing
Q(4, c(4, 3) + 0.2, "sting", 0.5)
# 5 the seal
B(5, "wind", 0.25); B(5, "waves", 0.15)
Q(5, c(5, 1) + 0.1, "splash", 0.45); Q(5, c(5, 1) + 0.6, "pop", 0.3)  # snort
Q(5, c(5, 2) + 0.8, "splash", 0.5); Q(5, c(5, 3) + 0.1, "cheer", 0.3)
B(5, "drone", 0.25, start=c(5, 4), fadein=0.5); Q(5, c(5, 5), "sting", 0.45); Q(5, c(5, 6) + 0.3, "whoosh", 0.3)
# 6 bear and shrinking floe
B(6, "wind", 0.2); B(6, "waves", 0.2); B(6, "music_tense", 0.12, start=c(6, 1))
Q(6, c(6, 1) + 0.6, "thunk", 0.3)  # distant huff
t = c(6, 3) + 0.6
while t < D(6) - 0.6: Q(6, t, "thunder", 0.25); Q(6, t + 0.4, "splash", 0.35); t += 1.6
Q(6, c(6, 4) + 0.1, "pop", 0.4); Q(6, c(6, 4) + 1.0, "pop", 0.45)
# 7 the light
B(7, "wind", 0.35); B(7, "drone", 0.15, start=c(7, 3))
for k in range(3): Q(7, 0.6 + k * 0.5, "drip", 0.35)  # hollow slosh
Q(7, c(7, 1) + 0.2, "pop", 0.35)
B(7, "music_hope", 0.12, start=c(7, 3), end=c(7, 5) + 0.5, fadeout=1.0)
Q(7, c(7, 4) + 0.3, "sting", 0.3); Q(7, c(7, 6) + 0.5, "eerie", 0.35)
# 8 the crack
B(8, "wind", 0.3); B(8, "waves", 0.2)
Q(8, c(8, 0) + 0.2, "thunder", 0.9); Q(8, c(8, 1) + 0.4, "creak", 0.6); Q(8, c(8, 2) + 0.2, "thunder", 0.7)
B(8, "waves", 0.3, start=c(8, 3)); Q(8, c(8, 3) + 0.1, "bigwave", 0.5)
t = c(8, 3)
while t < D(8) - 0.3: Q(8, t, "thunk", 0.45); Q(8, t + 0.25, "thunk", 0.3); t += 0.8  # heartbeat
Q(8, c(8, 4), "sting", 0.55)
# 9 the throw
B(9, "wind", 0.25); B(9, "waves", 0.25); B(9, "music_tense", 0.14, end=c(9, 3) + 1.6)
thr = [c(9, 1) + 1.2, c(9, 2) + 0.1, c(9, 2) + 1.1, c(9, 3) - 0.9, c(9, 3) + 0.1]
for i, x in enumerate(thr):
    Q(9, x, "whoosh", 0.45)
    if i < 4: Q(9, x + 0.7, "splash", 0.45)
Q(9, thr[4] + 1.6, "thunk", 0.6); Q(9, thr[4] + 1.6, "ding", 0.4)
B(9, "music_hope", 0.16, start=thr[4] + 1.6)
for k in range(3): Q(9, c(9, 4) + 0.3 + k * 0.7, "splash", 0.3)
Q(9, c(9, 5) + 0.6, "pop", 0.4)
# 10 rescue
B(10, "wind", 0.25); B(10, "drone", 0.2, start=c(10, 0), fadein=3.0)  # engine growing
fire = c(10, 2) + 0.7; Q(10, fire, "thunk", 0.7); Q(10, fire + 0.05, "whoosh", 0.6); B(10, "rain", 0.12, start=fire, end=fire + 4)  # flare hiss
Q(10, c(10, 3), "horn", 0.75); Q(10, c(10, 4) + 0.3, "cheer", 0.45); B(10, "music_hope", 0.16, start=c(10, 3) + 0.5)
# 11 radar twist
B(11, "drone", 0.18)
t = 0.6
while t < D(11) - 1: Q(11, t, "tick", 0.35); t += 2.86  # radar ping (one per sweep)
Q(11, c(11, 2), "sting", 0.5); Q(11, c(11, 3), "eerie", 0.5); Q(11, c(11, 4) + 0.1, "pop", 0.5)
json.dump(dict(beds=beds, cues=cues), open(sys.argv[2], "w"), indent=0)
print(len(beds), "beds", len(cues), "cues")
