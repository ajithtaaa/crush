# python3 prev.py PROJECT_DIR PHOTO_DIR ENDCARD.png OUT.jpg [CAPPREFIX]
import json,sys,subprocess,io,os
from PIL import Image,ImageDraw,ImageFont
T=os.path.dirname(os.path.abspath(__file__))
S,P,END,OUT=sys.argv[1:5];CAP=sys.argv[5] if len(sys.argv)>5 else 'cap'
sl=json.load(open(S+'/slides.json'));base=Image.open(S+'/base.png').convert('RGBA');wm=Image.open(os.environ.get('WMP',T+'/assets/wm.png')).convert('RGBA')
def cover(im,W=720,H=1280):
    r=max(W/im.width,H/im.height);im=im.resize((round(im.width*r),round(im.height*r)),Image.LANCZOS)
    x=round((im.width-W)/2);y=round((im.height-H)/2);return im.crop((x,y,x+W,y+H))
tiles=[];k7=0
for i,s in enumerate(sl):
    if s.get('burst'):
        for k,(src,t) in enumerate(s['clips']):
            b=subprocess.run(['ffmpeg','-v','error','-ss',str(t+0.2),'-i',src,'-frames:v','1','-f','image2pipe','-vcodec','png','-'],capture_output=True).stdout
            f=cover(Image.open(io.BytesIO(b)).convert('RGB')).convert('RGBA');f=Image.alpha_composite(Image.alpha_composite(f,base),wm)
            tiles.append((f'{i}{"abcdefghijkl"[k]} clip',f))
        continue
    p=f"{P}/{s['img']}.png" if os.path.exists(f"{P}/{s['img']}.png") else f"{P}/{s['img']}.jpg"
    f=cover(Image.open(p).convert('RGB')).convert('RGBA')
    for o in (base,wm,Image.open(f'{S}/{CAP}{i}.png').convert('RGBA')): f=Image.alpha_composite(f,o)
    tiles.append((f'S{i+1 if i<7 else i}  ({s["img"]})',f))
tiles.append(('END',Image.open(END).convert('RGBA').resize((720,1280))))
cols=6;tw,th=300,533;rows=(len(tiles)+cols-1)//cols
o=Image.new('RGB',(cols*(tw+10)+10,rows*(th+40)+10),'#111');g=ImageDraw.Draw(o)
fn=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',20)
for k,(l,f) in enumerate(tiles):
    x=10+(k%cols)*(tw+10);y=10+(k//cols)*(th+40);g.text((x,y),l,fill='#FFF500',font=fn);o.paste(f.convert('RGB').resize((tw,th),Image.LANCZOS),(x,y+30))
o.save(OUT,quality=90)
