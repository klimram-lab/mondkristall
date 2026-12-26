import os
os.makedirs('site',exist_ok=True)
# Fügt die Bereiche zu einer einzigen HTML-Datei zusammen
r=lambda p:open(p,encoding='utf-8').read()
js='const DATA='+r('src/data.json')+';\n'+''.join(r('src/'+f) for f in ('geo.js','names.js','world.js','shader.js','extras.js','audio.js','app.js','flight.js','moon.js','pick.js','chain.js','shut.js','paint.js','fx.js','mod.js','ui.js'))
lic=r('LICENSE').strip()
page=r('src/ui.html').replace('/*LICENSE*/','\n'.join('<p>'+p+'</p>' for p in lic.split('\n\n'))).replace('/*SCRIPT*/',js)
open('site/index.html','w',encoding='utf-8').write(page)
# Quelltext zum Kopieren in der App: Lizenz, Seite und Hall-Modul in einer Textdatei
note='Die MIT-Lizenz gilt fuer den Programmcode. Ausgenommen: Koerperdaten (const DATA, nach George W. Hart, nur nichtkommerziell) und Tonaufnahmen (siehe "Ueber diese App").'
open('site/quelltext.txt','w',encoding='utf-8').write(lic+'\n\n'+note+'\n\n===== index.html =====\n'+page+'\n\n===== reverb-worklet.js =====\n'+r('src/reverb-worklet.js'))

import shutil; shutil.copy('src/reverb-worklet.js','site/reverb-worklet.js')

# ── Fassung für GitHub Pages (Ordner pages/): installierbar, offline, eigenes Symbol ──
import os,re,hashlib
# Im GitHub-Projekt liegt die fertige App im Hauptordner, sonst in pages/
P='.' if os.path.isdir('snd') else 'pages'
REPO='https://github.com/klimram-lab/mondkristall'
def once(s,a,b):
    assert s.count(a)==1,a
    return s.replace(a,b)
pg=page
pg=once(pg,'<title>Mondkristall</title>','''<title>Mondkristall</title>
<meta name="description" content="Ein Flug durch einen Kristall, der unendlich scheint.">
<meta name="theme-color" content="#0a0608"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Mondkristall">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-32.png" sizes="32x32"><link rel="icon" href="icon-192.png" sizes="192x192"><link rel="apple-touch-icon" href="icon-180.png">
<meta property="og:title" content="Mondkristall"><meta property="og:description" content="Ein Flug durch einen Kristall, der unendlich scheint."><meta property="og:image" content="https://klimram-lab.github.io/mondkristall/icon-512.png">''')
pg=re.sub(r'<meta name="claude:search"[^>]*>\n','',pg)
pg=once(pg,'<button id="copySource" hidden>Quelltext kopieren</button>','<button id="copySource" hidden>Quelltext kopieren</button><a class="btn" href="'+REPO+'">Projekt auf GitHub</a>')
os.makedirs(P+'/snd',exist_ok=True)
open(P+'/index.html','w',encoding='utf-8').write(pg)
open(P+'/quelltext.txt','w',encoding='utf-8').write(lic+'\n\n'+note+'\n\n===== index.html =====\n'+pg+'\n\n===== reverb-worklet.js =====\n'+r('src/reverb-worklet.js'))
open(P+'/.nojekyll','w').close()
for f in('reverb-worklet.js','manifest.webmanifest'):shutil.copy('src/'+f,P+'/'+f)
for n in(32,180,192,512):shutil.copy(f'src/icon/icon-{n}.png',f'{P}/icon-{n}.png')
for f in('birds','rain','stream','waves','thunder','chat','fire'):
    q=f'site/snd/{f}.mp3'
    if os.path.exists(q):shutil.copy(q,f'{P}/snd/{f}.mp3')
ver=hashlib.sha256(b''.join(open(P+'/'+f,'rb').read() for f in('index.html','reverb-worklet.js','manifest.webmanifest','icon-192.png','icon-512.png'))).hexdigest()[:10]
open(P+'/sw.js','w').write(r('src/sw.js').replace('/*VERSION*/',ver))
