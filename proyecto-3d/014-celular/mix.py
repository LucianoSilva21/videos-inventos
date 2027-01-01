"""Voz + efectos + música del reel (19,8 s, 120 bpm). Lee events.json. Escribe out/mix.wav y las pistas sueltas para medir."""
import os, sys, json, numpy as np, soundfile as sf, soxr
HERE=os.path.dirname(os.path.abspath(__file__)); LIB=os.environ.get('LIB') or os.path.expanduser('~/lemo-opuscar'); sys.path.insert(0,LIB)
from core.audio import sampler as S
from core.audio.sfx import *
S.seed(14); DUR=19.8; N=int(DUR*SR); tt=np.arange(N)/SR
EV=json.load(open(os.path.join(HERE,'events.json'),encoding='utf-8'))['ev']; at=lambda k:[e['t'] for e in EV if e['type']==k]; one=lambda k:at(k)[0]
rms=lambda x:float(np.sqrt(np.mean(x**2)+1e-12)); db=lambda x:20*np.log10(max(x,1e-9)); g=lambda d:10**(d/20)
VO=[('l1',.12),('l2',3.0),('l3',7.35),('l4',9.75),('l5',13.65),('l6',17.2)]
# ── música
M=[]; n=lambda t,i,p,d,v,pan=0,**k:M.append(dict(t=t,inst=i,pitch=p,dur=d,vel=v,pan=pan,**k))
def arp(t0,t1,ch,v,inst='harp',st=.25):
    t=t0;i=0
    while t<t1-1e-6: n(t,inst,ch[i%len(ch)],.8,v*(1 if i%4==0 else .78),.22 if i%2 else -.22); t+=st; i+=1
def bass(*a):
    for t,p in a: n(t,'contrabass_pizz',p,.9,.55)
Am=['A3','E4','C4','A4','E4','C5','A4','E4']; F_=['F3','C4','A3','F4','C4','A4','F4','C4']; C=['C4','G4','E4','C5','G4','E5','C5','G4']; G=['G3','D4','B3','G4','D4','B4','G4','D4']; E_=['E3','B3','G#3','E4','B3','G#4','E4','B3']
def dn(t,ps,st,v=.42,i='marimba'): [n(t+k*st,i,p,.6,v,(-1)**k*.2) for k,p in enumerate(ps)]
# tirón y suspenso; el ladrillo abre con arpa; timbre y rival; la voz salta de celda en celda; la torre sube nota a nota; silencio; final
for p in ('A4','D#5'): n(0,'violins_trem',p,1.5,.34,.1,attack=.04,release=.08)
n(.04,'contrabass_pizz','A1',1.4,.85); arp(.25,1.4,E_,.34,'marimba',.125); dn(one('yank'),('E5','C5','A4','F4','D#4'),.08,.44); n(one('fall'),'contrabass_pizz','A1',1.2,.8); dn(2.25,('A4','D#5','A4'),.25,.24,'glockenspiel')
n(one('drop'),'contrabass_pizz','C2',1.2,.85); arp(3.25,5.0,C,.38,'marimba'); bass((4.0,'G2'),(4.5,'C2')); dn(5.0,('C4','E4','G4','C5','E5','G5'),.06,.44,'harp'); arp(5.5,7.2,F_,.38); bass((5.0,'F2'),(6.0,'C2'),(6.75,'G2'))
arp(7.25,8.25,Am,.34,'marimba',.125); bass((7.25,'A2'),(7.75,'E2')); dn(one('who'),('A3','C4','E4','A4','C5'),.05,.48,'harp'); n(one('who'),'contrabass_pizz','F2',1,.7); arp(8.75,9.6,F_,.36,'marimba')
arp(9.75,12.4,C+G,.36,'marimba',.125); bass((9.75,'C2'),(10.75,'G2'),(11.75,'G2')); dn(one('link'),('G5','C6'),.12,.34,'glockenspiel'); dn(one('cross'),('C4','E4','G4','C5','E5'),.05,.46,'harp'); dn(one('cross')+.1,('C6','E6'),.12,.32,'glockenspiel'); n(one('cross'),'contrabass_pizz','C2',1,.65); arp(12.75,13.5,C,.34)
dn(13.62,('C4','D4','E4','F4','G4','A4','B4','C5','D5','E5'),.135,.42); bass((13.6,'C2'),(14.35,'G2')); 
for p in ('A4','D#5'): n(15.0,'violins_trem',p,.85,.30,.1,attack=.2,release=.05)
dn(one('half')+.02,('C4',),.1,.5); n(one('half'),'contrabass_pizz','C2',1.1,.8); dn(16.3,('A4','F4','D4','B3'),.13,.36)
arp(17.25,19.0,C+F_,.38,'marimba'); bass((17.25,'C2'),(18.0,'F2'),(18.75,'G2')); arp(17.25,18.75,C,.28,'harp')
for p in ('A4','D#5'): n(18.85,'violins_trem',p,1.1,.28,.1,attack=.6,release=.08)
raw=S.render(M,dur=DUR+2,master=False)
raw=S.room(raw,size=.35,mix=.14)
wrap=raw[N:N+int(1.5*SR)]; music=raw[:N].copy(); music[:len(wrap)]+=wrap*.6     # la cola del final suena sobre el inicio
# ── efectos
F=np.zeros((N,2)); q=lambda x,t,gd=0,pan=0:add(F,np.asarray(x,float),t,g(gd),pan)
def metal(fs,d,tau): x=t_(d); return norm(sum(np.sin(2*np.pi*f*x+i)*np.exp(-x/(tau/(1+i*.4)))/(1+i*.5) for i,f in enumerate(fs)))
def hiss(d,at_=.03): x=t_(d); return norm(hp(noise(d),2600)*np.minimum(1,x/at_)*np.exp(-x/(d*.42)))
def metalc(fs,d,tau): x=t_(d); return norm(sum(np.sin(2*np.pi*f*x+i)*np.exp(-x/(tau/(1+i*.4)))/(1+i*.5) for i,f in enumerate(fs)))
hum=lambda d,f=50: norm((np.sin(2*np.pi*f*2*t_(d))+.5*np.sin(2*np.pi*f*4*t_(d))+.25*np.sin(2*np.pi*f*6*t_(d)))*np.minimum(1,t_(d)/.1)*np.minimum(1,(d-t_(d))/.15))
q(metalc([420,1130,1870],.5,.09),one('hit'),-12); q(thump(1,55),.05,-7); q(creak(),.25,-20); q(hum(1.35),.05,-27); [q(step(),.12+i*.185,-18,.2) for i in range(7)]; [q(click(.8),.1+i*.1,-23,-.3) for i in range(24)]
q(whoosh(.35),one('yank')-.03,-13); q(metalc([240,505,910],.4,.1),one('yank'),-13); q(thump(1,60),one('fall'),-6); q(clack(1),one('fall')+.04,-13)
for t in at('whoosh'): q(whoosh(.3),t-.14,-19)
q(whoosh(.3),one('drop')-.24,-17); q(thump(1,62),one('drop'),-5); q(clack(1.2),one('drop')+.01,-11); [q(clack(.6),one('drop')+.16+i*.1,-19-i*3) for i in range(3)]
q(clack(1.1),one('open'),-12); q(whoosh(.5),one('open')+.05,-16); [q(metalc([1500,2250,3100],.35,.08),one('wave')+i*.37,-24,.2) for i in range(4)]
bell=lambda d: norm(sum(np.sin(2*np.pi*f*t_(d)) for f in (1240,1490,2480))*(.55+.45*np.sign(np.sin(2*np.pi*21*t_(d))))*np.minimum(1,t_(d)/.01)*np.minimum(1,(d-t_(d))/.06))
q(bell(.56),7.24,-22,.35); q(clack(1),one('pick')+.02,-15,.35); q(whoosh(.35),one('who')-.03,-14,.35); q(thump(.9,70),one('who'),-10,.3); q(step(),one('who')+.5,-13,.35)
[q(step(),9.7+i*.3925,-19,-.4+.07*i) for i in range(10)]; q(metalc([1900,2850,4100],.6,.12),one('link'),-19,-.4); q(metalc([2100,3150,4400],.7,.14),one('cross')+.1,-16,.35); q(whoosh(.3),one('cross')-.05,-17,.1)
[q(thump(.5,85+i*9),13.66+i*.135,-15,-.3) for i in range(10)]; [q(clack(.7),13.66+i*.135,-20,-.3) for i in range(10)]
q(clack(1.3),one('half'),-9); q(thump(.8,110),one('half'),-9); q(whoosh(.7)[::-1],one('half')+.05,-21,.3)
[q(click(.9),17.2+i*.25,-23,-.3) for i in range(8)]; [q(metalc([880,1320],.16,.05),17.25+i*.483,-24,.2) for i in range(4)]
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
music[int(15.84*SR):int(16.04*SR)]*=.12       # silencio antes de "media hora"
F*=.34; duckF=(1-.5*duck)[:,None]; big=np.zeros(N)
for t in (.05,one('half')): big=np.maximum(big,np.exp(-np.clip(tt-t,0,9)/.12)*(tt>=t-.002))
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
