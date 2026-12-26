import re,os
from playwright.sync_api import sync_playwright
P='/home/claude/canvas/project/';O='/home/claude/piezas/'
F='/home/claude/reel/f/'
css=''.join("@font-face{font-family:Manrope;font-weight:%d;src:url(file://%smanrope-latin-%d-normal.woff2)}"%(w,F,w) for w in(500,600,700))
css+="@font-face{font-family:Newsreader;font-weight:200 800;src:url(file://%snewsreader-latin-standard-normal.woff2)}@font-face{font-family:Newsreader;font-style:italic;font-weight:200 800;src:url(file://%snewsreader-latin-standard-italic.woff2)}body{margin:0}"%(F,F)
m={"ReelPortada":"3_reel_portada"}


with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1080,'height':1920})
    for k,v in m.items():
        s=open(P+k+'.dc.html').read();s=s[s.index('</helmet>')+9:s.index('</x-dc>')]
        open('/tmp/x.html','w').write('<!doctype html><meta charset=utf-8><style>'+css+'</style>'+s)
        g.goto('file:///tmp/x.html');g.evaluate('document.fonts.ready');g.wait_for_timeout(150)
        os.makedirs(os.path.dirname(O+v),exist_ok=True);g.screenshot(path=O+v+'.png')
