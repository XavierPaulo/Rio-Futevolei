from PIL import Image, ImageDraw, ImageFont, ImageFilter
O='/tmp/game/sim/out/'
bg0=Image.open('urca.jpg').convert('RGBA').crop((330,330,1100,800))
def body(id,mom,v): return Image.open(f'{O}{id}-{mom}-{v}.png').convert('RGBA')
def place(bg,im,x,y,s=0.5,flip=False):
  im=im.resize((int(512*s),int(512*s)),Image.LANCZOS)
  if flip: im=im.transpose(Image.FLIP_LEFT_RIGHT)
  bg.alpha_composite(im,(int(x-im.width/2),int(y-im.height+5*s)))
F=lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',n)
def tag(bg,txt,x,y):
  d=ImageDraw.Draw(bg); w=d.textlength(txt,font=F(17))
  d.rounded_rectangle((x,y,x+w+18,y+30),8,fill=(255,111,89,235)); d.text((x+9,y+5),txt,font=F(17),fill='white')
def cena(nome, itens, tags=()):
  for v in ['antes','depois']:
    bg=bg0.copy()
    for (id,mom,x,y,flip,usa) in itens: place(bg,body(id,mom,v if usa else 'antes'),x,y,flip=flip)
    for t,x,y in tags: tag(bg,t,x,y)
    bg.convert('RGB').save(f'cenas/{nome}-{v}.jpg',quality=90)
# lado esquerdo: Tom e Giulia; direito: Zefa e Nando (rede em x~400)
cena('caiu',[('giulia','parado',190,300,False,False),('tom','caido',300,420,False,True),('nando','comemorando',560,330,True,False),('zefa','parado',660,420,True,False)])
cena('empurrado',[('tom','parado',160,330,False,False),('giulia','parado',290,420,False,False),('zefa','empurrado',560,330,True,True),('nando','empurrado2',660,430,True,True)])
cena('ponto',[('tom','triste',190,330,False,True),('giulia','triste2',300,430,False,True),('zefa','comemorando',560,330,True,False),('nando','comemorando',660,430,True,False)])
cena('perdeu',[('tom','comemorando',190,330,False,False),('giulia','comemorando',300,430,False,False),('zefa','triste2',560,330,True,True),('nando','triste',660,430,True,True)])
