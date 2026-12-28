"""Voz + efectos + música del reel (19,1 s, 120 bpm). Lee events.json. Escribe out/mix.wav y las pistas sueltas para medir."""
import os, sys, json, numpy as np, soundfile as sf, soxr
HERE=os.path.dirname(os.path.abspath(__file__)); LIB=os.environ.get('LIB') or os.path.expanduser('~/lemo-opuscar'); sys.path.insert(0,LIB)
from core.audio import sampler as S
from core.audio.sfx import *
S.seed(11); DUR=19.1; N=int(DUR*SR); tt=np.arange(N)/SR
EV=json.load(open(os.path.join(HERE,'events.json'),encoding='utf-8'))['ev']; at=lambda k:[e['t'] for e in EV if e['type']==k]; one=lambda k:at(k)[0]
rms=lambda x:float(np.sqrt(np.mean(x**2)+1e-12)); db=lambda x:20*np.log10(max(x,1e-9)); g=lambda d:10**(d/20)
VO=[('l1',.12),('l2',3.0),('l3',6.0),('l4',9.45),('l5',12.45),('l6',16.4)]
# ── música
M=[]; n=lambda t,i,p,d,v,pan=0,**k:M.append(dict(t=t,inst=i,pitch=p,dur=d,vel=v,pan=pan,**k))
def arp(t0,t1,ch,v,inst='harp',st=.25):
    t=t0;i=0
    while t<t1-1e-6: n(t,inst,ch[i%len(ch)],.8,v*(1 if i%4==0 else .78),.22 if i%2 else -.22); t+=st; i+=1
def bass(*a):
    for t,p in a: n(t,'contrabass_pizz',p,.9,.55)
Am=['A3','E4','C4','A4','E4','C5','A4','E4']; F_=['F3','C4','A3','F4','C4','A4','F4','C4']; C=['C4','G4','E4','C5','G4','E5','C5','G4']; E_=['E3','B3','G#3','E4','B3','G#4','E4','B3']
Dm=['D3','A3','F3','D4','A3','F4','D4','A3']; G=['G3','D4','B3','G4','D4','B4','G4','D4']
# misterio en la calle; la caja se abre con arpa; la imagen aparece con glockenspiel; reloj en marimba; final liviano y vuelta
for p in ('A4','D#5'): n(0,'violins_trem',p,1.9,.32,.1,attack=.04,release=.1)
n(.04,'contrabass_pizz','A1',1.4,.8); arp(.25,1.9,Am,.36,'marimba',.125); bass((1.0,'E2'))
for i,p in enumerate(('A4','E5')): n(2.0+i*.25,'glockenspiel',p,1.2,.34,.2*(-1)**i)
arp(3.0,5.0,F_,.40); bass((3.0,'F2'),(4.0,'C2'),(5.0,'F2')); n(one('light'),'glockenspiel','C6',1.4,.36,-.2); arp(5.0,6.0,C,.36)
arp(6.0,7.4,G,.36,'marimba',.125); bass((6.0,'G2'),(7.0,'D2'))
for i,p in enumerate(('C4','E4','G4','C5','E5')): n(one('image')+i*.06,'harp',p,1.8,.46,-.25+i*.1)
arp(8.0,9.4,C,.36); bass((7.5,'C2'),(8.5,'G2'))
for i in range(12): n(9.5+i*.25,'marimba','E4' if i%2 else 'A3',.4,.42,.15)
bass((9.5,'A2'),(10.5,'E2'),(11.5,'A2'))
for p in ('A4','D#5'): n(12.4,'violins_trem',p,1.5,.30,.1,attack=.2,release=.08)
bass((12.5,'D2'),(13.25,'A2')); arp(14.05,16.3,F_+C,.40); bass((14.05,'F2'),(15.0,'C2'),(15.75,'G2'))
arp(16.4,17.5,C,.38,'marimba'); bass((16.4,'C2'),(17.0,'G2'))
for i,p in enumerate(('E5','C5','A4','F4','D#4')): n(one('you')+i*.09,'marimba',p,.5,.42,(-1)**i*.3)
for p in ('A4','D#5'): n(18.1,'violins_trem',p,1.15,.28,.1,attack=.7,release=.08)
raw=S.render(M,dur=DUR+2,master=False)
raw=S.room(raw,size=.35,mix=.14)
wrap=raw[N:N+int(1.5*SR)]; music=raw[:N].copy(); music[:len(wrap)]+=wrap*.6     # la cola del final suena sobre el inicio
# ── efectos
F=np.zeros((N,2)); q=lambda x,t,gd=0,pan=0:add(F,np.asarray(x,float),t,g(gd),pan)
def metal(fs,d,tau): x=t_(d); return norm(sum(np.sin(2*np.pi*f*x+i)*np.exp(-x/(tau/(1+i*.4)))/(1+i*.5) for i,f in enumerate(fs)))
def hiss(d,at_=.03): x=t_(d); return norm(hp(noise(d),2600)*np.minimum(1,x/at_)*np.exp(-x/(d*.42)))
def metalc(fs,d,tau): x=t_(d); return norm(sum(np.sin(2*np.pi*f*x+i)*np.exp(-x/(tau/(1+i*.4)))/(1+i*.5) for i,f in enumerate(fs)))
def polvo(d): x=t_(d); return norm(hp(noise(d),3200)*(np.random.RandomState(4).rand(len(x))>.985)*np.exp(-x/(d*.5)))
q(thump(1,55),.05,-7); q(metalc([420,980,1730],.5,.09),.04,-14); [q(clack(.8),.05+i*.21,-20,.3) for i in range(7)]
[q(polvo(.5),.42+i*.12,-13-(i%3),(-1)**i*.4) for i in range(9)]; q(whoosh(.7),.4,-20)
for t in at('whoosh'): q(whoosh(.3),t-.14,-19)
q(whoosh(.5),one('zoom'),-15); q(thump(.9,65),one('two'),-9); [q(hiss(.12,.03),2.1+i*.185,-22,-.3) for i in range(5)]
q(creak(),one('open'),-15,.2); q(clack(.7),one('open'),-14); q(thump(.7,80),4.35,-14,.4)
q(whoosh(.4),one('light')-.1,-17,-.3); q(metalc([1900,2850,4100],.7,.14),one('light')+.42,-19)
q(whoosh(.6),one('ray'),-18,-.3); q(whoosh(.35),one('crossr'),-16,.2); q(polvo(.7),one('image'),-17,.3); q(metalc([1500,2250,3600],.6,.12),one('image')+.3,-20,.3)
[q((click if i%2 else clack)(1.3),one('clock')+i*.125,-17-(i%2)*3,.3) for i in range(20)]
[q(step(),12.45+i*.37,-15,-.4+.2*i) for i in range(4)]; q(polvo(1.0),one('erase'),-11,.1); q(whoosh(.6),one('erase'),-18)
[q(hiss(.12,.03),14.1+i*.185,-20,.3) for i in range(11)]
[q(step(),one('you')+i*.3,-16,.1*i) for i in range(3)]; q(polvo(.9),one('you')+.12,-12,.2)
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
music[int(1.78*SR):int(1.97*SR)]*=.15       # silencio antes de "menos dos"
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
