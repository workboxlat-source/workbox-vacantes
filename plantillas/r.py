import sys,os
from playwright.sync_api import sync_playwright
from multiprocessing import Process
os.makedirs('fr',exist_ok=True)
def go(fr):
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':1080,'height':1920});g.goto('file:///home/claude/reel/reel.html');g.evaluate('document.fonts.ready.then(async()=>{await Promise.all([...document.fonts].map(f=>f.load().catch(()=>0)))})')
        for i in fr:
            g.evaluate('seek(%f)'%(i/30));g.screenshot(path=f'fr/{i:04d}.jpg',type='jpeg',quality=94)
if sys.argv[1]=='still':
    go([75,175,325,475,625,720])
else:
    n=600;ps=[Process(target=go,args=(range(k,n,2),)) for k in (0,1)]
    [x.start() for x in ps];[x.join() for x in ps]
