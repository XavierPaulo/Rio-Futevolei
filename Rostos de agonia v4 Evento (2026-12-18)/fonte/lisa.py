import sys; sys.path.insert(0,'/tmp/sim')
from comp import H,R,hexrgb
from PIL import Image, ImageFilter, ImageDraw
import numpy as np
from scipy import ndimage
EXTRA={}
# 18/12: nariz protegido (identidade do personagem): linhas do nariz em px da cabeça; nada nelas é apagado
NARIZ={'tom':[[(103,97),(116,107)],[(85,114),(92.5,117),(105,119.5),(115,119.5)]],
       'nando':[[(106.5,112.5),(112,118.5)],[(118,129),(119,137),(116,143),(110,146),(103.5,146)]]}
def nariz_mask(id,shape,larg=2.6):
  yy,xx=np.mgrid[:shape[0],:shape[1]]; m=np.zeros(shape,bool)
  for pl in NARIZ.get(id,[]):
    for (x0,y0),(x1,y1) in zip(pl,pl[1:]):
      dx,dy=x1-x0,y1-y0; t=np.clip(((xx-x0)*dx+(yy-y0)*dy)/(dx*dx+dy*dy),0,1)
      m|=(xx-x0-t*dx)**2+(yy-y0-t*dy)**2<=larg**2
  return m
def lisa(id):
  src=Image.open(H+id+'-cabeca.png').convert('RGBA'); a=np.array(src).astype(int); r=R[id]
  sk=hexrgb(r['pele']); al=a[...,3]>10
  skin=(np.abs(a[...,:3]-sk).sum(-1)<70)
  non=al&~skin
  lab,n=ndimage.label(non)
  # zona dos traços: olhos, sobrancelhas, boca (ampliadas)
  zona=np.zeros(al.shape,bool); yy,xx=np.mgrid[:al.shape[0],:al.shape[1]]
  for x,y,rr in r['olhos']: zona|=(xx-x)**2+(yy-y)**2<(rr+5)**2
  for x,y,hl,ang in r['sobr']: zona|=(np.abs(xx-x)<hl+6)&(np.abs(yy-y)<8)
  for x,y,rx,ry in r['apaga']: zona|=((xx-x)/(rx+4))**2+((yy-y)/(ry+4))**2<1
  er=np.zeros(al.shape,bool)
  for i,s in enumerate(ndimage.find_objects(lab)):
    comp=lab==i+1
    if (comp&zona).sum()>0 and (comp&~zona).sum()<0.08*comp.sum(): er|=comp
  # à força: o que não é pele dentro dos olhos e das linhas extras (o olho encostado no nariz, o vinco do sorriso)
  forca=np.zeros(al.shape,bool)
  for x,y,rr in r['olhos']: forca|=(xx-x)**2+(yy-y)**2<(rr+2.5)**2
  for x,y,rx,ry in EXTRA.get(id,[]): forca|=((xx-x)/rx)**2+((yy-y)/ry)**2<1
  er|=forca&non
  er=ndimage.binary_dilation(er,iterations=2)&al
  if r.get('barba'):  # Nando: a boca fica dentro da barba -> pinta de barba
    x,y,rx,ry=r['apaga'][0]; bz=((xx-x)/(rx+3))**2+((yy-y)/(ry+3))**2<1
    er_b=bz&al; a[er_b,:3]=0
    er=er&~bz
  er&=~nariz_mask(id,al.shape)
  a[er,:3]=sk
  # sobras pequenas (pontinhos soltos) viram pele
  sk2=(np.abs(a[...,:3]-sk).sum(-1)<70); non2=al&~sk2&~(a[...,:3].max(-1)<40)
  lab2,n2=ndimage.label(non2|(al&(a[...,:3].max(-1)<40)&~sk2))
  for i,s_ in enumerate(ndimage.find_objects(lab2)):
    c=lab2==i+1
    if c.sum()<25 and not (c&nariz_mask(id,al.shape)).any(): a[ndimage.binary_dilation(c,iterations=1)&al,:3]=sk
  return Image.fromarray(a.astype(np.uint8)), er
if __name__=='__main__':
  ims=[]
  for i in ['tom','giulia','zefa','nando']:
    im,_=lisa(i); im.save(f'/tmp/sim/{i}-lisa.png'); ims.append(im.resize((im.width*3,im.height*3),Image.LANCZOS))
  W=sum(i.width for i in ims); Hh=max(i.height for i in ims)
  o=Image.new('RGBA',(W,Hh),'white'); x=0
  for i in ims: o.alpha_composite(i,(x,0)); x+=i.width
  o.save('/tmp/sim/lisas.png')
