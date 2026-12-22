"""Render estéreo determinista, sin muestras externas. Python 3, NumPy, SciPy y ffmpeg."""
import numpy as np, subprocess, sys
from pathlib import Path
from scipy import signal
from functools import lru_cache
from partitura import temas, acordes
MUSIC=Path(__file__).resolve().parents[2]/'src/assets/music'
R=44100
tau=2*np.pi
sin=np.sin
exp=np.exp
def filt(a,f,kind='lowpass'):
 return signal.sosfilt(signal.butter(2,f,kind,fs=R,output='sos'),a)
def time(d):return np.arange(round(d*R))/R
def env(t,d,attack,release):
 return (1-exp(-t/attack))*exp(-np.maximum(0,t-d)/release)*np.minimum(1,(t[-1]-t)/.016)
def hz(m):return 440*2**((m-69)/12)
@lru_cache(maxsize=360)
def voice(v,m,d):
 f=hz(m)
 rel=dict(pad=.38,keys=.24,glass=.36,organ=.14,guitar=.13).get(v,.065)
 t=time(d+rel*5)
 p=tau*f*t
 if v=='pad':
  a=0
  for side in [-1,1]:
   u=p*(1+side*.004)+.25*sin(t*3+side)
   a+=sin(u)+.32*sin(u*2)+.16*sin(u*3)+.11*sin(u*4)+.05*sin(u*7)
  a*=.49*env(t,d,.18,rel)*(.87+.13*sin(t*4.1+m))
 elif v=='bass':
  u=p+.14*sin(p)*exp(-t*8)
  a=np.tanh(1.4*sin(u)+.44*sin(2*u)+.26*sin(3*u)+.12*sin(5*u))
  a=(a+.23*sin(p))*env(t,d,.003,.036)*(.7+.3*exp(-t*9))
 elif v in ('keys','glass','mallet','pluck'):
  ratio,depth,decay={'keys':(2,1.1,1.6),'glass':(3.01,.75,1.1),'mallet':(4.15,2.7,5),'pluck':(1,1.85,3.8)}[v]
  a=sin(p+depth*exp(-t*12)*sin(p*ratio))+.24*sin(p*2.002)+.09*sin(p*3.01)
  if v=='glass':a+=.2*sin(p*4.1)*exp(-t*6)+.18*sin(p*.998)
  if v=='pluck':a+=.37*sin(3*p)*exp(-t*6)
  a*=env(t,d,.002,rel)*exp(-t*decay)
 elif v=='organ':
  a=(sin(p)+.36*sin(p*.5)+.46*sin(2*p)+.29*sin(3*p)+.16*sin(4*p)+.09*sin(6*p))
  a*=env(t,d,.015,rel)*(.85+.15*sin(36*t))
 elif v=='pulse':
  a=(np.tanh(2.5*sin(p+.3*sin(p*2)))+.4*np.tanh(2*sin(p*1.006+.4)))
  a=filt(a,2500)*env(t,d,.006,rel)*exp(-1.3*t)
 elif v in ('guitar','riff','echo'):
  lead=v=='guitar'
  # Vibrato progresivo, arrastre y ataque de púa, antes de la saturación.
  bend=(-.045 if lead else .012)*tau*f*.038*(1-exp(-t/.038))
  u=p+bend+min(.8,f*.0012)*sin(32*t)*(1-exp(-t*3.1))
  a=sin(u)+.44*sin(2.001*u)+.23*sin(u*3.002)+.2*exp(-t*4)*sin(u*5.003)
  if not lead:a+=.78*sin(u*1.499)+.36*sin(u*3)
  a+=.32*exp(-t*110)*sin(13.1*u)
  a=np.tanh(a*(2.6 if lead else 2.1))
  a=filt(filt(a,110,'highpass'),3400 if lead else 2500)
  a*=env(t,d,.004,rel)*exp(-t*(.51 if lead else 1.2))
 return a.astype('f')
@lru_cache(maxsize=64)
def kit(v,j):
 rng=np.random.default_rng(100*j+sum(map(ord,v)))
 t=time(2.6 if v in ['crash','wash'] else .8)
 noise=rng.normal(size=len(t))
 if v=='kick':
  a=sin(tau*(48*t+2.52*(1-exp(-t*48))))*exp(-t*9)+.22*noise*exp(-t*230)
  a=np.tanh(1.8*a)*exp(-t*3)
 elif v in ['tom','floor']:
  f=102 if v=='tom' else 72
  a=(sin(tau*f*t+.43*(1-exp(-t*50)))+.32*sin(tau*1.52*f*t)+.2*noise*exp(-60*t))*exp(-8*t)
 elif v=='snare':
  a=.92*sin(tau*(183*t+.7*(1-exp(-t*65))))*exp(-26*t)+.45*sin(tau*326*t)*exp(-32*t)
  a+=filt(noise,1400,'highpass')*(.58*exp(-17*t)+.26*exp(-50*abs(t-.014)))
  a=np.tanh(1.4*a)
 elif v=='clank':
  a=sum(sin(tau*f*t)*exp(-(12+k*5)*t) for k,f in enumerate([851,1565,2083,3601,4877]))*.38
 else:
  a=filt(noise,5600 if v=='hat' else 3800,'highpass')
  a+=sum(.07*sin(tau*f*t) for f in [5307,6411,7221,8820,9641])
  a*=exp(-t*dict(hat=56,open=11,crash=2.7,wash=2.4)[v])
  if v=='wash':a=a[::-1]
 return (a*np.minimum(1,t*1800)*np.minimum(1,(t[-1]-t)*100)).astype('f')
def render(i):
 s=temas[i];n=s['n'];step=15/s['bpm'];N=round(32*n*step*R)
 rng=np.random.default_rng(200+i)
 mix,room,delay=[np.zeros((2,N),dtype='f') for _ in range(3)]
 def put(a,at,vol,pan=0,send=.1,dub=0):
  head=round(at*R)%N
  for ch,amp in enumerate([np.sqrt(1-pan),np.sqrt(1+pan)]):
   z=a*(vol*amp)
   for track,k in [(mix,1),(room,send),(delay,dub)]:
    if k:
     l=min(len(a),N-head)
     track[ch,head:head+l]+=z[:l]*k
     if len(a)>l:track[ch,:len(a)-l]+=z[l:]*k
 def play(v,m,start,length,vol,pan=0,send=.2,dub=.1):
  put(voice(v,m,round(length*step,3)),base+step*start,vol,pan,send,dub)
 def drum(v,x,vol,pan=0):
  put(kit(v,int(rng.integers(3))),base+x*step+rng.uniform(-.002,.002),vol,pan,.02 if v=='kick' else .24)
 for bar in range(32):
  sec,b=divmod(bar,8)
  base=step*n*bar
  # Exposición, respuesta, puente y estribillo. Cada mitad admite su propio bucle.
  variant=sec in (1,3)
  root,*notes=acordes[s['chords'].split()[8*variant+b]]
  if sec==2 and 'bridgeChords' in s:root,*notes=acordes[s['bridgeChords'][b]]
  drive=[.72,1,.48,1.12][sec]
  if i==0:drive*=[.1,.62,.12,.75][sec]
  if b==7:drive*=.94
  if sec==2 and b>=4:drive*=1.55
  for j,pitch in enumerate(notes):
   play('pad',pitch,j*.084,n-.12,.104 if i!=5 else .122,[-.58,.55,-.25,.3][j],.38,0)
  if sec==2 or i in [0,2]:
   for j,pitch in enumerate(notes[:3]):play('keys',pitch,j*.18,n*.79,.09,-.28,.36,.13)
  # Pedal de bajo con anticipaciones al cambio de acorde.
  steps=s['bass'] if sec!=2 else [0,n//2]
  for k,x in enumerate(steps):
   end=steps[k+1] if k+1<len(steps) else n
   pitch=root
   if k and k==len(steps)-1 and b%2:pitch+=7 if b%4==1 else 12
   elif k and k%3==2:pitch+=12
   play('bass',pitch,x,(end-x)*(.85 if i else .96),.31 if i else .21,0,.015,0)
  # Arpegio y contrapunto estéreo
  for j,degr in enumerate(s['arp']):
   if (sec==0 and j%2 and i!=2) or (sec==2 and j%3):continue
   pitch=notes[degr]+(12 if i in [0,2,4] or sec==2 else 0)
   play(['glass','pluck','keys','mallet','pulse','pluck'][i],pitch,2*j,1.6,.071 if j%2 else .093,.52 if j%2 else -.48,.35,.28)
  pos=0
  melody=s.get('bridge',s['a']) if sec==2 else s['b' if variant else 'a']
  for pair in melody[b].split():
   note,d=pair.split(':');d=int(d)
   if note!='-':
    m=int(note)
    v=[s['lead'],s['solo'],'keys',s['solo']][sec]
    if sec==2 and i in [1,3,4]:m-=12
    accent=1 if pos==0 else (.82 if d<=2 else .94)
    play(v,m,pos,d*.94,accent*(.235 if v in ['guitar','pulse','organ'] else .284),-.06,.36,.34)
    if sec==3 and d>=4:
     play('glass' if i!=5 else 'organ',m-12,pos+.09,d,.106,.33,.39,.21)
    if sec==2 and d>=4:
     play('glass',notes[(b+1)%4]+12,pos+2,2,.119,.43,.51,.28)
   pos+=d
  assert pos==n
  # Doble toma de quintas, acentos sincopados y silencios.
  if i and (sec in [1,3] or (sec==0 and i in [1,5])):
   pattern=[[0],[0,3,6,11],[0,6],[0,4,8,12],[0,7,10],[0,2,5,8,13]][i]
   for k,x in enumerate(pattern):
    length=((pattern+[n])[k+1]-x)*(.88 if i==2 or sec==3 else .61)
    for pan in [-.68,.68]:
     play('riff',root+12+pan*.09,x+(.08 if pan>0 else 0),length,.098 if i!=2 else .067,pan,.17,.04)
  # Batería: acentos, fantasmas, cortes de frase y transiciones.
  for x in s['kick']:
   if sec==2 and x not in [0,n//2]:continue
   drum('kick',x,(.64 if not x else .52)*drive)
  for x in s['snare']:
   drum('snare',x,.37*drive,.07)
   if i==3:drum('clank',x+.07,.2*drive,-.45)
   if b%2 and sec!=2:drum('snare',x-1,.076*drive,-.14)
  for j in range(0,n,2):
   drum('open' if j==n-2 and b%2 else 'hat',j,.109*drive*(.72 if j%4 else 1),-.43)
   if sec==3 and j%4==2:drum('hat',j+1,.045*drive,.31)
  if i==3 and b%2==0:drum('clank',3,.1,.5)
  if b in [3,7] and (i or sec==3):
   for j in range(4 if b==7 else 2):
    drum(['snare','tom','tom','floor'][j],n-4+j,(.18+.054*j)*drive,-.5+j*.3)
  if not b:drum('crash',0,.18*drive,.25)
  if b==7:drum('wash',n-2.6/step,.087 if i else .045,-.3)
 # Espacio estéreo, cola circular para que la última nota enlace con la primera.
 for c in range(2):
  t=time(2.1)
  ir=filt(rng.normal(size=len(t)),4900)*exp(-3.55*t)*(t>.025)
  ir=filt(ir,250,'highpass');ir/=np.linalg.norm(ir)
  wet=signal.oaconvolve(room[c],ir.astype('f'))
  mix[c]+=wet[:N];mix[c,:len(wet)-N]+=wet[N:]
  for j in range(1,5):
   mix[c]+=np.roll(delay[(c+j)%2],round((step*3*j+c*.013)*R))*(.63**j)
 mix=np.stack([filt(x,30,'highpass') for x in mix])
 # Un puente contenido deja espacio para el regreso del estribillo.
 bars=np.arange(N)*32/N
 expression=np.interp(bars,[0,4,7.9,8,15.8,16.2,18,22,23.9,24,30,31.9,32],
                      [.93,.99,.97,1.07,1.07,.79,.68,.8,1,1.12,1.12,1,.93])
 mix=np.tanh(mix*.74)*expression
 mix*=min(.87/np.max(abs(mix)),.163/np.sqrt(np.mean(mix**2)))
 # Los extremos cruzan por cero incluso si el decodificador agrega relleno.
 fade=np.linspace(0,1,128)
 mix[:,:128]*=fade;mix[:,-128:]*=fade[::-1]
 print(s['name'],round(N/R,2),'s',round(np.sqrt(np.mean(mix**2)),3),flush=True)
 subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(R),'-ac','2','-i','pipe:0','-metadata','title='+s['name'],'-metadata','album=HODOR · La Barbacoa','-b:a','144k',str(MUSIC/f'{i}.mp3')],input=mix.T.astype('<f4').tobytes(),check=True)
 voice.cache_clear()
if __name__=='__main__':
 for i in (map(int,sys.argv[1:]) if sys.argv[1:] else range(6)):render(i)
