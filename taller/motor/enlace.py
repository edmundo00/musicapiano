# Hace "abrir en la tablet.html": QR y enlace personal que abren todas las obras. No se sube nunca.
import hashlib,os,cv2
T=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
c=open(os.path.join(T,'clave.txt'),encoding='utf-8').read().split()[0].encode()
u='https://edmundo00.github.io/musicapiano/#abre='+hashlib.pbkdf2_hmac('sha256',c,b'musicapiano-2026',310000,32).hex()
m=cv2.QRCodeEncoder.create().encode(u);n=len(m)
assert cv2.QRCodeDetector().detectAndDecode(cv2.copyMakeBorder(cv2.resize(m,(n*10,n*10),interpolation=cv2.INTER_NEAREST),50,50,50,50,cv2.BORDER_CONSTANT,value=255))[0]==u
q=''.join(f'<path d="M{x} {y}h1v1h-1z"/>' for y in range(n) for x in range(n) if m[y][x]<128)
open(os.path.join(T,'abrir en la tablet.html'),'w',encoding='utf-8').write(f'''<!DOCTYPE html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Abrir en la tablet</title><style>body{{font:20px/1.5 system-ui;max-width:620px;margin:30px auto;padding:0 20px;text-align:center;background:#fff;color:#1b0508}}svg{{width:min(440px,90vw)}}a{{display:inline-block;padding:14px 24px;background:#7d1220;color:#fff;border-radius:8px;text-decoration:none;font-weight:700}}</style><h1>Abrir en la tablet</h1><p>Apunta con la cámara de la tablet y abre el enlace con Chrome. Solo una vez.</p><svg viewBox="-3 -3 {n+6} {n+6}" shape-rendering="crispEdges">{q}</svg><p>¿Estás viendo esto en la tablet?</p><p><a href="{u}">Abrir todas las obras</a></p></html>''')
print('hecho',n)
# El mismo QR en PDF, para imprimir (A4, 9 cm de lado)
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
p=os.path.join(T,'QR para el piano.pdf');k=canvas.Canvas(p,pagesize=(210*mm,297*mm));k.setTitle('Música para piano')
k.setFont('Helvetica-Bold',30);k.drawCentredString(105*mm,245*mm,'Música para piano')
l=90*mm/n
for y in range(n):
    for x in range(n):
        if m[y][x]<128: k.rect(60*mm+x*l,225*mm-(y+1)*l,l+.05,l+.05,stroke=0,fill=1)
k.setFont('Helvetica',15);k.drawCentredString(105*mm,118*mm,'Escanéalo con la cámara de la tablet y ábrelo con Chrome.')
k.drawCentredString(105*mm,109*mm,'Con una vez basta: quedan abiertas todas las obras.');k.save()
import pymupdf,numpy as np
i=pymupdf.open(p)[0].get_pixmap(dpi=150,colorspace=pymupdf.csGRAY);i.save(os.path.join(os.environ['TEMP'],'qr.png'))
assert cv2.QRCodeDetector().detectAndDecode(np.frombuffer(i.samples,np.uint8).reshape(i.h,i.stride)[:,:i.w].copy())[0]==u
print('pdf leído bien')
