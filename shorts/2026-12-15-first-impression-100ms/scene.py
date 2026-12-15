import math, skia
from engine import Item, Film, LOOKS, ramp, ease_out_back, ease_out_cubic, ease_in_out, draw_text, paint, clamp

WHITE=(255,255,255); NAVY=(18,30,70); TEAL=(25,211,197); GOLD=(255,201,74); ORANGE=(255,138,61)
CORAL=(255,99,110); INK=(20,26,48); MINT=(120,236,200); PINK=(255,120,170); SKY=(110,190,255)
PW, PH = 4400, 7600
BG = {  # top, bottom
 1:((22,150,170),(20,50,120)), 2:((255,170,90),(220,90,110)), 3:((40,90,200),(20,40,110)),
 4:((20,170,160),(18,70,130)), 5:((70,60,190),(30,40,120)), 6:((255,120,90),(200,50,100)),
 7:((30,150,220),(20,60,150)), 8:((25,185,150),(20,90,130)), 9:((95,70,200),(40,50,140)), 10:((22,150,170),(20,50,120))}

def lerp(a,b,u): return a+(b-a)*u
def rgba(c,a=1.0): return skia.Color4f(c[0]/255,c[1]/255,c[2]/255,clamp(a))

class Panel(Item):
    z = 5
    imgs = {}
    def __init__(self, idx, cx, fn, t0, t1):
        super().__init__(t0 - 1.0, None); self.idx, self.cx, self.fn, self.t0, self.t1 = idx, cx, fn, t0, t1
    def bounds(self, res):
        return skia.Rect.MakeXYWH(self.cx - PW/2, -PH/2, PW, PH)
    def visible(self, t): return self.t0 - 1.0 <= t <= self.t1 + 1.0
    def byte(self, name):
        if name not in Panel.imgs:
            Panel.imgs[name] = skia.Image.open(f"assets/prep/byte/{name}.png")
        return Panel.imgs[name]
    def draw(self, c, res, t):
        top, bot = BG[self.idx]
        c.save(); c.translate(self.cx, 0)
        c.clipRect(skia.Rect.MakeXYWH(-PW/2, -PH/2, PW, PH))
        p = skia.Paint(); p.setShader(skia.GradientShader.MakeLinear([skia.Point(0,-PH/2), skia.Point(0,PH/2)],
            [skia.Color(*top), skia.Color(*bot)]))
        c.drawRect(skia.Rect.MakeXYWH(-PW/2, -PH/2, PW, PH), p)
        for i in range(9):  # drifting soft circles
            x = ((i*677 + t*(30+i*9)) % (PW+800)) - PW/2 - 400
            y = -PH/2 + (i*911 % PH) + 80*math.sin(t*0.6+i)
            c.drawCircle(x, y, 260+40*(i%4), paint(WHITE, 0.07))
        self.fn(Ctx(c, res, t, self))
        # brand tag + progress dot row
        draw_text(c, res, "@psychobytesdaily", 0, -PH/2+760, 130, "cond", WHITE, 0.75, 0.06, "center")
        c.restore()

class Ctx:
    def __init__(s, c, res, t, panel): s.c, s.res, s.t, s.panel = c, res, t, panel
    def pop(s, t0, d=0.45): return ease_out_back(ramp(s.t, t0, d), 1.5)
    def al(s, t0, d=0.2): return ramp(s.t, t0, d)
    def text(s, txt, x, y, size, rgb=WHITE, a=1.0, font="cond", align="center", track=0.02, shadow=True):
        if a <= 0: return
        if shadow: draw_text(s.c, s.res, txt, x+0, y+size*0.06, size, font, (0,0,0), a*0.28, track, align)
        return draw_text(s.c, s.res, txt, x, y, size, font, rgb, a, track, align)
    def slam(s, txt, x, y, size, t0, rgb=WHITE, rot=0.0, hold=True):
        u = ramp(s.t, t0, 0.32)
        if u <= 0: return
        sc = lerp(1.7, 1.0, ease_out_back(u, 1.3)); a = clamp(u*3)
        s.c.save(); s.c.translate(x, y); s.c.rotate(rot); s.c.scale(sc, sc)
        s.text(txt, 0, size*0.35, size, rgb, a); s.c.restore()
    def rr(s, x, y, w, h, rgb, a=1.0, r=None, shadow=True, stroke=None):
        r = r if r is not None else min(w,h)*0.22
        rect = skia.Rect.MakeXYWH(x-w/2, y-h/2, w, h); rr_ = skia.RRect.MakeRectXY(rect, r, r)
        if shadow: s.c.save(); s.c.translate(0, 28); s.c.drawRRect(rr_, paint((0,0,0), 0.25*a, blur=34)); s.c.restore()
        s.c.drawRRect(rr_, paint(rgb, a))
        if stroke:
            p = skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=stroke[1]); p.setColor4f(rgba(stroke[0], a)); s.c.drawRRect(rr_, p)
    def circ(s, x, y, r, rgb, a=1.0): s.c.drawCircle(x, y, r, paint(rgb, a))
    def line(s, x0, y0, x1, y1, w, rgb, a=1.0):
        p = skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=w, StrokeCap=skia.Paint.kRound_Cap); p.setColor4f(rgba(rgb, a))
        s.c.drawLine(x0, y0, x1, y1, p)
    def tick(s, x, y, size, rgb, prog=1.0, w=None):
        pth = skia.Path(); pth.moveTo(x-size*0.5, y); pth.lineTo(x-size*0.12, y+size*0.4); pth.lineTo(x+size*0.55, y-size*0.4)
        m = skia.PathMeasure(pth, False); seg = skia.Path(); m.getSegment(0, m.getLength()*clamp(prog), seg, True)
        p = skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=w or size*0.28, StrokeCap=skia.Paint.kRound_Cap, StrokeJoin=skia.Paint.kRound_Join); p.setColor4f(rgba(rgb)); s.c.drawPath(seg, p)
    def star(s, x, y, r, rgb):
        p = skia.Path()
        for i in range(10):
            a = -math.pi/2 + i*math.pi/5; rr = r if i % 2 == 0 else r*0.45
            (p.moveTo if i == 0 else p.lineTo)(x+rr*math.cos(a), y+rr*math.sin(a))
        p.close(); s.c.drawPath(p, paint(rgb, 1.0))
    def heart(s, x, y, size, rgb, a=1.0):
        pth = skia.Path(); k = size
        pth.moveTo(x, y+k*0.9); pth.cubicTo(x-k*1.5, y-k*0.1, x-k*0.7, y-k*1.2, x, y-k*0.45)
        pth.cubicTo(x+k*0.7, y-k*1.2, x+k*1.5, y-k*0.1, x, y+k*0.9); s.c.drawPath(pth, paint(rgb, a))
    def person(s, x, y, sc, body, skin=(255,214,176), a=1.0, look=0.0):
        s.c.save(); s.c.translate(x, y); s.c.scale(sc, sc)
        s.rr(0, 330, 560, 520, body, a, r=240, shadow=False); s.circ(0, 0, 210, skin, a)
        s.circ(-75+look*20, -10, 24, INK, a); s.circ(75+look*20, -10, 24, INK, a)
        s.c.restore()
    def face(s, x, y, sc, a=1.0):
        s.c.save(); s.c.translate(x, y); s.c.scale(sc, sc)
        s.circ(0, 0, 400, (255,208,165), a); s.c.drawArc(skia.Rect.MakeXYWH(-410,-440,820,520), 180, 180, True, paint((60,40,40), a))
        s.circ(-140, -30, 40, INK, a); s.circ(140, -30, 40, INK, a)
        p = skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=34, StrokeCap=skia.Paint.kRound_Cap); p.setColor4f(rgba(INK, a))
        s.c.drawArc(skia.Rect.MakeXYWH(-170, 40, 340, 200), 20, 140, False, p); s.c.restore()
    def byte(s, name, x, y, sc, bob=True, flip=False):
        img = s.panel.byte(name); b = 14*math.sin(s.t*3.0) if bob else 0
        s.c.save(); s.c.translate(x, y+b); s.c.scale(-sc if flip else sc, sc)
        s.c.drawImage(img, -210, -300, skia.SamplingOptions(skia.FilterMode.kLinear), None); s.c.restore()
    def ring(s, x, y, r, prog, rgb, w=90, a=1.0, bg=(255,255,255)):
        s.c.drawCircle(x, y, r, paint(bg, 0.18*a, stroke=w))
        p = skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=w, StrokeCap=skia.Paint.kRound_Cap); p.setColor4f(rgba(rgb, a))
        s.c.drawArc(skia.Rect.MakeXYWH(x-r, y-r, 2*r, 2*r), -90, 360*clamp(prog), False, p)
    def pill_label(s, txt, x, y, size, bg, fg=WHITE, t0=0.0):
        w = len(txt)*size*0.5+size*1.2; u = s.pop(t0)
        if u <= 0: return
        s.c.save(); s.c.translate(x, y); s.c.scale(u, u)
        s.rr(0, 0, w, size*1.7, bg); s.text(txt, 0, size*0.35, size, fg, shadow=False); s.c.restore()


def build_film(doc):
    L, E, W = doc.L, doc.E, doc.W
    look = dict(LOOKS["studio"]); look.update(bg=(20,60,120), grain=0.008, glow=0.05, vignette=0.12, curve=0.08, dim=(0,0,0))
    f = Film(doc.duration, fps=30, look=look)
    f.items = [i for i in f.items if i is not f.board]
    f.auto_cues = False; f.auto_whoosh = False
    f.fade_in, f.fade_out = 0.12, 0.7
    X = [(i-1)*PW for i in range(1, 11)]
    T = 0.0
    dur = doc.duration

    # ---------------- 1 hook
    def s1(S):
        t = S.t; x = 0
        S.ring(0, -450, 1150, 0.1+ (0.9*(1-ease_out_cubic(ramp(t, 0.3, 0.9))) if t<1.5 else 0), TEAL, 150) if False else None
        pr = ease_out_cubic(ramp(t, 0.2, W(1,"tenth")-0.2)) if t < W(1,"tenth") else 1
        S.ring(0, -400, 1150, 0.1 + 0.9*(1-pr) if t < W(1,"tenth")+0.3 else 0.1, GOLD, 170)
        v = 9.9 - 9.8*ease_out_cubic(ramp(t, 0.2, 1.5)); S.text(f"{v:.1f}s" if v > 0.15 else "0.1s", 0, -170, 780, WHITE)
        S.text("SECONDS", 0, 120, 190, MINT, 0.9*S.al(0.5), track=0.2)
        S.slam("JUDGED", 0, 1320, 760, W(1,"judged")-0.1, GOLD, -0.05)
        S.person(-620, 2000, 0.8, ORANGE, a=S.al(0.2)); S.person(620, 2000, 0.8, SKY, look=-1, a=S.al(0.35))
        for i, (px, d) in enumerate([(-300,0),(300,0)]):
            ang = t*2+i
            S.line(px+ (-1 if i==0 else 1)*220, 1900, px*0.3, 1760+30*math.sin(ang), 18, WHITE, 0.0)
        # title block for the first 0.8 s (thumbnail look)
        u = 1 - ease_in_out(ramp(t, 0.55, 0.45))
        if u > 0:
            S.c.save(); S.c.translate(0, (1-u)*1800)
            S.rr(0, 2250, 3700, 1250, NAVY, 0.96)
            S.text("FIRST", 0, 1980, 330, WHITE); S.text("IMPRESSIONS", 0, 2300, 330, GOLD); S.text("TAKE 0.1 s", 0, 2620, 300, TEAL)
            S.c.restore()

    # ---------------- 2 before hello
    def s2(S):
        t = S.t; a = S.al(L(2)-0.4)
        S.person(-1000, 900, 1.25, CORAL, a=a); S.person(1000, 900, 1.25, INK if False else (60,70,120), look=-1, a=a)
        # thought bubble from stranger: verdict ticks
        u = S.pop(L(2)+0.25)
        if u > 0:
            S.c.save(); S.c.translate(900, -750); S.c.scale(u, u)
            S.rr(0, 0, 2000, 1500, WHITE, r=300)
            for i, (lbl, col) in enumerate([("TRUST", TEAL), ("COOL", ORANGE), ("SAFE", PINK)]):
                y = -430 + i*430; S.text(lbl, -250, y+80, 280, INK, shadow=False)
                S.rr(520, y, 260, 260, col, shadow=False, r=60); S.tick(520, y+10, 150, WHITE, ramp(t, L(2)+0.5+i*0.18, 0.2), 38)
            S.c.restore()
            S.circ(560, 40, 60, WHITE, a*u); S.circ(400, 220, 38, WHITE, a*u)
        S.slam("HELLO", -750, -1700, 560, W(2,"hello")-0.05, GOLD, -0.06)
        S.slam("JOKE", -750, -2350, 560, W(2,"joke")-0.05, WHITE, 0.05)
        # your late speech bubble
        u = S.pop(W(2,"joke")+0.3)
        if u > 0:
            S.c.save(); S.c.translate(-950, -150); S.c.scale(u, u); S.rr(0, 0, 1150, 520, WHITE, 0.95); S.text("Hi! 😄".replace(" 😄", "!"), 0, 90, 300, INK, shadow=False); S.c.restore()
        S.pill_label("TOO LATE", 0, 2150, 300, INK, WHITE, W(2,"joke")+0.7)

    # ---------------- 3 Princeton flash
    def s3(S):
        t = S.t; a = S.al(L(3)-0.3)
        S.rr(0, -2150, 3600, 800, WHITE, a, r=120)
        S.text("PRINCETON, 2006", 0, -2150, 270, NAVY, a, shadow=False); S.text("Willis & Todorov, Psychological Science", 0, -1900, 150, (70,80,120), a*0.9, "labelm", shadow=False, track=0)
        # flashing screen
        S.rr(300, 150, 2300, 2900, (12,18,40), a, r=170, stroke=(WHITE, 24))
        ph = (t - W(3,"face")) % 1.4 if t >= W(3,"face")-0.3 else 9
        flash = 0 <= ph < 0.12 if t >= W(3,"face")-0.3 else False
        if flash: S.face(300, 150, 2.0)
        else:
            S.text("?" , 300, 600, 1000, (90,110,170), 1.0, shadow=False)
        S.ring(300, 2000, 300, (ph/0.12 if 0 <= ph < 0.12 else 1.0), GOLD, 60)
        S.text("0.1 s" if flash or ph < 0.12 else "0.1 s", 300, 2060, 190, WHITE)
        S.byte("point", -1250, 800, 3.0)
        S.slam("0.1s", -1000, -900, 560, W(3,"tenth")-0.1, GOLD, -0.07)

    # ---------------- 4 rate
    def s4(S):
        t = S.t; a = S.al(L(4)-0.3)
        S.text("RATE IT", 0, -2050, 520, WHITE, a)
        rows = [("TRUSTWORTHY", TEAL, "trustworthy"), ("LIKEABLE", ORANGE, "likeable"), ("CAPABLE", GOLD, "capable")]
        fills = [0.82, 0.68, 0.9]
        for i, (lbl, col, w) in enumerate(rows):
            y = -1000 + i*1150; t0 = W(4, w)-0.15; u = S.pop(t0-0.1, 0.4)
            if u <= 0: continue
            S.c.save(); S.c.translate(0, y); S.c.scale(u, u)
            S.rr(0, 0, 3700, 950, WHITE, r=150)
            S.text(lbl, -1750, -170, 290, INK, align="left", shadow=False)
            S.rr(0, 190, 3300, 190, (214,220,236), shadow=False, r=95)
            fw = 3300*fills[i]*ease_out_cubic(ramp(t, t0, 0.7))
            if fw > 10: S.rr(-1650+fw/2, 190, fw, 190, col, shadow=False, r=95)
            S.circ(-1650+fw, 190, 135, WHITE, 1); S.circ(-1650+fw, 190, 85, col, 1)
            S.c.restore()
        S.c.save(); S.c.translate(400, 2080); S.c.rotate(-0.05);
        for k in range(5):
            u = S.pop(L(4)+0.2+k*0.12, 0.3);
            if u>0: S.star(-800+k*400, 0, 190*u, GOLD)
        S.c.restore()

    # ---------------- 5 match
    def s5(S):
        t = S.t; a = S.al(L(5)-0.3)
        S.rr(-1000, -1500, 1750, 1500, WHITE, a); S.rr(1000, -1500, 1750, 1500, WHITE, a)
        S.text("0.1 s", -1000, -1350, 540, NAVY, a, shadow=False); S.text("NO LIMIT", 1000, -1350, 450, NAVY, a, shadow=False)
        S.text("quick glance", -1000, -900, 170, (90,100,140), a, "labelm", shadow=False); S.text("all the time", 1000, -900, 170, (90,100,140), a, "labelm", shadow=False)
        cols = [TEAL, ORANGE, GOLD]
        for i in range(3):
            u = S.pop(W(5,"instant")+i*0.25, 0.35)
            if u > 0:
                S.c.save(); S.c.translate(0, 0)
                for sx in (-1000, 1000):
                    S.circ(sx-450+i*450, -400, 130*u, cols[i])
                S.line(-1000-450+i*450+130, -400, 1000-450+i*450-130, -400, 20, cols[i], 0.7*ramp(t, W(5,"closely")-0.3+i*0.15, 0.4))
                S.c.restore()
        u = S.pop(W(5,"closely")-0.1, 0.4)
        if u > 0:
            S.c.save(); S.c.translate(0, 450); S.c.scale(u, u); S.rr(0, 0, 2300, 620, GOLD); S.text("≈ MATCH", 0, 100, 380, INK, shadow=False); S.c.restore()
        # scatter plot
        S.rr(0, 1450, 3500, 1500, (255,255,255), 0.18*a, shadow=False)
        import random
        rnd = random.Random(7)
        for k in range(26):
            tt = W(5,"closely")+k*0.06; u = S.pop(tt, 0.25)
            if u <= 0: continue
            px = -1450 + 2900*(k/25.0); py = 1450 + 560 - 1120*(k/25.0) + rnd.uniform(-190, 190)
            S.circ(px, py, 62*u, [TEAL, GOLD, ORANGE][k%3])
        S.text("ratings correlated closely (Willis & Todorov 2006)", 0, 2330, 125, WHITE, 0.9*S.al(W(5,"closely")), "labelm", shadow=False, track=0)

    # ---------------- 6 fast unfair
    def s6(S):
        t = S.t
        ang = 0.25*math.sin(max(0, t-W(6,"unfair"))*3.0)*math.exp(-(max(0, t-W(6,"unfair")))*0.6) if t > W(6,"unfair") else 0.0
        S.c.save(); S.c.translate(0, 800); S.c.rotate(ang)
        S.line(-1500, 0, 1500, 0, 70, WHITE, 0.95); S.line(0, 0, 0, 1500, 90, WHITE, 0.95)
        S.rr(-1200, 330, 1000, 90, INK, shadow=False, r=40); S.rr(1200, 330, 1000, 90, INK, shadow=False, r=40)
        S.circ(-1200, 200, 140, GOLD); S.circ(1200, 200, 140, TEAL)
        S.c.restore()
        S.slam("FAST", 0, -1600, 1050, W(6,"fast")-0.1, WHITE, -0.04)
        S.slam("UNFAIR?", 0, -450, 800, W(6,"unfair")-0.1, GOLD, 0.05)

    # ---------------- 7 control
    def s7(S):
        t = S.t; a = S.al(L(7)-0.3)
        S.text("YOU CAN", 0, -1800, 520, WHITE, a); S.slam("CONTROL", 0, -950, 820, L(7)+0.1, GOLD, -0.04)
        on = ramp(t, W(7,"control")+0.1, 0.2)
        S.rr(0, 700, 2200, 1100, lerp(1,1,0) and (int(lerp(150,25,on)), int(lerp(160,211,on)), int(lerp(190,197,on))), r=550)
        S.circ(lerp(-550, 550, ease_out_cubic(on)), 700, 440, WHITE)
        S.text("ON" if on > 0.5 else "OFF", 0, 1700, 330, WHITE, a)

    # ---------------- 8 checklist
    def s8(S):
        t = S.t; items = [("CLEAN CLOTHES", "clothes", TEAL), ("FRESH BREATH", "breath", SKY), ("TIDY HAIR", "hair", ORANGE), ("A REAL SMILE", "smile", PINK)]
        S.text("SO CONTROL:", 0, -2050, 360, WHITE, S.al(L(8)-0.3))
        for i, (lbl, w, col) in enumerate(items):
            y = -1250 + i*800; t0 = W(8, w)-0.15; u = S.pop(t0, 0.4)
            if u <= 0: continue
            S.c.save(); S.c.translate(250, y); S.c.scale(u, u)
            S.rr(0, 0, 2900, 650, WHITE, r=325); S.circ(-1180, 0, 220, col)
            if i == 0: S.rr(-1180, 20, 230, 190, WHITE, shadow=False, r=40); S.rr(-1100, -10, 110, 80, WHITE, shadow=False, r=20); S.rr(-1260, -10, 110, 80, WHITE, shadow=False, r=20)
            if i == 1:
                for k in range(3): S.line(-1280+k*100, -60, -1230+k*100, 60, 30, WHITE)
            if i == 2:
                for k in range(5): S.line(-1320+k*70, 70, -1280+k*70, -70, 26, WHITE)
            if i == 3: S.c.drawArc(skia.Rect.MakeXYWH(-1330, -110, 300, 240), 15, 150, False, skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=34, StrokeCap=skia.Paint.kRound_Cap, Color=skia.ColorWHITE))
            S.text(lbl, -880, 100, 260, INK, align="left", shadow=False)
            S.circ(1180, 0, 150, MINT); S.tick(1180, 0, 150, WHITE, ramp(t, t0+0.25, 0.25), 34)
            S.c.restore()
        S.byte("happy0", -1250, 1950, 2.4)

    # ---------------- 9 chat
    def s9(S):
        t = S.t; a = S.al(L(9)-0.3)
        S.rr(0, 150, 2500, 4700, (26,32,60), a, r=260); S.rr(0, 150, 2340, 4540, (244,247,252), a, r=200, shadow=False)
        S.rr(0, -1900, 2340, 420, (230,236,248), a, r=200, shadow=False); S.circ(-850, -1900, 130, CORAL); S.text("Mia", -650, -1830, 230, INK, a, align="left", shadow=False)
        u = S.pop(L(9)+0.1);
        if u > 0:
            S.c.save(); S.c.translate(-250, -1000); S.c.scale(u, u); S.rr(0, 0, 1700, 560, (222,228,242), shadow=False); S.text("how was he?", 0, 80, 230, INK, shadow=False); S.c.restore()
        # typing dots then reply
        td = W(9,"vanity")+0.3
        if td < t < td+0.7:
            for k in range(3): S.circ(500+k*130, -50 + 40*math.sin(t*12+k), 38, (130,140,170))
        u = S.pop(W(9,"care")-0.2)
        if u > 0:
            S.c.save(); S.c.translate(300, 150); S.c.scale(u, u); S.rr(0, 0, 1750, 900, TEAL, shadow=False); S.text("he made", 0, -90, 250, WHITE, shadow=False); S.text("an effort", 0, 200, 250, WHITE, shadow=False); S.c.restore()
            h = S.pop(W(9,"care")+0.2, 0.4); S.c.save(); S.c.translate(1000, 640); S.c.scale(h, h); S.heart(0, 0, 110, CORAL); S.c.restore()
        S.slam("VANITY", 0, -2650, 520, W(9,"vanity")-0.2, WHITE, -0.04)
        if t > W(9,"vanity")+0.1:
            S.line(-880, -2600, 880, -2780, 56, CORAL, ramp(t, W(9,"vanity")+0.1, 0.2))
        S.slam("CARE", 0, 1900, 760, W(9,"care")-0.1, GOLD, 0.03)

    # ---------------- 10 loop
    def s10(S):
        t = S.t
        prog = 0.1 if t > W(10,"tenth") else 1-0.9*ease_out_cubic(ramp(t, L(10), 0.5))
        S.ring(0, -900, 1000, 1.0 if t < L(10) else (prog if t < W(10,"tenth") else 0.1), GOLD, 150)
        S.text("0.1s", 0, -650, 760, WHITE)
        S.slam("MAKE IT COUNT", 0, 700, 560, W(10,"count")-0.4, GOLD, -0.03)
        S.byte("cheer", 0, 2000, 3.0)
        q = S.pop(E(10)+0.45)
        if q > 0:
            S.c.save(); S.c.translate(0, -2650); S.c.scale(q, q); S.rr(0, 0, 3500, 360, WHITE, r=180)
            S.text("Best first-impression tip? Comment below", 0, 60, 170, INK, shadow=False); S.c.restore()

    scenes = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10]
    for i, fn in enumerate(scenes):
        t0 = 0.0 if i == 0 else L(i+1)-0.5
        t1 = dur if i == 9 else L(i+2)+0.5
        # panel-local t is absolute t (functions use absolute times)
        f.add(Panel(i+1, X[i], fn, t0, t1))

    # camera: hold on each panel, whip to the next in the pause between lines
    def hold(t, i, z, y=0, r=0.0): f.cam(t, X[i], y, z, r)
    for i in range(10):
        a = 0.0 if i == 0 else L(i+1)-0.05
        b = dur if i == 9 else E(i+1)+0.02
        hold(a, i, 0.93, 40, -0.25 if i % 2 else 0.25); hold(b, i, 1.0, -40, 0.1 if i % 2 else -0.1)
    c=f.cue
    c("pop",0.05,0.5); c("tick",0.5,0.4); c("tick",0.7,0.4); c("tick",0.9,0.4); c("thud",W(1,"judged"),0.7)
    c("pop",L(2)+0.25,0.6)
    for i in range(3): c("tap",L(2)+0.5+i*0.18+0.2,0.6)
    c("pop",W(2,"hello"),0.6); c("pop",W(2,"joke"),0.6); c("send",W(2,"joke")+0.3,0.6); c("thud",W(2,"joke")+0.7,0.5)
    c("pop",L(3)+0.1,0.5); c("pop",W(3,"face"),0.7)
    for k in range(3): c("flash",W(3,"face")+k*1.4,0.5)
    c("thud",W(3,"tenth"),0.6)
    for w in ("trustworthy","likeable","capable"): c("pop",W(4,w)-0.1,0.6); c("fill",W(4,w)-0.1,0.5)
    for k in range(5): c("ting",L(4)+0.2+k*0.12,0.35+0.05*k)
    for i in range(3): c("pop",W(5,"instant")+i*0.25,0.5)
    for k in range(0,26,2): c("tick",W(5,"closely")+k*0.06,0.35)
    c("ding",W(5,"closely")-0.1,0.7)
    c("thud",W(6,"fast")-0.1,0.7); c("thud",W(6,"unfair")-0.1,0.7)
    c("pop",L(7)+0.1,0.6); c("toggle",W(7,"control")+0.15,0.8)
    for w in ("clothes","breath","hair","smile"): c("pop",W(8,w)-0.15,0.6); c("ding",W(8,w)+0.1,0.5)
    c("pop",L(9)+0.1,0.5); c("thud",W(9,"vanity")-0.2,0.5); c("tick",W(9,"vanity")+0.3,0.4); c("tick",W(9,"vanity")+0.45,0.4); c("tick",W(9,"vanity")+0.6,0.4)
    c("blip",W(9,"care")-0.2,0.7); c("pop",W(9,"care")+0.2,0.5); c("thud",W(9,"care")-0.1,0.6)
    c("tick",L(10)+0.1,0.5); c("thud",W(10,"count")-0.4,0.7); c("pop",E(10)+0.45,0.6)
    c("whoosh",L(3)-0.25,0.25); c("whoosh",L(10)-0.25,0.25)
    for i in range(1,10): c("swipe",L(i+1)-0.2,0.35)
    return f
