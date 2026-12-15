import json,numpy as np,wave,sys
sr=48000; cues=json.load(open("sfx_cues.json")); dur=cues["duration"]+1
out=np.zeros(int(sr*dur)+sr)
def env(n,a=0.004,d=0.08):
    t=np.arange(n)/sr; return np.minimum(t/a,1)*np.exp(-t/d)
def tone(f,n,a=0.003,d=0.06,f2=None):
    t=np.arange(n)/sr; fr=f if f2 is None else f+(f2-f)*t/(n/sr)
    return np.sin(2*np.pi*np.cumsum(fr*np.ones(n))/sr)*env(n,a,d)
rng=np.random.default_rng(3)
def mk(k):
    if k=="pop": return tone(700,int(.11*sr),.002,.03,1300)*0.8
    if k=="tick": return (rng.standard_normal(int(.02*sr))*env(int(.02*sr),.0005,.004))*0.5+tone(1800,int(.02*sr),.0005,.006)*0.3
    if k=="tap": return tone(420,int(.07*sr),.001,.02,260)
    if k=="thud": return tone(140,int(.22*sr),.002,.07,60)*1.0+tone(900,int(.22*sr),.001,.01)*0.2
    if k=="send": return tone(500,int(.16*sr),.003,.04,1500)*0.6
    if k=="flash": return rng.standard_normal(int(.1*sr))*env(int(.1*sr),.001,.02)*0.3
    if k=="fill": 
        n=int(.5*sr); return tone(500,n,.01,.6,1100)*0.25*np.minimum(1,np.arange(n)/sr*8)
    if k=="ting": return (tone(2200,int(.3*sr),.001,.08)+tone(3300,int(.3*sr),.001,.05)*.4)*0.5
    if k=="ding": return (tone(1320,int(.45*sr),.002,.14)+tone(1980,int(.45*sr),.002,.09)*.5)*0.6
    if k=="toggle": return np.concatenate([tone(900,int(.03*sr),.0005,.01),np.zeros(int(.04*sr)),tone(600,int(.05*sr),.0005,.015)])*0.9
    if k=="blip": return np.concatenate([tone(880,int(.09*sr),.002,.04),tone(1175,int(.14*sr),.002,.06)])*0.7
    if k=="swipe": 
        n=int(.14*sr); x=rng.standard_normal(n); x=np.convolve(x,np.ones(8)/8,'same'); return x*np.sin(np.pi*np.arange(n)/n)*0.18
    if k=="whoosh":
        n=int(.38*sr); x=np.convolve(rng.standard_normal(n),np.ones(30)/30,'same'); return x*np.sin(np.pi*np.arange(n)/n)**2*1.2
    return None
for c in cues["cues"]:
    w=mk(c["type"])
    if w is None: print("skip",c["type"]); continue
    i=int(c["t"]*sr); out[i:i+len(w)]+=w*c.get("gain",1)
out=np.tanh(out*1.1)*0.7
with wave.open("audio/sfx.wav","w") as f:
    f.setnchannels(1);f.setsampwidth(2);f.setframerate(sr);f.writeframes((out*32767).astype(np.int16).tobytes())
