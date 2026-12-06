"""PsychoBytes drawing kit. Import with: from engine.kit import *
Timeline helpers S(id)/E(id) read kit.L, set by make.py before rendering."""
import json, math, os, sys
import cairo
from engine import brand
from engine.brand import PUR, CY, PINK, WHITE, BG0, BG1

W, H, FPS = 1080, 1920, 30
YEL = (1.0, 0.82, 0.3)
GREY = (0.45, 0.43, 0.6)
GREEN = (0.35, 0.95, 0.55); RED = (1.0, 0.35, 0.4); WOOD = (0.55, 0.35, 0.75); WOOD_D = (0.38, 0.22, 0.55)
FONT = 'Poppins'
TL = {'lines': [], 'total': 0}
L = {}


def set_timeline(tl):
    TL.clear(); TL.update(tl); L.clear(); L.update({l['id']: l for l in tl['lines']})


def S(i): return L[i]['start']
def E(i): return L[i]['start'] + L[i]['dur']


def clamp(v, a=0., b=1.): return max(a, min(b, v))


def ease(t): t = clamp(t); return 1 - (1 - t) ** 3


def pop(t, a, d=0.35):
    u = clamp((t - a) / d)
    return 0 if u <= 0 else 1 + 0.25 * math.sin(u * math.pi) * (1 - u) if u < 1 else 1


def active(t, a, b): return a <= t < b


def text(c, s, x, y, size, col=WHITE, alpha=1., scale=1., glow=None, weight=cairo.FONT_WEIGHT_BOLD):
    if alpha <= 0 or scale <= 0.01: return
    c.save(); c.translate(x, y); c.scale(scale, scale)
    brand.text(c, s, 0, 0, size, col, glow=glow, alpha=alpha, weight=weight); c.restore()


def person(c, x, y, s, col=GREY, eyes=False, alpha=1., rot=0.):
    c.save(); c.translate(x, y); c.rotate(rot)
    c.set_source_rgba(*col, alpha)
    c.arc(0, -s * 1.15, s * 0.42, 0, 2 * math.pi); c.fill()
    c.move_to(-s * 0.7, s * 0.6); c.curve_to(-s * 0.7, -s * 0.55, s * 0.7, -s * 0.55, s * 0.7, s * 0.6); c.close_path(); c.fill()
    if eyes:
        c.set_source_rgba(*BG0, alpha)
        for dx in (-0.14, 0.14): c.arc(dx * s, -s * 1.17, s * 0.07, 0, 2 * math.pi); c.fill()
    c.restore()


def eye_icon(c, x, y, s, alpha=1., open_=1.):
    if alpha <= 0: return
    c.save(); c.translate(x, y)
    c.move_to(-s, 0); c.curve_to(-s * 0.4, -s * 0.75 * open_, s * 0.4, -s * 0.75 * open_, s, 0)
    c.curve_to(s * 0.4, s * 0.75 * open_, -s * 0.4, s * 0.75 * open_, -s, 0); c.close_path()
    c.set_source_rgba(1, 1, 1, alpha); c.fill()
    if open_ > 0.2:
        c.arc(0, 0, s * 0.38 * open_, 0, 2 * math.pi); c.set_source_rgba(*PUR, alpha); c.fill()
        c.arc(0, 0, s * 0.17 * open_, 0, 2 * math.pi); c.set_source_rgba(*BG0, alpha); c.fill()
    c.restore()


def spotlight(c, x, top, y, w, alpha):
    if alpha <= 0: return
    g = cairo.LinearGradient(0, top, 0, y)
    g.add_color_stop_rgba(0, 1, 0.95, 0.7, 0.0); g.add_color_stop_rgba(1, 1, 0.95, 0.7, 0.28 * alpha)
    c.move_to(x - 40, top); c.line_to(x + 40, top); c.line_to(x + w, y); c.line_to(x - w, y); c.close_path(); c.set_source(g); c.fill()
    c.save(); c.translate(x, y); c.scale(w, w * 0.18); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
    c.set_source_rgba(1, 0.95, 0.7, 0.3 * alpha); c.fill()


def shirt(c, x, y, s, col=PINK):
    c.save(); c.translate(x, y)
    c.move_to(-s * 0.35, -s); c.line_to(-s * 0.95, -s * 0.7); c.line_to(-s * 1.15, -s * 0.15); c.line_to(-s * 0.7, 0.0)
    c.line_to(-s * 0.7, s); c.line_to(s * 0.7, s); c.line_to(s * 0.7, 0); c.line_to(s * 1.15, -s * 0.15); c.line_to(s * 0.95, -s * 0.7)
    c.line_to(s * 0.35, -s); c.curve_to(s * 0.2, -s * 0.75, -s * 0.2, -s * 0.75, -s * 0.35, -s); c.close_path()
    c.set_source_rgb(*col); c.fill()
    # cringe face on shirt
    c.set_source_rgb(*BG0)
    for dx in (-0.22, 0.22): c.arc(dx * s, -s * 0.15, s * 0.07, 0, 2 * math.pi); c.fill()
    c.set_line_width(s * 0.06); c.set_line_cap(cairo.LINE_CAP_ROUND)
    c.move_to(-s * 0.25, s * 0.25)
    for i in range(1, 7): c.line_to(-s * 0.25 + i * s * 0.083, s * 0.25 + (s * 0.06 if i % 2 else 0))
    c.stroke(); c.restore()


def bubble(c, x, y, w, h, label, size, alpha=1., col=WHITE, tcol=BG0):
    if alpha <= 0: return
    c.save()
    r = h / 2
    c.new_sub_path(); c.arc(x - w / 2 + r, y, r, math.pi / 2, 3 * math.pi / 2); c.arc(x + w / 2 - r, y, r, -math.pi / 2, math.pi / 2); c.close_path()
    c.set_source_rgba(*col, alpha); c.fill()
    for k, (dx, dy, rr) in enumerate(((-w * 0.25, h * 0.75, h * 0.14), (-w * 0.33, h * 1.05, h * 0.08))):
        c.arc(x + dx, y + dy, rr, 0, 2 * math.pi); c.fill()
    c.restore()
    brand.text(c, label, x, y, size, tcol, alpha=alpha)


def bg(c, t):
    g = cairo.RadialGradient(W * 0.5, H * 0.38, 0, W * 0.5, H * 0.38, H * 0.8)
    g.add_color_stop_rgb(0, *BG1); g.add_color_stop_rgb(1, *BG0); c.set_source(g); c.paint()
    for i in range(40):
        x = (i * 137.5) % W; y = (i * 263 + t * (12 + i % 5 * 6)) % H
        c.arc(x, H - y, 2 + i % 3, 0, 2 * math.pi); c.set_source_rgba(*(PUR if i % 2 else CY), 0.25); c.fill()


def header(c):
    brand.brain(c, W / 2 - 150, 150, 34, glow=False)
    c.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); c.set_font_size(46)
    w1 = c.text_extents('Psycho').x_advance
    brand.text(c, 'Psycho', W / 2 - 100, 150, 46, WHITE, anchor='l'); brand.text(c, 'Bytes', W / 2 - 100 + w1, 150, 46, CY, anchor='l')


def captions(c, t):
    for ln in TL['lines']:
        if not (ln['start'] - 0.05 <= t < ln['start'] + ln['dur'] + 0.25): continue
        words = ln['words']
        # chunk into groups of <= 3 words
        chunks = [words[i:i + 3] for i in range(0, len(words), 3)]
        cur = None
        for ch in chunks:
            if ch[0][1] - 0.05 <= t: cur = ch
        if cur is None: cur = chunks[0]
        c.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); size = 84; c.set_font_size(size)
        sp = size * 0.34
        ws = [c.text_extents(w[0].upper()).x_advance for w in cur]
        total = sum(ws) + sp * (len(cur) - 1)
        fit = min(1.0, (W - 140) / total)
        size *= fit; ws = [w * fit for w in ws]; sp *= fit; total *= fit
        x = W / 2 - total / 2; y = 1330
        for (w, a, b), ww in zip(cur, ws):
            is_now = a <= t < b + 0.05
            emph = w in ln['emph']
            col = CY if emph else (YEL if is_now else WHITE)
            sc = max(0.3, pop(t, a, 0.25)) if is_now else 1
            c.save(); c.translate(x + ww / 2, y); c.scale(sc, sc)
            c.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); c.set_font_size(size)
            e = c.text_extents(w.upper()); c.move_to(-e.width / 2 - e.x_bearing, -e.height / 2 - e.y_bearing); c.text_path(w.upper())
            c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_source_rgb(0, 0, 0); c.set_line_width(14); c.stroke_preserve()
            c.set_source_rgb(*col); c.fill(); c.restore()
            x += ww + sp


def door(c, x, y, w, h, open_=0.0, glow=0.0):
    # frame
    c.set_source_rgb(*WOOD_D); c.rectangle(x - w / 2 - 18, y - h - 18, w + 36, h + 18); c.fill()
    # light behind
    g = cairo.LinearGradient(x, y - h, x, y); g.add_color_stop_rgba(0, 1, 0.95, 0.75, 0.25 + 0.6 * glow); g.add_color_stop_rgba(1, 1, 0.9, 0.6, 0.5 + 0.5 * glow)
    c.rectangle(x - w / 2, y - h, w, h); c.set_source(g); c.fill()
    if glow > 0:
        c.move_to(x - w / 2, y); c.line_to(x + w / 2, y); c.line_to(x + w * 1.3, y + 120); c.line_to(x - w * 1.3, y + 120); c.close_path()
        c.set_source_rgba(1, 0.95, 0.7, 0.18 * glow); c.fill()
    # door panel swinging (perspective squash)
    pw = w * (1 - 0.85 * open_)
    c.set_source_rgb(*WOOD); c.move_to(x - w / 2, y - h); c.line_to(x - w / 2 + pw, y - h + h * 0.06 * open_); c.line_to(x - w / 2 + pw, y - h * 0.06 * open_); c.line_to(x - w / 2, y); c.close_path(); c.fill()
    if pw > 30:
        c.arc(x - w / 2 + pw * 0.85, y - h * 0.48, 9, 0, 2 * math.pi); c.set_source_rgb(*YEL); c.fill()


def floor(c, y, x0=60, x1=W - 60):
    c.set_source_rgba(1, 1, 1, 0.18); c.set_line_width(4); c.move_to(x0, y); c.line_to(x1, y); c.stroke()


def walker(c, x, y, s, t, moving, col=WHITE, alpha=1.0):
    bob = -abs(math.sin(t * 9)) * s * 0.12 if moving else 0
    person(c, x, y - s * 0.6 + bob, s, col, eyes=True, alpha=alpha)


def qmark(c, x, y, s, a):
    text(c, '?', x, y, s, YEL, scale=a, glow=YEL)


def bar(c, x, y, w, h, frac, col, label):
    c.set_source_rgba(1, 1, 1, 0.12); c.rectangle(x, y, w, h); c.fill()
    c.set_source_rgb(*col); c.rectangle(x, y, w * frac, h); c.fill()
    brand.text(c, label, x, y - 34, 34, (0.8, 0.78, 0.95), anchor='l')


def book(c, x, y, s, flip):
    c.set_source_rgb(0.22, 0.15, 0.38); c.rectangle(x - s * 1.05, y - s * 0.72, s * 2.1, s * 1.44); c.fill()
    for side in (-1, 1):
        c.set_source_rgb(0.95, 0.93, 1.0); c.rectangle(x if side > 0 else x - s, y - s * 0.65, s, s * 1.3); c.fill()
    # lines
    c.set_source_rgba(0.5, 0.45, 0.7, 0.6); c.set_line_width(5)
    for side in (-1, 1):
        for k in range(5):
            xx = x + side * s * 0.15 if side > 0 else x - s * 0.85
            c.move_to(xx, y - s * 0.3 + k * s * 0.18); c.line_to(xx + s * 0.7, y - s * 0.3 + k * s * 0.18); c.stroke()
    # flipping page
    if 0 < flip < 1:
        pw = s * math.cos(flip * math.pi)
        c.set_source_rgb(0.85, 0.82, 0.98); c.rectangle(min(x, x + pw), y - s * 0.65, abs(pw), s * 1.3); c.fill()


def folder(c, x, y, s, lid):
    c.set_source_rgb(0.9, 0.65, 0.2); c.rectangle(x - s, y - s * 0.6, s * 0.7, s * 0.2); c.fill()
    c.set_source_rgb(0.95, 0.72, 0.25); c.rectangle(x - s, y - s * 0.45, s * 2, s * 1.2); c.fill()
    c.save(); c.translate(x - s, y + s * 0.75); c.scale(1, 1 - 0.6 * lid)
    c.set_source_rgb(1.0, 0.8, 0.35); c.rectangle(0, -s * 0.9, s * 2, s * 0.9); c.fill(); c.restore()


def note(c, x, y, s, a=1., rot=0.):
    if a <= 0: return
    c.save(); c.translate(x, y); c.rotate(rot)
    c.set_source_rgba(1, 1, 1, a); c.rectangle(-s, -s * 0.7, s * 2, s * 1.4); c.fill()
    c.restore()
    brand.text(c, 'get keys', x, y, s * 0.42, BG0, alpha=a)


def girl(c, x, y, s, col=PINK, alpha=1.0, eyes=True):
    """Simple faceless woman icon: head with long hair, shoulders. (x,y)=base."""
    c.save(); c.translate(x, y)
    c.set_source_rgba(*[v * 0.75 for v in col], alpha)
    c.move_to(-s * 0.55, -s * 1.05); c.curve_to(-s * 0.7, -s * 2.0, s * 0.7, -s * 2.0, s * 0.55, -s * 1.05)
    c.line_to(s * 0.62, -s * 0.55); c.line_to(-s * 0.62, -s * 0.55); c.close_path(); c.fill()
    c.set_source_rgba(*col, alpha)
    c.arc(0, -s * 1.32, s * 0.4, 0, 2 * math.pi); c.fill()
    c.move_to(-s * 0.75, 0); c.curve_to(-s * 0.75, -s * 0.9, s * 0.75, -s * 0.9, s * 0.75, 0); c.close_path(); c.fill()
    if eyes:
        c.set_source_rgba(*BG0, alpha)
        for dx in (-0.14, 0.14): c.arc(dx * s, -s * 1.33, s * 0.065, 0, 2 * math.pi); c.fill()
    c.restore()


def bignum(c, n, t, st):
    a = pop(t, st, 0.45)
    if a <= 0: return
    text(c, str(n), W / 2, 760, 520, YEL, glow=YEL, scale=a)
    text(c, 'FACT', W / 2, 400, 70, WHITE, alpha=clamp((t - st) / 0.2))


def check(c, x, y, s, a):
    if a <= 0: return
    c.save(); c.translate(x, y); c.scale(a, a)
    c.arc(0, 0, s, 0, 2 * math.pi); c.set_source_rgb(*GREEN); c.fill()
    c.set_source_rgb(*BG0); c.set_line_width(s * 0.25); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND)
    c.move_to(-s * 0.45, 0); c.line_to(-s * 0.1, s * 0.35); c.line_to(s * 0.5, -s * 0.33); c.stroke(); c.restore()


def emoface(c, x, y, s, kind, a=1.0):
    if a <= 0: return
    c.save(); c.translate(x, y); c.scale(a, a)
    col = {'happy': YEL, 'sad': (0.45, 0.65, 1.0), 'angry': (1.0, 0.4, 0.4)}[kind]
    c.arc(0, 0, s, 0, 2 * math.pi); c.set_source_rgb(*col); c.fill()
    c.set_source_rgb(*BG0)
    for dx in (-0.33, 0.33): c.arc(dx * s, -s * 0.15, s * 0.12, 0, 2 * math.pi); c.fill()
    c.set_line_width(s * 0.1); c.set_line_cap(cairo.LINE_CAP_ROUND)
    if kind == 'happy': c.arc(0, s * 0.05, s * 0.45, 0.2, math.pi - 0.2); c.stroke()
    if kind == 'sad': c.arc(0, s * 0.65, s * 0.4, math.pi + 0.35, 2 * math.pi - 0.35); c.stroke()
    if kind == 'angry':
        c.move_to(-s * 0.3, s * 0.45); c.line_to(s * 0.3, s * 0.45); c.stroke()
        for d in (-1, 1): c.move_to(d * s * 0.55, -s * 0.45); c.line_to(d * s * 0.15, -s * 0.3); c.stroke()
    c.restore()


def wave(c, x, y, w, t, a=1.0):
    c.set_source_rgba(*CY, a); c.set_line_width(8); c.set_line_cap(cairo.LINE_CAP_ROUND)
    for i in range(14):
        h = 30 + 70 * abs(math.sin(t * 6 + i * 0.8))
        xx = x - w / 2 + i * w / 13
        c.move_to(xx, y - h / 2); c.line_to(xx, y + h / 2); c.stroke()


def flower(c, x, y, s):
    for k in range(6):
        ang = k * math.pi / 3
        c.arc(x + math.cos(ang) * s * 0.55, y + math.sin(ang) * s * 0.55, s * 0.42, 0, 2 * math.pi); c.set_source_rgb(*PINK); c.fill()
    c.arc(x, y, s * 0.38, 0, 2 * math.pi); c.set_source_rgb(*YEL); c.fill()
    c.set_source_rgb(*GREEN); c.set_line_width(s * 0.15); c.move_to(x, y + s * 0.5); c.line_to(x, y + s * 2.2); c.stroke()


def scent(c, x0, y0, x1, y1, t, a):
    for k in range(3):
        c.set_source_rgba(*PUR, a * 0.8); c.set_line_width(10); c.set_line_cap(cairo.LINE_CAP_ROUND)
        off = (k - 1) * 50
        c.move_to(x0, y0 + off)
        for i in range(1, 21):
            u = i / 20
            c.line_to(x0 + (x1 - x0) * u, y0 + off + (y1 - y0) * u + math.sin(u * 10 + t * 5 + k) * 22)
        c.stroke()


def heart(c, x, y, s, col=(1, 0.35, 0.5), a=1.0):
    if s <= 0.01 or a <= 0: return
    c.save(); c.translate(x, y); c.scale(s, s)
    c.move_to(0, 0.35); c.curve_to(-1.2, -0.4, -0.5, -1.2, 0, -0.5); c.curve_to(0.5, -1.2, 1.2, -0.4, 0, 0.35)
    c.set_source_rgba(*col, a); c.fill(); c.restore()
