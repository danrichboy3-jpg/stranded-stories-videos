import json, sys
T = {s["id"]: s for s in json.load(open(sys.argv[1]))}
def c(sc, i): return T[sc]["captions"][i]["start"]
def D(sc): return T[sc]["duration"]
beds, cues = [], []
B = lambda sc, snd, g, **k: beds.append(dict(scene=sc, sound=snd, gain=g, **k))
Q = lambda sc, t, snd, g=0.5: cues.append(dict(scene=sc, t=round(t, 3), sound=snd, gain=g))
# the avalanche = thunder + drone + wind; fists on steel = thunk/hammer; generator = drone
# 1 hook: deep roar building, fists on the steel door, wind
B(1, "wind", 0.3); B(1, "drone", 0.2, fadein=0.3); B(1, "music_tense", 0.08, fadein=0.8)
Q(1, 0.1, "thunder", 0.5); Q(1, c(1, 2), "thunder", 0.45)
for k in range(10): Q(1, c(1, 1) + 0.1 + k * 0.33, "hammer", 0.3)
# 2 recap: whooshes between shots, paper, low drone
B(2, "wind", 0.08, end=c(2, 1), fadeout=0.4); B(2, "music_tense", 0.06, fadein=0.8)
for i in (1, 2, 3, 4, 5): Q(2, c(2, i) - 0.05, "whoosh", 0.22)
B(2, "waves", 0.12, start=c(2, 1), end=c(2, 3), fadein=0.3, fadeout=0.3)
Q(2, c(2, 2) + 0.5, "rope", 0.2); Q(2, c(2, 3) + 0.3, "rope", 0.2); Q(2, c(2, 4) + 0.3, "eerie", 0.3); Q(2, c(2, 5) + 0.5, "rope", 0.2)
B(2, "drone", 0.08, start=c(2, 3), fadein=0.8)
# 3 dawn: a knock, message pings
B(3, "music_calm", 0.07, fadein=0.8)
for k in range(3): Q(3, 0.15 + k * 0.25, "thunk", 0.3)
Q(3, c(3, 2) + 0.6, "ding", 0.25); Q(3, c(3, 2) + 1.7, "ding", 0.25)
# 4 the road end: wind, the snowcat starting
B(4, "wind", 0.2); B(4, "music_tense", 0.06, fadein=1.0)
Q(4, c(4, 1) + 0.6, "rope", 0.2)
B(4, "drone", 0.12, start=c(4, 3), fadein=0.4); Q(4, c(4, 3) + 0.2, "thunk", 0.25)
# 5 the switchbacks: engine grind, singing cut off, wind
B(5, "drone", 0.14); B(5, "wind", 0.15, start=c(5, 1), fadein=0.5); B(5, "music_calm", 0.06, end=c(5, 3), fadeout=0.3)
Q(5, c(5, 3) + 0.2, "pop", 0.2); B(5, "music_tense", 0.08, start=c(5, 3), fadein=0.8); Q(5, c(5, 4) + 0.3, "eerie", 0.35)
# 6 the crack: thunder crack, rising roar, running feet, door bang
B(6, "wind", 0.22); B(6, "music_tense", 0.1, start=c(6, 1), fadein=0.4)
Q(6, c(6, 1) + 0.35, "thunder", 0.6); B(6, "drone", 0.22, start=c(6, 1) + 0.4, fadein=1.5)
for k in range(12): Q(6, c(6, 2) + 0.4 + k * 0.28, "dig", 0.12)
for k in range(8): Q(6, c(6, 3) + 0.6 + k * 0.32, "hammer", 0.3)
Q(6, c(6, 4) + 1.6, "thunk", 0.5); Q(6, c(6, 4) + 1.0, "thunder", 0.4)
# 7 inside: bodies, door slam, a long rumble, then silence
B(7, "drone", 0.18, end=c(7, 2), fadeout=1.2)
Q(7, 0.3, "thunk", 0.35); Q(7, 0.5, "thunk", 0.3); Q(7, 0.85, "hammer", 0.5); Q(7, c(7, 1) + 0.2, "thunder", 0.4); Q(7, c(7, 2) + 0.3, "sting", 0.35)
B(7, "music_calm", 0.05, start=c(7, 3) + 1.0, fadein=1.0)
# 8 Big Linda: scraping, wind, a sad little tune
B(8, "wind", 0.1); B(8, "music_calm", 0.07, fadein=1.0)
for k in range(6): Q(8, c(8, 1) + 0.2 + k * 0.22, "dig", 0.12)
Q(8, c(8, 4) + 0.9, "pop", 0.2)
# 9 no power: lights clunking off, generator rumble, radio static
Q(9, 0.9, "thunk", 0.4); Q(9, 1.0, "pop", 0.25)
for k in range(3): Q(9, c(9, 1) + 0.2 + k * 0.45, "rope", 0.25)
B(9, "drone", 0.14, start=c(9, 1) + 1.2, fadein=0.3); B(9, "rain", 0.06, start=c(9, 3), fadein=0.3); B(9, "wind", 0.12, start=c(9, 2) + 1.5, end=c(9, 3), fadein=0.2, fadeout=0.3)
B(9, "music_tense", 0.07, start=c(9, 3), fadein=0.8); Q(9, c(9, 3) + 0.3, "ding", 0.25)
# 10 water: dry tap squeak, the stove hiss, bubbling
B(10, "music_calm", 0.07, fadein=0.8); Q(10, 0.5, "creak", 0.25)
Q(10, c(10, 1) + 0.6, "pop", 0.2); B(10, "fire", 0.08, start=c(10, 1) + 1.2, fadein=0.5)
B(10, "music_hope", 0.07, start=c(10, 3), fadein=1.0)
for k in range(5): Q(10, c(10, 3) + 0.4 + k * 0.4, "drip", 0.1)
# 11 the roof: howling wind, rope creak, radio crackle
B(11, "wind", 0.35, end=c(11, 4), fadeout=0.3); B(11, "music_tense", 0.09, end=c(11, 4), fadeout=0.5)
Q(11, c(11, 2) + 0.2, "whoosh", 0.35); Q(11, c(11, 2) + 0.6, "rope", 0.45); Q(11, c(11, 2) + 0.9, "rope", 0.3)
for k in range(4): Q(11, c(11, 3) + 0.8 + k * 0.4, "rope", 0.12)
B(11, "rain", 0.08, start=c(11, 4), fadein=0.1); Q(11, c(11, 4) + 0.1, "ding", 0.25)
# 12 nobody works here: radio voice with static, a long silence, the radio dying to hiss
B(12, "rain", 0.06, end=c(12, 3), fadeout=0.2); B(12, "rain", 0.06, start=c(12, 4), end=c(12, 6), fadein=0.1, fadeout=0.3)
B(12, "music_tense", 0.07, start=c(12, 4), fadein=0.6); Q(12, c(12, 4) + 0.6, "sting", 0.4)
B(12, "rain", 0.1, start=c(12, 6) + 0.4, fadein=0.2); Q(12, c(12, 6) + 0.3, "pop", 0.25)
# 13 the ghost: wind, creaking building
B(13, "wind", 0.12); B(13, "music_tense", 0.06, fadein=1.0)
for k in range(3): Q(13, 0.4 + k * 1.3, "creak", 0.2)
Q(13, c(13, 1) + 0.5, "thunk", 0.2); Q(13, c(13, 2) + 0.3, "eerie", 0.35)
B(13, "music_calm", 0.05, start=c(13, 5), fadein=0.8); Q(13, c(13, 6) + 1.5, "pop", 0.2)
# 14 the visitor book: door creak, pages, a low drone on the fresh crayon
B(14, "wind", 0.06); Q(14, 0.2, "creak", 0.3)
Q(14, c(14, 1) + 0.6, "rope", 0.2); Q(14, c(14, 2) + 0.2, "rope", 0.2); Q(14, c(14, 3) + 0.3, "eerie", 0.3)
B(14, "drone", 0.14, start=c(14, 4), fadein=0.5); Q(14, c(14, 4) + 0.9, "sting", 0.45)
# 15 the green light: wind, a faint slow ticking under it, silence on the cut
B(15, "wind", 0.14, end=c(15, 3), fadeout=0.6); Q(15, 0.3, "dig", 0.2); Q(15, 0.7, "dig", 0.2)
Q(15, c(15, 1) + 0.2, "eerie", 0.4); B(15, "music_tense", 0.08, start=c(15, 1), end=c(15, 3), fadein=0.6, fadeout=0.4)
t = c(15, 2)
while t < c(15, 3) - 0.3: Q(15, t, "tick", 0.15); t += 0.9
Q(15, c(15, 3) - 0.2, "sting", 0.5); B(15, "music_calm", 0.06, start=c(15, 3), fadein=1.0)
json.dump(dict(beds=beds, cues=cues), open(sys.argv[2], "w"), indent=0)
print(len(beds), "beds", len(cues), "cues")
