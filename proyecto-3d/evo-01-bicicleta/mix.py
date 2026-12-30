"""Voz + efectos + música del reel (19,9 s, 120 bpm). Lee events.json. Escribe out/mix.wav y las pistas sueltas para medir."""
import os, sys, json, numpy as np, soundfile as sf, soxr
HERE=os.path.dirname(os.path.abspath(__file__)); LIB=os.environ.get('LIB') or os.path.expanduser('~/lemo-opuscar'); sys.path.insert(0,LIB)
from core.audio import sampler as S
from core.audio.sfx import *
S.seed(21); DUR=19.9; N=int(DUR*SR); tt=np.arange(N)/SR
EV=json.load(open(os.path.join(HERE,'events.json'),encoding='utf-8'))['ev']; at=lambda k:[e['t'] for e in EV if e['type']==k]; one=lambda k:at(k)[0]
rms=lambda x:float(np.sqrt(np.mean(x**2)+1e-12)); db=lambda x:20*np.log10(max(x,1e-9)); g=lambda d:10**(d/20)
VO=[('l1',.12),('l2',2.85),('l3',5.75),('l4',8.15),('l5',12.35),('l6',16.35)]
# ── música
M=[]; n=lambda t,i,p,d,v,pan=0,**k:M.append(dict(t=t,inst=i,pitch=p,dur=d,vel=v,pan=pan,**k))
def arp(t0,t1,ch,v,inst='harp',st=.25):
    t=t0;i=0
    while t<t1-1e-6: n(t,inst,ch[i%len(ch)],.8,v*(1 if i%4==0 else .78),.22 if i%2 else -.22); t+=st; i+=1
def bass(*a):
    for t,p in a: n(t,'contrabass_pizz',p,.9,.55)
C=['C4','G4','E4','C5','G4','E5','C5','G4']; F_=['F3','C4','A3','F4','C4','A4','F4','C4']; G=['G3','D4','B3','G4','D4','B4','G4','D4']; Am=['A3','E4','C4','A4','E4','C5','A4','E4']; Dm=['D3','A3','F3','D4','A3','F4','D4','A3']
# golpe y suspenso en el aire; cada época suma un instrumento; la rueda sube de tono al crecer; silencio en la caída; final completo
def dn(t,ps,st,v=.42,i='marimba'): [n(t+k*st,i,p,.6,v,(-1)**k*.2) for k,p in enumerate(ps)]
n(.02,'contrabass_pizz','C2',1.4,.8); dn(.05,('G5','E5','C5','A4'),.07,.40)
for p in ('A4','D#5'): n(.4,'violins_trem',p,2.25,.32,.1,attack=.25,release=.06)
dn(1.0,('E5','D#5')*3,.27,.24,'glockenspiel')
dn(2.74,('C4','E4','G4','C5','E5','G5'),.055,.40,'harp')
arp(3.25,5.5,C,.38,'marimba'); bass((3.25,'C2'),(4.25,'G2'),(5.0,'C2'))
dn(5.62,('C4','F4','A4','C5'),.07,.42,'harp')
arp(6.0,8.4,F_,.36,'marimba'); arp(6.125,8.4,F_[::-1],.30,'harp'); bass((6.0,'F2'),(7.0,'C2'),(8.0,'F2'))
for k,(t,ch) in enumerate(((8.5,('G3','B3','D4','G4')),(9.4,('A3','C4','E4','A4')),(9.98,('C4','E4','G4','C5','E5')))): dn(t,ch,.05,.46,'harp'); n(t,'contrabass_pizz',('G2','A2','C2')[k],.9,.6)
arp(8.75,9.4,G,.34,'marimba',.125); arp(9.65,9.95,Am,.36,'marimba',.125); arp(10.3,10.8,C,.38,'marimba',.125)
dn(one('hit')+.05,('G5','F5','D5','B4','G4','F4','D4','B3'),.12,.36); n(one('land'),'contrabass_pizz','C2',1.2,.8)
dn(12.2,('G4','C5','E5'),.06,.36,'glockenspiel')
arp(12.35,14.6,C+F_,.34,'marimba',.125); arp(12.5,14.7,C,.32,'harp'); bass((12.5,'C2'),(13.0,'G2'),(13.5,'F2'),(14.0,'C2'),(14.5,'G2'))
arp(15.0,15.75,G,.30,'harp'); dn(15.8,('C4','E4','G4','C5','E5','G5'),.06,.44,'harp')
arp(16.25,17.7,C,.36,'marimba',.125); arp(16.25,17.7,Am,.30,'harp'); bass((16.25,'C2'),(16.75,'G2'),(17.25,'A2'))
dn(17.72,('E5','C5','G4'),.07,.38); arp(18.0,18.45,C,.34,'marimba'); dn(18.45,('C4','E4','G4','C5'),.06,.42,'harp'); arp(18.75,19.7,G,.34,'marimba',.125); bass((18.0,'C2'),(18.75,'G2'))
raw=S.render(M,dur=DUR+2,master=False)
raw=S.room(raw,size=.35,mix=.14)
wrap=raw[N:N+int(1.5*SR)]; music=raw[:N].copy(); music[:len(wrap)]+=wrap*.6     # la cola del final suena sobre el inicio
# ── efectos
F=np.zeros((N,2)); q=lambda x,t,gd=0,pan=0:add(F,np.asarray(x,float),t,g(gd),pan)
def metal(fs,d,tau): x=t_(d); return norm(sum(np.sin(2*np.pi*f*x+i)*np.exp(-x/(tau/(1+i*.4)))/(1+i*.5) for i,f in enumerate(fs)))
def hiss(d,at_=.03): x=t_(d); return norm(hp(noise(d),2600)*np.minimum(1,x/at_)*np.exp(-x/(d*.42)))
def metalc(fs,d,tau): x=t_(d); return norm(sum(np.sin(2*np.pi*f*x+i)*np.exp(-x/(tau/(1+i*.4)))/(1+i*.5) for i,f in enumerate(fs)))
def polvo(d): x=t_(d); return norm(hp(noise(d),3200)*(np.random.RandomState(4).rand(len(x))>.985)*np.exp(-x/(d*.5)))
for k,t in enumerate((.0,one('hit'),one('hit2'))):
    v=(-3,-7,-8)[k]; q(thump(1,60),t+.02,v-3); q(metalc([420,980,1730],.45,.09),t+.02,v-10); q(polvo(.45),t+.05,v-11,.3)
q(whoosh(.6),.3,-15); q(whoosh(.5),one('hit')+.3,-14); q(whoosh(.45),one('rewind')-.05,-12)
for t in at('whoosh'): q(whoosh(.3),t-.14,-18)
q(thump(1,48),one('land'),-3,.3); q(polvo(.9),one('land'),-8,.3); q(hiss(.5,.02),one('land'),-15,.3)
[q(polvo(.12),one('land')+.2+i*.21,-16,.3) for i in range(4)]
[q(step(),3.5+i*.36,-13,(-1)**i*.2) for i in range(6)]; [q(step(),18.05+i*.3,-15,(-1)**i*.2) for i in range(2)]        # pasos sobre tierra
q(creak(),one('m1'),-16); [q((clack if i%2 else click)(.8),6.15+i*.105,-19-(i%3)*2,(-1)**i*.25) for i in range(22)]    # adoquines
for k,e in enumerate(('g1','g2','g3')): q(whoosh(.35),one(e)-.05,-14); q(pop(),one(e)+.18,-11)
[q(click(1.5),12.25+i*.07,-19,.2) for i in range(33)]                                                                    # cadena
q(step(),one('foot')+.05,-10,.2); [q(ding(),one('m3')+i*.16,-14,.2) for i in range(2)]
for e in ('m3','m4','m5'): q(whoosh(.35),one(e)-.05,-15)
[q(click(1.8),16.2+i*.06,-24,-.2) for i in range(24)]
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
for t in (.02,one('hit')+.02,one('land')): big=np.maximum(big,np.exp(-np.clip(tt-t,0,9)/.12)*(tt>=t-.002))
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
