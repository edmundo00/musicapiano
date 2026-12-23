# Sube la web a GitHub: python publicar.py "qué ha cambiado"
# Del taller solo salen el motor y las obras de dominio público. Nunca clave.txt ni las obras con contraseña.
import glob,hashlib,os,re,runpy,shutil,subprocess,sys,tempfile
AQUI=os.path.dirname(os.path.abspath(__file__)); R='https://github.com/edmundo00/musicapiano.git'
T=os.path.join(AQUI,'..','musicapiano-taller'); sys.path[:0]=[os.path.join(T,'motor'),os.path.join(T,'obras')]; sys.dont_write_bytecode=True
OB={os.path.basename(f)[:-3]:runpy.run_path(f)['O'] for f in glob.glob(os.path.join(T,'obras','*.py'))}
SOLO_AQUI={'arreglos.py','invierno_pdf.py','melodia_bajo.py','mr_magic.py','v.sh'}
for s,o in OB.items():
    ab=os.path.exists(os.path.join(AQUI,s,'datos.json')); ci=os.path.exists(os.path.join(AQUI,s,'datos.bin'))
    if (ab,ci)!=((True,False) if o['libre'] else (False,True)): sys.exit(f'{s}: datos mal cifrados, vuelve a montar la obra')
CL=open(os.path.join(T,'clave.txt'),encoding='utf-8').read().split()[0].encode()
LL=hashlib.pbkdf2_hmac('sha256',CL,b'musicapiano-2026',310000,32).hex().encode()
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
    g=lambda *a,**k:subprocess.run(['git','-C',t,*a],**{'check':True,**k})
    subprocess.run(['git','clone','-q','--depth','1',R,t],check=True)
    g('checkout','-q','-B','main')
    for e in os.listdir(t):
        if e!='.git': q=os.path.join(t,e); shutil.rmtree(q) if os.path.isdir(q) else os.remove(q)
    shutil.copytree(AQUI,t,dirs_exist_ok=True,ignore=shutil.ignore_patterns('.git','__pycache__'))
    D=os.path.join(t,'taller'); shutil.copytree(os.path.join(T,'motor'),os.path.join(D,'motor'),ignore=lambda d,l:[x for x in l if x in SOLO_AQUI or x in('__pycache__','piano.mp3')])
    shutil.copy(os.path.join(T,'DOCUMENTACION.md'),D)
    for s,o in OB.items():
        if o['libre']:
            for c,x in(('obras',s+'.py'),('fuentes',o.get('src',s)+'.musicxml')): os.makedirs(os.path.join(D,c),exist_ok=True); shutil.copy(os.path.join(T,c,x),os.path.join(D,c))
    h=hashlib.sha1()
    for d,_,fs in sorted(os.walk(t)):
        if '.git' in d.split(os.sep) or 'taller' in d.split(os.sep): continue
        for f in sorted(fs): h.update(f.encode()+open(os.path.join(d,f),'rb').read())
    p=os.path.join(t,'sw.js'); s=open(p,encoding='utf-8').read(); open(p,'w',encoding='utf-8',newline='\n').write(re.sub(r"musicapiano-v\w+","musicapiano-v"+h.hexdigest()[:8],s,count=1))
    for d,_,fs in os.walk(t):
        if '.git' in d.split(os.sep): continue
        for f in fs:
            if f=='clave.txt' or any(x in open(os.path.join(d,f),'rb').read() for x in(CL,LL)): sys.exit('La contraseña iba a salir en '+f)
    g('add','-A')
    if '--prueba' in sys.argv: g('status','--short'); sys.exit('Prueba: no se ha subido nada')
    if g('diff','--cached','--quiet',check=False).returncode==0: sys.exit('Nada nuevo que subir')
    g('-c','user.name=edmundo','-c','user.email=edmundo00@users.noreply.github.com','commit','-q','-m',(sys.argv[1] if len(sys.argv)>1 else 'Actualización')+'\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>')
    g('push','-q','origin','main'); g('log','-1','--stat','--format=%h %s')
