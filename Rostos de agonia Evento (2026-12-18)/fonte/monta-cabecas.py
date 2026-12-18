import sys
from PIL import Image, ImageDraw
import numpy as np
H='/mnt/user-data/uploads/Rio-Futevolei/Rio Futevôlei 5.2/assets/artes/'
U='/mnt/user-data/uploads/'
OV={'tom':'44b7a5d7-p1_p2_triste.png','giulia':'44b7a5d7-p1_p2_triste.png','zefa':'92b19d06-p3_triste.png','nando':'deeac430-p4_triste.png'}
# eye centers in overlay (x,y): from components
OVEYE={'44b7a5d7-p1_p2_triste.png':((8,25.5),(39.5,26)),'92b19d06-p3_triste.png':((8,26),(54,27)),'deeac430-p4_triste.png':((7,25),(45,26))}
R={
 'giulia': dict(pele='#f1ba6d', olhos=[(138,136,7.5),(167,136,7.5)], sobr=[(132,119,12,-0.32),(166,117,7,0.15)], apaga=[(142,181,25,18)]),
 'tom': dict(pele='#f3b96f', olhos=[(70,90,6.5),(99,88,6.5)], sobr=[(64,75,13,-0.3),(99,73,7,0.1)], apaga=[(77,134,22,16),(96,127,6,6),(61,125,6,6)]),
 'zefa': dict(pele='#754c24', olhos=[(109,150,7.5),(153,150,8)], sobr=[(101,133,13,-0.3),(154,132,7,0.1)], apaga=[(122,194,22,17)]),
 'nando': dict(pele='#754c24', barba='#000', olhos=[(80,122,7.5),(118,118,6.5)], sobr=[(73,105,13,-0.3),(117,104,6,0.1)], apaga=[(97,165,21,16)]),
}
def marks(id):
  im=Image.open(H+id+'-cabeca.png').convert('RGBA'); d=ImageDraw.Draw(im); r=R[id]
  for x,y,rr in r['olhos']: d.ellipse([x-rr,y-rr,x+rr,y+rr],outline='red')
  for x,y,hl,a in r['sobr']: d.line([x-hl,y,x+hl,y],fill='blue')
  for x,y,rx,ry in r['apaga']: d.ellipse([x-rx,y-ry,x+rx,y+ry],outline='lime')
  return im.resize((im.width*3,im.height*3),Image.NEAREST)
if __name__=='__main__':
  ims=[marks(i) for i in R]; W=sum(i.width for i in ims); Hh=max(i.height for i in ims)
  out=Image.new('RGBA',(W,Hh),'white'); x=0
  for i in ims: out.paste(i,(x,0),i); x+=i.width
  out.save('marks.png')

def compose(id, dx=0, dy=0, ret_offset=False):
  from PIL import ImageDraw
  import math
  src=Image.open(H+id+'-cabeca.png').convert('RGBA'); r=R[id]
  # supersample erase drawing
  S=4; big=src.resize((src.width*S,src.height*S),Image.NEAREST); d=ImageDraw.Draw(big)
  for x,y,rr in r['olhos']: rr+=2.5; d.ellipse([(x-rr)*S,(y-rr)*S,(x+rr)*S,(y+rr)*S],fill=r['pele'])
  for x,y,hl,a in r['sobr']:
    pts=[]
    for k in range(40):
      t=k/40*2*math.pi; ex=(hl+4)*math.cos(t); ey=7.5*math.sin(t)
      pts.append(((x+ex*math.cos(a)-ey*math.sin(a))*S,(y+ex*math.sin(a)+ey*math.cos(a))*S))
    d.polygon(pts,fill=r['pele'])
  for x,y,rx,ry in r['apaga']: d.ellipse([(x-rx)*S,(y-ry)*S,(x+rx)*S,(y+ry)*S],fill=r.get('barba',r['pele']))
  base=big.resize(src.size,Image.LANCZOS)
  # keep original alpha
  b=np.array(base); b[...,3]=np.array(src)[...,3]; base=Image.fromarray(b)
  f=OV[id]; ov=Image.open(U+f).convert('RGBA'); (e1,e2)=OVEYE[f]
  oc=((e1[0]+e2[0])/2,(e1[1]+e2[1])/2)
  hc=((r['olhos'][0][0]+r['olhos'][1][0])/2,(r['olhos'][0][1]+r['olhos'][1][1])/2)
  ox=round(hc[0]-oc[0]+dx); oy=round(hc[1]-oc[1]+dy)
  out=base.copy(); out.alpha_composite(ov,(ox,oy))
  return (out,(ox,oy)) if ret_offset else out

MOUTH={'giulia':(141.3,181),'tom':(75.1,132),'zefa':(121.3,195),'nando':(94.3,167)}
OVMOUTH={'44b7a5d7-p1_p2_triste.png':(33.1,72.2),'92b19d06-p3_triste.png':(39.1,73.2),'deeac430-p4_triste.png':(35.5,72.0)}
def hexrgb(h): return np.array([int(h[i:i+2],16) for i in (1,3,5)])
def compose2(id, eye_d=(0,0), mouth_d=(0,0)):
  from PIL import ImageDraw, ImageFilter
  import math
  src=Image.open(H+id+'-cabeca.png').convert('RGBA'); r=R[id]
  S=4; big=src.resize((src.width*S,src.height*S),Image.NEAREST); d=ImageDraw.Draw(big)
  for x,y,rr in r['olhos']: rr+=3; d.ellipse([(x-rr)*S,(y-rr)*S,(x+rr)*S,(y+rr)*S],fill=r['pele'])
  for x,y,hl,a in r['sobr']:
    pts=[]
    for k in range(40):
      t=k/40*2*math.pi; ex=(hl+4)*math.cos(t); ey=7.5*math.sin(t)
      pts.append(((x+ex*math.cos(a)-ey*math.sin(a))*S,(y+ex*math.sin(a)+ey*math.cos(a))*S))
    d.polygon(pts,fill=r['pele'])
  for x,y,rx,ry in r['apaga']: rx+=2; ry+=1; d.ellipse([(x-rx)*S,(y-ry)*S,(x+rx)*S,(y+ry)*S],fill=r.get('barba',r['pele']))
  base=big.resize(src.size,Image.LANCZOS)
  b=np.array(base); b[...,3]=np.array(src)[...,3]; base=Image.fromarray(b)
  # face mask: skin pixels (after erase), dilated 1px
  bb=np.array(base).astype(int); sk=hexrgb(r['pele'])
  skin=(np.abs(bb[...,:3]-sk).sum(-1)<60)&(bb[...,3]>200)
  mask=Image.fromarray((skin*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))
  f=OV[id]; ov=Image.open(U+f).convert('RGBA'); oa=np.array(ov)
  top=oa.copy(); top[40:,:,3]=0; bot=oa.copy(); bot[:40,:,3]=0
  (e1,e2)=OVEYE[f]; oc=((e1[0]+e2[0])/2,(e1[1]+e2[1])/2)
  hc=((r['olhos'][0][0]+r['olhos'][1][0])/2,(r['olhos'][0][1]+r['olhos'][1][1])/2)
  out=base.copy()
  def paste(arr,ox,oy,clip):
    lay=Image.new('RGBA',base.size,(0,0,0,0)); lay.alpha_composite(Image.fromarray(arr),(round(ox),round(oy)))
    if clip:
      la=np.array(lay); la[...,3]=(la[...,3].astype(int)*np.array(mask)//255).astype(np.uint8); lay=Image.fromarray(la)
    out.alpha_composite(lay)
  paste(top,hc[0]-oc[0]+eye_d[0],hc[1]-oc[1]+eye_d[1],True)
  om=OVMOUTH[f]; mc=MOUTH[id]
  paste(bot,mc[0]-om[0]+mouth_d[0],mc[1]-om[1]+mouth_d[1], id!='nando')
  return out
def sheet(fn, path, scale=3):
  ims=[]
  for i in R:
    o=fn(i); ims.append(o.resize((o.width*scale,o.height*scale),Image.LANCZOS))
  W=sum(i.width for i in ims); Hh=max(i.height for i in ims)
  out=Image.new('RGBA',(W,Hh),'white'); x=0
  for i in ims: out.paste(i,(x,0),i); x+=i.width
  out.save(path)
