"""Voz + efectos + música del reel (18,75 s, 120 bpm). Lee events.json. Escribe out/mix.wav y las pistas sueltas para medir."""
import os, sys, json, numpy as np, soundfile as sf, soxr
HERE=os.path.dirname(os.path.abspath(__file__)); LIB=os.environ.get('LIB') or os.path.expanduser('~/lemo-opuscar'); sys.path.insert(0,LIB)
from core.audio import sampler as S
from core.audio.sfx import *
S.seed(11); DUR=18.75; N=int(DUR*SR); tt=np.arange(N)/SR
EV=json.load(open(os.path.join(HERE,'events.json'),encoding='utf-8'))['ev']; at=lambda k:[e['t'] for e in EV if e['type']==k]; one=lambda k:at(k)[0]
rms=lambda x:float(np.sqrt(np.mean(x**2)+1e-12)); db=lambda x:20*np.log10(max(x,1e-9)); g=lambda d:10**(d/20)
VO=[('l1',.12),('l2',2.65),('l3',6.1),('l4',8.85),('l5',12.0),('l6',15.5)]
# ── música
M=[]; n=lambda t,i,p,d,v,pan=0,**k:M.append(dict(t=t,inst=i,pitch=p,dur=d,vel=v,pan=pan,**k))
def arp(t0,t1,ch,v,inst='harp',st=.25):
    t=t0;i=0
    while t<t1-1e-6: n(t,inst,ch[i%len(ch)],.8,v*(1 if i%4==0 else .78),.22 if i%2 else -.22); t+=st; i+=1
def bass(*a):
    for t,p in a: n(t,'contrabass_pizz',p,.9,.55)
Am=['A3','E4','C4','A4','E4','C5','A4','E4']; F_=['F3','C4','A3','F4','C4','A4','F4','C4']; C=['C4','G4','E4','C5','G4','E5','C5','G4']; E_=['E3','B3','G#3','E4','B3','G#4','E4','B3']
for p in ('A4','D#5'): n(0,'violins_trem',p,2.4,.36,.1,attack=.04,release=.1)
n(.1,'contrabass_pizz','A1',1.4,.85); arp(.5,2.5,E_,.34,'marimba',.125); bass((1.5,'E2'))
arp(2.5,6.0,C,.40,'marimba'); bass((2.5,'C2'),(3.5,'G2'),(4.5,'C2'),(5.5,'G2')); n(one('weigh'),'glockenspiel','C6',1.4,.38,.2)
arp(6.0,8.75,F_+C,.40); bass((6.0,'F2'),(7.5,'C2')); n(one('dye'),'glockenspiel','G5',1.2,.32,-.2)
arp(8.75,10.5,F_,.34,'marimba',.125); arp(10.5,12.0,C,.34,'marimba',.125); bass((8.75,'F2'),(9.75,'F2'),(10.5,'C2'),(11.25,'G2'))
arp(12.0,13.5,Am,.36); bass((12.0,'A2'),(13.0,'E2'))
for p in ('A4','D#5'): n(13.7,'violins_trem',p,1.6,.36,.1,attack=.03,release=.08)
n(13.75,'contrabass_pizz','A1',1.4,.85)
for i,p in enumerate(('C4','E4','G4','C5','E5')): n(15.5+i*.03,'harp',p,1.8,.46,-.25+i*.1)
bass((15.5,'C2'),(16.0,'G2'),(17.5,'C2'),(18.0,'E2')); arp(15.75,16.5,C,.34,'marimba',.125)
for i,p in enumerate(('F#4','D#4','G4','C#4','A#3','F#3','C4')): n(16.66+i*.075,'marimba',p,.5,.46,(-1)**i*.35)
arp(17.4,18.3,C,.32,'marimba')
for p in ('A4','D#5'): n(17.7,'violins_trem',p,1.2,.30,.1,attack=.9,release=.08)
raw=S.render(M,dur=DUR+2,master=False)
raw=S.room(raw,size=.35,mix=.14)
wrap=raw[N:N+int(1.5*SR)]; music=raw[:N].copy(); music[:len(wrap)]+=wrap*.6     # la cola del final suena sobre el inicio
# ── efectos
F=np.zeros((N,2)); q=lambda x,t,gd=0,pan=0:add(F,np.asarray(x,float),t,g(gd),pan)
def metal(fs,d,tau): x=t_(d); return norm(sum(np.sin(2*np.pi*f*x+i)*np.exp(-x/(tau/(1+i*.4)))/(1+i*.5) for i,f in enumerate(fs)))
def hiss(d,at_=.03): x=t_(d); return norm(hp(noise(d),2600)*np.minimum(1,x/at_)*np.exp(-x/(d*.42)))
def metalc(fs,d,tau): x=t_(d); return norm(sum(np.sin(2*np.pi*f*x+i)*np.exp(-x/(tau/(1+i*.4)))/(1+i*.5) for i,f in enumerate(fs)))
hum=lambda d,f=50: norm((np.sin(2*np.pi*f*2*t_(d))+.5*np.sin(2*np.pi*f*4*t_(d))+.25*np.sin(2*np.pi*f*6*t_(d)))*np.minimum(1,t_(d)/.1)*np.minimum(1,(d-t_(d))/.15))
q(metalc([420,1130,1870],.5,.09),.1,-9); q(thump(1,55),.12,-6); q(hiss(2.2),.12,-13,-.2); q(hum(2.3),.05,-26); [q(clack(.5),.16+i*.06,-20) for i in range(9)]; q(whoosh(.3),one('jump')-.05,-17,-.4)
for t in at('whoosh'): q(whoosh(.3),t-.14,-19)
[q(clack(.7),2.62+i*.105+i*i*.006,-17-i*.8,-.4+i*.06) for i in range(8)]; q(creak(),3.3,-23)
q(whoosh(.55),one('lift')-.05,-16); q(thump(1,70),one('weigh')+.01,-5); q(metalc([310,640,1220],.7,.12),one('weigh'),-13); q(creak(),4.6,-24)
q(whoosh(.5),one('section'),-14)
q(hum(9.0),6.5,-29); [q(thump(.35,95),6.6+k*.419,-23) for k in range(21)]            # el compresor marca el pulso
q(hiss(1.0,.3),8.9,-26,-.2); q(hiss(1.0,.3),10.5,-24,.4)
q(hiss(1.1,.8)[::-1],one('toxic'),-24,.2); [q(metalc([700+55*i,1500+90*i],.25,.05),one('toxic')+i*.13,-25,.2) for i in range(7)]
q(metalc([520,1390,2300],.5,.07),one('leak2'),-8,.3); q(thump(1,55),one('leak2')+.01,-7); q(hiss(1.6),one('leak2'),-12,.3); q(whoosh(.3),one('jump2')-.05,-17,.4)
q(creak(),one('door')+.05,-15,-.2); q(clack(1),one('door'),-14)
for i in range(9): q((clack if i%2 else click)(.9),16.68+i*.06,-14+(-1)**i*2,-.4+.1*i)
q(metalc([1900,2850,4100],.5,.12),16.95,-17,.3); q(thump(.9,85),17.12,-12)
# ── voz
V=np.zeros(N); duck=np.zeros(N)
for i,t in VO:
    x,sr=sf.read(os.path.join(HERE,'voz',i+'.wav')); x=soxr.resample(x,sr,SR); x=hp(x,85); x=x/rms(x)*.1; x=compress(x,.12,2.6); s=int(t*SR); V[s:s+len(x)]+=x[:N-s]
    a,b=t,t+len(x)/SR; duck=np.maximum(duck,np.clip(np.minimum((tt-a+.12)/.12,(b+.25-tt)/.25),0,1))
sp=np.convolve(np.abs(V),np.ones(2400)/2400,'same')>.006
V*=.125/rms(V[sp]); V=limit(V,.125*g(10.5))
mid=np.stack([bp(music[:,c],400,3800,1) for c in (0,1)],1); music=(music-mid*.45*duck[:,None])*(1-.42*duck)[:,None]
music*=.125*g(-13)/rms(music[sp].mean(1))                                         # música 13 dB por debajo de la voz
LEN=json.load(open(os.path.join(HERE,'voz','dur.json'))); ride=np.zeros(N)                      # al menos 12,5 dB de voz sobre música en cada línea
for i,t in VO:
    s=slice(int(t*SR),int((t+LEN[i])*SR)); d=12.5-(db(rms(V[s]))-db(rms(music[s].mean(1))))
    if d>0: ride=np.maximum(ride,d*np.clip(np.minimum((tt-t+.2)/.2,(t+LEN[i]+.35-tt)/.35),0,1))
music*=10**(-ride/20)[:,None]
music[int(13.5*SR):int(13.72*SR)]*=.12       # silencio antes de la fuga
F*=.34; duckF=(1-.5*duck)[:,None]; big=np.zeros(N)
for t in (.1,one('leak2')): big=np.maximum(big,np.exp(-np.clip(tt-t,0,9)/.12)*(tt>=t-.002))
F*=duckF*(1-big[:,None])+big[:,None]*2.1
mix=np.stack([V,V],1)+music+F
for c in (0,1): mix[:,c]=limit(mix[:,c],.89)
os.makedirs(os.path.join(HERE,'out'),exist_ok=True); sf.write(os.path.join(HERE,'out','mix.wav'),mix,SR)
for k,x in (('voz',np.stack([V,V],1)),('musica',music),('efectos',F)): sf.write(os.path.join(HERE,'out',k+'.wav'),x,SR)
for i,t in VO:
    s=slice(int(t*SR),int((t+json.load(open(os.path.join(HERE,'voz','dur.json')))[i])*SR)); v=V[s]
    print(i,f'voz {db(rms(v)):.1f} dB | sobre musica +{db(rms(v))-db(rms(music[s].mean(1))):.1f} | sobre musica+efectos +{db(rms(v))-db(rms((music+F)[s].mean(1))):.1f}')
lo=lp(mix.mean(1),120); print('graves <120 Hz vs total',round(db(rms(lo))-db(rms(mix.mean(1))),1),'dB | pico',round(float(np.abs(mix).max()),3))
open(os.path.join(HERE,'out','instr.txt'),'w',encoding='utf-8').write('\n'.join(S.credits(sorted({m['inst'] for m in M}))) if isinstance(S.credits(['harp']),list) else S.credits(sorted({m['inst'] for m in M})))
