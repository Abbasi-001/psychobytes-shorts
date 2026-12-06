from engine.kit import *


def visual(c, t):
    cx, cy = W / 2, 780
    if t < S('n1'):
        u = t
        for i, (dx, col) in enumerate(((-300, PINK), (0, PUR), (300, CY))):
            a = clamp((u - 0.2 - i * 0.18) / 0.3)
            girl(c, cx + dx, cy + 260 + (1 - a) * 60, 120 if i != 1 else 145, col, alpha=a)
        text(c, '3', cx, cy - 300, 260, YEL, glow=YEL, scale=pop(t, 0.3))
        text(c, 'PSYCHOLOGY FACTS', cx, cy - 120, 70, WHITE, scale=pop(t, 0.6))
    elif t < S('f1'):
        bignum(c, 1, t, S('n1'))
    elif t < S('n2'):
        u = t - S('f1')
        text(c, '140+ STUDIES', cx, 330, 80, YEL, scale=pop(t, S('f1') + 1.0))
        cols = [PINK, PUR, CY, (0.9, 0.6, 0.3), PINK, CY, PUR, (0.9, 0.6, 0.3), PINK]
        for i in range(9):
            x = cx - 300 + (i % 3) * 300; y = 600 + (i // 3) * 235
            a = clamp((u - 0.6 - i * 0.12) / 0.25)
            girl(c, x, y + 80, 72, cols[i], alpha=a)
            check(c, x + 70, y - 80, 34, pop(t, S('f1') + 2.6 + i * 0.25))
    elif t < S('f2'):
        bignum(c, 2, t, S('n2'))
    elif t < S('n3'):
        u = t - S('f2')
        text(c, '800,000+ PEOPLE', cx, 330, 80, YEL, scale=pop(t, S('f2') + 2.0))
        for i, k in enumerate(('happy', 'sad', 'angry')):
            emoface(c, cx - 300 + i * 300, 620, 110, k, pop(t, S('f2') + 0.4 + i * 0.3))
        girl(c, cx, 1120, 115, PINK, alpha=clamp((u - 0.2) / 0.3))
        wave(c, cx, 870, 520, t, a=clamp((u - 4.5) / 0.3))
        check(c, cx + 150, 1000, 50, pop(t, S('f2') + 5.5))
    elif t < S('f3'):
        bignum(c, 3, t, S('n3'))
    elif t < S('cav'):
        u = t - S('f3')
        flower(c, cx + 280, 560, 110)
        girl(c, cx - 240, 1130, 150, PINK, alpha=clamp(u / 0.3))
        scent(c, cx + 180, 640, cx - 200, 860, t, clamp((u - 0.8) / 0.4))
        check(c, cx - 60, 900, 50, pop(t, S('f3') + 3.2))
        text(c, 'SMELL TEST', cx, 330, 80, YEL, scale=pop(t, S('f3') + 1.5))
    elif t < S('cta'):
        u = t - S('cav')
        # scale balance icon: averages not rules
        a = pop(t, S('cav'), 0.4)
        c.save(); c.translate(cx, cy); c.scale(a, a)
        c.set_source_rgb(*WHITE); c.rectangle(-10, -200, 20, 400); c.fill(); c.rectangle(-140, 200, 280, 22); c.fill()
        tilt = 0.12 * math.sin(u * 2)
        c.save(); c.translate(0, -190); c.rotate(tilt)
        c.rectangle(-330, -8, 660, 16); c.fill()
        for d in (-1, 1):
            c.move_to(d * 320, 0); c.line_to(d * 320 - 90, 170); c.line_to(d * 320 + 90, 170); c.close_path(); c.set_source_rgba(1, 1, 1, 0.25); c.fill()
        c.restore(); c.restore()
        text(c, 'AVERAGES', cx, 330, 90, CY, glow=CY, scale=pop(t, S('cav') + 0.4))
        text(c, 'NOT RULES', cx, 450, 70, WHITE, scale=pop(t, S('cav') + 1.0))
    else:
        u = t - S('cta')
        brand.brain(c, cx, cy - 60, 190 * ease(u / 0.5) + 1, glow=True)
        text(c, 'PART 2 SOON', cx, cy + 260, 76, YEL, scale=pop(t, S('cta') + 0.4))
        text(c, '@PsychoBytesDaily', cx, cy + 360, 54, CY, alpha=clamp((u - 0.8) / 0.3))
