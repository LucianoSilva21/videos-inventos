"""Voz + efectos + música del reel (19,5 s, 120 bpm). Lee events.json. Escribe out/mix.wav y las pistas sueltas para medir."""
import os, sys, json, numpy as np, soundfile as sf, soxr
HERE=os.path.dirname(os.path.abspath(__file__)); LIB=os.environ.get('LIB') or os.path.expanduser('~/lemo-opuscar'); sys.path.insert(0,LIB)
from core.audio import sampler as S
from core.audio.sfx import *
S.seed(15); DUR=19.5; N=int(DUR*SR); tt=np.arange(N)/SR
EV=json.load(open(os.path.join(HERE,'events.json'),encoding='utf-8'))['ev']; at=lambda k:[e['t'] for e in EV if e['type']==k]; one=lambda k:at(k)[0]
rms=lambda x:float(np.sqrt(np.mean(x**2)+1e-12)); db=lambda x:20*np.log10(max(x,1e-9)); g=lambda d:10**(d/20)
VO=[('l1',.10),('l2',2.85),('l3',5.60),('l4',9.60),('l5',13.15),('l6',15.70)]
# ── música
M=[]; n=lambda t,i,p,d,v,pan=0,**k:M.append(dict(t=t,inst=i,pitch=p,dur=d,vel=v,pan=pan,**k))
def arp(t0,t1,ch,v,inst='harp',st=.25):
    t=t0;i=0
    while t<t1-1e-6: n(t,inst,ch[i%len(ch)],.8,v*(1 if i%4==0 else .78),.22 if i%2 else -.22); t+=st; i+=1
def bass(*a):
    for t,p in a: n(t,'contrabass_pizz',p,.9,.55)
C=['C4','G4','E4','C5','G4','E5','C5','G4']; F_=['F3','C4','A3','F4','C4','A4','F4','C4']; G=['G3','D4','B3','G4','D4','B4','G4','D4']; Am=['A3','E4','C4','A4','E4','C5','A4','E4']; Dm=['D3','A3','F3','D4','A3','F4','D4','A3']
# susurro y suspenso; la manija trae un tictac; la operadora, arpa; el disco suma marimba; se corta el cable y queda el final completo
def dn(t,ps,st,v=.42,i='marimba'): [n(t+k*st,i,p,.6,v,(-1)**k*.2) for k,p in enumerate(ps)]
n(.02,'contrabass_pizz','C2',1.4,.8); dn(.05,('G5','E5','C5','A4'),.07,.40)
for p in ('A4','D#5'): n(.4,'violins_trem',p,2.25,.32,.1,attack=.25,release=.06)
dn(1.35,('E5','D#5')*3,.22,.24,'glockenspiel')
dn(2.74,('A3','C4','E4','A4'),.06,.38,'harp')
arp(3.15,5.4,Am,.34,'marimba',.125); bass((3.15,'A2'),(4.15,'E2'),(5.0,'A2'))
arp(5.6,6.5,Dm,.30,'harp'); dn(6.64,('C5','E5','G5'),.06,.40,'glockenspiel')
arp(6.75,8.1,F_,.34,'harp'); bass((6.65,'F2'),(7.5,'C2')); dn(7.82,('G4','C5'),.07,.40,'glockenspiel')
for p in ('A4','D#5'): n(8.15,'violins_trem',p,1.3,.26,.1,attack=.2,release=.06)
dn(9.5,('G5','E5','C5','A4','G4','E4'),.05,.40); n(9.5,'contrabass_pizz','C2',1.0,.75)
arp(10.0,13.4,C+F_,.34,'marimba',.125); arp(10.0,13.4,C,.30,'harp'); bass((10.0,'C2'),(10.5,'G2'),(11.0,'F2'),(11.5,'C2'),(12.0,'G2'),(12.5,'C2'),(13.0,'G2'))
n(13.5,'contrabass_pizz','C2',1.0,.7); dn(13.55,('C4','E4','G4','C5','E5','G5'),.06,.44,'harp')
arp(14.0,14.95,G,.34,'marimba',.125); dn(14.5,('G4','B4','D5'),.06,.36,'glockenspiel'); bass((14.0,'G2'),(14.5,'D2'))
dn(15.45,('C4','G4','C5','E5'),.05,.42,'harp')
arp(15.75,17.5,C,.36,'marimba',.125); arp(15.75,17.5,Am,.30,'harp'); bass((15.75,'C2'),(16.25,'G2'),(16.75,'A2'),(17.25,'G2'))
dn(16.8,('E5','G5','C6'),.06,.34,'glockenspiel'); dn(17.6,('C5','G4','E4','C4'),.07,.40,'harp'); arp(18.0,19.3,Am,.32,'marimba',.125); bass((18.0,'A2'),(18.75,'E2'))
raw=S.render(M,dur=DUR+2,master=False)
raw=S.room(raw,size=.35,mix=.14)
wrap=raw[N:N+int(1.5*SR)]; music=raw[:N].copy(); music[:len(wrap)]+=wrap*.6     # la cola del final suena sobre el inicio
# ── efectos
F=np.zeros((N,2)); q=lambda x,t,gd=0,pan=0:add(F,np.asarray(x,float),t,g(gd),pan)
def metal(fs,d,tau): x=t_(d); return norm(sum(np.sin(2*np.pi*f*x+i)*np.exp(-x/(tau/(1+i*.4)))/(1+i*.5) for i,f in enumerate(fs)))
def hiss(d,at_=.03): x=t_(d); return norm(hp(noise(d),2600)*np.minimum(1,x/at_)*np.exp(-x/(d*.42)))
def metalc(fs,d,tau): x=t_(d); return norm(sum(np.sin(2*np.pi*f*x+i)*np.exp(-x/(tau/(1+i*.4)))/(1+i*.5) for i,f in enumerate(fs)))
def polvo(d): x=t_(d); return norm(hp(noise(d),3200)*(np.random.RandomState(4).rand(len(x))>.985)*np.exp(-x/(d*.5)))
q(thump(1,60),.02,-6); q(whoosh(.5),.25,-18); q(thump(1,55),one('bye')+.02,-9); q(thump(1,60),one('snap')+.02,-8)
for k,t in enumerate(np.arange(.15,2.6,.21)): q(click(1.2),t,-22,(-1)**k*.35)                                            # la voz que corre por el cable
for t in at('whoosh'): q(whoosh(.35),t-.1,-17)
[q((clack if i%2 else click)(.8),one('crank')+i*.105,-19,-.1) for i in range(21)]                                         # manija
for k in range(2):
    for i in range(16): q(ding(),one('crank')+.25+k*1.15+i*.05,-21,.2)                                                    # campanillas
q(pop(),one('light'),-10,.2); q(clack(1),one('plug'),-7,.25); q(ding(),one('plug')+.08,-15,.25)
for k,t in enumerate(np.arange(8.2,9.4,.21)): q(click(1.2),t,-22,(-1)**k*.35)
q(whoosh(.5),one('bye')-.02,-11,.4); q(whoosh(.35),one('m1')+.1,-15); q(thump(1,70),10.05,-11)
def trin(t0,t1,st,gd): [q(click(1.4),t,gd,.05) for t in np.arange(t0,t1,st)]
trin(one('d1'),one('r1')-.06,.03,-19); trin(one('d2'),one('r2')-.05,.03,-19)                                              # disco: ida y vuelta con pulsos
for e,d in (('r1',5),('r2',3)): [q(clack(.9),one(e)+.085*(i+1),-13,.1) for i in range(d)]; q(clack(1),one(e)+.085*(d+2),-10,.1)
q(metal([900,1710,2600],.25,.05),one('snap'),-11); q(whoosh(.4),one('snap'),-12)
[q(step(),13.95+i*.42,-15,(-1)**i*.2) for i in range(2)]; [q(step(),16.1+i*.42,-17,(-1)**i*.2) for i in range(3)]
for t in at('m2'): q(whoosh(.3),t-.05,-16); q(pop(),t+.16,-14)
q(clack(1),one('clap'),-6,.1); q(whoosh(.3),one('pocket')-.1,-16); q(pop(),one('m3')+.2,-12); q(clack(1),one('flip'),-8,.1)
q(whoosh(.45),one('m4')-.05,-13); q(thump(1,60),17.95,-10)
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
F*=.34; duckF=(1-.5*duck)[:,None]; big=np.zeros(N)
for t in (.02,one('bye')+.02,one('snap')+.02): big=np.maximum(big,np.exp(-np.clip(tt-t,0,9)/.12)*(tt>=t-.002))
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
