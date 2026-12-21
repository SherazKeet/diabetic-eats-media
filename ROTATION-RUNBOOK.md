# Diabetic Eats – Daily Reel Rotation Runbook (from January 2027)

This replaces `RUNBOOK.md` for daily reels from **Jan 1, 2027**. `RUNBOOK.md`, `performance.md` and `posted.md` stay as history and for the duplicate check.

Facebook page **Diabetic Eats**, Metricool brand/blogId **`8110748`**, timezone **`Asia/Karachi`**. Audience is international (mainly US/UK): US spelling, US/UK foods.

## Schedule (set by Sheraz, Dec 20, 2026)
- **One reel a day from the 1st to the 20th of every month** (20 reels = the Metricool free-plan limit). Nothing from the 21st to the month's end: Sheraz posts those days himself.
- Post time **6:30 PM Asia/Karachi**. Never more than one reel per day.
- **Style by day of month** (`(day - 1) % 3`):

| Day of month | Style | Script key |
|---|---|---|
| 1, 4, 7, 10, 13, 16, 19 | Spike Check | `"style": "spike"`, a `curve` first scene |
| 2, 5, 8, 11, 14, 17, 20 | 2-Minute Recipe | `"style": "spike"`, `steps` scene |
| 3, 6, 9, 12, 15, 18 | Move After Meals | `"style": "spike"`, `curve` + `steps` scenes |

So each month has 7 Spike Checks, 7 Recipes and 6 Moves.

## Why this style (Dec 20 review, details in the "Diabetic Eats: new reel style plan" doc; length changed to 25–30 s by Sheraz on Dec 21)
December's 33–36 s cartoon showdowns got a median of 209 views, 2–3 s average watch and 5 likes in 19 reels. Short reels that answer fast work better, and recipe and movement topics are among the most-watched in the niche. So every reel:
1. Is **25–30 seconds**, 5 scenes (Sheraz asked for longer reels on Dec 21). Narration `speed` 1.12. If a build comes out under 24 s, add a few words; over 31 s, shorten the `say` lines and rebuild.
2. Shows the question or hook and a visual from **frame 0**. No countdown, no Dee (`"presenter": false`, no `character` scenes, no `dee` cameos), no disclaimer screen.
3. Says the answer or the key number **by second 3**.
4. Has the main fact and number (with serving size), **one extra fact** in scene 3 or 4 (a per-serving number, why it works, or a catch), and **one** tip.
5. Ends on a pick-a-side `ask` and loops (spike style has no fade).
6. Rotates palettes so reels don't look alike: Spike Check `"palette": "mint"` or none (cream), Recipe no palette (cream), Move `"palette": "night"`.

## Topic lists (use the next unused topic of the day's style)
Before using a topic, check `posted.md` and the page's last 60 days of captions (Metricool `getAnalyticsDataByMetrics`, metrics `FBRE02`, `FBRE05`) so nothing repeats. Mark used topics in `posted.md`. **Verify every number with a source before rendering** (GI: Atkinson 2008 international tables, PMC2584181, or LPI Oregon State; carbs/fiber: USDA FoodData Central; movement: the study itself). If a number can't be sourced, swap in another topic and say so in the summary. When a list runs out, add new topics that pass the same checks.

### Spike Check (two foods, which spikes faster)
1. White bread vs table sugar: GI 75 vs 65 (sucrose is half fructose). **Script and render ready:** `scripts/samples/spike-check-bread-vs-sugar.json`, `reels/samples/spike-check-bread-vs-sugar.mp4`.
2. Jasmine vs basmati rice. Script exists: `scripts/samples/spike-check-jasmine-basmati.json` (re-check numbers, shorten to 15–18 s, set `"presenter": false`).
3. Whole wheat vs white bread: nearly the same GI (about 74 vs 75). The surprise is the hook.
4. Watermelon vs strawberries: high GI but few carbs per cup vs low GI (glycemic index vs glycemic load).
5. Brown vs white rice: about 68 vs 73. Smaller gap than people think, so portion matters.
6. Mango vs pineapple, per cup.
7. Freshly cooked vs cooled and reheated rice (resistant starch). Find the study before using it.

### 2-Minute Recipe (3–4 steps, carbs and fiber per serving)
1. Chia pudding: 1 oz chia (11.9 g carbs, 9.75 g fiber, USDA FDC 170554), 3/4 cup unsweetened almond milk (~1 g, varies by brand), vanilla, ½ cup raspberries (~7.5 g carbs, 4 g fiber). About 20 g carbs, 14 g fiber. **Script and render ready:** `scripts/samples/recipe-chia-pudding.json`, `reels/samples/recipe-chia-pudding.mp4`.
2. Veggie egg muffins (eggs, spinach, peppers, cheese).
3. Cauliflower fried rice with egg.
4. Tuna salad lettuce wraps.
5. Crispy roasted chickpeas.
6. Cottage cheese berry bowl.
7. Zucchini noodles with meat sauce.
Compute carbs and fiber per serving from USDA for each ingredient and give the serving size on screen.

### Move After Meals (one movement plus one study number)
1. Seated calf raises ("soleus pushup"): about 52% less glucose rise during a 3-hour glucose drink test in a small lab study (Hamilton 2022, iScience, PMC9404652). **Script and render ready:** `scripts/samples/move-calf-raises.json`, `reels/samples/move-calf-raises.mp4`.
2. Squat and calf-raise breaks every 30 minutes of sitting (check Dempsey 2016, Diabetes Care).
3. Climbing stairs after a meal (find the study first).
4. Standing vs sitting after meals: small effect; walking breaks did more (Buffey 2022 review of 7 trials, PMC9325803).
5. Short walking breaks during a long sit (2 min every 20 min, same review). Not "walk after dinner", which was posted Nov 25.
6. Light housework after dinner (find a study first or skip).
7. Marching in place during TV ads (find a study first or skip).
Never say a movement "lowers blood sugar" without the study's size and setting ("in a small lab study"). Caption adds: "Check with your care team before new exercise if you have heart, joint or foot problems."

## Daily steps
0. **Metrics + duplicate check.** Pull the last 60 days of reels (Metricool `getAnalyticsDataByMetrics`, brandId `8110748`, metrics `FBRE02` date, `FBRE05` caption, `FBRE10` views, `FBRE08` likes, `FBRE13` avg watch). Fill in Views/Likes/Avg watch in `posted.md` for reels older than 48 h. Pick today's style from the table and the next unused topic.
1. `bash pipeline/setup.sh` (Kokoro TTS).
2. Write `scripts/YYYY-MM-DD.json` from the matching **long** sample in `scripts/samples/` (`*-long.json`). Top level: `"style": "spike"`, `"presenter": false`, `"voice": "af_heart"`, `"speed": 1.12`, `"palette"` per style, `"bg_icons"` (3 topic emoji). 5 scenes. Each `say` is one or two short sentences, numbers as words. `steps` items are `[emoji, label]` with labels of 25 characters or fewer. A `stat` value of 4 characters or fewer per card (use one card for something like "-52%"). Last scene has `ask` (`{"text": "...", "emoji": [..]}`).
   - The three long samples (`scripts/samples/*-long.json`, `reels/samples/*-long.mp4`) are ready to use as they are on their first rotation day (copy the JSON and MP4 to today's names) if the topic hasn't been posted yet.
3. Render:
   - With Chrome: `bash studio/make.sh scripts/YYYY-MM-DD.json reels/diabetic-eats-YYYY-MM-DD.mp4`
   - **No Chrome** (fallback, works in a fresh cloud session):
     ```
     cd studio && python3 build.py ../scripts/YYYY-MM-DD.json && node song.js && cd ..
     node studio/nodeframes.js studio /tmp/de_frames 30
     ffmpeg -y -framerate 30 -i /tmp/de_frames/f%05d.png -i studio/out/music.wav -c:v libx264 -crf 21 -preset veryfast -pix_fmt yuv420p -c:a aac -b:a 160k -shortest -movflags +faststart reels/diabetic-eats-YYYY-MM-DD.mp4
     ```
     (`nodeframes.js` needs `@napi-rs/canvas`; it tries the local package, then `/opt/node-tools/node_modules`. Use an absolute output folder. Clear `/tmp/de_frames` first.)
4. Quality check: stills at 0.05 s and in every scene (`ONLY=0.05,3,7,11,15 node studio/nodeframes.js studio /tmp/de_stills`): hook visible at frame 0, nothing cut off or overlapping, duration 24–31 s, audio present, file < 25 MB.
5. Commit the script and the MP4 to `main` and push. Confirm `https://raw.githubusercontent.com/SherazKeet/diabetic-eats-media/main/reels/diabetic-eats-YYYY-MM-DD.mp4` returns 200.
6. **Scheduling: do exactly what the routine's own prompt says.** Unless the prompt says to schedule directly, do not schedule: report the reel link, caption and first comment so Sheraz can approve it. When scheduling is allowed: first Metricool `getScheduledPosts` for that date (skip if a reel is already there), then `createScheduledPost`: blogId `8110748`, `media` = [raw GitHub URL], providers facebook, `facebookData: {"type":"REEL","title":"<style>: <topic>"}`, `autoPublish: true`, `draft: false`, publicationDate 18:30 Asia/Karachi, caption + `firstCommentText`. Verify with `getScheduledPosts` (media on `static.metricool.com`, type REEL, 18:30 Asia/Karachi, PENDING). PENDING = scheduled, not published.
7. Append a line to `posted.md` (date, topic, style, Metricool post id or "awaiting approval", status) and push.

## Caption template
- Line 1: the question ("White bread or sugar: which spikes faster? 🍞🥄").
- One line of value with the number and serving size.
- Share prompt ("Send this to someone who's newly diagnosed 💚").
- `Educational only. Responses vary, check with your care team.` (Move reels also add the exercise line above.)
- Max 5 hashtags: `#DiabeticEats #diabetes #type2diabetes #bloodsugar` + one topic tag.
- First comment: the pick-a-side question ("Team 🍞 or team 🥄? 👇").

## Rules that don't change
Facts accurate and conservative, serving size stated, no cure claims, no medication or dosing advice, no exact personal glucose claims (curves are labeled illustrative automatically). One reel per day max. Days 21–31: no reels.
