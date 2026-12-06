import cairo, math

BG0, BG1 = (0.04, 0.03, 0.10), (0.10, 0.05, 0.22)
PUR, CY, PINK, WHITE = (0.66, 0.38, 1.0), (0.2, 0.9, 1.0), (1.0, 0.35, 0.7), (1, 1, 1)
FONT = 'Poppins'


def bg(c, w, h):
    g = cairo.RadialGradient(w * 0.5, h * 0.45, 0, w * 0.5, h * 0.45, max(w, h) * 0.75)
    g.add_color_stop_rgb(0, *BG1); g.add_color_stop_rgb(1, *BG0); c.set_source(g); c.paint()


def brain(c, cx, cy, s, lw=None, glow=True, bite=True):
    """Brain side-view made of lobes, with a bite taken out of the top-right."""
    lw = lw or s * 0.06
    lobes = [(-0.45, -0.15, 0.42), (-0.1, -0.38, 0.42), (0.3, -0.3, 0.4), (0.5, 0.05, 0.36), (0.15, 0.25, 0.4), (-0.3, 0.25, 0.38)]
    W2 = int(s * 5); off = W2 / 2
    layer = cairo.ImageSurface(cairo.FORMAT_ARGB32, W2, W2); lc = cairo.Context(layer)
    def silhouette():
        lc.new_path()
        for x, y, r in lobes:
            lc.new_sub_path(); lc.arc(off + x * s, off + y * s, r * s, 0, 2 * math.pi)
    g = cairo.LinearGradient(off - s, off - s, off + s, off + s); g.add_color_stop_rgb(0, *PUR); g.add_color_stop_rgb(1, *PINK)
    if glow:
        for k in range(6, 0, -1):
            silhouette(); lc.set_source_rgba(*PUR, 0.05); lc.set_line_width(lw * k * 2.2); lc.stroke()
    silhouette(); lc.set_source(g); lc.fill()
    lc.set_source_rgba(*BG0, 0.55); lc.set_line_width(lw * 0.8); lc.set_line_cap(cairo.LINE_CAP_ROUND)
    folds = [[(-0.75, -0.05), (-0.5, -0.25), (-0.25, -0.05)], [(-0.35, -0.55), (-0.15, -0.3), (0.05, -0.55)],
             [(0.15, -0.1), (0.35, -0.35), (0.55, -0.15)], [(-0.55, 0.35), (-0.3, 0.1), (-0.05, 0.4)], [(0.05, 0.1), (0.3, 0.35), (0.6, 0.2)]]
    for (x0, y0), (x1, y1), (x2, y2) in folds:
        lc.move_to(off + x0 * s, off + y0 * s); lc.curve_to(off + x1 * s, off + y1 * s, off + x1 * s, off + y1 * s, off + x2 * s, off + y2 * s); lc.stroke()
    lc.set_source_rgb(*PINK); lc.set_line_width(s * 0.16); lc.set_line_cap(cairo.LINE_CAP_ROUND)
    lc.move_to(off + 0.1 * s, off + 0.55 * s); lc.line_to(off + 0.25 * s, off + 0.85 * s); lc.stroke()
    if bite:
        lc.set_operator(cairo.OPERATOR_CLEAR)
        for bx, by, br in ((0.74, -0.46, 0.19), (0.58, -0.66, 0.19), (0.88, -0.22, 0.17)):
            lc.arc(off + bx * s, off + by * s, br * s, 0, 2 * math.pi); lc.fill()
    c.set_source_surface(layer, cx - off, cy - off); c.paint()
    return
    # folds (gyri) as curvy lines
    c.set_source_rgba(*BG0, 0.55); c.set_line_width(lw * 0.8); c.set_line_cap(cairo.LINE_CAP_ROUND)
    folds = [[(-0.75, -0.05), (-0.5, -0.25), (-0.25, -0.05)], [(-0.35, -0.55), (-0.15, -0.3), (0.05, -0.55)],
             [(0.15, -0.1), (0.35, -0.35), (0.55, -0.15)], [(-0.55, 0.35), (-0.3, 0.1), (-0.05, 0.4)], [(0.05, 0.1), (0.3, 0.35), (0.6, 0.2)]]
    for pts in folds:
        (x0, y0), (x1, y1), (x2, y2) = pts
        c.move_to(cx + x0 * s, cy + y0 * s); c.curve_to(cx + x1 * s, cy + y1 * s, cx + x1 * s, cy + y1 * s, cx + x2 * s, cy + y2 * s); c.stroke()
    c.restore()
    # stem
    c.set_source_rgb(*PINK); c.set_line_width(s * 0.16); c.set_line_cap(cairo.LINE_CAP_ROUND)
    c.move_to(cx + 0.1 * s, cy + 0.55 * s); c.line_to(cx + 0.25 * s, cy + 0.85 * s); c.stroke()


def text(c, s, x, y, size, col=WHITE, anchor='c', weight=cairo.FONT_WEIGHT_BOLD, glow=None, alpha=1.0):
    c.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, weight); c.set_font_size(size)
    e = c.text_extents(s)
    tx = x - e.width / 2 - e.x_bearing if anchor == 'c' else x - e.x_bearing
    ty = y - e.height / 2 - e.y_bearing
    if glow:
        for k in range(5, 0, -1):
            c.move_to(tx, ty); c.text_path(s); c.set_source_rgba(*glow, 0.07 * alpha); c.set_line_width(size * 0.05 * k); c.stroke()
    c.move_to(tx, ty); c.text_path(s); c.set_source_rgba(*col, alpha); c.fill()
    return e.x_advance


def logo(path, S=800):
    sf = cairo.ImageSurface(cairo.FORMAT_RGB24, S, S); c = cairo.Context(sf)
    bg(c, S, S)
    brain(c, S * 0.5, S * 0.47, S * 0.3)
    sf.write_to_png(path)


def banner(path, W=2560, H=1440):
    sf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H); c = cairo.Context(sf)
    bg(c, W, H)
    # subtle grid of dots
    for i in range(0, W, 64):
        for j in range(0, H, 64):
            c.arc(i, j, 2, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.06); c.fill()
    mid = (508 + 931) / 2
    brain(c, W * 0.5 - 560, mid, 140)
    c.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); c.set_font_size(170)
    w1 = c.text_extents('Psycho').x_advance; w2 = c.text_extents('Bytes').x_advance
    x0 = W * 0.5 - 330
    text(c, 'Psycho', x0, mid - 40, 170, WHITE, anchor='l')
    text(c, 'Bytes', x0 + w1, mid - 40, 170, CY, anchor='l', glow=CY)
    text(c, 'Bite-sized psychology facts  •  New Shorts daily', x0 + 4, mid + 95, 46, (0.8, 0.78, 0.95), anchor='l', weight=cairo.FONT_WEIGHT_NORMAL)
    sf.write_to_png(path)


if __name__ == '__main__':
    logo('/home/claude/psy/psychobytes-logo.png'); banner('/home/claude/psy/psychobytes-banner.png')
