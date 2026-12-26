import re
P='/home/claude/canvas/project/'
base=open(P+'Jornada2.dc.html').read()
head=base[:base.index('<div style="width: 1080px')]
tail=base[base.index('</x-dc>'):]
def w(name,title,inner,bg='#F4F6F8',fg='#0B1F33'):
    h=re.sub(r'<title>.*?</title>','<title>%s</title>'%title,head)
    r=f'<div style="width: 1080px; height: 1350px; box-sizing: border-box; padding: 84px 84px 76px; background: {bg}; color: {fg}; font-family: Manrope, sans-serif; display: flex; flex-direction: column; justify-content: space-between; overflow: hidden">\n'
    open(P+name+'.dc.html','w').write(h+r+inner.strip()+'\n</div>\n'+tail)
def h1(t,s=88,c=''):
    return f'<h1 style="margin: 0; font-family: Newsreader, serif; font-weight: 500; font-size: {s}px; line-height: 1.02; letter-spacing: -2px{c}">{t}</h1>'
def p(t,s=40,c='#43566B',x=''):
    return f'<p style="margin: 0; font-size: {s}px; line-height: 1.4; font-weight: 500; color: {c}{x}">{t}</p>'
def brand(l,lc='#17705A',bc='#0B1F33'):
    return f'<div style="display: flex; justify-content: space-between; align-items: center"><div style="font-size: 30px; font-weight: 700; color: {lc}">{l}</div><div style="font-family: Poppins, sans-serif; font-size: 26px; font-weight: 700; letter-spacing: 7px; color: {bc}">WORKBOX</div></div>'
w('Jornada3','Tu sueldo no puede bajar por esto',
 '<div style="display: flex; align-items: flex-end; gap: 40px; padding-top: 70px"><div style="font-family: Newsreader, serif; font-weight: 500; font-size: 420px; line-height: 0.8; letter-spacing: -18px; color: #7FD1B9">$0</div><div style="font-size: 50px; line-height: 1.2; font-weight: 700; color: #7FD1B9">menos en<br>tu sueldo</div></div>'
 +'<div style="display: flex; flex-direction: column; gap: 40px">'+h1('Tu sueldo no puede bajar por este cambio',104,'; color: #FFFFFF')
 +p('La reforma lo dice expresamente: reducir la jornada no implica disminuir sueldos, salarios ni prestaciones.',42,'#D5DEE7')+'</div>','#0B1F33','#FFFFFF')
days=['L','M','M','J','V','S']
def row(lbl,last,lc,hl):
    c=''
    for i,d in enumerate(days):
        s=(i==5)
        hgt=last*26 if s else 208
        bg=hl if s else '#CBD4DD'; fg='#FFFFFF' if s else '#0B1F33'
        c+=f'<div style="display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 12px"><div style="width: 100%; height: {hgt}px; border-radius: 10px; background: {bg}; color: {fg}; display: flex; align-items: center; justify-content: center; font-size: 42px; font-weight: 700">{last if s else 8}</div><div style="font-size: 30px; font-weight: 600; color: #43566B">{d}</div></div>'
    return f'<div><div style="font-size: 38px; font-weight: 700; color: {lc}; margin-bottom: 18px">{lbl}</div><div style="display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 14px">{c}</div></div>'
w('Jornada4','Si trabajas de lunes a sábado',
 h1('¿Trabajas ocho horas de lunes a sábado?',84)
 +'<div style="display: flex; flex-direction: column; gap: 34px">'+row('Hoy: 48 horas',8,'#43566B','#0B1F33')+row('Un ejemplo para 2027: 46 horas',6,'#17705A','#17705A')+'</div>'
 +p('El reparto se acuerda entre la empresa y tú. Si ya trabajas 46 horas o menos, en 2027 no cambia nada.',36))
def item(n,t,d,last=False):
    b='' if last else 'border-bottom: 2px solid #CBD4DD; '
    return f'<div style="{b}padding: 34px 0; display: flex; gap: 40px; align-items: baseline"><div style="flex: none; width: 230px; font-family: Newsreader, serif; font-weight: 500; font-size: 92px; line-height: 1; color: #17705A">{n}</div><div><div style="font-size: 44px; line-height: 1.25; font-weight: 700">{t}</div><div style="margin-top: 10px; font-size: 36px; line-height: 1.4; font-weight: 500; color: #43566B">{d}</div></div></div>'
w('Jornada5','Si te quedas más tiempo, cuenta',
 h1('Si te quedas más tiempo, se paga aparte',92)
 +'<div>'+item('9 h','Al doble','Máximo de horas extra por semana con pago doble en 2027.')+item('+4 h','Al triple','Si se rebasan esas nueve, hasta cuatro horas más a la semana.',True)+'</div>'
 +p('Anota tus horas de entrada y salida. Te sirve para revisar tu recibo.',38))
w('Jornada6','Pregunta esto en enero',
 h1('Pregunta esto<br>en enero',116,'; color: #FFFFFF')
 +'<ol style="margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 40px; font-size: 50px; line-height: 1.25; font-weight: 600; color: #FFFFFF"><li>¿Cómo queda mi horario?</li><li>¿Qué día se recortan las dos horas?</li><li>¿Cómo se registran mis horas extra?</li></ol>'
 +'<div style="display: flex; flex-direction: column; gap: 40px"><div style="font-size: 44px; line-height: 1.3; font-weight: 700; color: #7FD1B9">Mándaselo a quien trabaja los sábados.</div>'
 +p('Información general, no asesoría legal. Fuente: decreto de reforma a la Ley Federal del Trabajo, DOF, 1 de mayo de 2026.',28,'#D5DEE7')+brand('@workbox.lat','#D5DEE7','#FFFFFF')+'</div>','#0B1F33','#FFFFFF')
w('Hablame1','Háblame de ti no pregunta por tu vida',
 brand('Traducción de RH')
 +h1('<em style="font-style: italic; color: #17705A">“Háblame de ti”</em> no es una pregunta sobre tu vida',134)
 +p('Lo que quiere saber quien te entrevista, y cómo contestarlo en un minuto.',42))
w('Hablame2','Lo que se oye en la entrevista',
 '<div style="font-size: 38px; font-weight: 700; color: #43566B">Una respuesta común</div>'
 +'<h1 style="margin: 0; font-family: Newsreader, serif; font-style: italic; font-weight: 500; font-size: 82px; line-height: 1.1; letter-spacing: -1.5px">“Tengo 34 años, soy muy responsable, me gusta trabajar en equipo y busco crecer.”</h1>'
 +'<div style="border-top: 3px solid #0B1F33; padding-top: 40px; display: flex; flex-direction: column; gap: 18px"><div style="font-size: 38px; font-weight: 700; color: #17705A">Lo que se entiende</div><div style="font-size: 50px; line-height: 1.3; font-weight: 600">Todavía no sé qué haces, a qué nivel ni por qué quieres este puesto.</div></div>')
def step(k,t,last=False):
    b='' if last else 'border-bottom: 2px solid #CBD4DD; '
    return f'<div style="{b}padding: 40px 0"><div style="font-family: Newsreader, serif; font-weight: 500; font-size: 76px; line-height: 1; color: #17705A">{k}</div><div style="margin-top: 16px; font-size: 42px; line-height: 1.35; font-weight: 600">{t}</div></div>'
w('Hablame3','Contéstala en tres partes',
 h1('Contéstala<br>en tres partes',112)
 +'<div>'+step('Hoy','Qué haces, desde cuándo y a qué nivel.')+step('Prueba','Un resultado concreto que puedas explicar.')+step('Sigue','Qué buscas y por qué te interesa esta vacante.',True)+'</div>')
def q(k,t): return f'<div style="display: flex; flex-direction: column; gap: 10px"><div style="font-size: 32px; font-weight: 700; color: #7FD1B9">{k}</div><div style="font-family: Newsreader, serif; font-weight: 500; font-size: 62px; line-height: 1.12; letter-spacing: -1px; color: #FFFFFF">{t}</div></div>'
w('Hablame4','Así suena bien',
 '<h1 style="margin: 0; font-size: 44px; font-weight: 700; color: #FFFFFF">Así suena una buena respuesta</h1>'
 +'<div style="display: flex; flex-direction: column; gap: 52px">'+q('Hoy','“Coordino obra residencial desde hace seis años.')+q('Prueba','En mi último proyecto llevé a ocho contratistas y entregamos en la fecha acordada.')+q('Sigue','Busco mi primera gerencia, y esta vacante tiene justo ese alcance.”')+'</div>'
 +p('Ejemplo ficticio. Cámbialo por datos tuyos que puedas comprobar.',32,'#D5DEE7'),'#0B1F33','#FFFFFF')
def no(t,d,last=False):
    b='' if last else 'border-bottom: 2px solid #CBD4DD; '
    return f'<div style="{b}padding: 36px 0"><div style="font-size: 52px; line-height: 1.2; font-weight: 700; text-decoration: line-through; text-decoration-color: #17705A; text-decoration-thickness: 5px">{t}</div><div style="margin-top: 14px; font-size: 38px; line-height: 1.4; font-weight: 500; color: #43566B">{d}</div></div>'
w('Hablame5','Lo que puedes quitar',
 h1('Lo que<br>puedes quitar',112)
 +'<div>'+no('Edad, estado civil, hijos','No dicen si puedes con el puesto.')+no('Tu CV completo, en orden','Ya lo tienen. Elige lo que importa para esta vacante.')+no('“Soy muy responsable”','Mejor cuenta algo que lo demuestre.',True)+'</div>')
w('Hablame6','Ensáyala en un minuto',
 '<div style="font-family: Newsreader, serif; font-weight: 500; font-size: 400px; padding-top: 70px; line-height: 0.8; letter-spacing: -18px; color: #17705A">60 s</div>'
 +'<div style="display: flex; flex-direction: column; gap: 36px">'+h1('Ensáyala en voz alta, con cronómetro',96)+'<div style="font-size: 44px; line-height: 1.35; font-weight: 600">Guárdala para tu próxima entrevista. Cada domingo traducimos otra frase de RH.</div></div>'
 +brand('@workbox.lat'))
def fr(y,hh,on=False):
    c='#17705A' if on else '#0B1F33'
    return f'<div style="flex: 1; display: flex; flex-direction: column; gap: 10px; border-top: 5px solid {"#17705A" if on else "#CBD4DD"}; padding-top: 20px"><div style="font-size: 32px; font-weight: 700; color: #43566B">{y}</div><div style="font-family: Newsreader, serif; font-weight: 500; font-size: 104px; line-height: 1; color: {c}">{hh}</div></div>'
w('FacebookJornada','Jornada de 46 horas desde el 1 de enero',
 brand('Trabajo en México')
 +h1('Desde el 1 de enero, la semana laboral máxima es de <em style="font-style: normal; color: #17705A">46 horas</em>',112)
 +'<div style="display: flex; gap: 20px">'+fr('2026','48')+fr('2027','46',True)+fr('2028','44')+fr('2029','42')+fr('2030','40')+'</div>'
 +'<div style="display: flex; flex-direction: column; gap: 26px"><div style="font-size: 48px; line-height: 1.3; font-weight: 700">Tu sueldo no puede bajar por este cambio.</div>'+p('Información general, no asesoría legal. Fuente: decreto de reforma a la Ley Federal del Trabajo, DOF, 1 de mayo de 2026.',28)+'</div>')
