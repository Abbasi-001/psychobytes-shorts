"""Word timings without Whisper: split each line at punctuation, match groups to speech segments in the narration."""
import json, re, sys
import numpy as np
from scipy.io import wavfile
P = sys.argv[1]
sr, x = wavfile.read(f'{P}/data/narration.wav'); x = x.astype(np.float32); x /= (np.abs(x).max() + 1e-9)
L = json.load(open(f'{P}/data/lines.json'))['lines']
hop = int(0.01 * sr)
def segments(a, b):
    s, e = int(a * sr), int(b * sr); seg = x[s:e]; n = len(seg) // hop
    rms = np.sqrt(np.mean(seg[:n * hop].reshape(n, hop) ** 2, axis=1)); loud = rms > 0.02
    out, st = [], None
    for i, v in enumerate(loud):
        if v and st is None: st = i
        if (not v or i == n - 1) and st is not None: out.append([a + st * 0.01, a + i * 0.01]); st = None
    # merge gaps shorter than 90 ms
    m = []
    for sg in out:
        if m and sg[0] - m[-1][1] < 0.09: m[-1][1] = sg[1]
        else: m.append(sg)
    return [s for s in m if s[1] - s[0] > 0.04] or [[a, b]]
W = []
for ln in L:
    toks = ln['text'].split()
    groups, cur = [], []
    for t in toks:
        cur.append(t)
        if re.search(r'[,.!?;:]$', t): groups.append(cur); cur = []
    if cur: groups.append(cur)
    segs = segments(ln['start'], ln['end'])
    # pick the len(groups)-1 widest gaps between segments as group boundaries
    if len(groups) > 1 and len(segs) >= len(groups):
        gaps = sorted(range(len(segs) - 1), key=lambda k: segs[k + 1][0] - segs[k][1], reverse=True)[:len(groups) - 1]
        cuts = sorted(gaps); spans, a = [], 0
        for c in cuts: spans.append([segs[a][0], segs[c][1]]); a = c + 1
        spans.append([segs[a][0], segs[-1][1]])
    else:
        tot = sum(len(''.join(g)) for g in groups); t0, t1 = segs[0][0], segs[-1][1]; spans, t = [], t0
        for g in groups: d = (t1 - t0) * len(''.join(g)) / tot; spans.append([t, t + d]); t += d
    for g, (a, b) in zip(groups, spans):
        wts = [len(re.sub(r'[^A-Za-z0-9]', '', w)) + 2.0 for w in g]; unit = (b - a) / sum(wts); t = a
        for w, k in zip(g, wts): W.append({'w': w, 'line': ln['i'], 's': round(t, 3), 'e': round(t + k * unit * 0.95, 3)}); t += k * unit
json.dump(W, open(f'{P}/data/words.json', 'w'), indent=1)
print(len(W), 'words')
