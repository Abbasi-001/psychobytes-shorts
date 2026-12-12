# PsychoBytes daily Short — playbook (followed by the daily scheduled task)

Channel: PsychoBytes (@PsychoBytesDaily), YouTube channel id UC2KEcWDpsra72IvK_vxN0fg. English psychology-fact Shorts, not made for kids.

## DAILY SCHEDULE (owner 2026-12-08: moving to 2 Shorts/day, 1:41 PM + 8:41 PM PKT, once tools/task_prompts is applied) (owner, 2026-12-07): MAKE task 12:37 PM PKT → video ready + preview sent to owner by 3 PM; POST task 8:41 PM PKT (owner 2026-12-08: all Reels post between 8 and 9 PM; post_after = that day 20:30 +05:00) → publishes the ready Short to YouTube + Instagram with thumbnail/cover; recap 6:35 PM.

## STYLE v5: VARIED VISUALS (owner, 12 Dec 2026) — overrides v4 where they differ
Reference: docs review of "Do Liars Look Away?" (12 Dec) — the old look (2 stick-men standing in one clinic for 35 s with cards on top) is NOT allowed any more.
- Plan the video as a SHOT LIST first (in script.json "shots": for every line: voiceover, visual/B-roll, motion/transition, on-screen text, duration). Change scene/visual every 3-4 s.
- Dr. Byte appears ONLY where he helps (narrator moments, takeaway, CTA) — max ~3 of ~8 scenes. Never the same two characters standing in the same frame the whole video.
- Every other scene = our own B-roll / motion graphics that EXPLAIN the idea: full-screen 2D scenes (canvas with opaque background) such as phone UI + notifications, chat bubbles, social situations with simple figures, brain diagrams, maps with counters, coin flips, meters, split screens, objects and visual metaphors; or other 3D sets (WD.mainStreet, other interiors, an interview room, etc.).
- Motion with purpose: snap zoom, push-in, whip pan, wipe, match-cut, split-screen slide. No decoration-only clutter; max 2 text elements on screen at once.
- Script shape: 1-2 s specific hook (no intro) → relatable example → concept in plain words → one useful takeaway → natural CTA. ONE central idea. ~30-40 s.
- Claims: careful wording that matches the evidence ("in one experiment", "many researchers say"), no "always / 100%". Single studies are named as single studies. Mental health: no diagnosis.
- Voice: am_puck ~1.12, short lines, pauses at "/" (split lines or commas), stressed word on its own phrase. Audio ~-14 LUFS, music 18-20 dB under voice.
- Topic choice: for each topic note WHY people would watch (search/trend signal or common question), the viewer value, and the source + evidence level. Rotate angles and series; never repeat a hook type 3 days in a row.
- Copyright-safe only: our own drawings/3D, royalty-free or own music.
- OUR CHARACTER IN B-ROLL (owner, 12 Dec): when a 2D B-roll scene needs a person (players, friends, the viewer, someone texting), draw OUR character with tools/psychobytes/byte2d.js (2D Dr. Byte: round head, side-part hair, glasses, lab coat, teal tie) instead of generic stick figures; vary mood/pose/size. Others in the scene can be simple grey figures. Reference reel: shorts/2026-12-13-seen-no-reply-ostracism (approved style, 12 Dec).

## BRAND DECISIONS (Claude as channel runner, owner approved 9 Dec 2026: "tum channel run karte ho")
- Niche: psychology facts with a DESI angle (Pakistani/South Asian everyday moments + real studies). English voiceover, 45-60 s Shorts/Reels, daily.
- Positioning: for 15-30 y/o South Asians; explains awkward/emotional desi moments with real psychology in 60 s.
- Tone: curious, warm, sharp. Never "dark psychology / manipulate anyone" fear-bait.
- House series: "Desi Brain Decoded #N: Why <desi situation>" — use for about every 2nd-3rd reel; other days follow trends.md.
- Titles: question form ("Why Do I…?"), 4-word thumbnail text that challenges the viewer, never repeat the title on the thumbnail.
- Mix each week: at least 1 search-keyword video (e.g. spotlight effect, echoic memory, cognitive biases, dunning kruger), the rest trend/viral.

## SHORTS THUMBNAIL RULE (owner, 2026-12-08)
YouTube shows the uploaded custom thumbnail on search/channel pages, but the Shorts feed shows a frame from the video. So EVERY reel must ALSO open with the thumbnail look: the first ~0.7 s shows the same 2-3 line title (white/gold/orange on the navy bottom panel, like thumb.jpg) over the first shot, then it slides away as the hook starts. Still upload thumb.jpg to YouTube (youtube_update_video_thumbnail) and cover.jpg to Instagram every time.

## TOPIC RULE (owner, 2026-12-08)
Topics now come from what is VIRAL on Instagram right now (psychology effects / explainer reels), not the 29-day list. Trend-scout task (3:07 PM, laptop browser, owner is at the laptop 3-4 PM) writes trends.md; next day MAKE (12:37 PM) picks the newest best uncovered trend; fallback = WebSearch for this week's viral psychology reels. Own script/visuals only, facts verified.

## NOTE for Graph API calls via Zapier: always ask the output_hint for "the raw response body as text, id as a STRING" — numeric ids above 2^53 get rounded and break media_publish.

## GROWTH PLAN — goal 10,000 YouTube views by 2027-01-08 (owner, 2026-12-08). Read BEFORE STYLE v4; applies to every Short.
Target ≈ 330 views/day. Our only hit so far ("3 Facts About Girls", 251 views) shows YouTube pushes a Short only when viewers DON'T swipe in the first 1-2 s. So:
1. **Hook = a group or a "you" situation, in the first 1 s, on screen AND in voice.** Girls/boys/quiet people/your crush/2 AM/your ex. No intro, no logo, no "today". First frame = cover (0.3 s) then straight into the hook line.
2. **Length 20-35 s** (shorter = higher % watched). List Shorts max 3 facts unless the title says more.
3. **Loop ending:** last line flows back into the first line so replays count.
4. **Double down on winners:** any Short with 100+ YT views in 48 h gets a Part 2 inserted at the top of content_plan.md (the 7 PM recap does this). Title "Part 2" / "3 MORE…".
5. **YouTube = psychology only.** News/off-niche topics (e.g. Apple Pay) go to Instagram only, never YouTube — they confuse the algorithm about who the channel is for.
6. **Keep the look consistent now (STYLE v4, Dr. Byte).** No more big style changes for 3 weeks, so the algorithm and viewers learn the channel.
7. **Title = exactly what people type** (YouTube autocomplete), ≤50 chars before #shorts.

## STYLE v4 — HOUSE STYLE FROM 2026-12-08 (owner: "ainda sab reels isi image ko dekh kr"). Overrides v3 and v2 on character/set.
**FIRST apply the GROWTH PLAN section just above (hook in 1 s naming a group/"you" situation, 20-35 s, loop ending, YouTube = psychology only). It overrides older length rules.**
- **CHARACTER = "Dr. Byte"**, the stickman psychologist (see the reference images in assets/):
  - Tall Tale 3D engine Toon: `{ body: '#F7F7F5', pattern: 'labcoat', patCol: '#2B3A66', hat: 'hair', hairCol: '#22170F', neck: 'tie', neckCol: '#19D3C5', extra: ['glasses'] }`.
  - Copy `tools/psychobytes/toon_labcoat.js` over the project's src/core/toon.js; it adds the 'labcoat' pattern and the 'hair' hat.
- **THEME/SET = his psychology clinic.** Build it like `tools/psychobytes/clinic_set_example.js`:
  - Sage walls, blue couch with cushions, lamp on a side table, plant, rug, bookshelf, diplomas; a desk or reception counter when needed.
  - Bright, clean, warm light: hemisphere + key light, exposure ~1.2, bloom ≤0.08 (never a glowing or shiny head).
  - Other scenes (street, home) are fine when the story needs them, but Dr. Byte keeps his coat.
- **VOICE:** `am_michael` (US, calm explainer), speed 1.08, gap 0.2.
- **PRONOUNCE BY MEANING (owner rule):** before voice.py, run every line through `Kokoro.tokenizer.phonemize(text,'en-us')` and check heteronyms and names. Respell in "text" (keep the normal spelling in "caps"):
  - live (on air) → "lyve"; live (to be alive) → "live".
  - read (past) → "red"; lead (metal) → "led"; close (near) → "cloce"; tear (cry) → "teer".
  - Pakistani names: Faysal → "Faisal", Easypaisa → "Easy paisa", Meezan → "Mee zaan", Noor → "Nooer". Acronyms spaced: "U B L".
- **CAPTIONS:** pill captions (tools/psychobytes/captions.js) with one orange-italic *word.
- **MORE MOTION GRAPHICS** than any previous reel, in every shot: pop-in cards, counters, checklists, callouts, icons drawing on, waves, step cards, phone UI mockups. Keep them off the face.

## STYLE v3 — owner, 2026-12-08 (OVERRIDES the cartoon/Tall Tale parts of section 0)
Reference 3: instagram.com/p/DfChUN4OhsW (howtohireai, ~36K likes). It is a clean, bright, realistic-toy 3D look in natural daylight, with real props, one-word captions and small labelled callouts.
The owner said: the old character looks "shiny" (glowing white cut-out head), the Reels must look professional, add more motion graphics, and use a voice like the English AI-explainer reels.
- **ENGINE:** use the faceless-shorts **Deep Dive 3D** style (sculpted 3D people in warm sunlit sets). Reference build: shorts/2026-12-08-applepay-pakistan/ (shots.js).
  - Mascot "Byte" is now a 3D human: `new Human({ shirt: '#2B3A66', pants: '#3A3F4A', shoes: '#F2F2F2', hair: '#1E1510', skin: '#C98E6B', iris: '#3A2618' })`.
  - Keep bloom low (≤0.2). No glowing cut-outs.
- **VOICE:** `am_michael` (US male, calm, steady explainer, like typical English AI reels) at speed 1.08, gap 0.2.
  - Write how people talk: contractions, short sentences, commas for natural pauses, a question to open, "So," / "But here's the catch." / "And" transitions.
  - Spell acronyms with spaces in "text" ("U B L") so they're read letter by letter.
- **CAPTIONS:** Deep Dive captions (white heavy text, dark outline, ONE yellow word, 1–3 words, low on screen). They replace the pill captions.
- **MOTION GRAPHICS (more than before, in every shot):**
  - Pop-in cards and pills (dark glass, brand teal/orange/gold/green).
  - Labelled callouts with leader lines to 3D objects.
  - Animated checklists, counters, step cards, phone/UI mockups, and contactless/pulse waves.
  - Keep them off the face (top y 200–700, or y 1100–1250).
- **CAMERA:** always moving; frame the face plus props (no extreme close-ups that crop the head, no shots of only an arm or a wall). Check key frames before rendering.
- Render: `SOFTWARE_GL=1 QS='&res=0.6&aa=0&shadow=1024' FPS=24`.

## 0. STYLE v2 — owner's standing instructions (2026-12-06). These override older look/voice rules below.
The owner said the first Shorts look too similar and too plain. Every Short from now on must:
- **Look 3D, not flat 2D.** Make it a professional 3D Reel, using the `anthropic-skills:faceless-shorts` skill, style **Deep Dive 3D** (three.js).
  - Use sculpted 3D characters, lit 3D sets, a moving camera (push-ins, orbits, dolly moves), and shallow depth of field.
  - Render in the cloud with `SOFTWARE_GL=1 QS='&res=0.6&aa=0&shadow=1024' FPS=24`. Allow about 30 minutes, and start early.
- **Use motion graphics and keyframes.**
  - Every cut has animated elements: titles that slide or scale in on their word, number counters, icons that draw on, and light sweeps.
  - Use eased keyframes (ease-in/out and overshoot) and kinetic captions. Avoid static frames; something should move at all times.
- **Use a new, professional color palette.**
  - Replace the purple-heavy look with deep navy/charcoal backgrounds (#0B1020 to #141A2E).
  - Accents: teal #19D3C5, warm orange #FF8A3D, gold #FFC94A, with soft white text.
  - Purple may only appear as a small accent of the PsychoBytes logo. Each Short gets its own accent mix, so the videos don't look identical.
- **Speak faster.** Voice speed is about 1.2 (Kokoro), or about 10–15% faster than normal if using the cloned voice. Keep gaps between lines short (≤0.15 s).
- **Use the owner's own cloned voice** once the clone is ready (owner sent a clean 60 s sample on 2026-12-06; kept private, NOT in this public repo; the OpenVoice model weights are on HuggingFace, which the cloud sandbox cannot reach, so they still need fetching via the owner's laptop). The clone is built with OpenVoice v2 (MIT license), from the owner's own recording (he may record in mixed Urdu-English; the Shorts themselves stay in English).
  - Until that file exists, use Kokoro `bm_george` at speed 1.2.
- **Characters: adopt (partly) the owner's reference style.** The reference is a viral stick-cartoon look (100M+ views): a big round white head, thick black ink outline, a simple stick or hoodie body, very readable expressions, warm muted lighting (candle/lamp glow, browns, beige), and detailed lived-in rooms.
  - Blend it: use these 2D ink-outline characters inside lit 3D sets with a moving camera. That is the faceless-shorts **Tall Tale 3D** style; prefer it for story-like topics, and keep Deep Dive 3D for brain/body explainers.
  - Use warm, moody room lighting for the scene, with the brand accents (teal/orange/gold) on titles and graphics only.
  - Create an ORIGINAL recurring PsychoBytes mascot (own face shape detail, outfit and colour accent). Never copy the reference creator's characters or scenes.
- **Reference 2 (owner, 2026-12-07): instagram.com/reel/DfWuPg8p5Ho (alok.ai_, ~40K likes, 31K comments).** Adopt (partly):
  - CAPTIONS = a dark rounded pill with a small white dot, white heavy words, and ONE key word per chunk in orange italic serif.
    - Use `tools/psychobytes/captions.js`: copy it over the project's `src/core/captions.js`, and in `src/main.js` also `await document.fonts.load('italic 700 70px Caladea')`.
    - Mark the highlighted word with `*` in each line's "caps" (e.g. `"but your | brain | just opened | *40 tabs."`). Every caps chunk of 2+ words should have one `*` word (a number, the emotion, the twist).
  - A glossy, soft-lit, cinematic look: dark bokeh backgrounds, warm orange rim/accent light, shallow depth of field, a cute glowing mascot.
  - Floating UI-style elements (pills, cards, counters, lock/star icons) with eased pop-ins, a 3D grid/floor with glowing orange lines for "tech/brain" scenes, and fast cuts every 1.5–2.5 s.
  - Comment-bait CTA at the end (this reference got 31K comments from it). Use an honest version: "Comment PART 2 and I'll make it" or "Comment the number that hit you". Never promise links or freebies we don't give.
- **A thumbnail on EVERY Reel/Short (owner's rule, 2026-12-07).**
  - Make `$D/thumb.jpg` and `$D/cover.jpg`, BOTH PORTRAIT 1080x1920 (owner rule 2026-12-07; thumb < 2 MB), with tools/make_thumb.py.
  - Design: the mascot with a big readable emotion; 2–4 huge words (keyword plus curiosity, e.g. "WHY 3AM?"), with one word in gold/orange and a thick outline; high contrast; brand logo small in a corner; no clutter.
  - Keep the text inside the centre-safe area. Look at it at phone size before using it.
  - Also make the FIRST frame of the video the cover design (0.3 s hold), because Instagram and Shorts feeds show it.
  - After the YouTube upload, set the thumbnail with Zapier `youtube_update_video_thumbnail` (selected_api YouTubeV4CLIAPI), using the raw GitHub URL of thumb.jpg.
  - If YouTube refuses (custom thumbnails need a phone-verified channel), note it in topics.md and in the evening recap under "Aap se chahiye: verify channel at youtube.com/verify".
- **Vary the format.** Don't reuse the same layout as the previous Short; change the set, camera moves and graphic style each day.
- **Edit like a professional video editor.**
  - Hook on screen and in the voice within the first second. Cut every 1.5–2.5 s.
  - Add whoosh/pop sound effects on cuts and reveals, and a beat-matched music bed ducked under the voice.
  - Use zoom punches on key words, and end on a loop back to the hook.
  - Before uploading, ask: "would a pro editor ship this?"
- **Must feel human-made, not AI.**
  - Write like a real creator talking to a friend: contractions, a personal angle ("I used to do this too"), and one small joke or aside.
  - Avoid AI clichés: no "Did you know", "In today's video", "Let's dive in", "fascinating", "delve", or "the human mind is a mysterious thing".
  - Vary sentence length and pacing, and include natural pauses. Don't make every line the same length.
  - Design should look handcrafted: consistent brand, intentional framing, imperfect organic motion (slight camera shake/drift), real-feeling lighting. No generic stock AI imagery and no uncanny faces.
  - Use the owner's own cloned voice once available; it's the biggest human signal.
  - Still follow the platforms' rules: on YouTube, tick "altered or synthetic content" only if a Short shows realistic-looking fake people or events. Our stylised 3D animation and the owner's own voice don't need it.
- **What works so far (data, 2026-12-07):** "3 Facts About Girls" got 194 views vs 6 for the generic "7 facts about people". On IG it got 19 likes and 11 comments, and viewers asked for "part 4". So: hooks must name a specific relatable group or situation (girls, boys, introverts, 2 AM, your ex, your crush) and use a "Part 1/2" series where it fits. Viewers also asked for background music (now added).
- **Data, 2026-12-11 (practical > pure fact):** IG "Apple Pay in Pakistan" (which banks work) got 54 likes and 15 comments; the echoic-memory fact reel got 8 likes and 0 comments. Practical "which app / which bank / how to" Pakistan topics get the most replies, so the next 2-3 picks should include one utility-style Pakistan topic.
  - **Update 2026-12-08:** "Facts About Girls" is now 251 YT views vs 10 / 4 / 3 for the other three Shorts (25x+), and still the most IG likes (22). The Apple Pay news reel got 17 IG likes + a real question within ~6 h (fastest IG start) but only 4 YT views: timely Pakistan-relevant topics spark IG engagement; YouTube rewards the 'facts about [group]' hook. When a content_plan title allows, phrase the hook around a group ("quiet people", "girls/boys", "your crush").
  - **Update 2026-12-09:** Apple Pay (Pakistan news + a direct choice question "Which bank are YOU using?") went 17 → 53 IG likes in one day (+36) and has 12 comments, while the 3 psychology reels gained only +3/+4 likes each. End every reel/caption with a simple A-or-B choice question tied to a desi/Pakistani everyday moment.
  - **Update 2026-12-10:** "Facts About Girls" Part 1 is still the YouTube leader (254 views; 250 in Analytics) while the other Shorts got 0–25. Viewers asked for Part 2 in comments, so DAY 3B (girls PART 2) is the next growth pick. Keep the "Part N" series for hooks that worked.
  - **Update 2026-12-12:** "Why You Keep Checking Your Phone" (trend, "why you keep doing X" everyday-habit hook + a self-check question) got 216 YT views in its first day and 21 IG likes. The other two trend Shorts got 3 and 8 YT views. "Part 2" added as DAY 3A at the top of content_plan.md. Next trend picks: frame them as "Why you keep [everyday habit]" with a self-check question.
- **Full SEO on every upload (goal: viral).**
  - **YouTube title** (≤60 chars): the search keyword first, then curiosity, then 🧠 and #shorts. Example: "Why You Overthink at Night (Psychology) 🧠 #shorts".
  - **YouTube description:**
    - Line 1 repeats the main keyword in a natural sentence. Line 2 is a question that drives comments.
    - Then sources, then "Follow @PsychoBytesDaily for daily psychology facts.", then 3–5 hashtags (#psychology #psychologyfacts plus topic tags) and #shorts.
  - **YouTube tags:** 10–15 tags, mixing the exact keyword, long-tail phrases people search ("why do i overthink at night"), and broad tags (psychology, psychology facts, mental health facts, human behavior).
  - **Instagram caption:**
    - Keyword-rich first line (Instagram search reads captions), a comment-bait question, and "Save this / send to someone who…".
    - Then the follow line, and 8–10 hashtags mixing big (#psychology), medium (#psychologyfacts) and niche (#overthinking) tags.
  - **Topic research:** before writing, quickly check what people search for the topic (YouTube/Google autocomplete via WebSearch), and use those exact phrases in the title, the first spoken line and the on-screen title.
Everything else below (topic rules, sources, captions zone, QA, publishing) still applies.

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
- 30–45 s, ~100–120 words (faster voice, see section 0). Voice per section 0 (owner clone, else `bm_george` speed 1.2).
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
4. YouTube thumbnail: Zapier `youtube_update_video_thumbnail` (YouTubeV4CLIAPI) with the new video id and the raw URL of `$D/thumb.jpg`.
5. INSTAGRAM (every Short goes to BOTH platforms): Zapier selected_api `InstagramBusinessCLIAPI`, action `publish_video`, tool_name `instagram_for_business_publish_video`.
   - Params: video=<raw URL>, caption=<Instagram SEO caption from section 0>, instagramPageId="17841480392877429" (PsychoBytes | Psychology Facts; verify via inspect_zapier_actions enum_property "instagramPageId").
   - Default connection: 02360ea6-2032-88aa-936a-4c933ab4783c. If the list is empty under it, try the other Instagram connections from list_zapier_connections.
   - Cover image: publish_video has no cover field, so the first frame of the video must be the cover design.
     - If `instagram_for_business_make_api_mutating_request` is available, prefer the Graph API: POST /{ig-user-id}/media with media_type=REELS, video_url=<raw mp4>, cover_url=<raw cover.jpg>, caption.
     - Then poll status_code until FINISHED, and POST /{ig-user-id}/media_publish with creation_id.
   - If no Instagram account is listed (the account is not yet Business plus linked to the "PsychoBytes" Facebook Page), skip Instagram, write "Instagram pending: account not linked" in topics.md, and report it.
   - Then each following day ALSO post the oldest pending Short to Instagram once it works.
6. Append to `topics.md`: date | title | format | YouTube link | Instagram link. Commit and push.

## 6. If something fails
Do not post a half-finished or unchecked video. Retry the failing step once; if it still fails, leave the video committed, add a line "FAILED: <reason>" in topics.md, and report it in the run summary.
