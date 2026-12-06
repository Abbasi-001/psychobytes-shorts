from engine.kit import *

COLS = [PINK, CY, YEL, PUR, GREEN, PINK, CY]


def numcard(c, n, t, st, col):
    a = pop(t, st, 0.4)
    text(c, str(n), W / 2, 380, 230, col, glow=col, scale=a)


def envelope(c, x, y, s, a=1.0):
    c.save(); c.translate(x, y)
    c.set_source_rgba(1, 1, 1, a); c.rectangle(-s, -s * 0.65, s * 2, s * 1.3); c.fill()
    c.set_source_rgba(*GREY, a); c.set_line_width(s * 0.06)
    c.move_to(-s, -s * 0.65); c.line_to(0, s * 0.1); c.line_to(s, -s * 0.65); c.stroke()
    c.restore()


def visual(c, t):
    cx, cy = W / 2, 820
    if t < S('f1'):
        text(c, '7', cx, 470, 360, YEL, glow=YEL, scale=pop(t, 0.2, 0.45))
        text(c, 'FACTS ABOUT PEOPLE', cx, 720, 74, WHITE, scale=pop(t, 0.6))
        for i in range(5):
            person(c, cx - 360 + i * 180, 1080, 60, [PINK, CY, YEL, PUR, GREEN][i], eyes=True, alpha=clamp((t - 0.8 - i * 0.1) / 0.3))
        return
    ids = ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7']
    k = max(i for i, x in enumerate(ids) if t >= S(x)) if t < S('cta') else None
    if k is None:
        u = t - S('cta')
        brand.brain(c, cx, cy - 80, 190 * ease(u / 0.5) + 1, glow=True)
        text(c, 'FOLLOW FOR MORE', cx, cy + 240, 72, WHITE, scale=pop(t, S('cta') + 1.0))
        text(c, '@PsychoBytesDaily', cx, cy + 340, 54, CY, alpha=clamp((u - 1.4) / 0.3))
        return
    st = S(ids[k]); u = t - st; col = COLS[k]
    numcard(c, k + 1, t, st, col)
    # progress dots
    for i in range(7):
        c.arc(cx - 180 + i * 60, 560, 12 if i == k else 8, 0, 2 * math.pi)
        c.set_source_rgba(*(col if i <= k else GREY), 1 if i <= k else 0.5); c.fill()
    vy = 900
    a = clamp((u - 0.3) / 0.3)
    if k == 0:
        person(c, cx - 170, vy + 200, 90, WHITE, eyes=True, alpha=a)
        person(c, cx + 170, vy + 200, 90, CY, eyes=True, alpha=a)
        for i in range(3):
            heart(c, cx + 170 + (i - 1) * 60, vy - 30 - ((u * 60 + i * 30) % 90), 26, a=a * 0.9)
    elif k == 1:
        person(c, cx, vy + 200, 100, WHITE, eyes=True, alpha=a)
        bubble(c, cx - 210, vy - 60, 260, 80, 'I\'m scared', 36, alpha=clamp((u - 0.8) / 0.3))
        bubble(c, cx + 220, vy - 120, 260, 80, 'so brave!', 36, alpha=clamp((u - 2.0) / 0.3), col=CY)
    elif k == 2:
        envelope(c, cx, vy + 40, 150 * pop(t, st + 0.4))
        heart(c, cx, vy - 10, 60 * pop(t, st + 1.6))
    elif k == 3:
        person(c, cx - 180, vy + 200, 90, WHITE, eyes=True, alpha=a)
        person(c, cx + 180, vy + 200, 90, PUR, eyes=True, alpha=a)
        bubble(c, cx - 120, vy - 60, 150, 76, 'hi!', 40, alpha=clamp((u - 1.0) / 0.3))
        bubble(c, cx + 230, vy - 100, 150, 76, 'hey!', 40, alpha=clamp((u - 1.8) / 0.3), col=CY)
    elif k == 4:
        rot = math.sin(clamp((u - 0.3) / 0.8) * math.pi) * 0.4
        person(c, cx - 140, vy + 200, 95, WHITE, eyes=True, rot=rot, alpha=a)
        bubble(c, cx - 140, vy - 120, 190, 76, 'oops', 40, alpha=clamp((u - 0.6) / 0.3))
        check(c, cx + 200, vy + 60, 70, pop(t, st + 2.0))
    elif k == 5:
        door(c, cx - 150, vy + 260, 200, 380, open_=0.8, glow=0.4)
        person(c, cx + 170, vy + 200, 85, WHITE, eyes=True, alpha=a)
        qmark(c, cx + 170, vy - 120, 170, pop(t, st + 2.2))
    elif k == 6:
        for i in range(6):
            x = cx - 375 + i * 150
            hl = i == 2
            person(c, x, vy + 220, 55, PINK if hl else GREY, eyes=True, alpha=a)
            if hl: eye_icon(c, x, vy + 20, 40, clamp((u - 2.0) / 0.3))
        bubble(c, cx - 75, vy - 120, 300, 80, '...your name...', 36, alpha=clamp((u - 1.0) / 0.3), col=YEL)
