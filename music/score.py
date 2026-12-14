"""环岛跳跳 / Skip Around the Bay. Original 48-bar loop. Run with numpy, scipy and ffmpeg."""
import numpy as np
from scipy import signal
from pathlib import Path
import subprocess

sr=44100
beat=60/144
N=round(48*4*beat*sr)
rng=np.random.default_rng(248)
mix=np.zeros((N+sr*4,2))
pi=np.pi
freq=lambda k:440*2**((k-69)/12)
def times(d): return np.arange(round(sr*d))/sr
def noise(t,band):
    h=signal.butter(2,band,'bandpass',fs=sr,output='sos')
    y=signal.sosfilt(h,rng.normal(size=len(t)))
    return y/(y.std()+.00001)

def put(b,y,level=1,pan=0):
    # A light swing on eighths, and tiny human timing and dynamics changes
    start=round(((b+.049*(np.sin(pi*b)**2))*beat+rng.uniform(0,.004))*sr)
    y=y*level*rng.uniform(.94,1.03)
    mix[start:start+len(y)]+=y[:,None]*np.sqrt([1-pan,1+pan])

def note(b,key,d,voice,vol,pan=0):
    d*=beat
    t=times(d+.14)
    f=freq(key)
    p=2*pi*f*t
    if voice=='piper':
        p+=2*pi*f*(-.0017*(1-np.exp(-t*88))+.00023*np.sin(t*34)*np.minimum(1,5*t))
        y=(np.sin(p)+.135*np.sin(2*p+.4)+.044*np.sin(3*p)+.027*noise(t,[1400,4400]))*(1-.3*t)
        y*=1-np.exp(-t*140)
    elif voice=='bass':
        p+=.26*(1-np.exp(-80*t))
        y=(np.sin(p)+.42*np.sin(2*p)+.20*np.sin(3*p)+.10*np.sin(4*p))*np.exp(-3.4*t)*(1-np.exp(-t*300))
    elif voice=='wood':
        y=(np.sin(p)*np.exp(-7*t)+.31*np.sin(3.97*p)*np.exp(-30*t)+.15*np.sin(6.2*p)*np.exp(-45*t))
    else:
        # picked strings, short damping, bright pick transient
        y=sum((np.sin(h*p*1.0016+.23*h)+np.sin(h*p*.9985))*.5*a*np.exp(-(3.8+2.3*h)*t)
              for h,a in enumerate([0,1,.6,.27,.11,.19,.08,.04,.05]))
        y+=.21*noise(t,[1400,5500])*np.exp(-95*t)
        y*=np.minimum(t*700,1)
    y*=np.exp(-np.maximum(0,t-d)*43)
    put(b,y,vol,pan)
    if voice in ('wood','piper') or d>.19 and voice=='pick':
        put(b+.75,y,vol*.135,-.6)
        put(b+1.5,y,vol*.066,.65)

def kick(b,v=1):
    t=times(.34)
    put(b,(np.sin(2*pi*(58*t+2.9*(1-np.exp(-37*t))))*np.exp(-14*t)+.14*noise(t,[1300,3300])*np.exp(-240*t))*.74,v)
def clap(b,v=1):
    t=times(.22)
    for j in range(3): put(b+j*.024,noise(t,[940,5900])*np.exp(-t*(23 if j==2 else 105)),.105*v,(j-1)*.48)
    put(b,np.sin(2*pi*(186*t+.63*(1-np.exp(-58*t))))*np.exp(-26*t),.31*v)
def shake(b,v=.05,d=35):
    t=times(.26)
    put(b,noise(t,[6300,14600])*np.minimum(1,t*800)*np.exp(-t*d),v,.39 if b%1 else -.29)

# Chord roots, close four-string voicings
chords={'D':(38,[62,66,69,74]),'A':(33,[61,64,69,73]),'G':(31,[59,62,67,71]),'b':(35,[59,62,66,71]),'e':(40,[59,64,67,71]),'f':(42,[61,66,69,73])}
changes=['DDGADbGA','DDGADGAD','bGDAbeGA','DDGADGAD','GGDDeGAA','DDGADGAD']
# Eighth-note grid. 0 extends the previous note, -1 leaves space.
hook=[
 [74,78,81,0,-1,81,83,81], [78,0,76,74,-1,69,74,78],
 [79,0,79,78,79,83,0,79], [81,0,76,0,-1,73,76,81],
 [74,78,81,0,-1,81,83,86], [83,0,81,78,0,74,76,78],
 [79,0,83,79,78,0,76,0], [73,76,0,69,-1,69,71,73]]
answer=hook[:5]+[[83,0,79,0,78,79,83,0],[81,0,76,73,74,76,0,73],[74,0,0,-1,-1,69,71,73]]
bridge=[
 [71,74,78,0,83,0,81,78],[79,0,-1,74,79,0,78,76],
 [74,0,81,0,78,74,0,69],[73,0,76,0,-1,81,80,81],
 [83,0,78,0,74,78,0,74],[76,79,83,0,0,79,76,0],
 [79,0,83,79,86,0,83,79],[81,0,0,-1,76,0,73,0]]
breakdown=[
 [79,0,-1,74,71,74,0,-1],[71,74,79,0,83,0,79,0],
 [78,0,-1,74,69,74,0,-1],[69,74,78,0,81,0,78,0],
 [76,0,79,0,83,79,0,76],[74,79,0,83,86,0,83,0],
 [81,0,0,-1,73,76,0,81],[76,0,73,0,-1,69,71,73]]
for bar,ch in enumerate(''.join(changes)):
    part,m=divmod(bar,8)
    b=bar*4
    root,strings=chords[ch]
    soft=part==4 and m<4
    fill=m==7
    for j in (0,2):
        kick(b+j,.68 if soft else 1)
        if not soft or j==2: clap(b+j+1,.82 if part<3 else .99)
        note(b+j,root if not j else root+7,.72,'bass',.435)
        if not soft:note(b+j+1.5,root+12,.33,'bass',.24)
    if m%2 and not soft:kick(b+3.5,.67)
    for j in range(8):
        shake(b+j*.5,(.033 if j%2==0 else .068)*(.64 if soft else 1),19 if j==7 else 47)
        if j%2 or (j==0 and m%2==0):
            for h,k in enumerate(strings[::(-1 if j==5 else 1)]):
                note(b+j*.5+h*.015,k,.22 if j%2 else .52,'pick',.085 if j%2 else .063,-.46)
        if part in [1,2,5] and j in [0,2,3,5,6]:
            note(b+j*.5,strings[[0,1,2,1,3,2,1,0][j]],.44,'pick',.094,.55)
    if fill:
        for j in range(4):clap(b+3+j*.25,.34+.13*j)
    if m==0:shake(b,.10,7)
    line=[hook,answer,bridge,answer,breakdown,answer][part][m]
    for j,k in enumerate(line):
        if k<=0:continue
        l=1
        while j+l<len(line) and line[j+l]==0:l+=1
        t=b+j*.5
        whistle=part in [0,3,5] or part==2 and m>=4 or part==4 and m>=6
        if whistle:note(t,k,.48*l-.105,'piper',.206 if k<81 else .174,.065)
        else:note(t,k,.49*l,'wood',.29,.14)
        if part in [1,5] or j in (0,4) or not whistle:
            note(t,k-12,.52*l,'pick' if part!=5 else 'wood',.16,-.11)

mix[:len(mix)-N]+=mix[N:]
mix=mix[:N]
# Short stereo room, wrapped across the loop seam
for i in range(2):
    t=times(.72)
    ir=noise(t,[300,5000])*np.exp(-8*t)*(t>.027)
    mix[:,i]+=np.fft.irfft(np.fft.rfft(mix[:,i])*np.fft.rfft(ir,N))*.0036
mix=np.tanh(mix*1.13)*.935
print('Duration',N/sr,' RMS',np.sqrt(np.mean(mix**2)))
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-codec:a','libmp3lame','-b:a','160k','-metadata','title=环岛跳跳','-metadata','artist=Island Rally',str(Path(__file__).with_name('bay.mp3'))],input=mix.astype('<f4').tobytes(),check=True)
