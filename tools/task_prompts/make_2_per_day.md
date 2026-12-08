Make the PsychoBytes Shorts for the next two posting slots. Do NOT publish them; separate scheduled tasks post at 1:41 PM and 8:41 PM PKT. Owner's goal (2026-12-08): 2 Shorts per day to grow toward 1,000 subscribers/followers and 10,000+ views. Do not ask the owner anything. Work like a great professional video editor.

1. Attach and clone Abbasi-001/psychobytes-shorts with push access (add_repo owner "Abbasi-001", repo "psychobytes-shorts", access "push"). Read PLAYBOOK.md: the "GROWTH PLAN" section FIRST, then STYLE v4 (house style), then section 0 (SEO, human feel, PORTRAIT thumbnail). Read content_plan.md and topics.md. Look at assets/dr_byte_clinic.jpg.

2. Slots: (A) TODAY 20:30 +05:00 and (B) TOMORROW 13:00 +05:00 (Pakistan dates). A slot is filled if some shorts/*/publish.json (status "ready" or "posted") has post_after equal to it. Make one new Short per EMPTY slot, slot A first (max 2 per run). A "ready" Short whose post_after already passed without posting moves into the first empty slot instead. If both slots are filled, report and stop.

3. Topic per Short: the FIRST unticked day in content_plan.md with no "MADE" note (GROWTH entries count; use any hook written next to it). Research on the web, only facts verified today from reputable sources; a "Part 2" never repeats Part 1 facts. Check search phrases for SEO. Specific relatable hook, Part 1/2 series where it fits, honest comment CTA. The two Shorts must be different topics.

4. Build in STYLE v4 with anthropic-skills:faceless-shorts, style Tall Tale 3D (`bash $SKILL/scripts/new_video.sh tall-tale <name>`), using shorts/2026-12-08-applepay-pakistan/ (script.json + shots.js) as reference (motion-graphics layer, HUD, cut flash, @psychobytesdaily tag).
   - Dr. Byte: copy tools/psychobytes/toon_labcoat.js over src/core/toon.js. Clinic set from tools/psychobytes/clinic_set_example.js; exposure ~1.2-1.45, bloom ≤0.08. Vary camera angles/props between the two Shorts.
   - Captions: copy tools/psychobytes/captions.js over src/core/captions.js, add `await document.fonts.load('italic 700 70px Caladea');` in src/main.js, one *word per caps chunk.
   - Voice am_michael, speed 1.08, gap 0.2; hook spoken in the first second. Phonemize every line first (kokoro_onnx tokenizer.phonemize(text,'en-us')) and fix pronunciation by meaning (respell in "text" only).
   - Motion graphics in every shot, off the face and caption zone; camera always moves.
   - `bash $SKILL/scripts/setup.sh`; after voice.py run `python tools/align_words.py <project>`. capture.mjs `check`, look at ~10 key frames, fix, render cues, mix.py. Render `SOFTWARE_GL=1 QS='&res=0.6&aa=0&shadow=1024' FPS=24`; if >15 MB re-encode `ffmpeg -c:v libx264 -crf 23 -preset veryfast -c:a aac -b:a 128k -movflags +faststart`.
   - Finish and push slot A completely before starting slot B.

5. Portrait thumbnail per Short: frame with Dr. Byte's face + one bold graphic, `python3 tools/make_thumb.py <frame> <folder> "LINE1|LINE2|LINE3" "badge"`, LOOK at it.

6. Files in shorts/<YYYY-MM-DD>-<slug>/ (short.mp4, thumb.jpg, cover.jpg, script.json, shots.js, sources.md). publish.json like the Apple Pay one: status "ready", made = today, post_after = its slot, full youtube (category_id "27") + instagram SEO. Note "— MADE <date>, posts <slot> PKT" in content_plan.md. Commit, push, check raw URLs return 200.

7. Tell the owner in Roman Urdu (PushNotification + final message): per Short "Reel tayar hai: <title> — post: <slot>", preview link https://raw.githubusercontent.com/Abbasi-001/psychobytes-shorts/main/<folder>/short.mp4 and thumbnail link; he can ask for changes before it posts. If something failed, say what; leave nothing half-published.
