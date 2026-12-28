"""Carrusel "¿Cuánto quieres ganar?" + imagen para Facebook + portada del Reel del CV. Uso: python3 sueldo.py  (exporta JPG a ../2027-01/)"""
import os
from playwright.sync_api import sync_playwright
A=os.path.dirname(os.path.abspath(__file__));F='file://'+A+'/fuentes/';O=os.path.join(A,'..','2027-01');os.makedirs(O,exist_ok=True)
css=''.join("@font-face{font-family:Manrope;font-weight:%d;src:url(%smanrope-latin-%d-normal.woff2)}"%(w,F,w) for w in(500,600,700))
css+="@font-face{font-family:Newsreader;font-weight:200 800;src:url(%snewsreader-latin-standard-normal.woff2)}@font-face{font-family:Newsreader;font-style:italic;font-weight:200 800;src:url(%snewsreader-latin-standard-italic.woff2)}"%(F,F)
css+="""*{box-sizing:border-box;margin:0}
.c{width:1080px;height:1350px;padding:84px 84px 76px;background:#F4F6F8;color:#0B1F33;font-family:Manrope;font-weight:500;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden}
.dk{background:#0B1F33;color:#fff}.r{height:1920px;display:block;padding:420px 100px 0 90px}
h1{font-family:Newsreader;font-weight:500;line-height:1.02;letter-spacing:-2.5px}
.n{font-family:Newsreader;font-weight:500}em{color:#17705A}.g{color:#17705A}.mi{color:#7FD1B9}.sl{color:#43566B}.lt{color:#D5DEE7}
.top{display:flex;justify-content:space-between;align-items:center;font-size:30px;font-weight:700}.top i{font:700 26px Poppins;letter-spacing:7px}
.it{border-bottom:2px solid #CBD4DD;padding:34px 0}.it:last-child{border:0;padding-bottom:0}
p{line-height:1.4}b{font-weight:700}"""
top=lambda s,c='g':f'<div class="top"><span class="{c}">{s}</span><i>WORKBOX</i></div>'
S={}
S['sueldo-1']=('',top('Trabajo en México')+
 '<h1 style="font-size:148px"><em>“¿Cuánto quieres ganar?”</em> se contesta con un rango</h1>'
 '<p class="sl" style="font-size:42px">Qué preparar antes de la entrevista y cómo decirlo sin titubear.</p>')
def q(t,d):return f'<div class="it"><div class="n" style="font-style:italic;font-size:74px;line-height:1.1;letter-spacing:-1.5px">{t}</div><p class="sl" style="margin-top:16px;font-size:40px">{d}</p></div>'
S['sueldo-2']=('','<h1 style="font-size:104px">Tres respuestas que te quitan fuerza</h1><div>'
 +q('“Lo que ustedes paguen.”','No das ningún punto de partida.')
 +q('“Hoy gano 30 y quiero más.”','Hablas de tu sueldo actual, no del puesto.')
 +q('“Como 40… o 35, no sé.”','Bajaste antes de que te lo pidieran.')
 +'</div><p class="sl" style="font-size:30px">Ejemplos ficticios, en miles de pesos al mes.</p>')
def st(k,t):return f'<div class="it"><div class="n g" style="font-size:80px;line-height:1">{k}</div><p style="margin-top:14px;font-size:42px;line-height:1.35;font-weight:600">{t}</p></div>'
S['sueldo-3']=('','<h1 style="font-size:112px">Antes de ir, define tres cosas</h1><div>'
 +st('Tu mínimo','Menos que eso, no aceptas. Es solo para ti: no lo digas.')
 +st('Tu rango','Lo que vas a decir. Empieza arriba de tu mínimo.')
 +st('Tu razón','Lo que pagan vacantes parecidas y lo que pide esta.')+'</div>')
def a(k,t):return f'<div><div class="mi" style="font-size:32px;font-weight:700;margin-bottom:10px">{k}</div><div class="n" style="font-size:64px;line-height:1.12;letter-spacing:-1px">{t}</div></div>'
S['sueldo-4']=('dk','<div style="font-size:44px;font-weight:700">Así suena una buena respuesta</div><div style="display:flex;flex-direction:column;gap:52px">'
 +a('Rango','“Busco entre 38 y 43 mil pesos mensuales brutos.')
 +a('Razón','Es lo que vi en vacantes parecidas, y esta incluye coordinar a un equipo.')
 +a('Pregunta','¿Está dentro de lo que tienen contemplado?”')
 +'</div><p class="lt" style="font-size:32px">Ejemplo ficticio. Cambia las cifras por las de tu puesto y tu ciudad.</p>')
def m(k,t):return f'<div style="flex:1;border-top:5px solid #17705A;padding-top:20px"><div class="n g" style="font-size:112px;line-height:1">{k}</div><p style="margin-top:12px;font-size:34px;line-height:1.3;font-weight:600">{t}</p></div>'
law='Información general, no asesoría legal. Fuente: Ley Federal del Trabajo, artículos 76, 80 y 87. Cámara de Diputados, última reforma DOF 14 de mayo de 2026.'
S['sueldo-5']=('','<h1 style="font-size:104px">Pregunta qué más incluye</h1>'
 '<div style="display:flex;flex-direction:column;gap:30px;font-size:42px;line-height:1.35"><p><b>¿Es bruto o neto?</b> <span class="sl">Neto es lo que te depositan, ya con los descuentos.</span></p><p><b>¿Qué dan arriba de la ley?</b> <span class="sl">Esto es lo mínimo:</span></p></div>'
 '<div style="display:flex;gap:28px">'+m('15','días de aguinaldo al año')+m('12','días de vacaciones al cumplir un año')+m('25 %','de prima vacacional')+'</div>'
 f'<p class="sl" style="font-size:28px">{law}</p>')
S['sueldo-6']=('','<div></div><h1 style="font-size:150px">Un rango,<br>una razón<br><em style="font-style:normal">y una pregunta</em></h1>'
 '<p style="font-size:46px;line-height:1.35;font-weight:600">Guárdalo y practica tu respuesta en voz alta antes de la entrevista.</p>'+top('@workbox.lat'))
def st2(k,t):return st(k,t).replace('font-size:80px','font-size:68px').replace('font-size:42px','font-size:38px').replace('class="it"','class="it" style="padding-top:28px;padding-bottom:28px"')
S['sueldo-facebook']=('',top('Trabajo en México')+
 '<h1 style="font-size:94px">Si te preguntan <em>“¿cuánto quieres ganar?”</em></h1>'
 '<div>'+st2('Da un rango','“Entre 38 y 43 mil pesos mensuales brutos.”')+st2('Da una razón','“Es lo que vi en vacantes parecidas.”')+st2('Haz una pregunta','“¿Está dentro de lo que tienen contemplado?”')+'</div>'
 '<p class="sl" style="font-size:30px">Ejemplo ficticio. Usa las cifras de tu puesto y tu ciudad.</p>')
S['cv-residente-portada']=('r','<div class="top" style="font-size:36px"><span class="g">Tu CV en 10 segundos</span><i style="font-size:30px;letter-spacing:8px">WORKBOX</i></div>'
 '<h1 style="margin-top:130px;font-size:164px;letter-spacing:-4px;line-height:.98">¿Qué le falta <span style="display:block;margin-top:60px" class="g">a este CV de residente de obra?</span></h1>')
if __name__=='__main__':
    with sync_playwright() as p:
        g=p.chromium.launch().new_page(viewport={'width':1080,'height':1350})
        for k,(c,h) in S.items():
            H=1920 if c=='r' else 1350;g.set_viewport_size({'width':1080,'height':H})
            open('/tmp/x.html','w').write(f'<!doctype html><html lang=es-MX><meta charset=utf-8><style>{css}</style><div class="c {c}">{h}</div>')
            g.goto('file:///tmp/x.html');g.evaluate('document.fonts.ready.then(()=>0)');g.wait_for_timeout(150)
            print(k,g.evaluate('[document.querySelector(".c").scrollHeight,document.querySelector(".c").scrollWidth]'))
            g.screenshot(path=f'{O}/redes-{k}.jpg',type='jpeg',quality=93)
