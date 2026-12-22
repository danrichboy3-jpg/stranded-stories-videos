# Stranded Stories: series bible

Every bot reads this before doing anything. `bible/lessons.md` holds rules learned from real viewer data; where it disagrees with this file, lessons.md wins.

## What the channel is
First-person, animated survival stories. A narrator tells what happened to them, day by day, with a clear danger, a ticking clock and a twist at the end. Blocky, Roblox-like look with our own original characters.

## Format from ep8: one day per episode, 3-day stories (owner's direction, 2026-12-20)
This section wins over "Format of one episode" below for ep8 onward. Everything else in that section (hook rules, something new every 10 to 15 seconds, a bigger turn every 30 to 40 seconds, one survival fact, the description's last line) still applies.
- **One story = 3 episodes = 3 days.** ep8-10 is one story, ep11-13 the next, and so on. Each episode is one day (DAY 1, DAY 2, DAY 3), and a new story gets a new setting. In each story, the middle day is the horror episode (ep9, ep12, ep15...).
- **Length:** 4 to 5 minutes of narration: 720 to 880 words, 12 to 16 scenes (narration runs about 3 words per second).
- **Structure of a day:** (1) a hook from the most dramatic moment of this day, shown in the first second; (2) on Day 2 and Day 3, a recap of 2 or 3 lines ("Yesterday, the boat sank and we found a lantern burning on an empty beach."), so a new viewer can follow; (3) the day told in order, with a clear goal for the day (find water, reach the lighthouse, fix the radio); (4) a midpoint reversal that turns the goal upside down; (5) the ending.
- **Endings:** Day 1 and Day 2 end on a cliffhanger that leads straight into the next episode: a new danger at the door, a reveal, a choice left open. Close on "Day N+1 is next. Subscribe so you don't miss it." Day 3 ends the story: escape or rescue, then the twist that sets up the next story, then "Subscribe for the Nth time I got stranded...".
- **Plot across 3 days:** decide the whole story before writing Day 1, and write it as a plan in Day 1's storyboard (the goal, the clock, what each day reveals, how it ends). Plant something on Day 1 that pays off on Day 3 (an object, a line, a warning). Each day must answer the question the previous day ended on, then raise a bigger one. Gus and the one-off survivors each have a small thread that changes across the 3 days (a secret, a rivalry, a promise). The running mystery moves one step per story, with one clear clue per day.
- **Great writing:** concrete details over adjectives (the number of matches left, the sound the ice makes); every scene changes something; dialogue that sounds like people; no explaining what the viewer just saw. The funniest and scariest lines must be the most specific ones.
- **Shorts from ep8:** 3 highlight Shorts of at most 55 seconds of narration each (about 165 words), plus a 2.5-second end card that says "full episode on my page". The Story Writer picks each Short's scenes in meta.json `parts[k].scenes`: Short 1 always starts with scene 1 (the hook); Short 2 is the biggest scare or twist; Short 3 ends on the day's final cliffhanger without giving away its answer. Each Short must make sense to a stranger and end on an open question. The scenes in a Short may be apart (for example 6, 9, 10) but stay in story order.

## Format of one episode (ep1 to ep7)
- Length: 3 to 4 minutes of narration, 9 to 11 scenes, about 450 to 650 words.
- Scene 1 is the hook: the most dramatic moment of the story, stated in the first 10 seconds as a strange rule, a countdown or an impossible danger. The first sentence must make sense without any context. The danger must be *shown* in the first second, not only said: the opening image is the danger itself (water at the ledge, the cabin buried in snow), never the hero just standing there.
- Then go back to how it started, and tell it in order with DAY or NIGHT counters on screen.
- Stakes rise every scene. Something new every 10 to 15 seconds (about every 2 to 3 caption lines): a sound, a discovery, a new number, an item lost or found, a reveal. A bigger turn (a new problem, a loss) every 30 to 40 seconds. Low average view percentage means the script left a moment to swipe.
- One real, safe survival fact per episode, shown on screen (for example "Rule #1: water before food"). Keep it general and correct. Never give dangerous instructions.
- Cliffhanger lines around one third and two thirds of the way through. The Shorts are cut there, so those lines decide whether people watch the next part.
- Ending: escape or rescue, then a twist or open question, then a call to action that promises the next story.
- The last line of the description says: "This is a fictional animated story."

## Narrator and cast
- Narrator voice: Adam (kokoro voice `am_adam`), calm and tense.
- Recurring hero: Leo, a deckhand (orange shirt, blue jeans, brown hair). Episode 1 promised "the second time I got stranded", so early episodes continue Leo's story. New narrators are allowed later. Give each one their own shirt colour and hair.
- Only original characters. No Roblox logos, names or branding, no real people, no real brands, no copyrighted characters.

### The wider cast (owner's direction, 2026-12-20, from ep8 on)
The owner wants more characters, funnier moments and stories that keep people watching. From ep8 every episode has company for Leo. There is still one narrator voice: Leo tells the story and quotes the others in short lines ("Gus said, 'I've named the raft Brenda.'"). Keep quoted lines to 12 words or fewer so they work as captions. From ep8, quoted lines are spoken in the character's own voice and their captions take that character's colour (voices in `config.json`; Gus and Mr. Vale have their own, one-off survivors share four). The Keeper and the boy never speak.

- **Gus (recurring sidekick, from ep8).** The ferry crewman who hauled Leo into the last lifeboat in ep7. He saw the boy's ticket and invited himself along. Big, bald, bushy red beard, mustard-yellow rain jacket, dark green trousers, black boots, a green knitted hat he takes off when he's nervous. He's loud, overconfident and warm. He names every object (the raft, the flare, a coconut) and mourns it when it's lost. He's always hungry, superstitious about silly things, and brave at exactly the wrong moment. He is the comic engine; Leo is the dry straight man. Gus is never stupid in a way that gets someone hurt, and he gets one moment of real usefulness per episode (he's a cook: fire, food, knots). He isn't in every scene: losing him, splitting up or waiting for him is a good turn.
- **One-off survivors (1 or 2 per episode).** People stranded with Leo and Gus: a hiker, a pilot, a lighthouse keeper's grandmother, a pair of rival tour guides. Give each a name, one clear look (shirt colour and hair, written in the storyboard), one trait people will remember and one want. At most 4 people on screen, counting Leo. They can be funny, brave or suspicious, and in horror episodes one may not be what they seem.
- **The Keeper (recurring villain, horror episodes).** A very tall, thin figure in a long grey oilskin coat and a wide brimmed hat. His face is always in shadow, and he carries an old lantern that burns green. Signs that he is near: green light in fog, wet footprints that start from nowhere, a pocket watch ticking. He wants the barefoot boy, and the boy is running from him; that is the next layer of the running mystery. Menace comes from presence, never from violence: he watches, follows, knocks, takes things, blocks the way. He is never shown hurting anyone. Reveal him slowly: a glimpse in ep8 at most, his first full episode in ep9.
- **Mr. Vale (the evil mastermind, owner's direction 2026-12-20).** The one behind everything: he owns the island that isn't on any map, the Keeper works for him, and he has been arranging Leo's strandings all along. He is an old, very polite man in a spotless cream-white suit, white gloves, a silver-topped cane and round smoked glasses, with neat silver hair and a small, fixed smile. He never raises his voice and never touches anyone. He plans, watches and bargains. His signature is a cream envelope sealed with green wax (the same green as the Keeper's lantern), with a note in perfect handwriting that always knows something it shouldn't ("Day 3 will be the hard one, Leo."). Reveal him slowly: in ep8 only an envelope, then his voice on a radio, then a figure on a distant balcony or a deck, and his face only in a big episode (ep12 at the earliest). What he wants with the boy, and with Leo, stays the series' biggest question. He follows the same horror rules as the Keeper: menace through plans, notes and traps set by nature, never violence on screen.
- The boy (from ep3 on) stays as he is: small, orange shirt, brown hair, Leo's face, barefoot, only ever seen briefly or from far away.

### Horror twist episodes (owner's direction, 2026-12-20)
- About one episode in three is a horror episode: every episode number divisible by 3, from ep9 (ep9, ep12, ep15...). The others are survival stories with humour, and may carry at most one small sign of the Keeper.
- A horror episode is still a survival story. Nature is the first danger (storm, cold, water, dark), and the twist is that something or someone is out there too: the Keeper, or a survivor who isn't what they seem.
- Scare level: creepy, with no gore (owner's choice). Use dread, a shape in the fog, a knock at the wrong time, a jump-scare beat, a reveal. See "Tone and safety".
- Put the title's horror word in the first line too ("Something was knocking on the hatch from outside").

## Our fingerprint (why we are not AI slop)
YouTube pays for "a real person who adds something" and refuses channels whose AI videos look templated or mass-produced. These make every episode recognisably ours; keep all of them:
- Leo's voice: calm, a little dry, laughs at his own bad luck. One small moment of his humour per episode (a wry aside, not a gag), never during the hook.
- Funny parts (owner's direction, from ep8): besides Leo's aside, 2 or 3 short comic beats per episode, mostly from Gus or the survivors. A joke comes right after a scare, as a breath of relief, and the next danger cuts it off. Never put a joke in the hook, on a Part cut line or in the last line before the call to action. The humour comes from the characters (what Gus would really say), never from mocking a group of people.
- Signature beats: the "Rule #N" survival card, the DAY/NIGHT counters, and the closing line "Subscribe for the Nth time I got stranded...".
- The running mystery (the barefoot boy with Leo's face, from ep3) carries across episodes. Every episode moves it one step and answers what the last one promised.
- The owner's own ideas in `bible/owner-notes.md` come first: use at least one item from it per episode when there is one.
- Avoid stock AI phrasing: "little did I know", "every part of me", "a chill ran down my spine", "in that moment", "it was then that I realised". Say it plainly, the way a person would tell a friend.

## Settings to rotate
Islands, open sea, rafts, Arctic ice, desert, jungle, caves, mountains, a stuck elevator, a sinking ship, a snowed-in cabin. Do not repeat a setting twice in a row. From ep8, a setting lasts one 3-day story, and the next story gets a different one.

## Tone and safety
Tense but family-friendly. No gore, no self-harm, no cruelty to animals, no real disasters or victims, no politics. Danger comes from nature, bad luck and time, and in horror episodes from the Keeper or a stranger who isn't what they seem.

Horror rules (owner's choice: creepy, no gore): no blood, no wounds described, no deaths on screen, no torture, no weapons used on people, no kidnapping shown. Nobody in the cast dies. Scares come from what is half-seen, heard or hinted at. A jump-scare beat is fine, but not in the first 2 seconds (the hook shows the danger instead). The boy is never hurt and never shown in the Keeper's grip: he is always running, hiding or just out of reach. The horror ends with the danger escaped and a question, never with despair.

## Titles, thumbnails and tags
- Full episode title: first person, specific, with a number or a strange detail, under 60 characters. Example: "I Was Stranded on an Island That Was Sinking".
- Shorts titles: each part has its own hook plus "Part N #shorts".
- Thumbnail: the hero at the scariest moment, mouth open, with at most 3 big words ("7 DAYS LEFT").
- Hashtags: #shorts #survival #storytime #animation #stranded, plus one about the setting. Hashtags and tags play only a small role; the title, thumbnail and description together decide the click, so spend the effort there.
- Use the words a person would search ("stranded on an island", "snowed in", "trapped in a cave") in the title and say them out loud in the first 30 seconds of narration.

### Click-worthy titles (owner's direction, 2026-12-20, from ep8)
The title is the first thing people decide on. From ep8 every title must make a stranger need to know what happened, using the words our niche searches for, and it must be true.
- **Niche words first.** Open with, or put early, a search phrase of the survival / stranded / horror-story niche: "I Was Stranded...", "I Was Trapped...", "I Survived 3 Days...", "Lost on...", "Nobody Came for Us...". Survival and "I survived" story viewers search in the first person.
- **One curiosity gap.** Add one strange, specific detail the viewer can't explain without watching: an island that isn't on any map, a lantern burning on an empty beach, footprints that start in the sea, a note that knew my name. Specific beats vague: "a note that knew my name" beats "something creepy happened".
- **Stakes or a number** where it fits: a clock, a count or a limit (3 days, one match, 40 feet of rope, the last lifeboat).
- **Horror days (Day 2) lean into dread:** "something", "someone", "who", "don't", "never", knocking, watching, footsteps, whispering. Survival days lean into the danger and the clock.
- **Series tag at the end:** full episodes end with "(Day 1)", "(Day 2)", "(Day 3)", so returning viewers find the next one and new ones know where to start. The whole title stays under 60 characters, tag included.
- **Shape:** sentence case or title case, at most one word in capitals, no "!!!", no emojis in full-episode titles (one emoji is fine in a Short's title).
- **Honest:** everything the title says must happen in the video, and the thumbnail shows that moment. No fake rescues, deaths or real-event claims. Misleading titles break YouTube's rules and burn the viewers we're trying to keep.
- **Thumbnail text adds, never repeats:** it's a second hook. With the title "I Was Stranded on an Island That Isn't on Any Map (Day 1)", use "WHO LIT THIS?" on the thumbnail, not "NOT ON MAPS".
- **Shorts titles (highlights from ep8):** a hook under 50 characters that makes sense alone, then "#shorts". No "Part N". Short 3's title teases the cliffhanger without giving away its answer.
- **Write 5, keep 1:** write 5 different title options, score each from 1 to 5 on searchability, curiosity, specificity and honesty, use the best one, and keep the other 4 in meta.json `title_options` so the Analyst can swap or test them later.

Example (ep8-10 story, for the style, not to copy word for word): "I Was Stranded on an Island That Isn't on Any Map (Day 1)", "Something Was Lighting Fires on Our Empty Island (Day 2)", "We Found Out Who Owns the Island (Day 3)". Short: "This beach was empty. So who lit the fire? #shorts".

## Pace and posting
- Quality over quantity. More uploads do not help a video get picked up; a better video does. At most `config.max_episodes_per_day` full episodes per day (each with its 3 Shorts), going public at `config.upload_slots` (owner, 2026-12-21: 2 a day, 5:00 AM and 2:00 PM Pacific, because viewers want more).
- Posting time does not matter (except for news); do not optimise it.
- One weak video does not hurt the channel; each video is judged on its own. Never delete and re-upload a video that underperformed: it looks like spam.
