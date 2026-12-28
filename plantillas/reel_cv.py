"""Reel "Tu CV en 10 segundos" (12 s, 1080x1920). Uso: python3 reel_cv.py still|all CARPETA_TEMPORAL salida.mp4"""
import sys,os,subprocess,wave,numpy as np
from multiprocessing import Process
from playwright.sync_api import sync_playwright
A=os.path.dirname(os.path.abspath(__file__));W=sys.argv[2];os.makedirs(W+'/fr',exist_ok=True)
D=12;N=D*30;CUTS=(2,4.05,5.95,7.6,10)
def go(fr):
    with sync_playwright() as p:
        g=p.chromium.launch().new_page(viewport={'width':1080,'height':1920});g.goto('file://'+A+'/reel_cv.html')
        g.evaluate('(async()=>{await Promise.all([...document.fonts].map(f=>f.load().catch(()=>0)))})()')
        for i in fr:
            g.evaluate('seek(%f)'%(i/30));g.screenshot(path=f'{W}/fr/{i:04d}.jpg',type='jpeg',quality=94)
def music():
    sr=44100;o=np.zeros(sr*(D+3))
    def add(t,f,d,a,k=6,h=.3):
        x=np.arange(int(d*sr))/sr;s=(np.sin(2*np.pi*f*x)+h*np.sin(4*np.pi*f*x)*np.exp(-8*x))*np.exp(-k*x)*np.minimum(1,x/.004)*a
        i=int(t*sr);o[i:i+len(s)]+=s
    ch=[[196,246.9,293.7,370],[164.8,196,246.9,293.7],[261.6,329.6,392,493.9],[146.8,220,293.7,370]];b=60/108;t=0;n=0
    while t<D-1:
        c=ch[(n//8)%4]
        if n%2==0 or n%8==5: add(t,c[(n*3+n//8)%4]*2,.9,.10)
        if n%8==0: add(t,c[0]/2,2,.2,1.9,.15)
        if n%4==0 and t>1.9:
            x=np.arange(int(.22*sr))/sr;i=int(t*sr);o[i:i+len(x)]+=.24*np.sin(2*np.pi*(48*x+4*(1-np.exp(-x*30))))*np.exp(-x*16)
        t+=b/2;n+=1
    for s in CUTS: add(s,1174.7,.5,.08,9,.1);add(s+.07,1480,.5,.06,9,.1)
    o=o[:sr*D];o*=np.minimum(1,(D-np.arange(len(o))/sr)/1.1);o=o/abs(o).max()*.7
    w=wave.open(W+'/a.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((o*32767).astype('<i2').tobytes())
if sys.argv[1]=='still': go([0,45,66,100,150,210,285,350])
else:
    ps=[Process(target=go,args=(range(k,N,4),)) for k in range(4)];[x.start() for x in ps];[x.join() for x in ps];music()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','30','-i',W+'/fr/%04d.jpg','-i',W+'/a.wav','-vf','scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-crf','17','-c:a','aac','-b:a','160k','-ar','48000','-movflags','+faststart','-t',str(D),sys.argv[3]],check=True)
