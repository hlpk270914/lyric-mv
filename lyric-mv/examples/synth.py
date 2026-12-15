r"""Render two original, instrumental test cues. The LRC is timed screen text, not a vocal transcription.

Run from lyric-mv with .venv\Scripts\python.exe examples/synth.py.
No input files, samples, instruments or network access are needed.
"""
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

SR, SEC = 48000, 16
SIZE = SR * SEC
TAU = np.pi * 2
OUT = Path(__file__).resolve().parent
sin, exp = np.sin, np.exp


def axis(duration):
    return np.arange(round(SR * duration)) / SR


def freq(note):
    return 440 * 2 ** ((note - 69) / 12)


def filter_audio(y, f, mode="lowpass", order=2):
    return sosfilt(butter(order, f, btype=mode, fs=SR, output="sos"), y, axis=0)


def env(t, attack, release):
    return np.minimum(1, t / attack) * np.minimum(1, (t[-1] - t) / release)


class Mix:
    def __init__(self, seed):
        self.rng = np.random.default_rng(seed)
        self.out = np.zeros((SIZE, 2))
        self.send = np.zeros(SIZE)

    def add(self, start, y, amp, pan=0, reverb=0):
        k = round(start * SR)
        if k >= SIZE:
            return
        p = np.pi * (1 + pan) / 4
        v = y[:SIZE-k] * amp
        self.out[k:k+len(v), 0] += v * np.cos(p)
        self.out[k:k+len(v), 1] += v * sin(p)
        self.send[k:k+len(v)] += v * reverb

    def room(self, length):
        t = axis(length)
        # Independent stereo late reflections. Keep bass and attacks at the front.
        source = filter_audio(self.send, 190, "highpass")
        for channel in (0, 1):
            impulse = self.rng.normal(size=t.size) * exp(-6*t/length) * np.clip((t-.021)/.045, 0, 1)
            impulse = filter_audio(impulse, 4700)
            impulse /= np.linalg.norm(impulse)
            self.out[:, channel] += fftconvolve(source, impulse)[:SIZE] * .46

    def save(self, name, lines, fade):
        y = filter_audio(self.out, 28, "highpass")
        y *= env(axis(SEC), .002, fade)[:, None]
        # A soft peak curve leaves transient headroom without hard clipping.
        y = np.tanh(y * .19 / np.std(y))
        y *= .87 / np.abs(y).max()
        assert y.shape == (SIZE, 2) and np.isfinite(y).all()
        sf.write(OUT / (name + ".wav"), y, SR, subtype="PCM_16")
        text = "".join(f"[00:{s:06.3f}]{line}\n" for s, line in lines)
        (OUT / (name + ".lrc")).write_text(text, encoding="utf-8")
        print(name, "duration", len(y)/SR, "peak", round(20*np.log10(np.max(np.abs(y))), 2),
              "RMS", round(20*np.log10(np.std(y)), 2), "stereo correlation", round(np.corrcoef(y.T)[0, 1], 2))


def tide():
    # Six bars of 4/4 at 90 bpm. Eb major, opening on the subdominant.
    m = Mix(491)
    beat = 2/3
    rand = m.rng
    def felt(b, note, velocity, hold=1.6):
        t = axis(hold + .52)
        f = freq(note)
        # Partial stretch, a second slightly detuned string, and a felt hammer transient.
        x = np.zeros_like(t)
        for k, gain in enumerate([1,.57,.245,.14,.062,.041,.017,.012], start=1):
            phase = TAU*f*k*np.sqrt(1+.000093*k*k)*t
            tone = .72*sin(phase+.09*k)+.28*sin(phase*1.00166)
            x += gain * tone * exp(-t * (.65+.12*k**1.32+.00055*f))
        x += .065*filter_audio(rand.normal(size=t.size), 2300)*exp(-80*t)
        m.add(b*beat, x*env(t,.004,.52), velocity, np.clip((note-60)*.018,-.36,.36), .36)

    def tine(b, note, velocity):
        t = axis(2.8)
        phase = TAU * freq(note) * t
        x = sin(phase)*exp(-1.55*t)+.22*sin(2.006*phase)*exp(-3.7*t)+.1*sin(4.94*phase)*exp(-10*t)
        x *= env(t,.0025,.26)
        m.add(b*beat,x,velocity,.44,.62)
        m.add((b+.75)*beat,x,velocity*.17,-.68,.22)

    def strings(b, chord, length, pressure):
        t = axis(beat*length + .45)
        for i, note in enumerate(chord):
            part = np.zeros_like(t)
            for side in (-1,1):
                phase = TAU*freq(note + .045*side)*t+.18*sin(TAU*(4.8+.2*i)*t+i)+rand.uniform(-2,2)
                part += sum(sin(phase*k)*(.72**k)/k for k in range(1,7))
            bow = np.sin(np.pi*np.clip((t+.04)/(t[-1]+.08),0,1))**.75
            m.add(b*beat,part*bow*env(t,.18,.4),pressure,(-.67,.47,-.26,.74)[i],.37)

    # Soft breakers with independent shore wash and surf foam.
    t = axis(SEC)
    for p in (-.92,.92):
        surf = filter_audio(rand.normal(size=t.size), (140,1700), "bandpass")
        foam = filter_audio(rand.normal(size=t.size), (2300,6700), "bandpass")
        swell = (.5+.5*sin(TAU*(t/5.333+.016*p)-.86))**2
        m.add(0,(.25+swell)*surf+.115*foam*swell**2,.053,p)
    for b,chord,span in [
        (0,[44,51,55,60,63],4), (4,[46,53,60,62,65],4),
        (8,[43,50,58,62,65],4), (12,[48,55,58,63,67],4),
        (16,[41,48,56,60,63],2), (18,[46,53,56,62,65],2), (20,[39,46,55,60,65],4)
    ]:
        strings(b,chord[1:],span,.063 if b<8 else .114)
        for j in range(8 if span==4 else 4):
            if b==20 and j>4:
                break
            index=(0,1,2,3,4,3,2,1)[j]
            felt(b+.5*j+rand.uniform(.002,.012),chord[index],(.31 if j==0 else .126)*rand.uniform(.86,1.08),span*.52 if j==0 else 1.07)
    for b,n in [(0,67),(1,70),(1.5,72),(2.5,75),(3.5,72),(4,70),(5,65),(6,62),(7.5,65),
                (8,67),(8.75,70),(9,74),(10,77),(10.5,75),(11.5,74),(12,72),(13,70),(14,67),(15,63),
                (16,65),(17,68),(17.5,72),(18,70),(19,65),(20,63)]:
        felt(b,n,.239 if b%1==0 else .162,2.42 if b==20 else 1.27)
    for b,n in [(1,82),(2.5,87),(5,77),(7.5,82),(8,79),(9,86),(10,89),(11.5,86),(12,84),
                (14,79),(16,77),(17.5,84),(18,82),(19.5,79),(20,75),(20.5,82),(21,87)]:
        tine(b,n,.074 if b<8 else .092)
    m.room(3.05)
    m.save("tide",[(0,"风替我折好信角"),(2,"印下最后一片晚霞"),(16/3,"飞向远处的你"),
                   (8,"穿过雾，穿过海"),(32/3,"等一盏灯回答"),(40/3,"潮水就会把我带回家")],1.17)


def press():
    # F minor. Four 120 bpm bars then five 150 bpm bars. The last bar resolves the riff.
    m = Mix(2731)
    rng = m.rng
    def kick(s,amp):
        t = axis(.39)
        phase = TAU*(46*t + 3.55*(1-exp(-38*t)) + .54*(1-exp(-310*t)))
        thump = np.tanh(1.4*sin(phase))*exp(-9*t)
        click = filter_audio(rng.normal(size=t.size),4400)*exp(-265*t)
        m.add(s,(thump+.28*click)*env(t,.00062,.08),amp)

    def clap(s):
        t = axis(.24)
        airy = filter_audio(rng.normal(size=t.size),(820,7400),"bandpass")
        bursts = sum(exp(-np.maximum(t-d,0)*112)*(t>=d) for d in [0,.009,.021])
        pop = sin(TAU*(186*t+.62*(1-exp(-80*t))))*exp(-25*t)
        m.add(s, (.4*airy*(bursts+.62*exp(-17*t))+.58*pop)*env(t,.0007,.045),.58,-.04,.21)

    def metal(s,amp,p):
        t = axis(.123)
        x = filter_audio(rng.normal(size=t.size),(6100,14700),"bandpass")
        y = x+.14*sin(TAU*t*7723)*sin(TAU*t*387)
        m.add(s,y*exp(-46*t)*env(t,.001,.03),amp,p,.12)

    def bass(s,n,d):
        t = axis(d)
        phase = TAU*freq(n)*t
        voice = sin(phase+.55*exp(-24*t)*sin(2*phase))+.32*sin(2*phase)+.13*sin(3*phase)
        m.add(s,np.tanh(voice*1.65)*env(t,.007,.045)*exp(-2.5*t),.44)

    def stamp(s,n,amount,p,beat):
        t = axis(.52)
        phase = TAU*freq(n)*t
        wave = .64*sin(phase+1.5*exp(-25*t)*sin(phase*2))+.36*sin(phase*1.006)+.19*sin(phase*3.001)
        wave *= env(t,.002,.1)*exp(-9*t)
        m.add(s,wave,amount,p,.215)
        m.add(s+.75*beat,wave,.27*amount,-p,.11)
        m.add(s+1.5*beat,wave,.12*amount,p,.10)

    # Low-register chord stabs move contrary to the octave jumps in the bass.
    harmony = [[29,56,60,63,67],[25,53,56,60,65],[32,55,60,63,68],[27,55,58,62,65],
               [29,56,60,63,67],[25,53,56,60,65],[32,55,60,63,68],[27,55,58,62,65],[29,56,60,65,72]]
    for bar, chord in enumerate(harmony):
        s, beat = (bar*2,.5) if bar<4 else (8+(bar-4)*1.6,.4)
        last = bar==8
        for i in range(4):
            k = s+i*beat
            kick(k,.95 if i==0 else .8 if not last else .76-.12*i)
            if i%2 and not (last and i==3):
                clap(k)
            if last and i>=2:
                continue
            metal(k+.51*beat,.135,.42*(-1)**i)
            if (bar+i)%3==0:
                metal(k+.763*beat,.068,-.36)
        root = chord[0]
        for b,up,d in [(0.25,0,.62),(1.0,12,.45),(1.75,0,.48),(2.5,7,.36),(3.25,12,.42),(3.75,7,.22)]:
            if not last:
                bass(s+b*beat,root+up,d*beat)
        if last:
            bass(s+.1,root,1.12)
        for j,n in enumerate(chord[1:]):
            stamp(s+.5*beat,n,.205,(-.49,.24,-.18,.58)[j],beat)
            if not last:
                stamp(s+2.75*beat,n,.157,(-.28,.41,-.56,.32)[j],beat)
        for i,(b,n) in enumerate([(0,3),(.75,4),(1.5,2),(2,3),(3.5,1)]):
            if last and i>1:
                continue
            pitch = chord[n]+(12 if (i+bar)%4!=0 else 0)
            stamp(s+b*beat,pitch,.3 if i in (0,3) else .208,.25*(-1)**i,beat)
    for s,d in [(3.28,.72),(6.97,1.03),(11.41,.59)]:
        t = axis(d)
        hiss = filter_audio(rng.normal(size=t.size),(2300,8600),"bandpass")
        m.add(s,hiss*(t/d)**2.5*env(t,.3,.04),.14,-.28,.2)
    m.room(.83)
    m.save("press",[(0,"让寂静转动"),(2,"留一道蓝"),(4,"把心跳印在纸上"),(6,"ECHO"),
                    (8,"再靠近一点"),(12,"听，回声正折返")],.75)


if __name__ == "__main__":
    tide()
    press()
