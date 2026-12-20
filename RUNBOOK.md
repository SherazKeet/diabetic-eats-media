# Diabetic Eats – Daily Reel Runbook

Automated daily Facebook Reel for the **Diabetic Eats** page (Metricool brand/blogId `8110748`, timezone `Asia/Karachi`).

## Audience & strategy
- **December 2026:** November was reviewed on Dec 1 (see `performance.md`); formats were rebuilt from a research review the same day. Post only **Dec 1–20** — Metricool Free plan = 20 published posts/month (resets on the 1st). Never more than one post per day.
- **International audience (mainly US/UK), not Pakistan.** US spelling, US/UK foods and holidays.
- Post at **6:30 PM Asia/Karachi** (= 8:30 AM New York, 1:30 PM London). Set by Sheraz on 2026-11-22 from Metricool's best-time data. (Research note, Dec 1: US/UK Facebook peaks are around 1–2 PM ET = 11 PM–midnight PKT — only change the time if Sheraz asks.)
- **Food only, as a guess-then-reveal.** Every reel asks ONE concrete question about specific foods in the first frame ("Which spikes more?", "Guess the carbs", "Can X fix Y?") and answers it at the end. No standalone habit/how-to reels (walking, label reading, eating order) — those only appear as the "fix" inside a food reel.
- **30–35 seconds, 7–8 scenes** (Sheraz chose 30–40 s; research favors 20–25 s for reach — keep scenes tight, cut anything that isn't essential).
- **Frame 1 = the question**, text + both foods (or the food) on screen at 0.0 s. No greeting, no logo, no "Hi I'm Dee". Hook text 2–6 words, readable on mute.
- **Guess pause:** right after the hook, 2–3 s with a visible timer ("Pick A or B", "Lock in your answer"). The answer always comes last.
- **Visible progress** (Round 1/3, Swap 2/3, the tier board filling up) and something new every 2–3 s.
- **Signature payoff = the illustrated blood-sugar curve** (`curve` scene). It's always labeled "ILLUSTRATIVE · TYPICAL RESPONSE" (automatic). Base peak heights on published glycemic index/load data, never claim exact numbers, never use cure language ("reverse diabetes").
- **End on a loop, not an outro:** the last line is the pick-a-side question or a teaser ("Next showdown: …"), and the last scene shows the winner/answer with the `ask` prompt.
- **Dee** (the drawn dietitian presenter, the narrator's voice) is on screen ≤ ~40% of the reel: `character` scenes and `"dee": "corner"` cameos. Give her a personality: friendly, a little opinionated, catchphrase **"Spike or nah?"**. Foods never talk.
- **Series names** in captions/titles: "Spike Showdown #N", "Guess the Carbs #N", "Swap Series #N", "Spike Fixer #N", "Tier List #N".
- Every reel teaches ONE specific new fact (avoid template sameness — Meta down-ranks low-value repetitive content). Vary foods, colors and Dee's gestures.
- **Caption:** line 1 = the question (e.g. "Orange or juice — which spikes more? 🍊🧃"), then 1–2 lines of value, a share prompt ("Send this to someone who's newly diagnosed 💚"), `Educational only — responses vary, check with your care team.`, then **max 5 hashtags**: `#DiabeticEats #diabetes #type2diabetes #bloodsugar` + one topic tag.
- **First comment = the answer key** ("Answer: C — about 50g 👀 How did you do?") or, for showdowns, "Team 🍊 or team 🧃? 👇".
- Facts must be accurate and conservative: verify every number (bars, guesses, cubes, badges, curve ordering) with a web search before writing it, and say the serving size. Never give medication or dosing advice.
- Don't repeat a topic already in `posted.md` or on the page.

## Styles (December, research-based)
Rendered with the **v5 studio pipeline** (`studio/`, animation-studio engine, MIT): hand-drawn paper look, per-style music that ducks under the voice, SFX on every hit, word-timed captions, Dee with phoneme lip sync. Examples: `scripts/examples/new-*.json`.

| Style (`"style"`) | Use for | Look / music | Scene recipe (7–8 scenes, 30–35 s) |
|---|---|---|---|
| `showdown` — **Spike Showdown** (signature) | A vs B: which spikes more / which is better | red-vs-blue arena, chiptune | 1 `fight` intro with `"guess": true` + `"dee": "corner"` ("X or Y — which spikes more? Pick A or B.") → 2 `fight` + 1 bar ("Round 1/3 · CARBS") → 3 `fight` + 1 bar ("Round 2/3 · FIBER") → 4 re-hook line ("Now the big one…") on a `curve` ("Round 3/3 · THE SPIKE", lower peak scores) → 5 `fight` with `winner` → 6 `character` (Dee, one-line why + how to enjoy it) → 7 short `swap` tip or `emoji` with `ask` |
| `guess` — **Guess the Carbs / Spike** | one food's carbs or sugar, "which spikes more: A, B or C" | game-show blue, boom-bap | 1 `guess` (item + note with serving size + 3 options, `"dee": "corner"`) → 2 `guess` with `"reveal": true` + headline ("ABOUT 50G CARBS") → 3 `cubes` (same amount as sugar cubes, 4 g each — say "carbs equal to about N sugar cubes" for carbs) → 4 `guess` round 2 (a related food) → 5 reveal → 6 `swap` (smarter pick) → 7 `character` payoff + `ask` ("How many did you get right?") |
| `swap` — **Swap This for That** | "stop eating this, eat this", holiday/party/coffee-shop swaps | warm paper, afrobeats | 1 `swap` hook ("Stop drinking THIS…", headline "SWAP 1/3") with `badge` → 2 `swap` 2/3 → 3 `swap` 3/3 → 4 `stat` or `curve` (why the swaps help) → 5 `grid` summary of all 3 ("SCREENSHOT THIS") → 6 `character` ("Send this to someone…") + `ask` |
| `fixer` — **Spike Fixer: "Can X fix Y?"** | can a food/habit shrink a treat's spike (nuts before a cookie, eggs with a donut, vinegar before bread, a walk after pasta) | mint lab grid, orchestral | 1 `emoji` hook (the treat + ❓, headline "CAN NUTS FIX THIS?", `"dee": "corner"`) → 2 `guess` yes/no (`"options": ["YES","NO"]`) → 3 `curve` treat alone (`"score": false`, one tall curve vs a flat baseline food) → 4 `curve` treat alone vs with the fix → 5 `items` why it works (protein/fat/fiber slow digestion; effect varies) → 6 `character` payoff + `ask` ("What treat should I fix next?") |
| `tier` — **Blood-Sugar Tier List** | ranking 5–6 foods in a category (breakfast, snacks, Christmas desserts/dinner) | sunset rays, EDM | 1 `tier` with `"title"` (empty board, "Ranking X for blood sugar") → 2–7 `tier` `{"add": [emoji, NAME, "S"/"A"/"B"/"C"/"F"]}` one per scene, 3–4-word reason as headline, most controversial placement last → 8 `character` ("Where would YOU put oatmeal?") + `ask` |
| `plate` — **Fix My Plate** (optional, ≤1/week) | rescuing a typical spiky meal in 3 moves | cream kitchen, lo-fi | 1 `plate` (the spiky plate, `"gauge": 0.9`) → 2–4 `plate` moves with `gauge_from`/`gauge` dropping → 5 `swap` before/after → 6 `character` + `ask` |

**Rotation:** never the same style two days in a row. December mix: showdown ×6, guess ×4, swap ×4, fixer ×3, tier ×3. After Dec 10, compare avg watch time and shares/likes per style in `performance.md` and favor the top two for the rest.

## Proposed: Spike Check format (NOT ACTIVE — daily runs keep using "Styles (December)" until Sheraz approves)
Why (Dec 17 review, see performance.md): our reels are 33–40 s and people leave after 1–3 s. Meta's Reels ranking counts views under 3 s, reel length and completion. Animated A-vs-B reels from small pages get 20–1,200 views on YouTube Shorts; the big blood-sugar pages (millions of views) show real food and a real number.
- Length 15–18 s, 4 scenes. One everyday food pair, one surprising fact, one tip.
- Motion from frame 0: the two curves start rising under the question. No countdown, no scoreboard, no Dee.
- Answer by second 3–4. One number per scene. No fade at the end (it loops).
- Rotate palettes so reels don't all look alike: `"palette": "cream" | "night" | "mint"`.
- Script: `"style": "spike"`, scene 1 `curve` with `draw` 2.5–3.2 and a short `sub`. Examples: `scripts/samples/spike-check-*.json`, renders in `reels/samples/`.
- Facts must be checked against a source (GI tables: LPI Oregon State, Atkinson 2008/2021; carbs: USDA).

## Plan
| Date | Topic | Style |
|---|---|---|
| 2026-11-21 → 11-30 | (DONE — see `posted.md`: honey vs sugar, Thanksgiving side swaps, eating order, popcorn vs chips, walk after dinner, pie ranking, is fruit bad, breakfast plate, food labels, sugar-free cookies) | (old styles) |
| **December (post Dec 1–20 only)** | *suggested — the duplicate check still applies* | |
| 2026-12-01 | Rolled oats vs corn flakes — which spikes more? | showdown |
| 2026-12-02 | Guess the carbs in medium vs small fast-food fries (bagel dropped: bagel carbs already covered 11-28) | guess |
| 2026-12-03 | 3 Christmas-party swaps (DONE: crackers → cucumber, tortilla chips → pepper strips, pretzels → cheddar; no drinks/cookies/nuts to avoid overlap with 12-04, 12-05, 12-14) | swap |
| 2026-12-04 | Can a handful of nuts shrink a Christmas-cookie spike? | fixer |
| 2026-12-05 | Christmas dinner tier list (DONE; swapped in from 12-17 because cookies the day after the 12-04 cookie fixer overlapped) | tier |
| 2026-12-06 | Sweet potato vs white potato (DONE; per 100g boiled + cooking-method twist) | showdown |
| 2026-12-07 | Guess the carbs in a cup of cooked spaghetti (DONE; + round 2 pasta vs white bread, same carbs) | guess |
| 2026-12-08 | Plain Greek yogurt vs flavored yogurt (DONE; same-brand 5.3 oz cups, plain vs strawberry-on-the-bottom) | showdown |
| 2026-12-09 | 3 coffee-shop swaps (DONE; frappé sugar guess opener: mocha → latte, muffin → egg bites, frappé → cold brew; no hot cocoa to keep 12-14 clean) | swap |
| 2026-12-10 | Can vinegar before bread shrink the spike? (DONE; 2 slices white bread, salad-with-vinaigrette-first twist) | fixer |
| 2026-12-11 | Candy cane vs dark chocolate (DONE; moved from 12-15 — snacks tier list overlapped popcorn vs chips 11-24 and almonds 12-04, and the halfway check favors showdown/fixer; same ½ oz each, calories twist round) | showdown |
| 2026-12-12 | Can eggs fix a donut spike? (DONE; 1 medium glazed donut, egg + cheese preload study, eggs-first order twist) | fixer |
| 2026-12-13 | Green-tipped vs spotty banana — which spikes more? (DONE; reframed from a carb-number guess to A vs B per the Dec 10 check; round 2 banana vs apple, 27g carbs as a fact) | guess |
| 2026-12-14 | 3 holiday-drink swaps (DONE; eggnog vs hot cocoa "which has more sugar?" A/B opener, cocoa packet wins 28g vs ~20g; swaps: eggnog splash in coffee, no-sugar-added cocoa, cider → apple cinnamon tea) | swap |
| 2026-12-15 | Snacks tier list (DONE; "rice cakes: healthy or spiky?" two-option opener; S string cheese, A hummus + carrots, B trail mix, C granola bar, F gummy bears, C rice cakes reveal; no popcorn/chips/almonds/chocolate/candy canes) | tier |
| 2026-12-16 | Sourdough vs white bread (DONE; same 1 oz, white wins carbs 14 vs 15g twist, GI 59 vs 71 French-bread trial, "sourfaux" label catch) | showdown |
| 2026-12-17 | Christmas cookies tier list (DONE; "oatmeal raisin: healthier or not really?" opener, ranked by USDA carbs per 1 oz: A peanut butter ~16g, B shortbread ~18g, B chocolate chip ~18.5g, C gingersnaps ~22g, F giant 4 oz bakery cookie ~74g, B oatmeal raisin ~19.5g reveal; no sugar cookies to avoid 12-04) | tier |
| 2026-12-18 | Thin vs thick crust pizza (DONE; 1 slice 14-inch cheese, ~20g vs ~38g carbs — USDA fast-food chain via CarbManager/MyFoodData, diaTribe; round 2 "2 thin ≈ 1 thick" trick question; "pizza effect" fat-delay twist) | guess |
| 2026-12-19 | Corn tortilla vs flour tortilla (DONE; "which is better?" framing, same 6-inch: corn 11g carbs / 2g fiber vs flour 15g / 1g — Texas A&M; GI corn 52 vs wheat tortilla 30 — Harvard/Foster-Powell 2002 table, so flour takes the spike round, corn wins 2–1; burrito-size flour ≈ 48–50g carbs catch) | showdown |
| 2026-12-20 | 3 New Year's Eve party swaps (DONE; "pigs in a blanket or shrimp cocktail: more carbs?" A/B opener, 6 pigs ≈ 25g vs 6 shrimp + 2 tbsp cocktail sauce ≈ 9g, shrimp ≈ 0g so the carbs are in the sauce twist; swaps: cola → sparkling water + lime −39g sugar, sweet-roll sliders → lettuce wraps −28g, pita chips → broccoli for dip −13g) | swap |
After Dec 20, don't post again until Sheraz decides on the Metricool limit.

## Daily steps
0. **Duplicate check + metrics (before choosing anything):**
   - Pull the page's reels from the last 60 days with Metricool `getAnalyticsDataByMetrics` (brandId `8110748`, metrics `FBRE02` date, `FBRE05` caption, `FBRE10` views, `FBRE08` likes, `FBRE13` avg watch time). This includes reels posted by hand.
   - Today's topic must not repeat or closely overlap any topic in `posted.md` OR any caption from that list (e.g. juice vs whole fruit was covered on 2026-11-10; eating order on 11-23; walking on 11-25). If it does, swap in a different topic and update the Plan.
   - Fill in the Views/Likes/Avg watch columns in `posted.md` for reels older than 24 h, and update the Learnings in `performance.md` (short bullets; compare styles; replace stale points). Lean today's hook and scene mix toward what's working. Mention in the summary what you changed because of the numbers.
1. `bash pipeline/setup.sh` (Kokoro TTS + the timed model for lip sync). Needs Node 22+, ffmpeg and Chrome (present in this environment).
2. Write `scripts/YYYY-MM-DD.json` from `scripts/examples/new-<style>.json` and the style's recipe. Top level: `"style"`, `"voice": "af_heart"`, `"speed": 1.12`, `"bg_icons"` (3–5 topic emoji). Each `say` = one or two short sentences (8–18 words); numbers as words. Scene fields: `say`, `headline` (ALL CAPS, short, ≤ ~22 chars on `curve`/`tier` scenes), optional `sub`, `accent`, `footer` (last scene: `Educational only. Not medical advice.`), `dee: "corner"`, `gesture`, `mood`, `ask` (`{"text": "TEAM ORANGE OR JUICE?", "emoji": ["🍊","🧃"]}` on the last scene). ONE visual per scene:
   - `character`: **Dee** talking to camera; `"character": "🍪"` shows that food beside her (`"dee"` for none), optional `"with"` (2nd prop), `"gesture"` (`point`, `wave`, `thumbsUp`, `shrug`, `think`, `clap`, `cheer`, `akimbo`, `pointUp`).
   - `fight`: `{"left": ["🍊","ORANGE"], "right": ["🧃","JUICE"], "guess": true}` intro (A/B labels + 3-2-1 timer) · `"bars": [["CARBS", 15, 26, "g", "low"]]` rounds (1 bar per scene; "high"/"low" = which is better) · `"winner": "left"`. The scoreboard counts bar rounds and curve rounds automatically.
   - `curve`: `{"left": ["🍊","WHOLE ORANGE", 0.4], "right": ["🧃","ORANGE JUICE", 0.95], "score": true}` — the 3rd number is the relative peak (0.2 small … 1.0 big; use GI/GL to order them). `"score": false` outside showdowns.
   - `guess`: `{"item": "🥯", "label": "GUESS THE CARBS", "note": "1 medium plain bagel", "options": ["15g","30g","50g"], "answer": 2}`; add `"reveal": true` on the next scene (same options) for the drumroll + ✅.
   - `cubes`: `{"n": 12, "item": "🥯", "label": "ABOUT 12 CUBES"}` (4 g per cube, max 24).
   - `tier`: first scene `{"title": "CHRISTMAS COOKIES"}`, then `{"add": ["🍪", "SUGAR COOKIE", "C"]}` per scene (board accumulates; max 6 items per row).
   - `swap`: `[["🧃","Orange juice"],["🍊","Whole orange"]]` + optional `"badge": "-12g sugar"`. `grid`: `[["🧃","🍊","-12g sugar"], …]` (3 rows, summary).
   - `stat`, `items`, `steps`, `emoji`, `plate` (`"gauge": 0.3, "gauge_from": 0.9` for the spike meter), `quiz`/`reveal` (MYTH/FACT stamp, use sparingly), `rank` — still available.
   Prefer plain food emoji (🥧 for any pie; avoid 🎃 and animals as foods).
3. Render (≈5 min): `bash studio/make.sh scripts/YYYY-MM-DD.json reels/diabetic-eats-YYYY-MM-DD.mp4` (voice + timeline → music/SFX/voice mix at -14 LUFS → picture → compressed MP4). Fallback if it fails twice: `python3 pipeline/render.py …` (old v4) and say so.
4. Quality check: in `studio/`, `node engine/render.js stills 0.05 <t> …` (first frame + near the end of every scene); look at `studio/out/stills/*.png`: the question is visible at frame 0, nothing overlaps (headline, scoreboard, curve, captions, `ask` pill, Dee), duration 28–38 s, audio present, size < 25 MB.
5. Commit the script and push the MP4 in `reels/` to `main`.
6. Confirm `https://raw.githubusercontent.com/SherazKeet/diabetic-eats-media/main/reels/diabetic-eats-YYYY-MM-DD.mp4` returns 200.
7. Metricool `getScheduledPosts` for that date — skip if a reel is already scheduled for that slot (no duplicates).
8. Metricool `createScheduledPost`: blogId `8110748`, `media` = [raw GitHub URL], providers facebook, `facebookData: {"type":"REEL","title":"<series name #N: topic>"}`, `autoPublish: true`, `draft: false`, publicationDate 18:30 Asia/Karachi, caption + firstCommentText (answer key / pick-a-side).
9. Verify with `getScheduledPosts`: media is on `static.metricool.com`, type REEL, autoPublish true, 18:30 Asia/Karachi, status PENDING.
10. Append a line to `posted.md` (date, topic, style, Metricool post id, status) and push.

PENDING = scheduled, not published. Never report success without step 9.
