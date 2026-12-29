"""Build step for the v5 "studio" reels (animation-studio engine).

Reads a reel script (same JSON format as pipeline/render.py, top-level "style"), makes the
voiceover with Kokoro (phoneme-timed), and writes:
  studio/out/voice.wav   the narration
  studio/score.js        the single timeline both song.js (music + SFX) and film.js (picture) read:
                         scenes, word timings for captions, the presenter's lip-sync track and
                         every hit (VS slam, stamps, crowns...) so sound and picture land together.

Usage: python3 studio/build.py scripts/2026-12-01.json
"""
import json, os, sys
from itertools import combinations
import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "pipeline"))
import render as R  # reuse phoneme → mouth-shape mapping (VIS / mouth_track)

FPS = 30
TTS = os.environ.get("TTS_DIR", "/home/claude/tts")
STYLE_BPM = {"talk": 104, "fight": 140, "quiz": 92, "kitchen": 84, "countdown": 124,
             "showdown": 140, "guess": 96, "swap": 104, "fixer": 100, "tier": 124, "plate": 84, "spike": 116}
STYLE_GENRE = {"talk": "afrobeats", "fight": "chiptune", "quiz": "boombap", "kitchen": "lofi", "countdown": "edm",
               "showdown": "chiptune", "guess": "boombap", "swap": "afrobeats", "fixer": "orchestral", "tier": "edm", "plate": "lofi", "spike": "afrobeats"}
LEAD, TAIL = 0.12, 0.38          # silence before / after each scene's line
PUNCT = set(".,!?;:—…\"'()-“”")

def words_from_timings(text, tms, offset):
    """Word start/end times from Kokoro phoneme timings (falls back to a length-weighted spread)."""
    words = text.split()
    groups, cur = [], []
    for tm in tms:
        p = tm.phoneme
        if p == " ":
            if cur: groups.append(cur); cur = []
        elif p in PUNCT:
            continue
        else:
            cur.append(tm)
    if cur: groups.append(cur)
    if len(groups) == len(words):
        return [{"w": w, "t": round(g[0].start + offset, 3), "end": round(g[-1].end + offset, 3)} for w, g in zip(words, groups)]
    t0 = (tms[0].start if tms else 0) + offset; t1 = (tms[-1].end if tms else 1) + offset
    lens = [len(w) + 2 for w in words]; tot = sum(lens); t = t0; out = []
    for w, L in zip(words, lens):
        d = (t1 - t0)*L/tot; out.append({"w": w, "t": round(t, 3), "end": round(t + d, 3)}); t += d
    return out

_TENS = {"twenty": 20, "thirty": 30, "forty": 40, "fifty": 50, "sixty": 60, "seventy": 70, "eighty": 80, "ninety": 90}
_TEENS = {"ten": 10, "eleven": 11, "twelve": 12, "thirteen": 13, "fourteen": 14, "fifteen": 15, "sixteen": 16, "seventeen": 17, "eighteen": 18, "nineteen": 19}
_ONES = {"one": 1, "two": 2, "three": 3, "four": 4, "five": 5, "six": 6, "seven": 7, "eight": 8, "nine": 9}

_WEAK = {"type", "a", "an", "the", "of", "about", "up", "to", "for", "and", "or", "in", "is", "was", "are", "has", "with", "its", "their", "every", "half", "one", "two", "three", "four", "five", "from", "on", "almost"}

def _split(w):
    core = w.strip(".,!?;:\"'()"); i = w.find(core) if core else len(w)
    return w[:i], core, w[i+len(core):]

def caption_words(words):
    """Spoken numbers become digits on screen ("fifty two percent." -> "52%."): quicker to read than words."""
    out, i = [], 0
    while i < len(words):
        w = words[i]; pre, core, post = _split(w["w"]); lo = core.lower(); n = None; j = i
        if lo in ("one", "two") and out and out[-1]["w"].lower() == "type": n = _ONES[lo]   # "type 2 diabetes"
        if lo in _TEENS: n = _TEENS[lo]
        elif lo in _TENS:
            n = _TENS[lo]
            if not post and i + 1 < len(words):
                _, c2, p2 = _split(words[i+1]["w"])
                if c2.lower() in _ONES: n += _ONES[c2.lower()]; post = p2; j = i + 1
        if n is None and lo in ("three", "four") and i + 1 < len(words) and out and out[-1]["w"].lower() == "at" and words[i+1]["w"].lower().strip(".,") == "fifty":   # oven: "at three fifty" -> "at 350°F"
            out.append({"w": f"{_ONES[lo]}50°F" + _split(words[i+1]["w"])[2], "t": w["t"], "end": words[i+1]["end"]}); i += 2; continue
        if n is None: out.append(dict(w)); i += 1; continue
        txt = str(n)
        if not post and j + 1 < len(words):
            _, c3, p3 = _split(words[j+1]["w"])
            if c3.lower() == "percent": txt += "%"; post = p3; j += 1
        out.append({"w": pre + txt + post, "t": w["t"], "end": words[j]["end"]}); i = j + 1
    return out

def caption_chunks(words, most=5, chars=22):
    """Break captions where the voice pauses (punctuation), then into even pieces of at most `most` words and one line (`chars`), so no line is left with one stray word."""
    phrases, cur = [], []
    for w in words:
        cur.append(w)
        if w["w"][-1] in ".?!:;,": phrases.append(cur); cur = []
    if cur: phrases.append(cur)
    width = lambda q: len(" ".join(w["w"] for w in q))
    merged = []
    for p in phrases:                                    # very short phrases join the one before
        if merged and len(merged[-1]) + len(p) <= most and width(merged[-1] + p) <= chars and merged[-1][-1]["w"][-1] in ",:": merged[-1] = merged[-1] + p
        else: merged.append(p)
    out = []
    for p in merged:
        if len(p) <= most and width(p) <= chars: out.append(p); continue
        k, best = 1, None
        while best is None and k < len(p):
            k += 1                                         # even pieces, but never end one on "a", "of", a number...
            for cut in combinations(range(1, len(p)), k - 1):
                ix = (0, *cut, len(p)); parts = [p[a:b] for a, b in zip(ix, ix[1:])]
                if max(map(len, parts)) > most or (k < len(p) - 1 and max(map(width, parts)) > chars): continue
                cost = sum((len(q) - len(p)/k)**2 for q in parts) + sum(9 if q[-1]["w"].lower() == "type" else 5 for q in parts[:-1] if q[-1]["w"].lower() in _WEAK or q[-1]["w"][0].isdigit())
                if best is None or cost < best[0]: best = (cost, parts)
        out += best[1] if best else [p]
    return out

def cue_times(sc, words, t0):
    """"cues": ["seventy", "sixty"]: the word each bar / layer / step / stat should appear on. Returns seconds into the scene."""
    res, i = [], 0
    for c in sc.get("cues") or []:
        key = str(c).lower(); hit = None
        for j in range(i, len(words)):
            w = words[j]["w"].lower()                    # "bread." (with its punctuation) means that exact word
            if (w == key) if key[-1] in ".,!?;:" else _split(w)[1].startswith(key): hit = j; break
        if hit is None: raise SystemExit(f'cue "{c}" is not in the line (or is out of order): {sc["say"]}')
        res.append(round(max(0.0, words[hit]["t"] - t0 - 0.08), 3)); i = hit + 1
    return res

def scene_events(sc, t0, dur):
    """Times (absolute) of every animated hit in a scene. film.js uses exactly the same offsets."""
    ev = []
    if "fight" in sc:
        f = sc["fight"]
        if f.get("winner"): ev += [("crown", t0 + 0.95), ("confetti", t0 + 1.0)]
        elif f.get("bars"):
            for k in range(len(f["bars"][:2])): ev.append(("bar", t0 + 0.55 + k*0.6 + 0.8))
            ev.append(("point", t0 + 0.55 + (len(f["bars"][:2]) - 1)*0.6 + 1.0))
        else: ev.append(("slam", t0 + 0.45))
    if "curve" in sc:
        draw = float(sc["curve"]["draw"]) if sc["curve"].get("draw") else min(2.6, dur*0.55)
        ev += [("draw", t0 + 0.35), ("whoomp", t0 + 0.35 + draw + 0.05)]
        if sc["curve"].get("score", True): ev.append(("point", t0 + 0.35 + draw + 0.25))
        if sc["curve"].get("answer"): ev.append(("stamp", t0 + (sc.get("cue") or [2.4])[0]))
    cue = sc.get("cue") or []
    at = lambda k, d: cue[k] if k < len(cue) else d
    if "bars" in sc:
        for k in range(len(sc["bars"][:3])): ev += [("pop", t0 + at(k, 0.2 + k*0.45)), ("bar", t0 + at(k, 0.2 + k*0.45) + 0.7)]
    if "hero" in sc and sc["hero"].get("badge2"): ev.append(("ding", t0 + at(0, 1.2)))
    if "tin" in sc:
        for k in range(len(sc["tin"].get("add") or sc["tin"].get("bake") or [])): ev.append(("drop" if "add" in sc["tin"] else "pop", t0 + at(k, 0.3 + k*0.9) + 0.1))
    if "stairs" in sc and sc["stairs"].get("steps"):
        for k in range(len(sc["stairs"]["steps"])): ev.append(("pop", t0 + at(k, 0.2 + k*1.2)))
    if "timeline" in sc:
        for k in range(len(sc["timeline"])): ev.append(("pop", t0 + at(k, 0.2 + k*1.1)))
    if "pan" in sc:
        for k in range(len(sc["pan"].get("add") or [])): ev.append(("drop", t0 + at(k, 0.3 + k*1.2) + 0.2))
    if "wedge" in sc:
        for k in range(len(sc["wedge"]["parts"])): ev.append(("drop", t0 + at(k, 0.3 + k*0.8) + 0.15))
    if "dots" in sc:
        ev += [("pop", t0 + at(0, 0.2)), ("ding", t0 + (cue[-1] if len(cue) > 1 else at(0, 0.2) + 1.2))]
    if "jar" in sc and not sc["jar"].get("mix"):
        for k in range(len(sc["jar"].get("layers", []))): ev.append(("drop", t0 + at(k, 0.3 + k*0.9) + 0.1))
        if sc["jar"].get("top") and len(cue) > len(sc["jar"].get("layers", [])): ev += [("pop", t0 + cue[len(sc["jar"]["layers"])] + 0.25 + k*0.07) for k in range(4)]
    if "jar" in sc and sc["jar"].get("badge2"): ev.append(("ding", t0 + at(0, 1.2)))
    if "act" in sc and sc["act"].get("poses"):
        for k in range(len(cue)): ev.append(("pop", t0 + cue[k]))
    if "act" in sc and sc["act"].get("follow"):
        for k in range(len(cue)): ev.append(("tick", t0 + cue[k]))
    if "guess" in sc:
        if sc["guess"].get("reveal"): ev += [("drum", t0 + 0.05), ("ding", t0 + 0.6)]
        else:
            for s_ in range(3): ev.append(("tick", t0 + 0.4 + s_*max(0.5, (dur - 0.8)/3)))
    if "cubes" in sc:
        for k in range(max(1, min(24, int(sc["cubes"].get("n", 1))))): ev.append(("cube", t0 + 0.3 + k*0.09 + 0.3))
    if "tier" in sc:
        ev.append(("thud", t0 + 0.6) if sc["tier"].get("add") else ("pop", t0 + 0.2))
    if "grid" in sc:
        for k in range(len(sc["grid"][:4])): ev.append(("pop", t0 + 0.25 + k*0.35 + 0.1))
    if "fight" in sc and sc["fight"].get("guess") and not sc["fight"].get("bars") and not sc["fight"].get("winner"):
        for s_ in range(3): ev.append(("tick", t0 + 1.0 + s_*max(0.5, (dur - 1.3)/3)))
    if "quiz" in sc:
        for s in range(3): ev.append(("tick", t0 + 0.6 + s*max(0.5, (dur - 1.0)/3)))
    if "reveal" in sc: ev.append(("stamp", t0 + 0.35))
    if "rank" in sc:
        ev.append(("flip", t0 + 0.12)); ev.append(("pop", t0 + 0.4))
        if int(sc["rank"]["n"]) == 1: ev += [("crown", t0 + 0.95), ("confetti", t0 + 1.0)]
    if "plate" in sc:
        n = len(sc["plate"].get("items", [])); span = max(0.8, (dur - 0.8)*0.7)
        for k in range(n): ev.append(("drop", t0 + (sc.get("cue") or [])[k] + 0.42 if k < len(sc.get("cue") or []) else t0 + 0.3 + k*span/max(1, n) + 0.42))
        if sc["plate"].get("badges"): ev.append(("pop", t0 + 0.3 + span + 0.5))
    for key in ("items", "steps"):
        if key in sc:
            n = len(sc[key]); span = max(0.8, (dur - 0.6)*0.75)
            for k in range(n): ev.append(("pop", t0 + at(k, 0.25 + k*span/max(1, n))))
    if "swap" in sc: ev += [("pop", t0 + 0.15), ("whoosh", t0 + 0.6), ("pop", t0 + 0.75), ("stamp", t0 + 1.25)]
    if "stat" in sc: ev += [("pop", t0 + at(k, 0.2 + k*0.3)) for k in range(len(sc["stat"]))]
    return [{"k": k, "t": round(t, 3)} for k, t in ev]

def main(script_path):
    from kokoro_onnx import Kokoro
    sc = json.load(open(script_path))
    style = sc.get("style", "talk")
    timed = os.path.join(TTS, "kokoro-timed.onnx")
    k = Kokoro(timed if os.path.exists(timed) else os.path.join(TTS, "kokoro.onnx"), os.path.join(TTS, "voices.bin"))
    voice, speed = sc.get("voice", "af_heart"), sc.get("speed", 1.12)
    os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
    chunks, scenes, mouth_open, mouth_wide, events, subtitles = [], [], [], [], [], []
    t = 0.0; sr = 24000
    for i, s in enumerate(sc["scenes"]):
        if k.has_timings: a, sr, tm = k.create_timed(s["say"], voice=voice, speed=speed, lang="en-us")
        else: a, sr = k.create(s["say"], voice=voice, speed=speed, lang="en-us"); tm = []
        lead = 0.03 if i == 0 else LEAD
        a = np.concatenate([np.zeros(int(sr*lead), np.float32), a, np.zeros(int(sr*TAIL), np.float32)])
        dur = round(len(a)/sr*FPS)/FPS
        a = np.pad(a, (0, max(0, int(dur*sr) - len(a))))[:int(dur*sr)]
        chunks.append(a)
        nf = int(round(dur*FPS)); hop = sr/FPS
        env = np.array([np.sqrt(np.mean(a[int(j*hop):int((j+1)*hop)]**2)) if int(j*hop) < len(a) else 0.0 for j in range(nf)])
        ref = np.percentile(env[env > 0], 90) if np.any(env > 0) else 1.0
        env = np.clip(env/ref, 0, 1)
        track = R.mouth_track(tm, nf, lead, env)
        for j in range(nf):
            p = track[j - (j % 2)]           # hold each mouth shape for 2 frames ("on twos"): no flicker
            op = float(p[0]); wide = float(np.clip((p[1] - 0.55)/(1.32 - 0.55), 0, 1))*(1 - 0.85*float(p[2]))
            mouth_open.append(round(min(1.0, op*1.05), 3)); mouth_wide.append(round(wide, 3))
        words = words_from_timings(s["say"], tm, t + lead)
        cap = caption_words(words) if style == "spike" else words
        groups = caption_chunks(cap) if style == "spike" else [words[c0:c0+6] for c0 in range(0, len(words), 6)]
        for ch in groups:
            subtitles.append({"t": ch[0]["t"], "end": ch[-1]["end"] + 0.25, "text": " ".join(w["w"] for w in ch), "words": ch})
        sd = dict(s); sd.update({"i": i, "t0": round(t, 3), "t1": round(t + dur, 3)})
        if s.get("cues"): sd["cue"] = cue_times(s, words, t)
        def _clean(x): return " ".join(str(x).replace("≠", " ISN'T ").replace("≈", "ABOUT ").replace("~", "ABOUT ").split())
        if sd.get("headline"): sd["headline"] = _clean(sd["headline"])
        if isinstance(sd.get("cubes"), dict) and sd["cubes"].get("label"): sd["cubes"]["label"] = _clean(sd["cubes"]["label"])
        scenes.append(sd)
        if i > 0: events.append({"k": "cut", "t": round(t, 3)})
        hook_shift = (1.3 if "curve" in s else 6.0 if "plate" in s else 2.0) if (style == "spike" and i == 0) else 0.0   # film.js starts the spike hook this far into its animation
        cued = {"stamp", "ding"} if s.get("cues") else set()                   # cue-timed hits are already in real time
        for e in scene_events(sd, t, dur):
            te = e["t"] if e["k"] in cued else e["t"] - hook_shift
            if te >= t - 0.01: events.append(dict(e, t=round(te, 3)))
        t += dur
    for a_ in range(len(subtitles) - 1): subtitles[a_]["end"] = min(subtitles[a_]["end"], subtitles[a_+1]["t"])
    if style == "spike" and subtitles: subtitles[0]["t"] = 0.0          # the first caption is on screen from frame 0
    duration = round(t + 0.4, 3)
    full = np.concatenate(chunks + [np.zeros(int(sr*0.4), np.float32)])
    sf.write(os.path.join(HERE, "out", "voice.wav"), full, sr)
    tl = {"style": style, "genre": STYLE_GENRE.get(style, "lofi"), "bpm": STYLE_BPM.get(style, 100),
          "duration": duration, "scenes": scenes, "events": sorted(events, key=lambda e: e["t"]),
          "subtitles": subtitles, "mouth": {"fps": FPS, "open": mouth_open, "wide": mouth_wide},
          "bg_icons": sc.get("bg_icons", ["🥦", "🍎", "🥑", "🥕"]), "presenter": sc.get("presenter", True),
          "palette": sc.get("palette")}
    js = open(os.path.join(HERE, "score.template.js")).read().replace("/*TIMELINE*/null", json.dumps(tl, ensure_ascii=False))
    open(os.path.join(HERE, "score.js"), "w").write(js)
    print(f"built {style} reel: {len(scenes)} scenes, {duration:.1f}s, {len(events)} events, timings={'yes' if k.has_timings else 'NO'}")

if __name__ == "__main__":
    main(sys.argv[1])
