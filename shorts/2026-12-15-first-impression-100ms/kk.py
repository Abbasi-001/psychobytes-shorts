import sys,numpy as np,soundfile as sf,os
from kokoro_onnx import Kokoro
k=Kokoro(os.path.expanduser("~/models/kokoro.onnx"),os.path.expanduser("~/models/voices.bin"))
txt,out=sys.argv[1],sys.argv[2]
parts=[p.strip() for p in open(txt).read().split("\n") if p.strip()]
a=[]
for p in parts:
    s,sr=k.create(p,voice="am_puck",speed=1.12,lang="en-us"); a+= [s,np.zeros(int(sr*0.45))]
sf.write(out,np.concatenate(a),sr)
