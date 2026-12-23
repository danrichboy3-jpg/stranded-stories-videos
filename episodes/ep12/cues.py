import json, sys
T = {s["id"]: s for s in json.load(open(sys.argv[1]))}
def c(sc, i): return T[sc]["captions"][i]["start"]
def D(sc): return T[sc]["duration"]
beds, cues = [], []
B = lambda sc, snd, g, **k: beds.append(dict(scene=sc, sound=snd, gain=g, **k))
Q = lambda sc, t, snd, g=0.5: cues.append(dict(scene=sc, t=round(t, 3), sound=snd, gain=g))
def ticks(sc, a, b, step=0.9, g=0.15):
    t = a
    while t < b: Q(sc, t, "tick", g); t += step
# knocks on the steel door = thunk + hammer layered; the Keeper's ticking = tick; heavy steps = dig/thunk, small steps = pop
def knock(sc, t, g=0.5): Q(sc, t, "thunk", g); Q(sc, t + 0.01, "hammer", g * 0.6)
# 1 hook: three slow, heavy knocks (in sync with the door jolts in scenes.js), wind, a faint ticking
B(1, "wind", 0.22); B(1, "drone", 0.16, fadein=0.3); B(1, "music_tense", 0.08, fadein=0.8)
for t in (0.25, 1.05, 1.85): knock(1, t, 0.55)
ticks(1, 2.4, D(1) - 0.3, 0.9, 0.1)
Q(1, c(1, 2) + 0.3, "whoosh", 0.25); Q(1, c(1, 2) + 1.3, "thunk", 0.3)
# 2 recap: whooshes between memory shots, radio static, a low drone
B(2, "music_tense", 0.06, fadein=0.8); B(2, "drone", 0.08, fadein=0.8)
for i in (1, 2, 3): Q(2, c(2, i) - 0.05, "whoosh", 0.22)
Q(2, c(2, 1) + 0.2, "thunder", 0.35)
B(2, "rain", 0.07, start=(c(2, 1) + c(2, 2)) / 2, end=c(2, 2), fadein=0.1, fadeout=0.2)
Q(2, (c(2, 2) + c(2, 3)) / 2 + 0.1, "eerie", 0.3); B(2, "wind", 0.1, start=c(2, 3), fadein=0.3)
# 3 the rope line: howling wind, rope creak, the rule sting
B(3, "wind", 0.32); B(3, "music_tense", 0.06, fadein=1.0)
for k in range(5): Q(3, c(3, 2) + 0.4 + k * 0.45, "rope", 0.25)
Q(3, c(3, 3) + 0.2, "ding", 0.3); Q(3, c(3, 5) + 0.3, "pop", 0.2)
# 4 the empty shed: wind, the door banging, a drip, a sting on the empty shelf
B(4, "wind", 0.34, end=c(4, 2), fadeout=0.4); B(4, "wind", 0.12, start=c(4, 2), fadein=0.3); B(4, "music_tense", 0.07, fadein=0.8)
t = c(4, 1)
while t < D(4) - 0.2: Q(4, t, "thunk", 0.35 if t < c(4, 2) else 0.15); t += 1.5
Q(4, c(4, 2) + 0.6, "sting", 0.4); B(4, "drone", 0.1, start=c(4, 2), fadein=0.6)
for k in range(5): Q(4, c(4, 3) + 0.3 + k * 0.8, "drip", 0.14)
# 5 Barry, Big Sue and the others: a sad little tune; then the generator rumble and the gauge
B(5, "wind", 0.08, end=c(5, 2), fadeout=0.3); B(5, "music_calm", 0.07, end=c(5, 2), fadein=0.6, fadeout=0.4)
B(5, "drone", 0.14, start=c(5, 2), fadein=0.3); B(5, "music_tense", 0.07, start=c(5, 2), fadein=0.8)
for k in range(3): Q(5, c(5, 2) + 0.3 + k * 0.25, "pop", 0.18)
Q(5, (c(5, 2) + c(5, 3)) / 2 + 0.1, "ding", 0.25)
# 6 footprints from a window: Nadia, a slow drip, wind against glass
B(6, "wind", 0.08); B(6, "music_tense", 0.06, start=c(6, 2), fadein=0.8)
for k in range(6): Q(6, c(6, 2) + 0.5 + k * 1.1, "drip", 0.12)
Q(6, c(6, 4) + 0.4, "sting", 0.35)
# 7 ticking in the walls: loud slow ticking moving through the walls, silence, a small scrape overhead
B(7, "drone", 0.08, fadein=1.0); B(7, "music_tense", 0.05, fadein=1.0, end=c(7, 3), fadeout=0.3)
ticks(7, c(7, 0) + 0.6, c(7, 3) + 0.9, 0.9, 0.3)
Q(7, c(7, 3) + 1.6, "creak", 0.35); Q(7, c(7, 3) + 2.0, "dig", 0.18)
# 8 the crawlspace: breathing-quiet, a click of the flashlight, scrambling on wood, the vent flap clacking, then the drawing
Q(8, c(8, 0) + 0.4, "creak", 0.25); Q(8, c(8, 1) - 0.1, "pop", 0.22); B(8, "drone", 0.07, start=c(8, 1), fadein=0.8)
Q(8, c(8, 2) + 0.4, "eerie", 0.35); B(8, "music_calm", 0.05, start=c(8, 3), end=c(8, 5), fadein=0.6, fadeout=0.3)
for k in range(8): Q(8, c(8, 5) + 0.3 + k * 0.16, "dig", 0.14)
Q(8, c(8, 5) + 1.5, "thunk", 0.3); Q(8, c(8, 5) + 1.75, "thunk", 0.2)
B(8, "music_tense", 0.07, start=c(8, 6), fadein=0.8); Q(8, c(8, 7) + 0.3, "rope", 0.2)
# 9 the man in the storm: off-key singing cut off, the wind dropping to a hush, faint ticking, Nadia's line
B(9, "music_calm", 0.07, end=c(9, 0) + 2.0, fadeout=0.15); B(9, "wind", 0.25, end=c(9, 2), fadeout=1.5); B(9, "wind", 0.06, start=c(9, 2), fadein=0.5)
Q(9, c(9, 1) + 0.2, "eerie", 0.4); B(9, "music_tense", 0.08, start=c(9, 1), end=c(9, 5), fadein=0.6, fadeout=0.4)
ticks(9, c(9, 2), c(9, 5), 0.9, 0.12)
Q(9, c(9, 4) + 0.3, "sting", 0.35); Q(9, c(9, 6) + 1.6, "pop", 0.18)
# 10 night two: clunks of lights going off, the generator coughing, ticking right outside the door
for x in (0.5, 1.1, 1.7): Q(10, c(10, 0) + x, "thunk", 0.3)
B(10, "drone", 0.12, end=c(10, 3), fadeout=0.4)
for k in range(4): Q(10, c(10, 1) + 0.4 + k * 0.6, "pop", 0.15)
B(10, "music_calm", 0.05, start=c(10, 2), end=c(10, 3), fadein=0.6, fadeout=0.3)
ticks(10, c(10, 3) + 0.4, D(10) - 0.1, 0.9, 0.35); B(10, "music_tense", 0.07, start=c(10, 3), fadein=0.6)
# 11 three knocks: three knocks, three more, the handle's creak and clunk, heavy footsteps fading around the building
B(11, "wind", 0.12); B(11, "music_tense", 0.09, fadein=0.4); B(11, "drone", 0.12, fadein=0.6)
for x in (0.25, 0.95, 1.65): knock(11, c(11, 0) + x, 0.55)
Q(11, c(11, 1) + 0.25, "whoosh", 0.25); Q(11, c(11, 1) + 1.3, "thunk", 0.3)
for x in (0.1, 0.55, 1.0): knock(11, c(11, 3) + x, 0.5)
Q(11, c(11, 3) + 1.5, "creak", 0.45); Q(11, c(11, 3) + 3.0, "thunk", 0.4)
for k in range(7): Q(11, c(11, 4) + 0.3 + k * 0.6, "dig", 0.3 * (1 - k / 9))
# 12 the roof: small quick steps then heavy slow ones overhead, a soft thump in snow, silence, Felix's line
B(12, "music_tense", 0.08, end=c(12, 3), fadeout=0.5); B(12, "wind", 0.1)
for k in range(6): Q(12, c(12, 0) + 0.3 + k * 0.18, "pop", 0.2)
for k in range(4): Q(12, c(12, 0) + 2.0 + k * 0.7, "dig", 0.32)
Q(12, c(12, 1) + 0.9, "thunk", 0.3); Q(12, c(12, 2) + 0.3, "eerie", 0.3)
B(12, "music_calm", 0.06, start=c(12, 3), fadein=0.6); Q(12, c(12, 3) + 0.3, "creak", 0.3); Q(12, c(12, 4) + 1.8, "pop", 0.2)
# 13 a polite knock: one soft knock, the bolt scraping, the storm rushing in, then the wind dropping as he speaks, silence on the cut
B(13, "drone", 0.07, fadein=1.0, end=c(13, 5), fadeout=0.6)
Q(13, c(13, 0) + 2.3, "thunk", 0.3)
Q(13, c(13, 1) + 1.2, "creak", 0.4); Q(13, c(13, 1) + 1.9, "thunk", 0.25)
B(13, "wind", 0.38, start=c(13, 1) + 2.3, end=c(13, 5), fadein=0.4, fadeout=0.8); Q(13, c(13, 1) + 2.4, "whoosh", 0.4)
B(13, "music_tense", 0.08, start=c(13, 2), end=c(13, 5), fadein=0.8, fadeout=0.5); Q(13, c(13, 3) - 0.1, "sting", 0.45)
Q(13, c(13, 5) + 0.1, "eerie", 0.25); B(13, "music_calm", 0.06, start=c(13, 6), fadein=0.8)
json.dump(dict(beds=beds, cues=cues), open(sys.argv[2], "w"), indent=0)
print(len(beds), "beds", len(cues), "cues")
