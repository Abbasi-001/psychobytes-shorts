"""Render a short. Usage:
  python3 -m engine.make shorts/<slug> still <t> <out.png>   # one frame
  python3 -m engine.make shorts/<slug> sheet <out.png>        # contact sheet, a frame every 2 s
  python3 -m engine.make shorts/<slug> video                  # -> shorts/<slug>/short.mp4
The short folder needs visual.py defining visual(c, t) (use `from engine.kit import *`)."""
import importlib.util, json, os, subprocess, sys
import cairo
from engine import kit


def load(d):
    kit.set_timeline(json.load(open(f'{d}/timeline.json')))
    spec = importlib.util.spec_from_file_location('visual', os.path.join(d, 'visual.py'))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m.visual


def draw(c, t, visual):
    kit.bg(c, t); kit.header(c); visual(c, t); kit.captions(c, t)
    if t < 0.15: c.set_source_rgba(0, 0, 0, 1 - t / 0.15); c.paint()
    tot = kit.TL['total']
    if t > tot - 0.6: c.set_source_rgba(0, 0, 0, kit.clamp((t - tot + 0.6) / 0.6)); c.paint()


def main(d, mode, *a):
    visual = load(d)
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, kit.W, kit.H); c = cairo.Context(surf)
    if mode == 'still':
        draw(c, float(a[0]), visual); surf.write_to_png(a[1]); return
    if mode == 'sheet':
        from PIL import Image
        ts = [x * 2.0 + 1.0 for x in range(int(kit.TL['total'] // 2))]
        ims = []
        for t in ts:
            draw(c, t, visual); surf.flush(); surf.write_to_png('/tmp/_f.png')
            ims.append(Image.open('/tmp/_f.png').convert('RGB').resize((270, 480)))
        cols = 8; rows = (len(ims) + cols - 1) // cols
        sh = Image.new('RGB', (270 * cols, 480 * rows))
        for k, im in enumerate(ims): sh.paste(im, ((k % cols) * 270, (k // cols) * 480))
        sh.save(a[0]); print('frames at', ts); return
    n = int(kit.TL['total'] * kit.FPS)
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', f'{kit.W}x{kit.H}', '-r', str(kit.FPS), '-i', '-',
                          '-i', f'{d}/mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p',
                          '-c:a', 'aac', '-b:a', '128k', '-shortest', '-movflags', '+faststart', f'{d}/short.part.mp4'], stdin=subprocess.PIPE)
    for f in range(n):
        draw(c, f / kit.FPS, visual); surf.flush(); p.stdin.write(bytes(surf.get_data()))
    p.stdin.close()
    if p.wait() == 0: os.replace(f'{d}/short.part.mp4', f'{d}/short.mp4'); print('ok', f'{d}/short.mp4')


if __name__ == '__main__':
    main(*sys.argv[1:])
