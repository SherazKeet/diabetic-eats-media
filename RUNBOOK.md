# Diabetic Eats – Daily Reel Runbook

Automated daily Facebook Reel for the **Diabetic Eats** page (Metricool brand/blogId `8110748`, timezone `Asia/Karachi`).

## Audience & strategy
- **December 2026:** November was reviewed on Dec 1 (see `performance.md`). Post only **Dec 1–20** — Metricool Free plan = 20 published posts/month (resets on the 1st). Never more than one post per day.
- **International audience (mainly US/UK), not Pakistan.** US spelling, US/UK foods and holidays.
- Post at **6:30 PM Asia/Karachi** (= 8:30 AM New York, 1:30 PM London, 5:30 AM California). Changed from 11 PM on 2026-11-22 at Sheraz's request, based on Metricool's Facebook best-time data.
- Mostly **food** content (the page is "Diabetic Eats"): swaps, myth-busters, plate building, quick recipes, food comparisons, rankings, label reading, eating order, walking after meals. Occasional health topic. Tie into US calendar (holidays, seasons, game days).
- **30–35 seconds, 7–8 scenes** (Sheraz chose 30–40 s on 2026-11-24; the best November reel was 35 s, so aim for the lower end). Every scene must earn its place: one idea per scene, and add a mid-reel re-hook around scene 4–5 (e.g. "But here's the surprise…", "Round three is the big one", "And number one might shock you") so people keep watching.
- **Scene 1 is the hook and is fully on screen from the first frame** (the renderer does this automatically for scene 1). The first spoken words must be the hook: a surprising claim, a "stop doing X", a "which wins?", or a quick question. Never a greeting or intro.
- **No ending "comment / follow" scene.** The last scene is the payoff: the strongest takeaway, the winner, or the #1 — so the reel feels complete and loops. Put the question and the share prompt in the caption instead.
- Make it **shareable/saveable**: practical lists, swaps, rankings and "most people don't know" facts.
- **What November taught us (see `performance.md`):** head-to-head food matchups win (Food Fight got ~2× the views and the only real likes). Use concrete, recognizable foods (snacks, breakfast, holiday and restaurant foods), not abstract habits. Open with both foods on screen and a direct question. Give viewers a result to wait for (score, winner, #1, MYTH/FACT).
- **Comments:** end on a pick-a-side question. Put it on screen with the `ask` field on the last scene (e.g. `{"text": "TEAM POPCORN OR CHIPS?", "emoji": ["🍿","🥔"]}`), as the **first line of the caption**, and as the **first comment**.
- Caption: line 1 = the pick-a-side question (e.g. "Team popcorn 🍿 or team chips 🥔?"), then 1–2 lines of value, then a **share prompt** ("Send this to someone with diabetes 💚"), then `Educational info only, not medical advice.`, then 4–5 hashtags incl. `#DiabeticEats`. No long source lists.
- First comment: the same pick-a-side question in a friendly way, e.g. `Which side are you on? Team 🍿 or team 🥔? 👇`
- Facts must be accurate and conservative (verify any number with a web search before using it — this includes every number in `fight` bars, `stat` cards and `plate` badges). Never give medication or dosing advice.
- Don't repeat a topic already in `posted.md`.

## Styles — pick ONE per reel based on the topic
Every reel uses one of 5 styles (top-level `"style"` in the script), rendered with the **v5 studio pipeline** (`studio/`, built on the animation-studio engine, MIT): hand-drawn paper look, a generated music track per style that drops under the voice, sound effects on every hit, and **Dee** — a drawn dietitian presenter with phoneme lip sync whose voice is the narrator. **Foods never talk.** Each style has its own look and music; the captions, `@DiabeticEats` tag and Dee keep it on-brand.

| Style | Use it for | Look | Scene recipe (7–9 scenes) |
|---|---|---|---|
| `talk` — **Explainer** (upbeat afrobeats) | tips, habits, how-tos, explainers, health news | warm paper | 1 `character` hook (Dee + food prop) → 2 `items` → 3 `swap` → 4 `stat` → 5 re-hook `emoji` → 6 `items`/`swap` (how to do it) → 7 `character` payoff (Dee) |
| `fight` — **Food Fight** | "A vs B", "which is better?", swaps between two foods | red-vs-blue split, VS slam, boxing gloves | 1 `fight` intro (no bars: "A versus B. Which wins?") → 2–5 `fight` + 1 bar each ("Round one…" up to "Round four…"; let the loser win one round to keep it tense; the live scoreboard updates automatically) → 6 `fight` with `winner` (crown, confetti, loser turns grey & sad) → 7 `swap` or `character` tip (how to enjoy the winner) with the `ask` prompt |
| `quiz` — **Myth or Fact** | myths, "is X bad?", "does X really…?", surprising facts | game-show blue with spotlight rays | Two rounds: 1 `quiz` → 2 `reveal` → 3 `items`/`stat` (why) → 4 `quiz` ("Round two…", a related claim) → 5 `reveal` → 6 `items`/`swap` (what to do instead) → 7 `character` payoff |
| `kitchen` — **Plate Builder** (lo-fi) | quick recipes, meal & snack ideas, breakfast/lunch/dinner plates, "what to eat instead" | warm cream kitchen, gingham tablecloth | 1 `character` hook (Dee + the dish) → 2 `swap` (the usual meal → the better one) → 3 `plate` (3–4 items drop in + 2 badges) → 4 `steps` (recipe, 3–4 steps) → 5 `stat` (why it works) → 6 `emoji` tip/variation → 7 payoff (Dee: "Save this…") |
| `countdown` — **Top Countdown** (EDM build) | rankings, "top 3", best→worst, "3 mistakes", holiday food rankings | orange-to-pink sunset rays | Top 5: 1 intro (`emoji`: "Ranking X from worst to best") → 2–6 `rank` #5 → #1 (`"of": 5`; #1 gets a crown + confetti) → 7 `character` takeaway (Dee) |

**How often (December, based on November results):** `fight` about every other day (≈8–9 of 20); `quiz` ≈4 (frame as a surprising claim about a specific food); `kitchen` ≈3 (frame as "swap this → for this"); `countdown` ≈3 (rank concrete foods by carbs/sugar); `talk` at most 1–2, and only with a concrete food angle.

**How to pick:**
1. Classify today's topic and use the matching style from the table. If a topic fits another style better with a small reframe, reframe it (e.g. "Is fruit bad?" → `quiz`; "pumpkin vs pecan vs apple pie" → `countdown`; "chips vs popcorn" → `fight`; "breakfast mistakes" → `kitchen` showing the better plate).
2. **Variety:** never the same style 2 days in a row, except `fight` may follow a `fight` at most once a week. When two styles fit, prefer `fight` if it's a natural A-vs-B, otherwise the style used least recently (see the Style column in `posted.md`).
3. Say which style you picked and why in the final summary, and log it in `posted.md`.

## Plan
| Date | Topic | Style |
|---|---|---|
| 2026-11-21 | Is honey healthier than sugar? (DONE) | (old) |
| 2026-11-22 | (DONE) 4 Thanksgiving side swaps (cauliflower mash, roasted veg, etc.) — swapped in; original "Thanksgiving plate" overlapped the page's 2026-11-12 Plate Method reel | (old) |
| 2026-11-23 | Eat in this order: veggies & protein first, carbs last (DONE) | (old) |
| 2026-11-24 | Game-day snacks: popcorn vs potato chips — which wins? (DONE) | fight |
| 2026-11-25 | The 10-minute walk after dinner (DONE) | talk |
| 2026-11-26 | Thanksgiving: ranking pumpkin vs pecan vs apple pie (DONE) | countdown |
| 2026-11-27 | "Is fruit bad for diabetes?" — myth or fact (DONE; avoided juice angle — page covered juice vs whole fruit on 2026-11-10) | quiz |
| 2026-11-28 | Breakfast mistakes → build a better breakfast plate (DONE) | kitchen |
| 2026-11-29 | Read a nutrition label in 30 seconds (DONE) | talk |
| 2026-11-30 | "Sugar-free" doesn't mean carb-free (DONE) | quiz |
| **December (post Dec 1–20 only)** | *suggested — the duplicate check still applies* | |
| 2026-12-01 | Oatmeal vs boxed cereal — which breakfast wins? | fight |
| 2026-12-02 | "Is dark chocolate off-limits?" — myth or fact | quiz |
| 2026-12-03 | Sweet potato vs white potato | fight |
| 2026-12-04 | Holiday cookies ranked by sugar (top 5) | countdown |
| 2026-12-05 | Plain Greek yogurt vs flavored yogurt | fight |
| 2026-12-06 | Holiday party plate: swap this → for this | kitchen |
| 2026-12-07 | Apple vs banana — which is the better snack? | fight |
| 2026-12-08 | "Does diet soda raise blood sugar?" — myth or fact | quiz |
| 2026-12-09 | Holiday drinks ranked by sugar (eggnog, hot cocoa, cider…) | countdown |
| 2026-12-10 | Whole wheat vs white bread | fight |
| 2026-12-11 | 5-minute high-protein snack plate | kitchen |
| 2026-12-12 | Corn tortilla vs flour tortilla | fight |
| 2026-12-13 | "Does cinnamon lower blood sugar?" — myth or fact | quiz |
| 2026-12-14 | Hummus & veggies vs chips & dip | fight |
| 2026-12-15 | Nuts ranked by carbs (almonds, pistachios, cashews…) | countdown |
| 2026-12-16 | Christmas dinner plate builder | kitchen |
| 2026-12-17 | Latte vs flavored frappé | fight |
| 2026-12-18 | "Do you have to give up pasta?" — myth or fact | quiz |
| 2026-12-19 | Pizza: thin crust vs regular crust | fight |
| 2026-12-20 | Holiday snack swaps (last post of the month) | talk |
After Dec 20, don't post again until Sheraz decides on the Metricool limit. When posting resumes after the plan ends, pick a new topic following the strategy above, choose its style with the rules above, and add both to this table. Keep a healthy mix — roughly 1–2 recipes/plates (`kitchen`) per week.

## Daily steps
0. **Duplicate check (before choosing anything):**
   - Pull the page's reels from the last 60 days with Metricool `getAnalyticsDataByMetrics` (brandId `8110748`, metrics `FBRE02` date, `FBRE05` caption). This includes reels posted by hand or by other tools, not just ones in `posted.md`.
   - Today's topic must not repeat or closely overlap any topic in `posted.md` OR any caption from that list. If it does, swap in a different topic and update the Plan.
   - **Metrics (switched back on Dec 1):** also pull views (`FBRE10`), likes (`FBRE08`) and avg watch time (`FBRE13`). Fill in the Views/Likes/Avg watch columns in `posted.md` for reels older than 24 h, and update the Learnings in `performance.md` (short bullets; compare styles and topics; replace stale points). Lean today's hook, angle and scene mix toward what's working, within the strategy. Mention in the summary what you changed because of the numbers.
1. `bash pipeline/setup.sh` (installs Kokoro TTS, downloads the model and builds `kokoro-timed.onnx`, which gives phoneme timings for lip sync). The studio pipeline also needs Node 22+, ffmpeg and Chrome (all present in this environment).
2. **Pick the style** (see "Styles"), then write `scripts/YYYY-MM-DD.json` — start from `scripts/examples/style-<style>.json`. **7–8 scenes, 30–35 s total.** Keep each `say` to one or two short sentences (about 8–18 words).
   Top level: `"style"`, `"voice": "af_heart"` (female — matches Dee), `"speed": 1.12`, `"bg_icons"` (4–6 topic emoji that float in the background). No mascot field (Dee replaced the broccoli).
   Every scene: `say` (narration; numbers as words), `headline` (ALL CAPS, short; letters, numbers and basic punctuation only — symbols like ≠ or arrows get replaced automatically), optional `sub` (no emoji), `accent` hex, optional `mood` (`happy` | `sad` | `fight` | `surprised`), optional `footer` on the last scene (`Educational only. Not medical advice.`).
   Accent colors: `talk` #B6F35C green / #FFC93C yellow / #FF7A59 coral; `fight`, `quiz`, `countdown` #FFD600 (default); `kitchen` (light background) #E07B28 orange / #3E9B4F green / #D64545 red — never pale colors in `kitchen`.
   Each scene uses ONE visual. **Dee appears only in `character` scenes — use 2–3 per reel at most** (usually the hook for talk/kitchen and the final takeaway); fight/quiz/countdown hooks are visual (VS, TRUE OR FALSE, ranking). Foods are shown as illustrated icons and never talk:
   - `character`: **Dee, the presenter**, talking to camera with lip sync. `"character": "🍿"` = Dee with that food shown beside her (use `"character": "dee"` for no prop), optional `"with": ["🏈"]` (a second prop), optional `"gesture"` (`point` default, `wave`, `thumbsUp`, `shrug`, `think`, `clap`, `cheer`, `akimbo`, `pointUp`), optional `"mood": "sad"` (worried brows).
   - `emoji`: 1–4 food/icon emoji, big and bouncing.
   - `items`: 2–4 rows of [icon, label] (label ≤ 22 chars) revealed as spoken.
   - `steps`: 2–4 numbered recipe steps [emoji, text ≤ 24 chars] revealed as spoken (`kitchen`).
   - `swap`: [[from_emoji, from_label], [to_emoji, to_label]] — "this → that" cards with ❌/✅ stamps.
   - `stat`: [[label, value], [label, value]] — numbers count up (value like "17g", "37%").
   - `ask` (any scene, normally the last): `{"text": "TEAM POPCORN OR CHIPS?", "emoji": ["🍿","🥔"]}` — gold pick-a-side prompt above the captions (keep that scene's headline to 1–2 lines).
   - `fight`: `{"left": ["🍿","POPCORN"], "right": ["🥔","CHIPS"], "bars": [["FIBER", 3.6, 1.2, "g", "high"]], "winner": "left"}`. The scoreboard (0-0 → 3-1) is computed from the bars automatically. Bars: [label, left value, right value, unit, "high" or "low" = which is better]; max 2 bars per scene; compare the SAME serving basis and say it in the narration (e.g. "per snack serving"). Omit `bars` and `winner` for the intro scene.
   - `quiz`: `{"statement": "Sugar-free cookies have no carbs.", "label": "TRUE OR FALSE?", "character": ["🍪","surprised"]}` — statement ≤ 8 words; the 3-2-1 timer runs over the scene.
   - `reveal`: `{"answer": "myth" | "fact", "statement": "short version of the claim"}` — big MYTH/FACT stamp with screen shake.
   - `plate`: `{"items": [["🥚","2 eggs"], ["🥑","½ avocado"], ...], "badges": [["PROTEIN","19g"], ["FIBER","9g"]]}` — 2–4 items (labels ≤ 14 chars) drop onto a plate, up to 3 badges.
   - `rank`: `{"n": 3, "of": 3, "item": "🥧", "mood": "sad"}` — big #n card + ladder; `n: 1` gets a crown + confetti; add `"talk": true` on #1.
   Prefer plain food emoji (use 🥧 for any pie; avoid 🎃 and animal emoji for foods).
3. Render (≈5 min): `bash studio/make.sh scripts/YYYY-MM-DD.json reels/diabetic-eats-YYYY-MM-DD.mp4`. It builds the voice + timeline (`studio/build.py`), the soundtrack (`studio/song.js`: style music + SFX + voice, ducked, -14 LUFS) and the picture (`studio/film.js` via headless Chrome). Fallback if the studio render fails twice: `python3 pipeline/render.py …` (the old v4 renderer) and say so in the summary.
4. Quality check: from inside `studio/`, `node engine/render.js stills 0.05 <t> <t> …` (the first frame plus the middle/end of every scene) and look at the PNGs in `studio/out/stills/`; confirm the hook is fully visible at frame 0, nothing overlaps or overflows (headline, scoreboard, captions, `ask` pill, Dee), duration 28–38 s (if outside that, add or cut a scene and re-render), has audio, size < 25 MB.
5. Copy the MP4 to `reels/diabetic-eats-YYYY-MM-DD.mp4`, commit, push to `main`.
6. Confirm `https://raw.githubusercontent.com/SherazKeet/diabetic-eats-media/main/reels/diabetic-eats-YYYY-MM-DD.mp4` returns 200.
7. Metricool `getScheduledPosts` for that date — skip if a reel is already scheduled for that slot (no duplicates).
8. Metricool `createScheduledPost`: blogId `8110748`, `media` = [raw GitHub URL], providers facebook, `facebookData: {"type":"REEL","title":"<title>"}`, `autoPublish: true`, `draft: false`, publicationDate 18:30 Asia/Karachi, caption + firstCommentText.
9. Verify with `getScheduledPosts`: media is on `static.metricool.com`, type REEL, autoPublish true, 18:30 Asia/Karachi, status PENDING.
10. Append a line to `posted.md` (date, topic, **style**, Metricool post id, status) and push.

PENDING = scheduled, not published. Never report success without step 9.
