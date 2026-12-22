import json, sys
T = {s["id"]: s for s in json.load(open(sys.argv[1]))}
def c(sc, i): return T[sc]["captions"][i]["start"]
def D(sc): return T[sc]["duration"]
beds, cues = [], []
B = lambda sc, snd, g, **k: beds.append(dict(scene=sc, sound=snd, gain=g, **k))
Q = lambda sc, t, snd, g=0.5: cues.append(dict(scene=sc, t=round(t, 3), sound=snd, gain=g))
# engine = low drone; match strike = whoosh + pop; flare = whoosh + fire bed; horn blasts = horn
def strike(sc, t, g=0.35): Q(sc, t, "whoosh", g * 0.6); Q(sc, t + 0.05, "pop", g)
# 1 hook (dusk, wind): the engine fading, shouting, wind
B(1, "wind", 0.2); B(1, "waves", 0.1); B(1, "drone", 0.12, end=D(1), fadeout=D(1) - 0.5); B(1, "music_tense", 0.08, fadein=0.8)
Q(1, c(1, 1) + 0.3, "cheer", 0.12); Q(1, c(1, 2) + 0.4, "drip", 0.25); Q(1, c(1, 2) + 1.3, "drip", 0.2)
# 2 recap: whooshes between shots, the radio crackle, a clock tick on "Thursday"
B(2, "music_tense", 0.06, end=c(2, 4), fadeout=0.5)
for i in (1, 2, 3, 4): Q(2, c(2, i) - 0.05, "whoosh", 0.25)
B(2, "rain", 0.12, start=c(2, 3), end=c(2, 4), fadein=0.2, fadeout=0.2); Q(2, c(2, 3) + 0.3, "eerie", 0.25)
for k in range(3): Q(2, c(2, 4) + 0.5 + k * 0.6, "tick", 0.3)
B(2, "music_calm", 0.06, start=c(2, 4), fadein=0.8)
# 3 storm: wind, the door banging, crashing surf
B(3, "wind", 0.25); B(3, "rain", 0.18)
for k in range(5): Q(3, 0.2 + k * 0.55, "thunk", 0.3)
B(3, "waves", 0.25, start=c(3, 2), end=c(3, 3), fadein=0.2, fadeout=0.3); Q(3, c(3, 2) + 0.4, "bigwave", 0.4); Q(3, c(3, 2) + 2.0, "bigwave", 0.3)
Q(3, c(3, 3) + 2.5, "pop", 0.15); B(3, "waves", 0.2, start=c(3, 4), fadein=0.3); B(3, "music_hope", 0.06, start=c(3, 4), fadein=1.0)
# 4 the tide table: rain on the window, paper rustle
B(4, "rain", 0.1); B(4, "music_calm", 0.06, fadein=1.0)
Q(4, 0.6, "rope", 0.25); Q(4, c(4, 2) + 0.7, "ding", 0.2)
# 5 Steve: rope creak, the sea sucking back, gulls
B(5, "wind", 0.1)
Q(5, 0.4, "rope", 0.3); Q(5, 1.2, "rope", 0.25)
for k in range(4): Q(5, c(5, 1) + 0.3 + k * 0.5, "rope", 0.2)
B(5, "waves", 0.22, start=c(5, 2), fadein=0.3); B(5, "gulls", 0.12, start=c(5, 2) + 0.8, fadein=0.5); Q(5, c(5, 2) + 0.2, "whoosh", 0.3)
B(5, "music_tense", 0.07, start=c(5, 2), fadein=1.0)
# 6 the ridge: crashing wave, shout, rope strain, breathing
B(6, "waves", 0.25); B(6, "wind", 0.14); B(6, "music_tense", 0.1, fadein=0.6, end=c(6, 4) + 1.0, fadeout=1.0)
hit = c(6, 1) + 1.2
Q(6, hit - 0.25, "bigwave", 0.6); Q(6, hit, "splash", 0.5); Q(6, hit + 0.3, "cheer", 0.08)
Q(6, c(6, 2) + 0.6, "thunk", 0.3)
for k in range(4): Q(6, c(6, 3) + 0.2 + k * 0.45, "rope", 0.3)
Q(6, c(6, 4) + 1.2, "bigwave", 0.35); B(6, "music_hope", 0.06, start=c(6, 4), fadein=1.0)
# 7 slightly less useless: Gus's line, pencil scratch
B(7, "waves", 0.12); B(7, "music_calm", 0.07, fadein=0.8)
for k in range(3): Q(7, 0.3 + k * 0.35, "thunk", 0.12)
for k in range(8): Q(7, c(7, 2) + 0.8 + k * 0.2, "dig", 0.05)
Q(7, c(7, 3) + 0.3, "pop", 0.25)
# 8 three matches: wind, match strikes, hiss
B(8, "wind", 0.16); B(8, "music_tense", 0.07, start=c(8, 2), fadein=1.0)
for k in range(10): Q(8, c(8, 1) + 0.2 + k * 0.45, "dig", 0.1)
for k in range(5): Q(8, c(8, 2) + 0.3 + k * 0.3, "thunk", 0.15)
strike(8, c(8, 3) + 0.4); Q(8, c(8, 3) + 1.3, "drip", 0.3)
strike(8, c(8, 4) + 0.5); Q(8, c(8, 4) + 2.0, "whoosh", 0.25)
# 9 the white house: wind dropping, a low drone on the reveal
B(9, "wind", 0.12, end=c(9, 2), fadeout=1.0); Q(9, 0.7, "rope", 0.15)
for k in range(6): Q(9, c(9, 1) + 0.3 + k * 0.22, "dig", 0.05)
B(9, "drone", 0.12, start=c(9, 2), fadein=0.8); Q(9, c(9, 2) + 0.2, "eerie", 0.35); B(9, "music_tense", 0.09, start=c(9, 2), fadein=1.0)
Q(9, c(9, 4) + 2.0, "sting", 0.4)
# 10 the last match: strike, crackle, the distant engine
B(10, "wind", 0.08)
strike(10, 0.6, 0.4); B(10, "fire", 0.2, start=c(10, 1), fadein=1.0)
B(10, "drone", 0.14, start=c(10, 2), fadein=1.5); B(10, "music_hope", 0.08, start=c(10, 3), fadein=1.0, end=c(10, 5), fadeout=0.8)
Q(10, c(10, 4) + 0.2, "ding", 0.25); B(10, "music_tense", 0.08, start=c(10, 5), fadein=0.8)
# 11 Gloria on the stone: heartbeat, wind, a single bird
B(11, "wind", 0.12); B(11, "fire", 0.06, end=c(11, 1), fadeout=0.5)
for k in range(8): Q(11, 0.1 + k * 0.2, "dig", 0.14)
t = c(11, 1)
while t < D(11) - 0.4: Q(11, t, "thunk", 0.22); Q(11, t + 0.2, "thunk", 0.15); t += 0.9
Q(11, c(11, 1) + 0.4, "eerie", 0.35)
# 12 the bigger emergency: silence, a hiss, the flare roar, three horn blasts
lit = c(12, 5) + (c(12, 6) - c(12, 5)) * 0.42
B(12, "wind", 0.1); B(12, "drone", 0.1, end=c(12, 6), fadeout=1.0); B(12, "music_tense", 0.08, end=c(12, 5), fadeout=0.6)
Q(12, c(12, 2) + 0.15, "ding", 0.3)
Q(12, c(12, 5) + 0.4, "pop", 0.3); Q(12, lit - 0.1, "whoosh", 0.55); B(12, "fire", 0.3, start=lit, fadein=0.2)
B(12, "music_hope", 0.12, start=lit, fadein=0.6)
for k in range(3): Q(12, c(12, 6) + 1.6 + k * 1.1, "horn", 0.5)
# 13 Gus's joy, laughter, then quiet; soft bare footsteps
B(13, "fire", 0.2, end=c(13, 3), fadeout=0.8); B(13, "music_hope", 0.08, end=c(13, 3), fadeout=0.8); Q(13, 0.4, "cheer", 0.15)
for k in range(6): Q(13, c(13, 2) + 0.5 + k * 0.2, "dig", 0.05)
B(13, "wind", 0.08, start=c(13, 3)); Q(13, c(13, 3) + 0.3, "eerie", 0.35); B(13, "music_calm", 0.06, start=c(13, 3), fadein=1.0)
for k in range(2): Q(13, c(13, 4) + 0.6 + k * 0.3, "dig", 0.08)
for k in range(5): Q(13, c(13, 6) + 0.2 + k * 0.18, "dig", 0.07 - k * 0.01)
# 14 the patrol boat: engine hum, waves
B(14, "drone", 0.12); B(14, "waves", 0.15); B(14, "music_calm", 0.06, fadein=1.0)
Q(14, c(14, 1) + 2.2, "rope", 0.2); Q(14, c(14, 2) + 0.3, "sting", 0.3); Q(14, c(14, 3) + 0.3, "rope", 0.2)
# 15 come alone: paper, wax cracking, engine hum, end sting
B(15, "drone", 0.12); B(15, "waves", 0.12); B(15, "music_tense", 0.08, start=c(15, 1), end=c(15, 5), fadein=0.8, fadeout=0.5)
Q(15, 0.5, "rope", 0.25); Q(15, c(15, 1) + 0.4, "thunk", 0.2); Q(15, c(15, 1) + 0.45, "pop", 0.2); Q(15, c(15, 1) + 0.6, "eerie", 0.4)
Q(15, c(15, 2) + 0.2, "rope", 0.2)
for k in range(7): Q(15, c(15, 4) + 0.6 + k * ((c(15, 5) - c(15, 4) - 0.8) / 7), "tick", 0.2)
Q(15, c(15, 5) - 0.3, "sting", 0.55); Q(15, c(15, 5) + 0.3, "pop", 0.45); B(15, "music_calm", 0.07, start=c(15, 5), fadein=1.0)
json.dump(dict(beds=beds, cues=cues), open(sys.argv[2], "w"), indent=0)
print(len(beds), "beds", len(cues), "cues")
