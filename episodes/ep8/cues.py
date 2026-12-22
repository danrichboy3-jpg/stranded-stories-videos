import json, sys
T = {s["id"]: s for s in json.load(open(sys.argv[1]))}
def c(sc, i): return T[sc]["captions"][i]["start"]
def D(sc): return T[sc]["duration"]
beds, cues = [], []
B = lambda sc, snd, g, **k: beds.append(dict(scene=sc, sound=snd, gain=g, **k))
Q = lambda sc, t, snd, g=0.5: cues.append(dict(scene=sc, t=round(t, 3), sound=snd, gain=g))
# hissing water over sand = waves + rain (hiss); foghorn-like wind = wind + horn; fire catching = whoosh + fire bed; footsteps = dig; knock = hammer
# 1 hook: water hissing over the sand, distant waves, a low foghorn wind; the soft whump of the fire catching
B(1, "waves", 0.35, fadein=0.05); B(1, "rain", 0.18, end=c(1, 2) + 1.0, fadeout=0.5); B(1, "wind", 0.2)
Q(1, 0.1, "splash", 0.35); Q(1, 2.6, "horn", 0.18)
for k in range(6): Q(1, 0.6 + k * 0.9, "splash", 0.12)
B(1, "music_tense", 0.1, start=c(1, 1), fadein=1.0)
Q(1, c(1, 2) + 0.3, "whoosh", 0.45); Q(1, c(1, 2) + 0.35, "thunk", 0.3); B(1, "fire", 0.25, start=c(1, 2) + 0.4, fadein=0.3); Q(1, c(1, 2) + 1.2, "sting", 0.5)
# 2 the apartment: paper crinkle, the crayon, a knock, the door, Gus
B(2, "music_calm", 0.08, end=c(2, 3), fadeout=0.6)
Q(2, c(2, 1) + 0.2, "rope", 0.18); Q(2, c(2, 2) + 1.2, "eerie", 0.3); Q(2, c(2, 3) + 0.1, "whoosh", 0.18); B(2, "music_tense", 0.07, start=c(2, 2), end=c(2, 4), fadein=0.6, fadeout=0.4)
for k in range(3): Q(2, c(2, 4) + 0.05 + k * 0.3, "hammer", 0.4)
Q(2, c(2, 4) + 0.5, "creak", 0.35); Q(2, c(2, 5) + 1.9, "thunk", 0.35); Q(2, c(2, 5) + 0.4, "pop", 0.25)
B(2, "music_hope", 0.08, start=c(2, 5), fadein=0.5)
# 3 dawn harbour: gulls, a coughing outboard, message pings, the rule card, nine anchors
B(3, "gulls", 0.18); B(3, "waves", 0.14); B(3, "music_calm", 0.07, fadein=1.0)
for k in range(4): Q(3, c(3, 1) + 0.4 + k * 0.32, "thunk", 0.15 + 0.03 * (k % 2))   # pats on the bow / the motor coughing
Q(3, c(3, 1) + 0.6, "pop", 0.22)
Q(3, c(3, 2) + 0.3, "ding", 0.3); Q(3, c(3, 3) + 0.1, "ding", 0.3); Q(3, c(3, 4) + 0.15, "ding", 0.35)
for k in range(9): Q(3, c(3, 5) + 0.45 + k * 0.14, "ding", 0.14 + 0.01 * k)
# 4 fog: motor sputter, then silence, water lapping, a long hull scrape
B(4, "waves", 0.1); B(4, "drone", 0.1, end=c(4, 1) + 1.2, fadeout=0.4)
for k in range(5): Q(4, c(4, 1) + 0.1 + k * 0.28 + (0.2 if k > 2 else 0), "thunk", 0.3 - k * 0.04)
Q(4, c(4, 2) + 0.3, "eerie", 0.3); B(4, "music_tense", 0.1, start=c(4, 2), fadein=1.0)
Q(4, c(4, 3) + 0.6, "creak", 0.65); Q(4, c(4, 3) + 0.65, "thunk", 0.6); Q(4, c(4, 3) + 1.1, "creak", 0.45)
for k in range(4): Q(4, c(4, 3) + 1.4 + k * 0.5, "splash", 0.18)
# 5 low tide: gurgling water, wet sand underfoot, distant surf
B(5, "waves", 0.18); B(5, "wind", 0.12)
for k in range(6): Q(5, 0.2 + k * 0.4, "drip", 0.3)
Q(5, c(5, 1) + 0.5, "eerie", 0.3); Q(5, c(5, 2) + 0.9, "whoosh", 0.15)
for k in range(10): Q(5, c(5, 3) + 0.3 + k * 0.42, "dig", 0.15)
B(5, "music_tense", 0.08, start=c(5, 1), fadein=1.5)
# 6 the tide: rushing water, heavy breathing, Gus's lines, the fire catching (cuts the joke off)
B(6, "waves", 0.3, fadein=0.3); B(6, "rain", 0.12, start=c(6, 0), fadein=1.0); B(6, "music_tense", 0.12, fadein=0.5)
for k in range(12): Q(6, 0.5 + k * 1.1, "splash", 0.12 + 0.01 * k)
Q(6, c(6, 2) + 0.3, "whoosh", 0.2); Q(6, c(6, 5) + 0.2, "bigwave", 0.25)
Q(6, c(6, 7) + 0.35, "whoosh", 0.5); Q(6, c(6, 7) + 0.4, "thunk", 0.35); B(6, "fire", 0.25, start=c(6, 7) + 0.45, fadein=0.2); Q(6, c(6, 7) + 0.8, "sting", 0.45)
# 7 ashore: crackling fire, waves, a heartbeat on the footprints
B(7, "waves", 0.2); B(7, "fire", 0.25)
for k in range(5): Q(7, 0.3 + k * 0.7, "splash", 0.16)
for k in range(6): Q(7, c(7, 1) + 0.2 + k * 0.4, "dig", 0.14)
t = c(7, 3)
while t < D(7) - 0.3: Q(7, t, "thunk", 0.28); Q(7, t + 0.22, "thunk", 0.2); t += 0.9
Q(7, c(7, 4) + 0.6, "eerie", 0.4); B(7, "music_tense", 0.1, start=c(7, 3), fadein=0.5)
# 8 a happy sigh, grumbling, a loud branch snap, a shout
B(8, "waves", 0.15); B(8, "fire", 0.2); B(8, "music_calm", 0.07, end=c(8, 3), fadeout=0.2)
Q(8, 0.5, "pop", 0.2); Q(8, c(8, 2) + 0.2, "pop", 0.3)
for k in range(4): Q(8, c(8, 2) + 0.8 + k * 0.18, "dig", 0.15)
Q(8, c(8, 3) + 0.25, "thunk", 0.55); Q(8, c(8, 3) + 0.3, "rope", 0.4); Q(8, c(8, 3) + 0.35, "sting", 0.45); B(8, "music_tense", 0.1, start=c(8, 3) + 0.3)
# 9 footsteps in leaves, Ruth, Theo, the seaplane, the watch
B(9, "waves", 0.12); B(9, "fire", 0.15); B(9, "music_calm", 0.07, start=c(9, 2), fadein=1.0)
for k in range(5): Q(9, 0.2 + k * 0.35, "dig", 0.18)
Q(9, c(9, 1) + 0.1, "pop", 0.2)
for k in range(5): Q(9, c(9, 3) + 0.1 + k * 0.35, "dig", 0.14)
B(9, "gulls", 0.1, start=c(9, 4), end=c(9, 5), fadein=0.3, fadeout=0.3)
for k in range(6): Q(9, c(9, 5) + 0.4 + k * 0.5, "tick", 0.18)
# 10 the fire crackling, the wind dropping to silence
B(10, "fire", 0.22); B(10, "wind", 0.12, end=c(10, 2), fadeout=1.5); B(10, "waves", 0.1)
Q(10, c(10, 2) + 0.3, "eerie", 0.45); B(10, "music_tense", 0.1, start=c(10, 2), fadein=1.0)
Q(10, c(10, 4) + 0.6, "drip", 0.45); Q(10, c(10, 4) + 2.0, "drip", 0.35)
# 11 footsteps, crickets starting, Theo's line, a single drip from the tap
B(11, "crickets", 0.15, fadein=2.0); B(11, "music_tense", 0.09, fadein=1.0)
for k in range(14): Q(11, 0.3 + k * 0.45, "dig", 0.12)
Q(11, c(11, 3) + 0.2, "whoosh", 0.2); Q(11, c(11, 4) + 0.2, "tick", 0.4)
d = c(11, 5)
while d < D(11): Q(11, d + 0.4, "drip", 0.4); d += 1.1
Q(11, c(11, 6) + 0.4, "eerie", 0.35)
# 12 bubbling, Gus, relieved laughter, night waves
B(12, "crickets", 0.12); B(12, "fire", 0.22, start=c(12, 1)); B(12, "waves", 0.12, start=c(12, 1))
for k in range(4): Q(12, 0.3 + k * 0.33, "drip", 0.3)
B(12, "rain", 0.06, start=c(12, 1) + 0.4, end=c(12, 2) + 1.0, fadein=0.5, fadeout=0.5)   # the water boiling
Q(12, c(12, 3) + 0.2, "pop", 0.3); Q(12, c(12, 3) + 1.2, "cheer", 0.2)
B(12, "music_hope", 0.08, start=c(12, 3), end=D(12) - 1.0, fadein=0.4, fadeout=1.0)
# 13 3 a.m.: low waves, a soft paper slide, wax cracking
B(13, "waves", 0.12); B(13, "fire", 0.1); B(13, "crickets", 0.06)
Q(13, c(13, 1) + 0.3, "whoosh", 0.18); Q(13, c(13, 2) + 0.4, "eerie", 0.4); Q(13, c(13, 3) + 0.5, "rope", 0.25); Q(13, c(13, 3) + 0.8, "tick", 0.45)
B(13, "music_tense", 0.1, start=c(13, 2), fadein=1.0); Q(13, c(13, 4) + 0.2, "sting", 0.4)
# 14 waves, quick bare footsteps, silence, end sting
B(14, "waves", 0.14); B(14, "fire", 0.08)
Q(14, 0.4, "eerie", 0.45)
for k in range(8): Q(14, c(14, 1) + 0.5 + k * 0.4, "dig", 0.08)
for k in range(8): Q(14, c(14, 2) + 1.8 + k * 0.18, "dig", 0.18)
Q(14, c(14, 3) + 0.3, "bigwave", 0.3)
B(14, "music_tense", 0.11, start=c(14, 4), end=c(14, 6), fadein=0.5, fadeout=0.3); Q(14, c(14, 5) + 0.8, "sting", 0.55)
Q(14, c(14, 6) + 0.3, "pop", 0.45); B(14, "music_calm", 0.07, start=c(14, 6), fadein=1.0)
json.dump(dict(beds=beds, cues=cues), open(sys.argv[2], "w"), indent=0)
print(len(beds), "beds", len(cues), "cues")
