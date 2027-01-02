# Diabetic Eats – Daily Reel Rotation Runbook

## From Dec 31, 2026: new kinds of reel (this section comes first)

Sheraz chose the first four on Dec 31, 2026, and asked for the fifth, the cartoon mystery, on Jan 2, 2027. They **replace** Spike Check, 2-Minute Recipe and Move After Meals. Don't make or post those three any more, and don't use the "Ready videos" table below. Everything under "The old rotation" is kept only for its sources, the duplicate check and the posting steps.

| Kind | For | Look | Length |
|---|---|---|---|
| **True story** | Real people in diabetes history, or one everyday person and a study | Cartoon true-story look with a narrator and word captions | 45 to 55 s |
| **Food fight** | Two foods compared | 1990s arcade fighting game in pixel art, three rounds | 30 to 35 s |
| **Recipe** | One dish people can cook | Cut paper filmed from above, moved by hand | 30 to 35 s |
| **Moves** | One to four moves, or when to move | Neon tubes on a dark street, with light trails | 35 to 40 s |
| **Cartoon mystery** | "Why does this happen to me?": a puzzling number or feeling, solved inside the body or the device | Soft rounded cartoon with no outlines, a live blood sugar gauge, small characters inside | 40 to 50 s |

They take turns, one reel a day from the 1st to the 20th, never the same kind two days in a row. From Jan 7 to 20, 2027, the cartoon mystery runs about every second day. The day-by-day plan with sources, `STORIES.md`, and the drawing kit are in the project's shared folder under `new-style/`, not in this repo.

### Logo rule
Use only the page's previous logo: a circle with an apple, a red drop with a white cross, a meter and "Diabetic Eats". It goes on every end card. **Never** use the drop with a fork, or options A or B. Look at the end card before sending.

### How to make each kind
The kit's `README.md` has the setup and commands. For every reel: write the lines, make the voice, time every picture and sound from the real word times, draw, add the sound, then check.
- **True story** (example `rice`): one person, one obstacle, one turn, one thing to use today. Dates and quotes only from the source. Invented people are never shown as real patients.
- **Food fight** (example `f1`): normal servings, named on screen. Round 1 carbs, round 2 fiber or protein, round 3 a surprise where the loser wins something true. Don't say a food raises blood sugar more unless a study compared the two.
- **Recipe** (example `f2`): each amount on screen as it lands, temperature in F and C, carbs per serving. Full recipe in the caption, in our own words. Name the recipe's owner on the end card.
- **Moves** (example `f3`): each move from start to finish, at least twice, with the working muscle lit up. Give a chair to hold for anything on the toes. Say the study's size and who was in it, and who should ask their doctor first (foot, heart or balance problems, insulin).
- **Cartoon mystery** (example `m1`): an everyday person with a puzzling number in the first second, a look inside where small characters act out one cause, one thing to do, and when to ask the care team. Use a study's numbers or mark them as an example. Never make a high or low reading sound safe to ignore.

### Rules for all five
1. The first picture and first line show the question, and the reel answers it before the end card.
2. Read every number at its source on the day, and write down where it was read.
3. No cures, no medicine advice, no quick full-white flashes.
4. One real question at the end. Sources go in the first comment, with a line that the voice is made by a computer.
5. Don't bring back the looks Sheraz turned down: 3D liver, teaspoon and toy samples, see-through body, phone chat, real video, pencil notebook.

### Checks before sending
Look at frames across the whole reel, the first frame, the logo and every word on the end card. Loudness is about -14 LUFS. Save the title, caption, first comment and sources in a text file beside the video. Send it to Sheraz first: **a reel is scheduled only after their yes**, for 6:30 PM Asia/Karachi, never more than one a day. Then log it in `posted.md`.

---

# The old rotation (until Dec 30, 2026)

This replaces `RUNBOOK.md` for daily reels. Where the routine's own prompt sets other dates (such as a daily reel through Dec 31, 2026), follow the prompt. `RUNBOOK.md`, `performance.md` and `posted.md` stay as history and for the duplicate check.

Facebook page **Diabetic Eats**, Metricool brand/blogId **`8110748`**, timezone **`Asia/Karachi`**. Audience is international (mainly US/UK): US spelling, US/UK foods.

## Schedule (set by Sheraz, Dec 20, 2026)
- **One reel a day from the 1st to the 20th of every month** (20 reels = the Metricool free-plan limit). Nothing from the 21st to the month's end: Sheraz posts those days himself.
- Post time **6:30 PM Asia/Karachi**. Never more than one reel per day.
- **Style by day of month** (`(day - 1) % 3`):

| Day of month | Style | Script key |
|---|---|---|
| 1, 4, 7, 10, 13, 16, 19 (Dec: 22, 25, 30) | Spike Check | `"style": "spike"`, `curve` hook, then `bars` / `dots` |
| 2, 5, 8, 11, 14, 17, 20 (Dec: 23, 27, 31) | 2-Minute Recipe | `"style": "spike"`, `pan`, `jar`, `hero` or `plate` hook showing the finished dish, then `jar` / `tin` / `steps`, `dots` / `bars` |
| 3, 6, 9, 12, 15, 18 (Dec: 24, 29) | Move After Meals | `"style": "spike"`, `act` or `stairs` hook (a person doing the move), then `act` zoom, `timeline`, `curve`, `bars` |

**Dec 27 to 31, 2026 don't follow the usual pattern**, because no reel went up on Dec 26 or Dec 28: Dec 27 Recipe, Dec 29 Move, Dec 30 Spike Check, Dec 31 Recipe. Use these days, not `(day - 1) % 3`. The usual pattern starts again on Jan 1 (Spike Check).

So each month has 7 Spike Checks, 7 Recipes and 6 Moves.

## Why this style (Dec 20 review, details in the "Diabetic Eats: new reel style plan" doc; length changed to 25–30 s by Sheraz on Dec 21)
December's 33–36 s cartoon showdowns got a median of 209 views, 2–3 s average watch and 5 likes in 19 reels. Short reels that answer fast work better, and recipe and movement topics are among the most-watched in the niche. So every reel:
1. Is **25–30 seconds**, **6 scenes**, none longer than about 6 s, and something new appears on screen at least every 2 to 3 s (Sheraz asked for longer reels on Dec 21). Narration `speed` 1.12. If a build comes out under 24 s, add a few words; over 31 s, shorten the `say` lines and rebuild.
2. Shows the question or hook and a visual from **frame 0**. No countdown, no Dee (`"presenter": false`, no `character` scenes, no `dee` cameos), no disclaimer screen.
3. Says the answer or the key number **by second 3**.
4. Has the main fact and number (with serving size), **one extra fact** in scene 3 or 4 (a per-serving number, why it works, or a catch), and **one** tip.
5. Ends on a real question in the `ask` and loops (spike style has no fade).
6. Rotates palettes so reels don't look alike: Spike Check `"palette": "mint"` or none (cream), Recipe no palette (cream), Move `"palette": "night"`.

## Ready videos (use as they are, don't render another)
| Date | Style | Video | Script (has `title`, `caption`, `first_comment`) |
|---|---|---|---|
| 2026-12-31 | 2-Minute Recipe: cauliflower fried rice | `reels/samples/recipe-cauliflower-fried-rice-v3.mp4` | `scripts/samples/recipe-cauliflower-fried-rice-v3.json` |

**Go by the Date column.** Use only the row whose date is today, and use it even if the day-of-month pattern gives another style. These dates were last changed on Dec 29, so a copy of a video elsewhere may have an older date in its file name: ignore that date.

On a date listed here: skip the script and render steps, send this video with the title, caption and first comment from its JSON word for word, and do the usual logging. Facts and picture were checked when it was made. A video listed here has **not** been sent to Sheraz yet, so it doesn't count as "a reel for today already exists". (Sheraz got an early copy of the fried rice video on Dec 29. It still goes out on the date above.)

## Topic lists (use the next unused topic of the day's style)
Before using a topic, check `posted.md` and the page's last 60 days of captions (Metricool `getAnalyticsDataByMetrics`, metrics `FBRE02`, `FBRE05`) so nothing repeats. Mark used topics in `posted.md`. **Verify every number with a source before rendering** (GI: Atkinson 2008 international tables, PMC2584181, or LPI Oregon State; carbs/fiber: USDA FoodData Central; movement: the study itself). If a number can't be sourced, swap in another topic and say so in the summary. When a list runs out, add new topics that pass the same checks.

### What the Dec 22 check changed (keep these)
- **Show it, don't put it on a card.** Bars drawn to scale, dots that are one gram each, a jar that fills up, a person doing the move. Avoid `stat` cards and lone emoji scenes; at most one emoji scene per reel.
- **Every visual lands on its spoken word** with `"cues"` (below). No empty chart waiting for the voice for more than about 1.5 s.
- **Green means better for blood sugar.** Never draw a high-sugar food in green: for two foods set `"vs": "food"` on the curve (second line amber).
- **"Whole grain" is not a fix by itself.** Whole wheat bread averages GI 74, the same as white (75). Say "dense, grainy bread" (specialty grain bread, 53) instead (Atkinson 2008).
- **Best-case study numbers say "up to".** The 52% in the calf-raise study came with the harder effort; the easier effort gave about 41%.
- **Music sits about 14 dB under the voice** (it used to be nearly as loud). `song.js` does this for every spike reel; don't turn it back up.
- Captions are one line, up to 5 words, numbers as digits. `build.py` does this; still write numbers as words in `say`.

### Spike Check (two foods, which spikes faster)
1. White bread vs table sugar: GI 75 vs 65 (sucrose is half fructose). **Used Dec 22, 2026.** Pattern to copy: `scripts/samples/spike-check-bread-vs-sugar-v3.json`, `reels/samples/spike-check-bread-vs-sugar-v3.mp4`.
2. Jasmine vs basmati rice: GI 91 vs 59 when the same 75 healthy men ate both (Tan 2015, Br J Nutr 113:1228); amylose 11–18% vs 20–25%; 1/3 cup cooked = 15 g carbs either way (CDC). **Used Dec 25, 2026.** Pattern to copy: `scripts/samples/spike-check-jasmine-basmati-v3.json`.
3. Whole wheat vs white bread: nearly the same GI (about 74 vs 75). The surprise is the hook.
4. Watermelon vs a donut (changed from strawberries, which have no fresh-fruit value in Atkinson 2008): older tables give both GI 76 (Atkinson 2008; LPI Oregon State); the 2021 tables put watermelon at 50, the average of 4 varieties tested in Malaysia (glycemicindex.com). USDA: 1 cup diced (152 g) 11.5 g carbs, 1 wedge (286 g) 21.6 g, 91% water; 1 medium glazed donut 26.6 g. **Used Dec 30, 2026.** Pattern to copy: `scripts/samples/spike-check-watermelon-donut-v3.json`.
5. Brown vs white rice: about 68 vs 73. Smaller gap than people think, so portion matters.
6. Mango vs pineapple, per cup.
7. Freshly cooked vs cooled and reheated rice (resistant starch). Find the study before using it.

### 2-Minute Recipe (3–4 steps, carbs and fiber per serving)
1. Chia pudding: 1 oz chia (11.9 g carbs, 9.75 g fiber, USDA FDC 170554), 3/4 cup unsweetened almond milk (~1 g, varies by brand), vanilla, ½ cup raspberries (~7.5 g carbs, 4 g fiber). About 20 g carbs, 14 g fiber. **Used Dec 23, 2026.** Pattern to copy: `scripts/samples/recipe-chia-pudding-v3.json`, `reels/samples/recipe-chia-pudding-v3.mp4`.
2. Veggie egg muffins: 6 large eggs, 1 cup raw spinach, 1/2 cup chopped red pepper, 1/2 cup shredded cheddar, makes 6 (USDA: whole tin 9.2 g carbs, 2.2 g fiber, 52.9 g protein). 2 muffins: about 3 g carbs, under 1 g fiber, 18 g protein; a medium plain bagel has 56 g carbs. 350°F, 20 to 25 min, to 160°F inside. **Used Dec 27, 2026.** Pattern to copy: `scripts/samples/recipe-egg-muffins-v3.json`.
3. Cauliflower fried rice, one big bowl: 2 cups raw riced cauliflower (214 g: 10.6 g carbs, 4.3 g fiber, 4.1 g protein), 1/2 cup frozen peas and carrots (8.1 / 2.5 / 2.5), 2 large eggs (1 / 0 / 12.4), 1 tbsp low-sodium soy sauce (0.9 / 0.1 / 1.5), 1 tsp oil. Total about 21 g carbs, 7 g fiber, 20 g protein. 1 cup cooked white rice: 44.5 g carbs (USDA for all). **Reserved for Dec 31, 2026, video ready** (see "Ready videos").
4. Tuna salad lettuce wraps.
5. Crispy roasted chickpeas.
6. Cottage cheese berry bowl.
7. Zucchini noodles with meat sauce.
Compute carbs and fiber per serving from USDA for each ingredient and give the serving size on screen.

### Move After Meals (one movement plus one study number)
1. Seated calf raises ("soleus pushup"): up to 52% less glucose rise during a 3-hour glucose drink test in a small lab study (Hamilton 2022, iScience, PMC9404652; people were coached and kept going for all 3 hours). **Used Dec 21, 2026** (18 s version). Newest version: `scripts/samples/move-calf-raises-v3.json`, `reels/samples/move-calf-raises-v3.mp4`.
2. Squat, calf-raise and knee-raise breaks, 3 minutes every 30 minutes of sitting: glucose iAUC after meals 14.7 vs 24.2 mmol·h/L, about 39% lower; 3-minute light walks 14.8 (Dempsey 2016, Diabetes Care, PubMed 27208318; 24 adults with type 2 diabetes, one lab day each, insulin users excluded). **Used Dec 24, 2026.** Pattern to copy: `scripts/samples/move-squat-breaks-v3.json`.
3. Climbing stairs after a meal: 6 rounds up and down one 21-step flight, about 3 minutes, at 1 hour and 2 hours after eating; glucose AUC over 3 hours 428 vs 521 mmol/L×min, 18% lower (Honda 2016, BMJ Open Diabetes Res Care, PMC4964213; 16 adults with type 2 diabetes, small study). Extra fact: in 31 healthy young adults 3 minutes lowered glucose by 18.4 mg/dL at 30 min, 10 minutes by 10.0 (p = 0.020 between them; Moore 2024, PMC10987319). **Used Dec 29, 2026.** Pattern to copy: `scripts/samples/move-stairs-v3.json`.
4. Standing vs sitting after meals: small effect; walking breaks did more (Buffey 2022 review of 7 trials, PMC9325803).
5. Short walking breaks during a long sit (2 min every 20 min, same review). Not "walk after dinner", which was posted Nov 25.
6. Light housework after dinner (find a study first or skip).
7. Marching in place during TV ads (find a study first or skip).
Never say a movement "lowers blood sugar" without the study's size and setting ("in a small lab study"). Caption adds: "Check with your care team before new exercise if you have heart, joint or foot problems."

## Daily steps
0. **Metrics + duplicate check.** Pull the last 60 days of reels (Metricool `getAnalyticsDataByMetrics`, brandId `8110748`, metrics `FBRE02` date, `FBRE05` caption, `FBRE10` views, `FBRE08` likes, `FBRE13` avg watch). Fill in Views/Likes/Avg watch in `posted.md` for reels older than 48 h. Pick today's style from the table and the next unused topic.
1. `bash pipeline/setup.sh` (Kokoro TTS).
2. Write `scripts/YYYY-MM-DD.json` from the matching **v3** sample in `scripts/samples/` (`*-v3.json`). Top level: `"style": "spike"`, `"presenter": false`, `"voice": "af_heart"`, `"speed": 1.12`, `"palette"` per style, `"bg_icons"` (3 topic emoji). 6 scenes. Each `say` is one or two short sentences, numbers as words. Last scene has `ask` (`{"text": "A REAL QUESTION?", "emoji": [..]}`).
   - If a v3 sample's topic hasn't been posted yet, use it as it is on its style's next day (copy the JSON and MP4 to today's names). Its `caption` and `first_comment` are in the JSON.
   - **`"cues"`**: a list of words from that scene's `say`, in order: when item 1, 2, 3... appears. A word matches from its first letters (`"seventy"`); add its punctuation to mean that exact word (`"bread."`). The build stops with a message if a cue isn't in the line.
   - **Scene kinds:**
     - `curve` (hook): `{"left": ["🍞", "WHITE BREAD", 0.9], "right": ["sugar", "TABLE SUGAR", 0.78], "vs": "food", "score": false, "draw": 2.6, "answer": "THE BREAD!"}`. `answer` stamps on the first cue. Leave out `vs` when the second line really is the better choice.
     - `bars`: 2 or 3 of `[emoji, "LABEL", value, unit, "good" | "warn" | "bad", text]` (last three optional). Drawn to scale from zero.
     - `dots`: `{"cols": [["🥣", "ONE JAR", 20, 14]], "names": ["CARBS", "FIBER"]}`: one dot per gram, 14 of the 20 turn green on the last cue. With two cols it compares what two foods are made of; add `"same": true` to compare plain amounts (11 g vs 27 g) with one dot size, `names` as `[right, left]`.
     - `jar`: `{"layers": [["1 OZ", "chia seeds", "#C9B8A3", 0.24, "seeds"], ...]}` fills on each cue. For the finished dish: `"mix": true`, `"top"` (`"raspberry"` or an emoji), `"badge": ["14G", "FIBER"]`, `"badge2": ["0G", "ADDED", "SUGAR"]`. For puddings, oats, yogurt, smoothies. Other dishes: `plate` with its items and badges.
     - `tin`: `{"add": [["1 CUP", "spinach", "green"], ["1/2 CUP", "bell pepper", "red"], ["1/2 CUP", "cheddar", "cheese"], ["6", "beaten eggs", "egg"]]}`: a 6-cup muffin tin that fills on each cue (these four kinds). `{"bake": [["350°F", "oven"], ["20-25", "minutes"], ["160°F", "in the middle"]]}`: the same tin turns golden, one fact per cue.
     - `hero`: `{"item": "eggmuffin", "n": 2, "badge": ["3G", "CARBS"], "badge2": ["18G", "PROTEIN"]}`: 1 to 3 of the finished food on a plate, any emoji or drawn food. `"items": ["🍉", "🥜"]` puts different foods on it. Keep `n` equal to the serving the badges are for. Works as the hook and, without badges, with an `ask`.
     - `act`: `{"pose": "calf_raise", "vs": "sit", "labels": [..]}` side by side, or one person: `"zoom": true` (lower leg), `"follow": true` with cues `[lift, lower, repeat]`, `"highlight": true` + `"label": "SOLEUS"`, or `"poses": [["squat", "HALF SQUATS"], ...]` to switch moves, one per cue. Poses: `sit`, `calf_raise`, `stand`, `heel_raise`, `squat`, `march`, `walk`.
     - `stairs`: a person on a moving staircase with a rail. `{"dir": "climb" | "descend", "badge": ["18%", "LOWER", "BLOOD SUGAR"]}`, or `"steps": [["climb", "UP"], ["descend", "DOWN"], ...]` to turn around and change the word on each cue.
     - `timeline`: `[["🥗", "0 H", "YOU EAT"], ["climb", "1 H", "3 MINUTES"], ...]`: when to do what, one row per cue (3 rows fit best). `"climb"` shows the person on the stairs; any emoji works too.
     - `pan`: a skillet on the heat. `{"toss": true, "badge": ["21G", "CARBS"]}`: the food flies up and lands, over and over (a good recipe hook, moves from frame 0; also works with an `ask`). `{"have": ["cauliflower", "veg"], "add": [["2", "eggs, scrambled", "egg"], ["1 TBSP", "low-sodium soy sauce", "soy"]]}`: 2 ingredients per scene drop in on their cues. Kinds: `cauliflower` (white grains), `veg` (peas and carrots), `egg`, `soy`.
     - `steps`: `[emoji, label]`, labels up to 25 characters. `emoji`: the closing scene only.
     - `wedge`: `{"parts": [["basmati", "RICE", 0.25], ["🥦", "VEGGIES", 0.5], ["🍗", "PROTEIN", 0.25]]}`: a plate divided to scale, one part per cue.
     - `"raspberry"`, `"sugar"` (cubes), `"jasmine"` and `"basmati"` (rice bowls), `"eggmuffin"`, `"cauliflower"` and `"stairs"` work anywhere an emoji does, since no emoji exists for them. Never show a different food's emoji in place of the real one.
3. Render:
   - With Chrome: `bash studio/make.sh scripts/YYYY-MM-DD.json reels/diabetic-eats-YYYY-MM-DD.mp4`
   - **No Chrome** (fallback, works in a fresh cloud session):
     ```
     cd studio && python3 build.py ../scripts/YYYY-MM-DD.json && node song.js && cd ..
     node studio/nodeframes.js studio /tmp/de_frames 30
     ffmpeg -y -framerate 30 -i /tmp/de_frames/f%05d.png -i studio/out/music.wav -c:v libx264 -crf 21 -preset veryfast -pix_fmt yuv420p -af "alimiter=limit=0.75:level=false:attack=3:release=60" -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart reels/diabetic-eats-YYYY-MM-DD.mp4
     ```
     `nodeframes.js` uses every CPU core: a 28 s reel takes about 4 to 5 minutes on 4 cores. Run it in the background and wait for "render complete" before the ffmpeg step, or the end gets cut off. `FROM=4.5 TO=10.7` (seconds) redraws only that part after a small fix.
     (`nodeframes.js` needs `@napi-rs/canvas`; it tries the local package, then `/opt/node-tools/node_modules`. Use an absolute output folder. Clear `/tmp/de_frames` first.)
4. Quality check: stills at 0.05 s and in every scene (`ONLY=0,2,6,11,16,21,26 node studio/nodeframes.js studio /tmp/de_stills`), before the full render: hook visible at frame 0, nothing cut off or overlapping, no empty chart, right food shown, duration 24–31 s, audio present, file < 25 MB.
5. Commit the script and the MP4 to `main` and push. Confirm `https://raw.githubusercontent.com/SherazKeet/diabetic-eats-media/main/reels/diabetic-eats-YYYY-MM-DD.mp4` returns 200.
6. **Scheduling: do exactly what the routine's own prompt says.** Unless the prompt says to schedule directly, do not schedule: report the reel link, caption and first comment so Sheraz can approve it. When scheduling is allowed: first Metricool `getScheduledPosts` for that date (skip if a reel is already there), then `createScheduledPost`: blogId `8110748`, `media` = [raw GitHub URL], providers facebook, `facebookData: {"type":"REEL","title":"<style>: <topic>"}`, `autoPublish: true`, `draft: false`, publicationDate 18:30 Asia/Karachi, caption + `firstCommentText`. Verify with `getScheduledPosts` (media on `static.metricool.com`, type REEL, 18:30 Asia/Karachi, PENDING). PENDING = scheduled, not published.
7. Append a line to `posted.md` (date, topic, style, Metricool post id or "awaiting approval", status) and push.

## Caption template
- Line 1: the question ("White bread or sugar: which spikes blood sugar more? 🍞").
- One or two lines of value with the number and serving size, including any catch the reel had no room for (study size, "with coaching", portion).
- One real question about their own habits ("What do you put on your toast?"). **Don't ask people to share, tag, vote, react or comment** ("Send this to...", "Team A or team B?"): Facebook lists that as engagement bait and shows such posts to fewer people.
- `Educational only. Responses vary, check with your care team.` (Move reels also add the exercise line above.)
- Max 5 hashtags: `#DiabeticEats #diabetes #type2diabetes #bloodsugar` + one topic tag.
- First comment: something useful that isn't in the reel (the source, a tip, a swap), never a vote.

## Rules that don't change
Facts accurate and conservative, serving size stated, no cure claims, no medication or dosing advice, no exact personal glucose claims (curves are labeled illustrative automatically). One reel per day max. Days 21–31: no reels, unless the routine's prompt says otherwise.
