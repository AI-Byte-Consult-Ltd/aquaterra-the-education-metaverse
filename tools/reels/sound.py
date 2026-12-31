"""Music and effects for a reel, made from nothing like the game's own sound (src/game/sound/engine.ts): the same chords,
bells and noise sea, plus a beat. No samples, no other people's tracks. python3 sound.py <scene> <out.wav>"""
import sys, wave, numpy as np
SR = 48000
C = {  # length, beat, whooshes [start, dur], hits, bells, night from-to, energetic from-to
 "expo-hills": dict(n=17.25, beat=.375, whoosh=[(.2,1.3),(1.5,.45),(2.06,.45),(2.62,.45),(3.18,.45)]+[(3.75+.75*i,.4) for i in range(8)]+[(9.75,.75),(12.75,.6),(14.6,1.6)], hits=[1.5,3.75]+[4.14+.75*i for i in range(8)]+[13.3], sparkle=[11.2,11.6,12,13.4], night=(10.8,15.6), drive=(1.5,9.75)),
 "lanterns": dict(n=13.5, beat=.5, whoosh=[(6,1.2),(11.7,1.6)], hits=[4.5,7.5], sparkle=[4,4.4,4.8,5.2,5.6,6,7.4,8.9,10.4], night=(3.8,12.6), drive=(6,11.5)),
 "zoomout": dict(n=15, beat=.5, whoosh=[(.3,5.4),(7.5,1.9),(12,2.5)], hits=[6,9.4], sparkle=[6.4,6.8,7.2,9.5,10.5,11.5], night=(6.3,13.2), drive=(2,11.9)),
 "nicsai": dict(n=15.75, beat=.5, whoosh=[(3,2.4),(6,1.1),(9,1.4),(10.5,1.3),(13.9,1.6)], hits=[.75,6,8,11.8], sparkle=[.8,6.5,6.8,7.1,7.4,7.7,8,11.4,12.1], night=(0,11.2), drive=(3,13.9)),
 "edge": dict(n=14.25, beat=.5, whoosh=[(0,2.4),(2.4,2.6),(5.2,1.8),(8.2,1.6),(11.4,2.2)], hits=[2.5,6.9,9.7], sparkle=[5.4,5.9,6.4,6.9,8.6,9.1,12.4], night=(2,9.2), drive=(5,13.5)),
 "countdown": dict(n=14.4, beat=.45, whoosh=[(.9*i,.45) for i in range(1,10)]+[(8.7,1.6),(12.4,1.6)], hits=[.9*i for i in range(10)]+[9], sparkle=[9,9.3,9.6,9.9,10.2,10.5,10.8,11.4,12], night=None, drive=(0,12.6)),
 "snowmelt": dict(n=14, beat=.5, whoosh=[(1,.9)]+[(2+2*i,.5) for i in range(5)]+[(2.8+2*i,.8) for i in range(5)]+[(12,1.4)], hits=[1.4]+[3.2+2*i for i in range(5)], sparkle=[1.5]+[3.3+2*i for i in range(5)]+[12.6], night=None, drive=(0,12)),
 "quiz": dict(n=15, beat=.5, whoosh=[(2.2*i,.5) for i in range(1,6)]+[(13.2,1.5)], hits=[1.45+2.2*i for i in range(6)], sparkle=[1.45+2.2*i for i in range(6)], night=None, drive=(0,13.2)),
 "founders": dict(n=15.5, beat=.5, whoosh=[(0,1.2),(2.8,1.8),(6.2,1.8),(9,1.6),(12,1.7)], hits=[2.5,4.4,7.9,10.2,13.6], sparkle=[2.5,4.6,8,8.5,9]+[9.6+.25*i for i in range(8)]+[13.7,14.2], night=(0,3), drive=(2.5,15)),
 "daynight": dict(n=15, beat=.375, whoosh=[(1.5*i,.55) for i in range(1,8)]+[(12,1.1),(14.2,.8)], hits=[.75+1.5*i for i in range(8)], sparkle=[.85+1.5*i for i in range(8)], night=None, drive=(0,12)),
}
name, out = sys.argv[1:3]; c = C[name]; N = int(SR*(c["n"]+4)); L = np.zeros(N); R = np.zeros(N); rng = np.random.default_rng(7)
f = lambda m: 440*2**((m-69)/12)
def add(sig, t, g=1, pan=0):
    a = int(t*SR); s = sig[:max(0, N-a)]; L[a:a+len(s)] += s*g*(1-max(0,pan)); R[a:a+len(s)] += s*g*(1+min(0,pan))
def tt(d): return np.arange(int(d*SR))/SR
def bell(m, d=2.2):
    t = tt(d); return sum(k*np.sin(2*np.pi*f(m)*q*t)*np.exp(-t*3.2*q) for q, k in ((1,1),(2.76,.25),(5.4,.08)))*np.minimum(1, t/.004)
def pluck(m, d=.5):
    t = tt(d); x = 2*np.pi*f(m)*t; return (np.sin(x)+.35*np.sin(2*x)*np.exp(-t*9)+.15*np.sin(3*x)*np.exp(-t*14))*np.exp(-t*7)*np.minimum(1, t/.003)
def band(d, lo, hi):  # noise through a moving band
    n = int(d*SR); x = rng.standard_normal(n); y = np.zeros(n); a = b = 0.; k = np.linspace(0, 1, n); g = 1-np.exp(-2*np.pi*lo*(hi/lo)**k/SR); h = 1-np.exp(-2*np.pi*lo*.45*(hi/lo)**k/SR)
    for i in range(n): a += g[i]*(x[i]-a); b += h[i]*(a-b); y[i] = a-b
    return y
def pad(ch, d, bright):
    t = tt(d+1.2); e = np.minimum(1, t/.5)*np.minimum(1, np.maximum(0, (d+1.2-t)/1.2)); s = 0
    for i, m in enumerate(ch):
        for det in (-.004, .004):
            x = 2*np.pi*f(m-12 if i == 0 else m)*(1+det)*t; s = s+(np.sin(x)+bright*(np.sin(3*x)/9+np.sin(2*x)/5))*(.5 if i == 0 else .22)
    return s*e
def kick():
    t = tt(.32); return np.sin(2*np.pi*(48*t+ (150-48)/28*(1-np.exp(-28*t))))*np.exp(-t*11)
def boom():
    t = tt(1.1); return np.sin(2*np.pi*(38*t+(120-38)/14*(1-np.exp(-14*t))))*np.exp(-t*3.6)
DAY = [[48,55,64,71],[45,52,60,67],[41,48,57,64],[43,50,59,69]]; NIGHT = [[45,52,60,64],[41,48,57,60],[38,45,53,60],[40,47,55,62]]
dark = lambda t: bool(c["night"]) and c["night"][0] <= t < c["night"][1]
b = c["beat"]; bar = b*(8 if b < .45 else 4); i = 0; t = 0.
while t < c["n"]:
    ch = (NIGHT if dark(t+.3) else DAY)[i % 4]; d = min(bar, c["n"]-t); add(pad(ch, d, .9 if not dark(t) else .4), t, .085)
    for k in range(int(round(d/(b/ (1 if b < .45 else 2))))):
        q = t+k*b/(1 if b < .45 else 2); s = ch[[1,2,3,2,1,3,2,3][k % 8]]+12
        if c["drive"][0] <= q < c["drive"][1]: add(pluck(s), q, .13, (-.5,.5)[k % 2]); add(pluck(s), q+b*.75, .045, (.7,-.7)[k % 2])
        elif k % 2 == 0: add(bell(s+12), q, .035, (-.4,.4)[k//2 % 2])
    i += 1; t += bar
step = b*2 if b < .45 else b; q = c["drive"][0]; k = 0; hat = band(.05, 9000, 12000)
while q < c["drive"][1]-.05:
    add(kick(), q, .42); add(hat*np.linspace(1,0,len(hat))**2, q+step/2, .16, .3); k += 1; q += step
for t, d in c["whoosh"]: w = band(d, 350, 4200); e = np.sin(np.pi*np.linspace(0,1,len(w))**1.6)**1.5; add(w*e, t, .2*min(1, .5+d*.4))
for t in c["hits"]: add(boom(), t, .42); add(bell(72 if not dark(t) else 69), t, .09)
for k, t in enumerate(c["sparkle"]):
    for j, m in enumerate((76,81,84,88)): add(bell(m+(12 if k % 2 else 0), 1.6), t+j*.07, .035, (-.6,.6)[j % 2])
sea = band(c["n"]+3, 420, 420); add(sea*(.6+.4*np.sin(2*np.pi*.11*tt(c["n"]+3)[:len(sea)])), 0, .16)
# a small hall
n = int(1.5*SR); ir = rng.standard_normal((2, n))*(1-np.arange(n)/n)**3; ir /= np.sqrt((ir**2).sum(1, keepdims=True)); m = 2**int(np.ceil(np.log2(N+n)))
wet = lambda x, h: np.fft.irfft(np.fft.rfft(x, m)*np.fft.rfft(h, m), m)[:N]
L, R = L+.22*wet(L, ir[0]), R+.22*wet(R, ir[1])
# the tail goes back to the start, so the reel plays round without a seam
e = int(c["n"]*SR); x = np.stack([L[:e], R[:e]]); tail = np.stack([L[e:], R[e:]]); x[:, :tail.shape[1]] += tail*.7
x = np.tanh(x/np.abs(x).max()*1.9); x *= .89/np.abs(x).max()
with wave.open(out, "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x.T*32767).astype("<i2").tobytes())
