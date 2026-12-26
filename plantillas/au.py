import numpy as np,wave
sr=44100;D=20;o=np.zeros(sr*D+sr*2)
def add(t,f,d,a,k=6,h=.3):
    n=int(d*sr);x=np.arange(n)/sr;s=(np.sin(2*np.pi*f*x)+h*np.sin(4*np.pi*f*x)*np.exp(-8*x))*np.exp(-k*x)*np.minimum(1,x/.004)*a
    i=int(t*sr);o[i:i+n]+=s[:len(o)-i]
b=60/100;ch=[[220,261.6,329.6,392],[174.6,220,261.6,329.6],[261.6,329.6,392,493.9],[196,246.9,293.7,392]]
t=0;n=0
while t<D-1.5:
    c=ch[(n//16)%4]
    if n%2==0 or n%8==3: add(t,c[(n*3)%4]*2,1.0,.10)
    if n%8==0: add(t,c[0]/2,2.2,.20,1.8,.15)
    if n%4==0 and t>3.2:
        m=int(.22*sr);x=np.arange(m)/sr;i=int(t*sr);o[i:i+m]+=.24*np.sin(2*np.pi*(48*x+4*(1-np.exp(-x*30))))*np.exp(-x*16)
    t+=b/2;n+=1
for s in (3.2,6.2,11.2,16.4): add(s,1046,.5,.09,9,.1);add(s+.07,1568,.5,.07,9,.1)
o=o[:sr*D];o*=np.minimum(1,(D-np.arange(len(o))/sr)/1.2);o=o/abs(o).max()*.7
w=wave.open('a.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((o*32767).astype('<i2').tobytes())
