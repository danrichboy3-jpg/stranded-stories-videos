import json, sys
T = {s["id"]: s for s in json.load(open(sys.argv[1]))}
def c(sc, i): return T[sc]["captions"][i]["start"]
def D(sc): return T[sc]["duration"]
beds, cues = [], []
B = lambda sc, snd, g, **k: beds.append(dict(scene=sc, sound=snd, gain=g, **k))
Q = lambda sc, t, snd, g=0.5: cues.append(dict(scene=sc, t=round(t, 3), sound=snd, gain=g))
# knock = thunk + hammer (heavy, slow); footsteps = dig; lantern creak = creak; fire catching = whoosh + fire bed; static = rain bed, high and short
def knock(sc, t, g=0.55): Q(sc, t, "thunk", g); Q(sc, t + 0.01, "hammer", g * 0.5)
# times match scenes.js knocks1() / knocks12()
a = c(1, 2); b = max(a + 2.3, D(1) - 1.9)
K1 = [0.15, 0.85, 1.55, a + 0.05, a + 0.6, a + 1.15, b, b + 0.55, b + 1.1]
K12 = [c(12, 3) + 0.55, c(12, 3) + 1.15, c(12, 3) + 1.75]
# 1 hook: rain outside, a low hum, three slow knocks, silence, three more (and three more)
B(1, "rain", 0.12); B(1, "drone", 0.14, fadein=0.3); B(1, "music_tense", 0.08, start=c(1, 1), fadein=1.0)
for i, k in enumerate(K1): knock(1, k, 0.6 if i < 6 else 0.5)
Q(1, c(1, 1) + 0.2, "eerie", 0.35)
# 2 recap: soft whooshes between flashes, waves, birds at dawn
B(2, "waves", 0.14); B(2, "music_calm", 0.06, end=c(2, 1), fadeout=0.5)
for i in (1, 2, 3, 4): Q(2, c(2, i) - 0.05, "whoosh", 0.25)
Q(2, (c(2, 1) + c(2, 2)) / 2 - 0.05, "whoosh", 0.2); B(2, "music_tense", 0.06, start=c(2, 1), end=c(2, 4), fadein=0.5, fadeout=0.4)
B(2, "gulls", 0.12, start=c(2, 4), fadein=0.5); Q(2, c(2, 3) + 0.4, "eerie", 0.25)
# 3 dawn camp: wood clattering down, pencil scratches, gulls
B(3, "waves", 0.12); B(3, "gulls", 0.1); B(3, "music_calm", 0.07, fadein=1.0)
for k in range(5): Q(3, c(3, 1) - 0.3 + k * 0.08, "thunk", 0.22 - k * 0.03)
for k in range(6): Q(3, c(3, 2) + 1.2 + k * 0.22, "dig", 0.06)
for k in range(5): Q(3, c(3, 4) + 0.3 + k * 0.2, "dig", 0.06)
Q(3, c(3, 5) + 0.3, "pop", 0.3)
# 4 fog: footsteps on wet sand, waves, a creak like a lantern handle far out
B(4, "waves", 0.18); B(4, "wind", 0.12)
for k in range(10): Q(4, 0.2 + k * 0.45, "dig", 0.12)
Q(4, c(4, 1) + 0.4, "eerie", 0.35); B(4, "music_tense", 0.09, start=c(4, 1), fadein=1.0)
for k in range(4): Q(4, c(4, 2) + 0.3 + k * 0.6, "drip", 0.2)
for k in range(3): Q(4, c(4, 4) + 0.5 + k * 1.3, "creak", 0.22)
Q(4, c(4, 4) + 0.3, "sting", 0.35)
# 5 Gary: a beat of quiet, then Ruth's stick tapping off fast
B(5, "waves", 0.14); B(5, "wind", 0.1)
Q(5, c(5, 1) + 0.1, "pop", 0.18)
for k in range(10): Q(5, c(5, 2) + 1.7 + k * 0.22, "thunk", 0.1)
# 6 the lighthouse: wind, iron stairs clanging, the fire catching three times, the rule card
B(6, "wind", 0.16); B(6, "waves", 0.12); B(6, "music_hope", 0.07, start=c(6, 3), fadein=1.0)
for k in range(8): Q(6, c(6, 1) + 0.2 + k * 0.4, "hammer", 0.1)
Q(6, c(6, 2) + 0.3, "eerie", 0.25)
for i in range(3): Q(6, c(6, 3) + 0.8 + i * 1.0, "whoosh", 0.35); Q(6, c(6, 3) + 0.85 + i * 1.0, "thunk", 0.2)
B(6, "fire", 0.22, start=c(6, 3) + 0.9, fadein=0.3)
Q(6, c(6, 4) + 0.1, "ding", 0.3)
# 7 Gloria is gone: zip, rummaging, silence, a sting on the print, Gus deflating
B(7, "wind", 0.12); B(7, "fire", 0.15)
Q(7, 0.3, "rope", 0.3)
for k in range(5): Q(7, 0.8 + k * 0.25, "dig", 0.12)
Q(7, c(7, 2) + 0.3, "sting", 0.5); B(7, "music_tense", 0.08, start=c(7, 2), end=c(7, 4), fadein=0.3, fadeout=0.6)
Q(7, c(7, 3) + 0.8, "thunk", 0.3)
# 8 the envelope: wind, paper, a low sting on the green seal; the sand words flash
B(8, "wind", 0.12); B(8, "fire", 0.14)
Q(8, c(8, 1) - 0.2, "rope", 0.25); Q(8, c(8, 1) + 0.3, "eerie", 0.4); Q(8, c(8, 2) + 0.1, "rope", 0.2)
B(8, "music_tense", 0.09, start=c(8, 1), fadein=0.8)
Q(8, c(8, 3) - 0.05, "whoosh", 0.3); Q(8, c(8, 3) + 1.3, "whoosh", 0.25); Q(8, c(8, 4) + 0.3, "sting", 0.45)
# 9 the confession: fire crackle, then a branch creak in the trees
B(9, "fire", 0.2); B(9, "wind", 0.08); B(9, "music_tense", 0.07, fadein=1.5)
Q(9, c(9, 4) + 1.8, "creak", 0.35); Q(9, c(9, 4) + 2.6, "eerie", 0.35)
# 10 binoculars: wind, faint quick footsteps, a heartbeat that stops when he turns
B(10, "wind", 0.14); B(10, "fire", 0.1, end=c(10, 2), fadeout=0.5); B(10, "music_tense", 0.1, start=c(10, 2), fadein=0.8)
t = c(10, 2)
while t < c(10, 5) + 0.6: Q(10, t, "dig", 0.07); t += 0.17
t = c(10, 3)
while t < c(10, 6) + 1.0: Q(10, t, "thunk", 0.25); Q(10, t + 0.2, "thunk", 0.17); t += 0.85
for k in range(3): Q(10, c(10, 4) + 0.3 + k * 0.9, "creak", 0.18)
Q(10, c(10, 5) + 0.7, "whoosh", 0.2); Q(10, c(10, 6) + 1.4, "sting", 0.55)
# 11 rain, hissing steam, the door slam, silence
B(11, "rain", 0.32, end=c(11, 2) + 0.6, fadein=0.8, fadeout=0.4); B(11, "wind", 0.2, end=c(11, 2) + 0.6, fadeout=0.4)
for i in range(3): Q(11, c(11, 1) + 0.5 + i * 1.0, "splash", 0.2)
Q(11, c(11, 2) + 1.0, "thunk", 0.7); Q(11, c(11, 2) + 1.02, "hammer", 0.3)
B(11, "rain", 0.08, start=c(11, 2) + 1.0); B(11, "drone", 0.07, start=c(11, 3), fadein=1.0)
# 12 midnight: rain, a slow loud tick-tock outside, then three heavy knocks
B(12, "rain", 0.08); B(12, "drone", 0.1, fadein=0.5)
t = 0.3
while t < c(12, 3) + 0.4: Q(12, t, "tick", 0.35 if t > c(12, 2) else 0.25); t += 0.75
for k in K12: knock(12, k, 0.65)
B(12, "music_tense", 0.1, start=c(12, 2), fadein=1.0); Q(12, c(12, 3) + 1.9, "eerie", 0.35)
# 13 footsteps circling the tower and fading; waves; Gus's whisper; a breath of relief
B(13, "rain", 0.06); B(13, "waves", 0.1, start=c(13, 1), end=c(13, 2), fadein=0.3, fadeout=0.3)
for k in range(12): Q(13, 0.4 + k * 0.55, "dig", 0.3 * (1 - k / 13))
Q(13, c(13, 1) + 0.6, "splash", 0.18); Q(13, c(13, 1) + 1.8, "splash", 0.12)
B(13, "music_tense", 0.07, end=c(13, 2), fadeout=0.8); B(13, "music_calm", 0.06, start=c(13, 4), fadein=0.8)
# 14 static rising; Mr. Vale's voice; end sting
B(14, "rain", 0.1, start=0.2, end=c(14, 3) + 3.0, fadein=0.8, fadeout=0.5); B(14, "drone", 0.1)
Q(14, 0.25, "eerie", 0.45); B(14, "music_tense", 0.1, start=c(14, 1), end=c(14, 4), fadein=0.5, fadeout=0.3)
Q(14, c(14, 4) - 0.3, "sting", 0.55); Q(14, c(14, 4) + 0.3, "pop", 0.45); B(14, "music_calm", 0.07, start=c(14, 4), fadein=1.0)
json.dump(dict(beds=beds, cues=cues), open(sys.argv[2], "w"), indent=0)
print(len(beds), "beds", len(cues), "cues")
