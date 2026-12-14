from engine import BigText, Card, Counter, Film, PenMark, Route
GOLD=(255,201,74); ORANGE=(255,138,61); TEAL=(25,211,197); WHITE=(245,242,234)
G=9000
X=[i*G for i in range(9)]
def build_film(doc):
    L,E,W=doc.L,doc.E,doc.W
    f=Film(doc.duration,fps=30,look="night")
    # 1 hook
    f.add(BigText("YOUR RIZZ",X[0],-1100,900,0.15,rgb=WHITE,type_on=0.5))
    f.add(PenMark("strike",X[0],-1100,3300,60,t_in=W(1,"broken")-0.2,dur=0.4,width=40,rgb=ORANGE))
    f.add(BigText("QUESTIONS",X[0],800,820,W(1,"questions")-0.25,rgb=GOLD,type_on=0.5))
    f.add(PenMark("underline",X[0],1250,3300,60,t_in=W(1,"are")-0.1,dur=0.4,width=40,rgb=TEAL))
    # 2 speed dates
    f.add(Card(X[1],0,3400,3400,L(2)+0.02,title="SPEED DATES",lines=["Harvard researchers","studied real","speed dates"],accent=TEAL,rgb=(20,30,52),text_rgb=WHITE,title_size=340,body_size=330))
    # 3 follow-ups
    f.add(Card(X[2],-1700,3400,2200,L(3)+0.02,title="FOLLOW-UP QUESTIONS",lines=["people who asked more"],accent=GOLD,rgb=(20,30,52),text_rgb=WHITE,title_size=240,body_size=250))
    f.add(Route((X[2],-500),(X[2],500),t_in=W(3,"got")-0.3,dur=0.5,bend=0,width=40,rgb=GOLD))
    f.add(Card(X[2],1700,3400,2200,W(3,"got")-0.1,title="MORE 2ND DATES",lines=["in one study"],accent=ORANGE,rgb=(20,30,52),text_rgb=WHITE,title_size=290,body_size=270))
    # 4 louder smoother curious
    f.add(BigText("LOUDER",X[3],-1900,800,L(4)+0.05,rgb=WHITE,type_on=0.3))
    f.add(PenMark("strike",X[3],-1900,3000,60,t_in=W(4,"louder")+0.3,dur=0.3,width=40,rgb=ORANGE))
    f.add(BigText("SMOOTHER",X[3],0,800,W(4,"smoother")-0.2,rgb=WHITE,type_on=0.3))
    f.add(PenMark("strike",X[3],0,3200,60,t_in=W(4,"smoother")+0.35,dur=0.3,width=40,rgb=ORANGE))
    f.add(BigText("CURIOUS",X[3],1900,900,W(4,"curious")-0.2,rgb=GOLD,type_on=0.3))
    f.add(PenMark("underline",X[3],2300,2800,60,t_in=W(4,"curious")+0.3,dur=0.4,width=40,rgb=TEAL))
    # 5 reward
    f.add(Card(X[4],0,3400,3400,L(5)+0.02,title="TALKING ABOUT YOU",lines=["lights up the","brain's","reward system"],accent=ORANGE,rgb=(20,30,52),text_rgb=WHITE,title_size=250,body_size=330))
    # 6 ask+listen
    f.add(Card(X[5],0,3400,3400,L(6)+0.02,title="ASK + LISTEN",lines=["people","feel seen"],accent=TEAL,rgb=(20,30,52),text_rgb=WHITE,title_size=420,body_size=420))
    # 7 counter
    f.add(Counter(X[6],-200,2500,1,L(7)+0.1,dur=0.6,caption="ASK",rgb=GOLD))
    # 8 attention
    f.add(BigText("JUST",X[7],-700,800,L(8)+0.05,rgb=WHITE,type_on=0.3))
    f.add(BigText("ATTENTION",X[7],700,800,W(8,"attention")-0.25,rgb=GOLD,type_on=0.4))
    # 9 curiosity (loop)
    f.add(BigText("CURIOSITY",X[8],0,760,W(9,"curiosity")-0.3,rgb=GOLD,type_on=0.5))
    f.add(PenMark("underline",X[8],400,3000,60,t_in=W(9,"curiosity")+0.2,dur=0.5,width=40,rgb=TEAL))
    # camera
    def hold(t,x,y,z,r=0.0):
        f.shot(t,x,y,z,rot=r)
    hold(0.0,X[0],-150,0.9,-0.4); hold(L(1)+1.2,X[0],-50,0.95,0.3); hold(E(1)+0.1,X[0],0,0.97)
    for i,(ln,y,z) in enumerate([(2,0,0.95),(3,-100,0.95),(4,0,0.95),(5,0,0.95),(6,0,0.95),(7,-200,0.95),(8,0,0.95),(9,100,0.95)]):
        x=X[ln-1]
        hold(L(ln)+0.1,x,y,z,-0.4 if ln%2 else 0.4); hold(E(ln)-0.1,x+120,y+60,z*1.03)
    f.shot(film_end:=doc.duration,X[8],100,0.9,radius=6000,strength=0.3)
    return f
