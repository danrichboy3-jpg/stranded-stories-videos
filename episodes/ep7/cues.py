import json, sys
T = {s["id"]: s for s in json.load(open(sys.argv[1]))}
def c(sc, i): return T[sc]["captions"][i]["start"]
def D(sc): return T[sc]["duration"]
beds, cues = [], []
B = lambda sc, snd, g, **k: beds.append(dict(scene=sc, sound=snd, gain=g, **k))
Q = lambda sc, t, snd, g=0.5: cues.append(dict(scene=sc, t=round(t, 3), sound=snd, gain=g))
# rushing water = waves + rain (hiss); hull groan = creak + drone; alarm = tick pulses + music_tense; knocks = hammer; foghorn = horn
# 1 hook: rushing water, groaning hull, a far alarm, then silence on the small voice
B(1, "waves", 0.4, fadein=0.1, end=c(1, 2) + 2.2, fadeout=0.4); B(1, "rain", 0.25, end=c(1, 2) + 2.2, fadeout=0.4); B(1, "drone", 0.18, end=c(1, 2) + 2.0, fadeout=0.3)
Q(1, 0.1, "splash", 0.45); Q(1, 1.6, "creak", 0.45); Q(1, c(1, 1) + 0.6, "creak", 0.35)
for k in range(5): Q(1, 0.8 + k * 1.4, "tick", 0.12)
Q(1, c(1, 2) + 2.3, "eerie", 0.45); B(1, "waves", 0.12, start=c(1, 2) + 2.6)
Q(1, D(1) - 1.7, "sting", 0.55); Q(1, D(1) - 1.6, "horn", 0.25)
# 2 phone ring, gulls at the dock, the ship horn, a stream of message pings (comic beat)
B(2, "gulls", 0.18, end=c(2, 1), fadeout=0.4); B(2, "waves", 0.15, end=c(2, 1), fadeout=0.4); B(2, "music_calm", 0.1, end=c(2, 2), fadeout=1.0)
Q(2, 1.0, "horn", 0.35)
for k in range(3): Q(2, c(2, 1) + 0.05 + k * 0.35, "ding", 0.3)
B(2, "music_tense", 0.1, start=c(2, 2), end=c(2, 4), fadein=1.0, fadeout=0.5); Q(2, c(2, 2) + 2.0, "eerie", 0.3)
B(2, "gulls", 0.15, start=c(2, 4), end=c(2, 5), fadein=0.3, fadeout=0.3); B(2, "waves", 0.15, start=c(2, 4), end=c(2, 5)); Q(2, c(2, 4) + 0.2, "pop", 0.3)
Q(2, c(2, 5) + 1.0, "thunk", 0.35)
for k in range(14): Q(2, c(2, 5) + 2.0 + k * 0.13, "ding", 0.16 + 0.01 * k)
B(2, "music_calm", 0.08, start=c(2, 5), fadein=0.5)
# 3 foghorn booming, the life jacket buckles, rule card, the huge crunch, the alarm, the handle rattling
B(3, "waves", 0.12, end=c(3, 3) + 1.5); Q(3, 0.6, "horn", 0.45); Q(3, 3.0, "horn", 0.4)
Q(3, c(3, 1) + 0.9, "whoosh", 0.2); Q(3, c(3, 1) + 1.8, "tick", 0.5); Q(3, c(3, 1) + 2.3, "tick", 0.5)
Q(3, c(3, 2) + 0.15, "ding", 0.35); B(3, "music_calm", 0.07, start=c(3, 2), end=c(3, 3) + 1.4, fadein=1.0, fadeout=0.2)
Q(3, c(3, 3) + 1.45, "thunk", 0.8); Q(3, c(3, 3) + 1.5, "bigwave", 0.55); Q(3, c(3, 3) + 1.6, "creak", 0.6); Q(3, c(3, 3) + 2.3, "creak", 0.45)
Q(3, c(3, 4), "thunk", 0.4); B(3, "drone", 0.15, start=c(3, 3) + 1.5, fadein=0.3); B(3, "music_tense", 0.12, start=c(3, 4) + 0.6, fadein=0.4)
for k in range(10): Q(3, c(3, 4) + 0.7 + k * 0.42, "tick", 0.2)   # the alarm whooping
for k in range(6): Q(3, c(3, 4) + 1.0 + k * 0.5, "rope", 0.3)    # the handle rattling
# 4 banging, muffled shouting under the alarm, water hissing, three small knocks, silence
B(4, "rain", 0.22, end=c(4, 3) + 1.0, fadeout=0.2); B(4, "drone", 0.14, end=c(4, 3) + 1.0, fadeout=0.2); B(4, "music_tense", 0.1, end=c(4, 3), fadeout=0.5)
for k in range(6): Q(4, 0.6 + k * 0.6, "rope", 0.25)
for k in range(6): Q(4, c(4, 1) + 0.3 + k * 0.45, "hammer", 0.4)
for k in range(8): Q(4, 0.3 + k * 1.3, "tick", 0.12)
Q(4, c(4, 2) + 0.2, "ding", 0.25); Q(4, c(4, 2) + 0.6, "pop", 0.25)
for k, dt in enumerate([1.2, 1.65, 2.1]): Q(4, c(4, 3) + dt, "hammer", 0.55)
Q(4, c(4, 3) + 3.0, "eerie", 0.45); Q(4, D(4) - 0.9, "sting", 0.4)
# 5 the soft voice, a metal scrape, splashing, a pipe bang, the hull groan
B(5, "rain", 0.12, start=c(5, 1)); B(5, "drone", 0.12, start=c(5, 1), fadein=0.5); Q(5, 0.2, "eerie", 0.35)
Q(5, c(5, 1) + 0.1, "tick", 0.5); Q(5, c(5, 1) + 0.6, "creak", 0.55); Q(5, c(5, 2) + 0.5, "creak", 0.5); Q(5, c(5, 2) + 1.1, "thunk", 0.4)
for k in range(5): Q(5, c(5, 3) + 0.3 + k * 0.75, "splash", 0.18)
Q(5, c(5, 4) + 0.5, "thunk", 0.7); Q(5, c(5, 4) + 0.55, "pop", 0.5); B(5, "rain", 0.35, start=c(5, 4) + 0.5, fadein=0.1)
Q(5, c(5, 4) + 1.2, "creak", 0.55); B(5, "music_tense", 0.1, start=c(5, 3), fadein=1.0)
# 6 water lapping, the alarm fading out, a faint child's hum (eerie), heartbeat (thunk pairs)
B(6, "waves", 0.12); B(6, "drone", 0.08, end=c(6, 1), fadeout=2.0); Q(6, 0.6, "eerie", 0.4)
t = c(6, 1)
while t < D(6) - 0.3: Q(6, t, "thunk", 0.28); Q(6, t + 0.22, "thunk", 0.2); t += 0.95
Q(6, c(6, 3) + 0.5, "eerie", 0.4); Q(6, D(6) - 1.2, "sting", 0.5)
# 7 feet on metal stairs, shouting, whistles, the winch, then quiet on the empty hand
for k in range(9): Q(7, 0.4 + k * 0.42, "tick", 0.3)
B(7, "wind", 0.25, start=c(7, 1), end=c(7, 4) + 1.8, fadein=0.3, fadeout=0.4); B(7, "waves", 0.25, start=c(7, 1), end=c(7, 4) + 1.8, fadeout=0.4)
Q(7, c(7, 1) + 0.1, "whoosh", 0.35); Q(7, c(7, 1) + 0.4, "cheer", 0.18); Q(7, c(7, 2) + 0.3, "horn", 0.3)
for k in range(3): Q(7, c(7, 2) + 1.0 + k * 0.6, "ding", 0.18)   # whistles
B(7, "music_tense", 0.13, start=c(7, 1), end=c(7, 4) + 1.8, fadein=0.5, fadeout=0.2)
for k in range(5): Q(7, c(7, 3) + 0.2 + k * 0.25, "rope", 0.28)   # the winch
Q(7, c(7, 3) + 2.2, "thunk", 0.45)
Q(7, c(7, 4) + 2.0, "eerie", 0.35); B(7, "waves", 0.08, start=c(7, 4) + 1.8)
# 8 engine hum, gulls, quiet voices, paper rustle
B(8, "drone", 0.08); B(8, "gulls", 0.12); B(8, "waves", 0.15); B(8, "music_hope", 0.09, end=c(8, 2), fadeout=1.0)
Q(8, c(8, 2) + 0.3, "whoosh", 0.15); Q(8, c(8, 3) + 0.1, "whoosh", 0.2); B(8, "music_tense", 0.1, start=c(8, 2), fadein=1.0)
Q(8, c(8, 3) + 2.0, "eerie", 0.4); Q(8, D(8) - 0.8, "sting", 0.45)
# 9 quiet room, paper crinkle, a faint foghorn far away, the end sting
B(9, "music_calm", 0.06, end=c(9, 3), fadeout=0.5); Q(9, 1.3, "whoosh", 0.15); Q(9, c(9, 1) + 0.1, "whoosh", 0.12)
Q(9, c(9, 3) + 0.1, "whoosh", 0.15); Q(9, c(9, 3) + 0.3, "eerie", 0.45); Q(9, c(9, 3) + 1.6, "horn", 0.12)
B(9, "music_tense", 0.08, start=c(9, 3), end=c(9, 4), fadein=0.5, fadeout=0.3); Q(9, c(9, 4) + 0.3, "pop", 0.45); B(9, "music_calm", 0.08, start=c(9, 4), fadein=1.0)
json.dump(dict(beds=beds, cues=cues), open(sys.argv[2], "w"), indent=0)
print(len(beds), "beds", len(cues), "cues")
