(Same as the current 7 PM recap prompt, with these additions.)
- Owner goal (2026-12-08), by 2027-01-08: 1,000 YouTube subscribers, 1,000 Instagram followers, ~10,000 views. Baseline in stats/snapshot-2026-12-08.json: YT 268 views / 5 subs, IG 32 followers.
- Add a line "🎯 Goal: YT subs X/1000 · IG followers Y/1000 · views Z/10,000 — roz ~N chahiye" (N = pace needed for the days left).
- YouTube Analytics query: add sort=-views&maxResults=25 and metric averageViewPercentage; if rows are empty, say data not ready yet.
- Instagram insights: if the error is "Application does not have permission", don't retry; use like_count/comments_count.
- Double down on winners: if a posted Short got 100+ YouTube views within 48 h and has no Part 2 in content_plan.md, insert "- [ ] GROWTH: <topic> — PART 2 (3 new facts; Part 1 got N views)" right after the last MADE/ticked line, commit/push, and say so in the recap.
