# python3 thumb.py PHOTO OUT.jpg "black line" "purple line" [face_y_frac=0.35] [zoom=1.0] [x_shift=0]
# Startup Talks thumbnail 843x1500: white top, photo band 368-850 fading to white, FML text (black + #AD27C4), fixed footer.
import sys,os
from PIL import Image,ImageDraw,ImageFont
T=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,T)
from fml import parts
photo,out,l1,l2=sys.argv[1:5]
fy=float(sys.argv[5]) if len(sys.argv)>5 else 0.35
zoom=float(sys.argv[6]) if len(sys.argv)>6 else 1.0
xs=float(sys.argv[7]) if len(sys.argv)>7 else 0
W,H=843,1500; Y0,Y1=368,850
c=Image.new('RGB',(W,H),'white')
im=Image.open(photo).convert('RGB')
bw=W; bh=Y1-Y0
s=max(bw/im.width,bh/im.height)*zoom
im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
top=int(min(max(0,im.height*fy-bh*0.35),im.height-bh)); left=int(min(max(0,(im.width-bw)/2+xs*im.width),im.width-bw))
band=im.crop((left,top,left+bw,top+bh))
m=Image.new('L',(bw,bh),255);d=ImageDraw.Draw(m)
f0=bh-150
for y in range(f0,bh): d.line([(0,y),(bw,y)],fill=int(255*(1-(y-f0)/150)**1.6))
c.paste(band,(0,Y0),m)
c.paste(Image.open(T+'/assets/thumb_footer.png'),(0,1040))
FM=ImageFont.truetype(T+'/assets/FML-Padmanabha-Bold.ttf',64)
RB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',46)
d=ImageDraw.Draw(c)
def line(txt,y,col):
    z=64
    while True:
        fm=ImageFont.truetype(T+'/assets/FML-Padmanabha-Bold.ttf',z); rb=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',round(z*.72))
        ps=[(rb if en else fm,p) for en,p in parts(txt)]
        w=sum(f.getlength(p) for f,p in ps)
        if w<=780 or z<=44: break
        z-=2
    x=(W-w)/2
    for f,p in ps:
        d.text((x,y+(64-z)//2+(round(z*.16) if f is rb else 0)),p,font=f,fill=col); x+=f.getlength(p)
line(l1,887,'#000000'); line(l2,967,'#AD27C4')
c.save(out,quality=95)
