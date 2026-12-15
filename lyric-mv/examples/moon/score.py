"""Borrowed Moonlight / original 8-bar miniature, 6 eighth notes per 2s.
Original synthesis only. Write into a supplied empty work directory."""
import sys
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import sosfilt, butter, fftconvolve

SR=48000
TAU=np.pi*2
rng=np.random.default_rng(62837)
def time(d):
    return np.arange(round(SR*d))/SR
def note(k):
    return 440 * 2**((k-69)/12)
def filter1(z,lo,hi):
    return sosfilt(butter(2,[lo,hi],fs=SR,btype='bandpass',output='sos'),z)
def tap(t,a,b):
    return np.minimum(1,t/a)*np.clip((t[-1]-t)/b,0,1)
def write(name,arr,peak=.72):
    y=arr*peak/np.max(np.abs(arr))
    sf.write(out/(name+'.wav'),y,SR,subtype='PCM_24')

class Room:
    def __init__(self,len_sec):
        self.y=np.zeros((round(SR*len_sec),2))
        self.bus=np.zeros_like(self.y)
    def add(self,x,at,v,p=0,wet=.22):
        start=round(at*SR)
        length=min(len(x),len(self.y)-start)
        if length<1:
            return
        val=v*x[:length,None]*np.sqrt(np.array([1-p,1+p])*.5)
        self.y[start:start+length]+=val
        self.bus[start:start+length]+=wet*val
    def tail(self,rt=2.5):
        t=time(rt)
        for i in range(2):
            ir=filter1(rng.normal(size=t.size),220,5900)*np.exp(-6.3*t/rt)*(1-np.exp(-26*t))
            ir/=np.linalg.norm(ir)
            for dt,amp in [(0.024,.28),(.071,.32),(.112,.19),(.18,.11)]:
                ir[round((dt+i*.004)*SR)]+=amp
            self.y[:,i]+=fftconvolve(self.bus[:,i],ir)[:len(self.y)]
        return self.y

def felt(m,k,at,v,p=0,decay=1.45):
    f=note(k); t=time(decay*2.4)
    y=np.zeros_like(t)
    for n,amp in enumerate([1,.35,.16,.082,.024,.016],1):
        z=TAU*f*n*(1+.00012*n**2)*t
        y+=amp*(.57*np.sin(z)+.28*np.sin(1.00084*z+.16)+.15*np.sin(.9989*z-.12))*np.exp(-t*(1.43+.61*n)/decay)
    y+=.057*filter1(rng.normal(size=t.size),450,3700)*np.exp(-82*t)
    m.add(y*tap(t,.004,.18),at,v,p,.31)
def bell(m,k,at,v,p=0):
    f=note(k);t=time(3.36)
    y=sum(a*np.sin(TAU*f*r*t)*np.exp(-t*d) for r,a,d in [(1,1,1.65),(2.007,.41,3.1),(3.079,.26,4.4),(4.017,.13,5.3),(5.385,.12,9.3)])
    m.add(y*tap(t,.008,.55),at,v,p,.67)
def bow(m,k,at,v,p,length):
    t=time(length)
    for j in range(2):
        phase=TAU*note(k)*(1+(.0018 if j else -.0014))*t+.16*np.sin(TAU*(4.6+j*.21)*t+.2*j)
        y=sum((1/n)**1.62*np.sin(n*phase+n*.25) for n in range(1,9))
        env=np.sin(np.pi*t/length)**1.53
        m.add(y*env,at,.58*v,p+(.23 if j else -.23),.42)
def score():
    m=Room(16)
    harmony=[
        (33,52,59,60,64),(29,48,57,60,64),(36,52,55,62,64),(28,47,56,62,64),
        (29,48,55,57,64),(31,50,55,59,62),(33,52,57,60,64),(33,52,59,60,64)]
    for bar,(bass,*chord) in enumerate(harmony):
        a=2*bar
        felt(m,bass+12,a,.204,-.12,2.5)
        bow(m,bass,max(0,a-.22),.244,0,2.75)
        for i,k in enumerate(chord):
            bow(m,k,max(0,a-.23)+i*.04,.060+.027*(bar in range(3,7)),(-1)**i*.29,2.78)
        for j,i in enumerate([0,1,3,2,1,3] if bar<4 else [0,2,3,1,3,2]):
            if (bar==0 and j in (2,4)) or (bar==7 and j>1): continue
            felt(m,chord[i]+(12 if j==5 and bar>=3 else 0),a+j/3+[0,.012,-.006,.005,.011,.004][j],
                 [.186,.099,.12,.146,.092,.095][j],-.4+i*.19,1.6)
        if 2<=bar<=6:
            for j in (0,3):
                t=time(.59)
                x=np.sin(TAU*(51*t+1.35*(1-np.exp(-40*t))))*np.exp(-10*t)*tap(t,.002,.17)
                m.add(x,a+j/3,.22 if not j else .139,.05,.13)
    motif=[(0.0,76,.16),(.66,72,.12),(1,71,.19),(2,69,.26),(3,64,.15),
       (3+2/3,76,.14),(4+1/3,79,.21),(5,76,.2),(5+2/3,74,.146),
       (6+1/3,71,.19),(7,68,.175),(7+2/3,71,.15),
       (8,72,.27),(8+1/3,76,.2),(8+2/3,79,.211),(9,81,.265),(9+2/3,79,.19),
       (10,74,.215),(10+2/3,76,.18),(11,79,.25),(11+2/3,83,.19),
       (12,84,.29),(12+2/3,83,.147),(13,79,.16),(13+2/3,76,.13),(14,81,.214)]
    for i,(at,k,amp) in enumerate(motif):
        felt(m,k,at,amp,-.18+.36*(i%2),2.25)
        if i%3==0 or at in (12,14):bell(m,k+12,at+.006,amp*.31,-.12)
    for start in (3.32,7.33,11.32):
        t=time(.69);z=filter1(rng.normal(size=len(t)),900,4400)
        m.add(z*np.sin(np.pi*t/.69)**2,start,.023,-.35,.4)
    t=time(16)
    arr=m.tail(3.5)
    write('score',np.tanh(arr*1.07)*tap(t,.01,1.2)[:,None],.71)

def foley():
    m=Room(3.77)
    for i in range(11):
        x=time(.13)
        y=filter1(rng.normal(size=len(x)),1700,10200)
        ring=np.sin(TAU*(1810 if i%2 else 2515)*x)*np.exp(-83*x)
        m.add((.57*y*np.exp(-128*x)+.23*ring)*tap(x,.0006,.015),i/3,.49 if i%3 else .96,.19*(-1)**i,.17)
        m.add(ring*tap(x,.0007,.012),i/3+.027,.21,-.23,.24)
    write('escapement',m.tail(.5),.59)
    m=Room(2.2)
    for i in range(8):
        x=time(.24)
        source=rng.normal(size=len(x))
        # Damped air displacement, a short fabric overtone and a tiny movement in the brass joint.
        air=filter1(source,180,780+70*(i%3))
        silk=filter1(source,1600,4200)
        t0=.096+.012*np.sin(i*2.13)
        amp=[.14,.27,.45,.64,.94,.52,.69,.34][i]
        width=.041 if i%2 else .029
        env=np.exp(-((x-t0)/width)**2)*tap(x,.018,.033)
        click=np.sin(TAU*note(93-i%3)*x)*np.exp(-88*np.maximum(0,x-t0))*(x>t0)
        z=(air+.104*silk)*env+.017*click
        m.add(z,.006+i/(2*2.08),amp,-.52+.132*i,.32)
    write('silk',m.tail(.6),.64)
    m=Room(3.5)
    for i,k in enumerate([76,81,88,93]):
        bell(m,k,.034*i,.8/(1+i),-.32+.19*i)
    write('halo',m.tail(2)*tap(time(3.5),.001,.34)[:,None],.7)
    m=Room(16)
    t=time(16)
    for j in (-1,1):
        a=filter1(rng.normal(size=len(t)),170,980)+.17*filter1(rng.normal(size=len(t)),1700,5000)
        m.add(a*(.48+.34*np.sin(2.6*t+j)+.3*np.exp(-(t-12)**2))*tap(t,1,1.3),0,1,.74*j,.2)
    write('wind',m.tail(1.3),.47)

if __name__=='__main__':
    out=Path(sys.argv[1])
    out.mkdir(parents=True,exist_ok=False)
    score()
    foley()
