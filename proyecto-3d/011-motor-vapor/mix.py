"""Voz + efectos + música del reel (19,5 s, 120 bpm). Lee events.json. Escribe out/mix.wav y las pistas sueltas para medir."""
import os, sys, json, numpy as np, soundfile as sf, soxr
HERE=os.path.dirname(os.path.abspath(__file__)); LIB=os.environ.get('LIB') or os.path.expanduser('~/lemo-opuscar'); sys.path.insert(0,LIB)
from core.audio import sampler as S
from core.audio.sfx import *
S.seed(11); DUR=19.5; N=int(DUR*SR); tt=np.arange(N)/SR
EV=json.load(open(os.path.join(HERE,'events.json'),encoding='utf-8'))['ev']; at=lambda k:[e['t'] for e in EV if e['type']==k]; one=lambda k:at(k)[0]
rms=lambda x:float(np.sqrt(np.mean(x**2)+1e-12)); db=lambda x:20*np.log10(max(x,1e-9)); g=lambda d:10**(d/20)
VO=[('l1',.12),('l2',2.55),('l3',5.45),('l4',9.0),('l5',11.9),('l6',15.85)]
# ── música
M=[]; n=lambda t,i,p,d,v,pan=0,**k:M.append(dict(t=t,inst=i,pitch=p,dur=d,vel=v,pan=pan,**k))
def arp(t0,t1,ch,v,inst='harp',st=.25):
    t=t0;i=0
    while t<t1-1e-6: n(t,inst,ch[i%len(ch)],.8,v*(1 if i%4==0 else .78),.22 if i%2 else -.22); t+=st; i+=1
def bass(*a):
    for t,p in a: n(t,'contrabass_pizz',p,.9,.55)
Am=['A3','E4','C4','A4','E4','C5','A4','E4']; F_=['F3','C4','A3','F4','C4','A4','F4','C4']; C=['C4','G4','E4','C5','G4','E5','C5','G4']; E_=['E3','B3','G#3','E4','B3','G#4','E4','B3']
Dm=['D3','A3','F3','D4','A3','F4','D4','A3']; G=['G3','D4','B3','G4','D4','B4','G4','D4']
# mina: tensión; el tren entra con marimba; la bomba marca el pulso; silencio antes de que empuje el aire; final alegre y vuelta a la mina
for p in ('A4','D#5'): n(0,'violins_trem',p,2.3,.36,.1,attack=.04,release=.1)
n(.04,'contrabass_pizz','A1',1.4,.85); arp(.5,2.4,E_,.34,'marimba',.125); bass((1.5,'E2'))
arp(2.5,3.1,G,.40,'marimba',.125); bass((2.5,'G2')); 
for i,p in enumerate(('E4','D#4','D4')): n(3.13+i*.1,'marimba',p,.5,.46)
arp(3.75,5.4,C,.40,'marimba'); bass((3.75,'C2'),(4.5,'G2'),(5.0,'C2'))
arp(5.5,7.0,F_,.40); bass((5.5,'F2'),(6.25,'C2')); n(one('jet'),'glockenspiel','G5',1.2,.34,.2); arp(7.25,8.9,Dm,.36); bass((7.25,'D2'),(8.0,'A2'))
for p in ('A4','D#5'): n(9.0,'violins_trem',p,1.55,.34,.1,attack=.25,release=.08)
bass((9.0,'A2'),(9.75,'E2'))
for i,p in enumerate(('C4','E4','G4','C5')): n(one('slam')+i*.02,'harp',p,1.6,.48,-.25+i*.12)
n(one('slam'),'contrabass_pizz','C2',1.4,.9)
arp(11.9,12.9,F_,.38,'marimba',.25); arp(12.9,14.3,G,.38,'marimba',.125); bass((11.9,'F2'),(12.5,'F2'),(13.0,'G2'),(13.5,'D2'),(14.0,'G2'))
arp(14.35,15.75,C,.42,'marimba',.125); bass((14.35,'C2'),(14.85,'G2'),(15.35,'C2'))
arp(15.85,18.6,Am,.34); bass((15.85,'A2'),(16.75,'E2'),(17.6,'A2')); n(17.6,'glockenspiel','E6',1.2,.28,.2)
for p in ('A4','D#5'): n(18.4,'violins_trem',p,1.25,.30,.1,attack=.8,release=.08)
raw=S.render(M,dur=DUR+2,master=False)
raw=S.room(raw,size=.35,mix=.14)
wrap=raw[N:N+int(1.5*SR)]; music=raw[:N].copy(); music[:len(wrap)]+=wrap*.6     # la cola del final suena sobre el inicio
# ── efectos
F=np.zeros((N,2)); q=lambda x,t,gd=0,pan=0:add(F,np.asarray(x,float),t,g(gd),pan)
def metal(fs,d,tau): x=t_(d); return norm(sum(np.sin(2*np.pi*f*x+i)*np.exp(-x/(tau/(1+i*.4)))/(1+i*.5) for i,f in enumerate(fs)))
def hiss(d,at_=.03): x=t_(d); return norm(hp(noise(d),2600)*np.minimum(1,x/at_)*np.exp(-x/(d*.42)))
def metalc(fs,d,tau): x=t_(d); return norm(sum(np.sin(2*np.pi*f*x+i)*np.exp(-x/(tau/(1+i*.4)))/(1+i*.5) for i,f in enumerate(fs)))
def agua(d,f=900,s=1): x=t_(d); k=np.convolve(np.abs(noise(d)),np.ones(1800)/1800,'same'); return norm(bp(noise(d),f*.4,f*2.6)*(k/k.max())**1.5*np.minimum(1,x/.05)*np.minimum(1,(d-x)/.12))
def gota(f=900): x=t_(.12); return norm(np.sin(2*np.pi*(f*x+2600*x*x))*np.exp(-x/.028))
q(metalc([260,610,1130],.6,.1),.04,-11); q(thump(1,55),.05,-6); q(agua(2.4),0,-15,-.2); [q(gota(700+300*(i*7%5)),.25+i*.19,-19,(-1)**i*.4) for i in range(10)]
for t in at('whoosh'): q(whoosh(.3),t-.14,-19)
[q(hiss(.16,.01),2.5+i*.12+i*i*.008,-17-i,-.3+i*.1) for i in range(5)]; q(creak(),2.95,-20)
q(thump(1,62),one('stamp'),-5); q(clack(.6),one('stamp'),-11)
for t in at('stroke'): q(thump(.8,70),t+.36,-10,-.2); q(creak(),t-.25,-25); q(agua(.6,1300),t+.05,-17,.4)
q(hiss(1.6,.5),one('steam'),-20,-.2); [q(gota(420+60*(i%4)),5.5+i*.17,-24,-.2) for i in range(9)]; q(rumble(1.7),5.4,-25)
q(hiss(.9,.02),one('jet'),-17,.3); [q(gota(1100+170*(i*3%7)),7.2+i*.11,-20,.25) for i in range(13)]
q(whoosh(.6),one('arrows')-.05,-16); q(whoosh(.22),one('slam')-.2,-10)
q(thump(1,48),one('slam'),-4); q(metalc([330,720,1410],.7,.11),one('slam'),-10); q(agua(.8,1300),one('slam')+.1,-15,.4)
for i in range(6): t=11.95+i*.62-i*i*.035; q(thump(.6,80),t,-17); q(clack(1.2),t+.05,-20,.3)
[q(hiss(.13,.01),14.4+i*.125,-17-(i%2)*4,-.2+.05*i) for i in range(11)]; [q(clack(.6),14.4+i*.25,-21,.2) for i in range(6)]
q(agua(3.6),15.8,-18,-.2); [q(gota(700+300*(i*7%5)),16+i*.27,-21,(-1)**i*.4) for i in range(12)]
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
music[int((one('slam')-.42)*SR):int((one('slam')-.03)*SR)]*=.12       # silencio antes de que el aire empuje
F*=.34; duckF=(1-.5*duck)[:,None]; big=np.zeros(N)
for t in (.04,): big=np.maximum(big,np.exp(-np.clip(tt-t,0,9)/.12)*(tt>=t-.002))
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
