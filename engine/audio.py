"""Voice (Kokoro TTS) + word timing + music bed for one short.
Usage: python3 -m engine.audio shorts/<slug>
The short folder needs script.py with VOICE dict, LINES [(id, text, [emphasis words])] and optional GAPS {id: seconds}."""
import importlib.util, json, os, subprocess, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

MODELS = os.path.expanduser('~/models')
SR = 48000


def load_script(d):
    spec = importlib.util.spec_from_file_location('script', os.path.join(d, 'script.py'))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


def main(d):
    sc = load_script(d); gaps = getattr(sc, 'GAPS', {})
    k = Kokoro(f'{MODELS}/kokoro.onnx', f'{MODELS}/voices.bin')
    os.makedirs(f'{d}/a', exist_ok=True)
    t = 0.25; tl = []; parts = []
    for i, (lid, text, emph) in enumerate(sc.LINES):
        s, sr = k.create(text, voice=sc.VOICE['voice'], speed=sc.VOICE['speed'], lang='en-us')
        raw = f'{d}/a/{i}.raw.wav'; out = f'{d}/a/{i}.wav'; sf.write(raw, s, sr)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af',
                        f'aresample={SR},silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse',
                        '-ac', '1', out], check=True)
        dd, _ = sf.read(out); dur = len(dd) / SR
        t += gaps.get(lid, 0.18)
        words = text.split(); wts = [len(w) + 2 + (3 if w[-1] in ',.?!' else 0) for w in words]
        tot = sum(wts); acc = 0; wt = []
        for w, x in zip(words, wts):
            wt.append([w, round(t + dur * acc / tot, 3), round(t + dur * (acc + x) / tot, 3)]); acc += x
        tl.append(dict(id=lid, text=text, emph=emph, start=round(t, 3), dur=round(dur, 3), words=wt))
        parts.append((t, dd)); t += dur
    total = t + 1.2
    voice = np.zeros(int(total * SR) + SR)
    for st, dd in parts:
        i = int(st * SR); voice[i:i + len(dd)] += dd
    voice /= np.abs(voice).max() / 0.9
    n = len(voice); tt = np.arange(n) / SR
    N = lambda m: 440 * 2 ** ((m - 69) / 12)
    music = np.zeros(n)
    chords = [(45, 52, 57, 60), (41, 48, 53, 57), (43, 50, 55, 59), (40, 47, 52, 56)]
    bar = 4 * 60 / 90
    for ci in range(int(total / bar) + 1):
        ch = chords[ci % 4]; a = int(ci * bar * SR); b = min(n, int((ci + 1) * bar * SR))
        seg = tt[a:b] - ci * bar
        env = np.minimum(1, seg / 0.6) * np.minimum(1, (bar - seg) / 0.6)
        for m in ch:
            music[a:b] += 0.18 * env * np.sin(2 * np.pi * N(m) * seg) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.25 * seg))
    beat = 60 / 90
    for bi in range(int(total / beat)):
        i = int(bi * beat * SR); Ln = int(0.05 * SR)
        if i + Ln < n:
            music[i:i + Ln] += 0.25 * np.random.RandomState(bi).randn(Ln) * np.exp(-np.arange(Ln) / (0.008 * SR))
    music /= np.abs(music).max()
    ev = np.convolve(np.abs(voice), np.ones(int(0.2 * SR)) / int(0.2 * SR), mode='same')
    duck = 1 - 0.5 * np.clip(ev / 0.04, 0, 1)
    fade = np.ones(n); fade[-SR:] = np.linspace(1, 0, SR)
    mix = voice + 0.13 * music * duck * fade
    mix /= np.abs(mix).max() / 0.93
    sf.write(f'{d}/mix.wav', mix.astype(np.float32), SR)
    json.dump(dict(total=total, lines=tl), open(f'{d}/timeline.json', 'w'), indent=1)
    print('total', round(total, 2))


if __name__ == '__main__':
    main(sys.argv[1])
