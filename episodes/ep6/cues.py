import json, sys
T = {s["id"]: s for s in json.load(open(sys.argv[1]))}
def c(sc, i): return T[sc]["captions"][i]["start"]
def D(sc): return T[sc]["duration"]
beds, cues = [], []
B = lambda sc, snd, g, **k: beds.append(dict(scene=sc, sound=snd, gain=g, **k))
Q = lambda sc, t, snd, g=0.5: cues.append(dict(scene=sc, t=round(t, 3), sound=snd, gain=g))
# storm = wind + rain; motor = drone; cable car sway = creak; light switch = tick; phone = ding; glass = crack via thunk+pop; scraping = dig
# 1 hook: rain drumming, wind, the creak of the swaying car, the light clicking off, the seat-shift creak
B(1, "rain", 0.35, fadein=0.2); B(1, "wind", 0.35, fadein=0.3); B(1, "drone", 0.12, end=c(1, 1) + 1.0, fadeout=0.1)
Q(1, 0.25, "thunder", 0.45); Q(1, 3.1, "thunder", 0.35); Q(1, 1.4, "creak", 0.3)
Q(1, c(1, 1) + 1.0, "tick", 0.6); Q(1, c(1, 1) + 1.05, "thunk", 0.25)
Q(1, c(1, 2) + 0.05, "creak", 0.55); Q(1, c(1, 2) + 1.2, "creak", 0.35); Q(1, c(1, 2) + 1.0, "eerie", 0.35)
Q(1, D(1) - 1.7, "sting", 0.55)
# 2 the station at dusk, the door, the line running, the wind rising, the motor groan, silence
B(2, "music_calm", 0.12, end=c(2, 3), fadeout=0.8); B(2, "wind", 0.12, end=c(2, 3)); B(2, "drone", 0.14, start=c(2, 2), end=c(2, 4) + 0.5, fadein=0.5, fadeout=0.15)
Q(2, c(2, 2) + 0.9, "thunk", 0.4)  # the door slides shut
B(2, "wind", 0.5, start=c(2, 3) - 0.3, end=c(2, 4) + 0.6, fadein=1.5, fadeout=0.4); B(2, "music_tense", 0.14, start=c(2, 3) + 0.5, end=c(2, 4) + 0.5, fadein=1.0, fadeout=0.3)
B(2, "rain", 0.2, start=c(2, 3) + 1.0, fadein=1.5)
Q(2, c(2, 4) + 0.1, "whoosh", 0.4); Q(2, c(2, 4) + 0.3, "creak", 0.45); Q(2, c(2, 4) + 0.4, "thunk", 0.5); Q(2, c(2, 4) + 1.2, "sting", 0.35)
# 3 the call: rain, phone tones, crackly voice (static), the ring back, the sting on the last line
B(3, "rain", 0.28); B(3, "wind", 0.15)
for k in range(3): Q(3, 0.6 + k * 1.1, "ding", 0.22)
B(3, "drone", 0.06, start=c(3, 1), end=c(3, 3), fadein=0.2, fadeout=0.2)  # the line hiss
B(3, "music_tense", 0.1, start=c(3, 3), fadein=1.0)
for k in range(2): Q(3, c(3, 4) + 0.1 + k * 0.5, "ding", 0.4)
Q(3, c(3, 5) + 0.2, "eerie", 0.35); Q(3, D(3) - 1.2, "sting", 0.6)
# 4 flashlight click, a squeak on the glass, the gust slam, the crack, the hiss of spray
B(4, "rain", 0.3); B(4, "wind", 0.2, end=c(4, 2)); Q(4, 0.25, "tick", 0.5)
Q(4, c(4, 1) + 0.6, "creak", 0.3); Q(4, c(4, 1) + 0.8, "eerie", 0.35)
B(4, "wind", 0.75, start=c(4, 2) + 0.1, end=c(4, 3) + 1.0, fadein=0.15, fadeout=0.8); Q(4, c(4, 2) + 0.3, "thunk", 0.65); Q(4, c(4, 2) + 0.35, "creak", 0.5)
Q(4, c(4, 2) + 0.45, "pop", 0.55); Q(4, c(4, 2) + 0.6, "pop", 0.4)
B(4, "rain", 0.35, start=c(4, 3) - 0.3, fadein=0.3)  # the spray hissing in
B(4, "music_tense", 0.12, start=c(4, 2), fadein=0.5)
# 5 rule #6; zipper, the backpack wedged in, the foil blanket crinkle, rain easing
B(5, "rain", 0.25, end=c(5, 3), fadeout=2.0); B(5, "rain", 0.1, start=c(5, 3)); B(5, "wind", 0.12)
Q(5, 0.45, "ding", 0.35); B(5, "music_calm", 0.08, start=c(5, 1), fadein=1.5)
Q(5, c(5, 2) + 0.2, "whoosh", 0.25); Q(5, c(5, 2) + 1.7, "thunk", 0.35)
for k in range(4): Q(5, c(5, 3) + 0.5 + k * 0.35, "whoosh", 0.12)  # crinkle
# 6 the jolt and screech, slow scraping steps, a heartbeat
B(6, "rain", 0.12); B(6, "wind", 0.15); Q(6, 0.5, "thunk", 0.7); Q(6, 0.55, "creak", 0.6); Q(6, 0.9, "creak", 0.45)
t = c(6, 1) + 0.4
while t < c(6, 4) + 2.5: Q(6, t, "dig", 0.18); t += 0.9
Q(6, c(6, 2) + 0.2, "tick", 0.45); B(6, "drone", 0.1, start=c(6, 1), fadein=1.0); B(6, "music_tense", 0.12, start=c(6, 2), fadein=1.0)
Q(6, c(6, 3) + 0.3, "eerie", 0.4); Q(6, c(6, 3) + 1.3, "thunk", 0.5); Q(6, D(6) - 1.0, "sting", 0.5)
# 7 wind fading, the motor humming back, lights buzzing, wheels rolling
B(7, "wind", 0.25, end=c(7, 2), fadeout=2.5); B(7, "rain", 0.12, end=c(7, 1) + 1.5, fadeout=1.0)
for k in range(5): Q(7, 0.6 + k * 0.9, "tick", 0.12)  # counting the hours
B(7, "drone", 0.2, start=c(7, 2), fadein=0.8); Q(7, c(7, 2) + 0.2, "ding", 0.3); Q(7, c(7, 2) + 0.25, "tick", 0.5); Q(7, c(7, 2) + 0.6, "tick", 0.4)
B(7, "music_hope", 0.1, start=c(7, 2) + 0.4, fadein=1.5); Q(7, c(7, 3) + 0.2, "whoosh", 0.25)
# 8 crew voices (cheer), boots on snow, the padlock rattle, quiet wind
B(8, "wind", 0.1); B(8, "music_hope", 0.1, end=c(8, 1), fadeout=1.0); Q(8, 1.4, "cheer", 0.25)
for k in range(4): Q(8, 1.8 + k * 0.45, "dig", 0.18)
B(8, "music_tense", 0.1, start=c(8, 1), fadein=1.0)
for k in range(3): Q(8, c(8, 2) + 0.5 + k * 0.18, "tick", 0.35)  # padlock rattle
Q(8, c(8, 3) + 0.5, "eerie", 0.4); Q(8, D(8) - 0.9, "sting", 0.45)
# 9 monitor hum, silence, a faint hum, the end sting
B(9, "drone", 0.08, end=c(9, 4)); B(9, "rain", 0.06, start=c(9, 1), end=c(9, 4) - 0.9)
Q(9, c(9, 2) + 0.3, "eerie", 0.4); Q(9, c(9, 3) + 1.2, "sting", 0.5); Q(9, c(9, 3) + 1.3, "eerie", 0.3)
B(9, "music_calm", 0.08, start=c(9, 4), fadein=1.0); Q(9, c(9, 4) + 0.1, "pop", 0.45)
json.dump(dict(beds=beds, cues=cues), open(sys.argv[2], "w"), indent=0)
print(len(beds), "beds", len(cues), "cues")
