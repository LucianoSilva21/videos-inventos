"""Voz + efectos + música del reel (19 s, 120 bpm). Lee events.json. Escribe out/mix.wav y las pistas sueltas para medir."""
import os, sys, json, numpy as np, soundfile as sf, soxr
HERE=os.path.dirname(os.path.abspath(__file__)); LIB=os.environ.get('LIB') or os.path.expanduser('~/lemo-opuscar'); sys.path.insert(0,LIB)
from core.audio import sampler as S
from core.audio.sfx import *
S.seed(11); DUR=19.0; N=int(DUR*SR); tt=np.arange(N)/SR
EV=json.load(open(os.path.join(HERE,'events.json'),encoding='utf-8'))['ev']; at=lambda k:[e['t'] for e in EV if e['type']==k]; one=lambda k:at(k)[0]
rms=lambda x:float(np.sqrt(np.mean(x**2)+1e-12)); db=lambda x:20*np.log10(max(x,1e-9)); g=lambda d:10**(d/20)
VO=[('l1',.15),('l2',2.75),('l3',6.4),('l4',9.6),('l5',13.2),('l6',16.0)]
# ── música
M=[]; n=lambda t,i,p,d,v,pan=0,**k:M.append(dict(t=t,inst=i,pitch=p,dur=d,vel=v,pan=pan,**k))
def arp(t0,t1,ch,v,inst='harp',st=.25):
    t=t0;i=0
    while t<t1-1e-6: n(t,inst,ch[i%len(ch)],.8,v*(1 if i%4==0 else .78),.22 if i%2 else -.22); t+=st; i+=1
def bass(*a):
    for t,p in a: n(t,'contrabass_pizz',p,.9,.55)
G=['G3','D4','B3','G4','D4','B4','G4','D4']; Em=['E3','B3','G3','E4','B3','G4','E4','B3']; C=['C4','G4','E4','C5','G4','E5','C5','G4']; D=['D4','A4','F#4','D5','A4','F#5','D5','A4']
GUST=one('gust')
for p in ('E4','B4'): n(0,'violins_trem',p,2.4,.34,.1,attack=.05,release=.1)
n(GUST,'contrabass_pizz','E2',1.4,.8); arp(.5,2.5,Em,.36,'marimba',.125); n(one('word'),'contrabass_pizz','B1',1.2,.75)
arp(2.75,6.25,C[:4]+G[:4],.36,'marimba'); bass((2.75,'C2'),(3.75,'G2'),(4.75,'C2'),(5.75,'G2'))
arp(6.5,9.5,G,.42); bass((6.5,'G2'),(7.5,'D2'),(8.5,'G2')); n(one('dye'),'glockenspiel','B5',1,.3,.2); n(one('level'),'glockenspiel','G6',1.6,.42)
arp(9.5,11.5,Em,.36); arp(11.5,13.0,C,.36); bass((9.5,'E2'),(10.5,'B2'),(11.5,'C2'),(12.5,'C2')); n(at('dye')[1],'glockenspiel','G5',1,.3,-.2)
n(13.0,'violins_trem','D5',1.0,.26,.1,attack=.8,release=.05)
arp(14.0,15.75,D,.40,'marimba',.125); arp(14.0,15.75,G,.40); bass((14.0,'G2'),(14.5,'D2'),(15.0,'G2'),(15.5,'D2')); n(14.0,'glockenspiel','G6',1.6,.4)
for i,p in enumerate(('G3','D4','G4','B4','D5')): n(16.0+i*.03,'harp',p,2.0,.48,-.25+i*.1)
n(16.0,'contrabass_pizz','G2',1.4,.6); arp(16.5,18.0,G,.30,'marimba'); bass((17.0,'D2'),(18.0,'E2'))
for p in ('E4','B4'): n(17.6,'violins_trem',p,1.5,.30,.1,attack=1.1,release=.08)
raw=S.render(M,dur=DUR+2,master=False)
raw=S.room(raw,size=.35,mix=.14)
wrap=raw[N:N+int(1.5*SR)]; music=raw[:N].copy(); music[:len(wrap)]+=wrap*.6     # la cola del final suena sobre el inicio
# ── efectos
F=np.zeros((N,2)); q=lambda x,t,gd=0,pan=0:add(F,np.asarray(x,float),t,g(gd),pan)
def metal(fs,d,tau): x=t_(d); return norm(sum(np.sin(2*np.pi*f*x+i)*np.exp(-x/(tau/(1+i*.4)))/(1+i*.5) for i,f in enumerate(fs)))
air=bp(brown(DUR),180,900); env=np.interp(tt,[0,.28,1.2,2.5,2.7,9.4,9.6,13.0,14.0,15.8,16,18.2,19],[.3,.4,1,1,.05,.06,.05,.06,.7,.7,.1,.2,.3]); F+=(norm(air)*env*g(-18))[:,None]
q(whoosh(.7),GUST-.12,-7,-.3); q(thump(1,50),GUST+.03,-5); q(creak(),.75,-18); q(creak(),1.3,-20,.3)
d=1.15; x=t_(d); q(norm(bp(noise(d),300,1500)*(x/d)**1.5),1.4,-12); q(thump(.9,55),one('word'),-8)
card=lambda v: norm(bp(noise(.32),700,3800)*np.repeat(np.random.default_rng(int(v*10)).random(40),int(.32*SR)//40+1)[:int(.32*SR)]**2*np.sin(np.pi*t_(.32)/.32))
for i,t in enumerate(at('twist')): q(card(i+1),t-.1,-10 if i<3 else -20,.2-.2*i)
for t in at('whoosh'): q(whoosh(.3),t-.14,-19)
q(whoosh(.8),one('morph'),-13); [q(clack(.7),6.75+i*.05,-19,-.4+i*.11) for i in range(8)]
q(creak(),7.75,-22); q(thump(.8,80),one('level'),-13)
for i,t in enumerate(at('pull')): q(creak(),t-.18,-16,(-1)**i*.35); q(click(.8),t,-19,(-1)**i*.35)
def motor(d,f0,f1):  # motor de 4 cilindros: explosiones a frecuencia creciente
    x=t_(d); ph=np.cumsum(np.interp(x,[0,d*.35,d],[f0,f1,f1*1.05]))/SR; p=(ph%1); return norm(lp(np.exp(-p*7)*(.7+.3*np.sin(np.pi*ph))+.25*noise(d)*np.exp(-p*5),1100)*np.minimum(1,x/.12)*np.minimum(1,(d-x)/.25))
q(motor(2.9,17,34),13.08,-12); q(whoosh(.9),one('liftoff')-.2,-13)
q(motor(1.9,30,31),16.1,-25)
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
music[int(13.8*SR):int(13.96*SR)]*=.12       # silencio antes de despegar
F*=.34; duckF=(1-.5*duck)[:,None]; big=np.zeros(N)
for t in (GUST,one('liftoff')): big=np.maximum(big,np.exp(-np.clip(tt-t,0,9)/.12)*(tt>=t-.002))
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
