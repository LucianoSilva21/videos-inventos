"""Voz + efectos + música del reel (20 s, 120 bpm). Lee events.json. Escribe out/mix.wav y las pistas sueltas para medir."""
import os, sys, json, numpy as np, soundfile as sf, soxr
HERE=os.path.dirname(os.path.abspath(__file__)); LIB=os.environ.get('LIB') or os.path.expanduser('~/lemo-opuscar'); sys.path.insert(0,LIB)
from core.audio import sampler as S
from core.audio.sfx import *
S.seed(11); DUR=20.0; N=int(DUR*SR); tt=np.arange(N)/SR
EV=json.load(open(os.path.join(HERE,'events.json'),encoding='utf-8'))['ev']; at=lambda k:[e['t'] for e in EV if e['type']==k]; one=lambda k:at(k)[0]
rms=lambda x:float(np.sqrt(np.mean(x**2)+1e-12)); db=lambda x:20*np.log10(max(x,1e-9)); g=lambda d:10**(d/20)
VO=[('l1',.45),('l2',2.45),('l3',7.0),('l4',12.15),('l5',16.45)]
# ── música
M=[]; n=lambda t,i,p,d,v,pan=0,**k:M.append(dict(t=t,inst=i,pitch=p,dur=d,vel=v,pan=pan,**k))
for p in ('D4','A4'): n(0,'violins_trem',p,1.75,.34,.1,attack=.05,release=.08)
n(CUT:=one('snap'),'contrabass_pizz','D2',1.4,.75)
def arp(t0,t1,ch,v,inst='harp',st=.25):
    t=t0;i=0
    while t<t1-1e-6: n(t,inst,ch[i%len(ch)],.8,v*(1 if i%4==0 else .78),.22 if i%2 else -.22); t+=st; i+=1
D=['D4','A4','F#4','D5','A4','F#5','D5','A4']; Bm=['B3','F#4','D4','B4','F#4','D5','B4','F#4']; Gm=['G3','D4','B3','G4','D4','B4','G4','D4']; A_=['A3','E4','C#4','A4','E4','C#5','A4','E4']
arp(2.5,4.5,D,.42); arp(4.5,4.75,Bm,.4)                                         # silencio 4,75–5,06: cae
for p in ('D2',): n(LOCK:=one('lock'),'contrabass_pizz',p,1.6,.85)
n(LOCK+.02,'marimba','D3',1,.6); arp(5.5,7.0,Bm,.36,'marimba')
for t,p in ((2.5,'D2'),(3.5,'A2'),(5.5,'B2'),(6.5,'F#2')): n(t,'contrabass_pizz',p,.9,.5)
arp(7.0,9.5,Gm+D,.36); n(one('dye'),'glockenspiel','B5',1,.3,.2); n(at('dye')[1],'glockenspiel','D6',1,.3,-.2)
n(9.6,'violins_trem','A4',1.5,.24,.1,attack=1.0,release=.04)                     # crece y se corta antes del clic
n(SEAT:=one('seat'),'glockenspiel','D6',2,.42); n(SEAT,'contrabass_pizz','D2',1.4,.7)
arp(12.0,14.0,D,.31,'marimba'); arp(14.0,15.0,Gm,.33,'marimba'); arp(15.0,16.25,A_,.36,'marimba',.125*2)
for t,p in ((12,'D2'),(13,'A2'),(14,'G2'),(14.5,'G2'),(15,'A2'),(15.5,'A2'),(16,'A2')): n(t,'contrabass_pizz',p,.8,.48)
for t,p in zip(at('grow'),('D5','G5','B5')): n(t+.05,'glockenspiel',p,1.2,.34,.2)
for i,p in enumerate(('D3','A3','D4','F#4','A4','D5')): n(16.5+i*.03,'harp',p,2.2,.5,-.25+i*.1)
n(16.5,'contrabass_pizz','D2',1.4,.62); arp(17.5,18.5,D,.32); n(18.5,'marimba','A3',1,.35); n(19,'marimba','D4',1,.33)
for p in ('D4','A4'): n(18.4,'violins_trem',p,1.75,.30,.1,attack=1.3,release=.08)   # el trémolo del inicio entra antes: une el bucle
raw=S.render(M,dur=DUR+2,master=False)
raw=S.room(raw,size=.35,mix=.14)
wrap=raw[N:N+int(1.5*SR)]; music=raw[:N].copy(); music[:len(wrap)]+=wrap*.6     # la cola del final suena sobre el inicio
# ── efectos
F=np.zeros((N,2)); q=lambda x,t,gd=0,pan=0:add(F,np.asarray(x,float),t,g(gd),pan)
def metal(fs,d,tau): x=t_(d); return norm(sum(np.sin(2*np.pi*f*x+i)*np.exp(-x/(tau/(1+i*.4)))/(1+i*.5) for i,f in enumerate(fs)))
def snap(v=1):  # hebra que revienta: latigazo, cuerda que vibra
    d=.5; x=t_(d); return norm(hp(noise(d),1800)*np.exp(-x/.006)*1.2+np.sin(2*np.pi*(210*x-120*x*x))*np.exp(-x/.09)*.8+bp(noise(d),500,2500)*np.exp(-x/.03)*.6)*v
def lockhit(): # hierro contra hierro
    d=1.1; a=metal([312,587,941,1503,2210],d,.22)*.7; b=np.zeros_like(a); th=thump(1,62); b[:len(th)]+=th; c=click(.6); b[:len(c)]+=c*.8; return norm(a+b*1.2)
air=bp(brown(DUR),180,900); loopf=np.clip(np.minimum(1,(tt-0+.4)/.4),0,1)
air_env=np.interp(tt,[0,.25,1.5,1.8,2.35,2.5,6.9,7.1,12,12.3,18.2,19.4,20],[.25,.25,1,.12,.35,.1,.1,.05,.05,.12,.12,.25,.25]); F+=(norm(air)*air_env*g(-19))[:,None]
q(snap(),CUT,-3); q(thump(1,48),CUT+.015,-4)                                     # golpe de la caída
d=1.35; x=t_(d); fall=norm(bp(noise(d),300,1600)*(x/d)**1.4); q(fall,CUT+.05,-12)
q(norm(np.sin(2*np.pi*(np.cumsum(np.linspace(330,130,int(d*SR)))/SR))*(x/d)**.8*np.minimum(1,(d-x)/.05)),CUT+.05,-25)
for k in (.62,.95,1.18,1.37,1.52): q(whoosh(.12),k,-20,.3)                         # pisos que pasan
q(thump(.8,80),1.72,-14); rw=whoosh(.46); q(rw[::-1],1.86,-11); [q(click(1.4),1.9+i*.055,-24) for i in range(7)]
q(creak(),3.3,-27); q(creak(),3.95,-28)
q(snap(),one('snap2'),-6); q(lockhit(),LOCK,-1.5); q(click(.8),one('punch'),-16)
d=.5; x=t_(d); q(norm(hp(noise(d),3500)*np.sin(np.pi*x/d)**2+metal([2600,3900],d,.2)*.25),one('section'),-20)
q(snap(),one('snap3'),-9); d=1.3; x=t_(d); q(norm(np.sin(2*np.pi*np.cumsum(170+230*(x/d)+14*np.sin(2*np.pi*9*x))/SR)*np.sin(np.pi*x/d)**.7),one('spring'),-23)
for off,p,gd in ((-.09,1.5,-14),(-.035,1.1,-11)): q(click(p),SEAT+off,gd,.2)
q(lockhit(),SEAT,-4,.15)
for t in at('whoosh'): q(whoosh(.3),t-.14,-19)
q(whoosh(1.3),13.5,-19)
for i,t in enumerate(at('grow')): q(thump(1,95-14*i),t+.02,-13+i*1.5); q(clack(.8),t+.25,-22)
d=1.1; x=t_(d); q(norm(np.sin(2*np.pi*np.cumsum(120+60*x)/SR)+.4*np.sin(4*np.pi*np.cumsum(120+60*x)/SR))*np.sin(np.pi*x/d)**.8,one('motor'),-28)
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
music[int(4.78*SR):int(5.0*SR)]*=.12; music[int(11.0*SR):int(11.19*SR)]*=.1       # dos silencios antes de cada traba
F*=.34; duckF=(1-.5*duck)[:,None]; big=np.zeros(N)
for t in (CUT,LOCK,SEAT): big=np.maximum(big,np.exp(-np.clip(tt-t,0,9)/.12)*(tt>=t-.002))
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
