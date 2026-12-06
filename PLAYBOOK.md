# PsychoBytes daily Short — playbook (followed by the daily scheduled task)

Channel: PsychoBytes (@PsychoBytesDaily), YouTube channel id UC2KEcWDpsra72IvK_vxN0fg. English psychology-fact Shorts, not made for kids.

## 1. Setup (every run, fresh session)
`bash setup.sh` (installs kokoro-onnx, pycairo, pillow; downloads the Kokoro voice from GitHub releases).

## 2. Pick today's topic
- FIRST check `content_plan.md`: if any day is unticked, today's topic is the first unticked day (use its title as the angle). Tick it after publishing. Only when the plan is finished, choose topics yourself as below.
- List titles ("7 facts", "10 facts") may run up to 58 s; keep each fact to one short line.
- Read `topics.md`. Never repeat a topic or a fact already listed.
- Rotate formats so the channel stays varied: (a) one named effect ("The Spotlight Effect"), (b) "3 facts about X" lists (girls, boys, introverts, sleep, dreams, love, memory, eye contact, body language...), (c) "Why do you... ?" everyday mysteries (forget names, cringe at 3am, crave sugar when sad).
- Prefer topics viewers relate to personally: relationships, attraction, friendship, memory, habits, sleep, emotions, social behaviour.
- Every fact MUST come from a real, reputable source you looked up today (peer-reviewed paper, meta-analysis, university or APA/BPS page). Write sources into `sources.md` inside the short folder. If a popular "fact" is a myth or weakly supported, do not use it. No medical advice, no "dark psychology manipulation" tricks, no stereotypes stated as rules (say "on average").

## 3. Script rules (viral structure)
- 30–45 s, ~90–110 words. British male voice `bm_george`, speed 1.08–1.1.
- Line 1 = the hook, spoken in the first 1–2 s: a curiosity gap or a direct "you" question ("You think everyone noticed? They didn't.").
- Escalate: study/number → the surprising result → the name of the effect → a relatable takeaway.
- Last line loops back to the hook or says "Follow PsychoBytes for part two."
- Each LINES entry = one cut (picture changes every 2–4 s). Emphasis words (shown cyan) must match the spoken word exactly, including punctuation.

## 4. Build
```
D=shorts/$(date -u +%Y-%m-%d)-<slug>
mkdir -p $D   # write $D/script.py (VOICE, LINES, GAPS) and $D/visual.py (def visual(c, t), `from engine.kit import *`)
python3 -m engine.audio $D
python3 -m engine.make $D sheet /tmp/sheet.png   # LOOK at it, fix overlaps
python3 -m engine.make $D video                   # -> $D/short.mp4 (< 4 MB)
```
Visual rules: dark PsychoBytes look (kit colors only), big bold numbers/titles, simple icons from kit (person, girl, door, eye_icon, spotlight, emoface, check, book, folder, bubble, bar...). Keep everything above y=1250 (captions live at y≈1330; bottom 400 px is covered by the Shorts UI). See `shorts/2026-12-06-3-facts-about-girls/visual.py` for a complete example.

QA before upload: look at the contact sheet, nothing overlaps captions, numbers match the script, total ≤ 58 s.

## 5. Publish
1. `git add $D && git commit -m "Short: <title>" && git push` (video must be in the repo).
2. Video URL: `https://raw.githubusercontent.com/Abbasi-001/psychobytes-shorts/main/$D/short.mp4` — check with `curl -sI` that it returns 200.
3. Zapier: `execute_zapier_write_action` selected_api `YouTubeV4CLIAPI`, action `upload_video`, tool_name `youtube_upload_video`, params:
   video=<raw URL>, title (<70 chars, ends with "🧠 #shorts"), description (2 lines + Sources + "Follow @PsychoBytesDaily for daily psychology facts." + 5 hashtags + #shorts),
   tags (6–8, no #), category_id "27" (Education), privacy_status "public", made_for_kids false, embeddable true, notify_subscribers true, default_language "en", license "youtube".
4. Append to `topics.md`: date | title | format | YouTube link. Commit and push.

## 6. If something fails
Do not post a half-finished or unchecked video. Retry the failing step once; if it still fails, leave the video committed, add a line "FAILED: <reason>" in topics.md, and report it in the run summary.
