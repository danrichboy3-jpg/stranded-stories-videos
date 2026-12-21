# Episode 6: My Cable Car Stopped 300 Feet Above a Frozen River

Narrator: Leo (orange shirt, blue jeans, brown hair), in a dark blue rain shell over the orange shirt, a dark green knit hat, grey gloves and a small black backpack.
Setting: a small enclosed cable car (gondola) hanging on a single cable over a deep, rocky mountain gorge with a frozen river far below; bottom station at dusk, top station at dawn. (Previous episode: snowed-in ranger cabin, so no repeat.)
Look: blocky, original characters and props only. No logos, no brand names, no real places. The cable car, stations and phone are plain and unbranded.
Mystery: the small boy in an orange shirt with Leo's face (ep4, ep5). Never shown directly until the security video in scene 9, and even there only grainy, from the ceiling camera. Before that: a fading handprint, footprints on the roof, footprints in the snow.
Safety: Leo never leaves the car or climbs on it. He stays put, stays dry and waits for rescue, as the rule says.

Length target (Analyst TEST rule, ep6 on): 471 words. Part 1 = scenes 1–3 (159 words, about 53 s), Part 2 = scenes 4–6 (151 words, about 51 s), Part 3 = scenes 7–9 (161 words, about 54 s). The cuts fall on the scene boundaries nearest one third and two thirds of the narration, which is where `tools/assemble.py` cuts.

## Scene 1: Hook (night, storm)
- Setting: the cable car hanging alone in the dark over the gorge, freezing rain streaking past.
- Hero: Leo grips the bench as the interior light and heater fan die; then freezes as the car rocks, looking at the empty seat beside him.
- Camera: wide shot from far below, the tiny car on a thin cable; snap to interior, light clicking off; close-up of Leo's eyes sliding sideways to the empty seat.
- Props: cable car interior (two benches, windows, roof window, ceiling camera with a red dot), flashlight.
- On-screen titles: "NIGHT 1", "300 FT UP". Title card: "STUCK".
- Sound: motor whine cutting off, click of lights, rain drumming on metal, a slow creak as the car sways.

## Scene 2: How it started (dusk)
- Setting: the bottom station at dusk, then the car leaving over the gorge; dark clouds over the ridge.
- Hero: Leo looks up the mountain; steps into the last empty car; halfway across, watches the storm roll in; the car stops.
- Camera: wide of the mountain with the cable line rising; Leo framed alone in the car window; side shot as clouds swallow the ridge; close-up of the cable wheel stopping.
- Props: unbranded cable car, station platform, "LAST CAR" sign (plain text).
- On-screen titles: "THE 6TH TIME", "DAY 1".
- Sound: station hum, door sliding shut, rising wind, motor groan, sudden silence.

## Scene 3: The call (night) — END OF PART 1
- Setting: dark car interior lit by the phone screen.
- Hero: Leo calls the station, listens, looks at the time on the phone, then the phone rings again and he slowly looks at the ceiling camera.
- Camera: close-up of the phone (one bar, unbranded); close-up of Leo's face in blue phone light; slow push-in on the ceiling camera's red dot.
- Props: phone, ceiling camera.
- On-screen titles: "11 HOURS TO FIRST LIGHT".
- Sound: phone ring, crackly voice, rain, a sharp sting on the last line.
- **Part 1 ends on:** "Who's that with you? Our camera shows two people in your car."

## Scene 4: The handprint (night)
- Setting: car interior in flashlight beam.
- Hero: Leo swings the flashlight across the empty seat; finds a small handprint fading on the fogged window; a gust slams the car; the window cracks and rain sprays onto him.
- Camera: flashlight beam sweeping; close-up of the small handprint fading; hard shake as the gust hits; close-up of the crack spreading.
- Props: flashlight, fogged window, small handprint.
- On-screen titles: "NIGHT 1".
- Sound: flashlight click, a soft squeak on glass, wind slam, glass crack, hissing spray.

## Scene 5: Stay dry (night)
- Setting: car interior, rain dripping from the crack.
- Hero: Leo zips his rain shell, wedges his backpack into the crack, wraps himself in a silver emergency blanket, tucks his gloves inside his coat.
- Camera: close-ups of each action; wide of Leo as a small silver bundle in the dark car.
- Props: rain shell, backpack, silver emergency blanket, gloves.
- On-screen titles: survival rule card "RULE #6: IN THE COLD, STAY DRY".
- Sound: zipper, crinkle of the foil blanket, rain slowing to drips.

## Scene 6: Footprints on the roof (midnight) — END OF PART 2
- Setting: car interior, then the roof window looking up at the icy roof and cable.
- Hero: Leo lurches as the car slides back; looks up at a scraping sound; shines the flashlight through the roof window.
- Camera: car jolting; Leo's face tilting up; point of view through the roof window: small bare footprints in the ice, leading along the cable into the dark.
- Props: roof window, icy roof, cable, footprints.
- On-screen titles: "MIDNIGHT".
- Sound: metal jolt and screech, slow scraping steps, a single heartbeat thump.
- **Part 2 ends on:** "And they were walking along the cable, toward the mountain."

## Scene 7: Climbing (night, then dawn)
- Setting: car interior, rain to snow to calm; first grey light.
- Hero: Leo wiggles his fingers and toes, watches the snow stop; startles as the motor hums and lights flicker on; stares as the car moves up, not down.
- Camera: time-lapse through the window, rain to snow to dawn; close-up of the interior light blinking on; wide shot of the car rising toward the top station.
- Props: silver blanket, window.
- On-screen titles: "DAWN".
- Sound: wind fading, motor humming back, lights buzzing, cable wheels rolling.

## Scene 8: The switch (dawn)
- Setting: the top station platform and a small snowy switch room, door padlocked.
- Hero: Leo steps out into a crew's arms; follows them to the switch room; looks down at the snow.
- Camera: crew in orange vests (no logos) on the platform; close-up of the padlock; low shot of a single trail of small footprints to the switch.
- Props: blankets, padlocked door, big breaker switch, footprints.
- On-screen titles: "RESCUED".
- Sound: crew voices, boots on snow, padlock rattle, quiet wind.

## Scene 9: The video (day) — twist and call to action
- Setting: the station's small control room with a monitor.
- Hero: Leo watches the grainy ceiling-camera video over the crew chief's shoulder; his face drains.
- Camera: grainy monitor footage of Leo in the silver blanket; slow zoom to the seat beside him where the small boy sits holding his hand; the boy looks up into the lens and mouths "find me"; cut to Leo's face.
- Props: monitor, grainy camera footage.
- On-screen titles: "FIND ME" (as captions of the mouthed words), end card "THE 7TH TIME… SUBSCRIBE".
- Sound: monitor hum, silence, a faint child's hum, end sting.

## Note for the Producer
`tools/assemble.py` pads every Part to at least 61 s (`pad = max(0.0, 61.0 - (L + 2.5))`). That cancels the Analyst's under-60-s test. Unless that line is changed, this episode's Shorts will still run about 61 s.
