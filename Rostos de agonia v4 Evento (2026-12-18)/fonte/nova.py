import sys; sys.path.insert(0,'/tmp/sim')
from comp import H,R,U,OV,OVEYE,OVMOUTH,MOUTH,hexrgb
from lisa import lisa, nariz_mask
from PIL import Image, ImageFilter
import numpy as np
ESPELHO=True
def nova(id, d=(0,0)):
  base,_=lisa(id); r=R[id]; f=OV[id]
  ov=Image.open(U+f).convert('RGBA')
  (e1,e2)=OVEYE[f]; om=OVMOUTH[f]
  if ESPELHO:  # 18/12: os rostos vieram espelhados -> vira na horizontal (o olho da esquerda passa a ser o outro)
    w=ov.width-1; ov=ov.transpose(Image.FLIP_LEFT_RIGHT)
    e1,e2=(w-e2[0],e2[1]),(w-e1[0],e1[1]); om=(w-om[0],om[1])
  P=np.array([e1,e2,om]); Q=np.array([r['olhos'][0][:2],r['olhos'][1][:2],MOUTH[id]])
  off=(Q-P).mean(0)+np.array(d)
  lay=Image.new('RGBA',base.size,(0,0,0,0)); lay.alpha_composite(ov,(int(round(off[0])),int(round(off[1]))))
  bb=np.array(base).astype(int); sk=hexrgb(r['pele'])
  if r.get('barba'): m=bb[...,3]>200
  else:
    m=(np.abs(bb[...,:3]-sk).sum(-1)<70)&(bb[...,3]>200)
    m=np.array(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)))>0
  la=np.array(lay); la[...,3]=(la[...,3]*m).astype(np.uint8)
  out=base.copy(); out.alpha_composite(Image.fromarray(la))
  # o nariz original vai por cima do rosto novo (fica intacto)
  orig=np.array(Image.open(H+id+'-cabeca.png').convert('RGBA')); o=np.array(out); nm=nariz_mask(id,o.shape[:2])
  d=np.abs(orig[...,:3].astype(int)-sk).sum(-1)
  k=np.clip((d-40)/120,0,1)*nm  # só a tinta do nariz (a pele em volta não cobre o rosto novo)
  o[...,:3]=(o[...,:3]*(1-k[...,None])+orig[...,:3]*k[...,None]).astype(np.uint8)
  return Image.fromarray(o), off
if __name__=='__main__':
  ims=[]
  for i in ['tom','giulia','zefa','nando']:
    im,off=nova(i); print(i,off); im.save(f'/tmp/sim/{i}-nova.png'); ims.append(im.resize((im.width*3,im.height*3),Image.LANCZOS))
  W=sum(i.width for i in ims); Hh=max(i.height for i in ims)
  o=Image.new('RGBA',(W,Hh),'white'); x=0
  for i in ims: o.alpha_composite(i,(x,0)); x+=i.width
  o.save('/tmp/sim/novas.png')
