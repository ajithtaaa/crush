# python3 precrop.py SRC_DIR OUT_DIR  -> 9:16 crops (1080x1920 max) with the face centre at ~30% height.
import sys,os,glob,cv2
from PIL import Image,ImageOps
S,O=sys.argv[1:3];os.makedirs(O,exist_ok=True)
cc=cv2.CascadeClassifier(cv2.data.haarcascades+'haarcascade_frontalface_default.xml')
for f in sorted(glob.glob(S+'/*.jpg')+glob.glob(S+'/*.jpeg')+glob.glob(S+'/*.png')):
    im=ImageOps.exif_transpose(Image.open(f)).convert('RGB');W,H=im.size
    g=cv2.cvtColor(cv2.imread(f) if False else __import__('numpy').asarray(im)[:,:,::-1],cv2.COLOR_BGR2GRAY)
    fs=cc.detectMultiScale(g,1.1,6,minSize=(W//14,W//14))
    if len(fs): x,y,w,h=max(fs,key=lambda r:r[2]*r[3]);fx,fy=x+w/2,y+h/2
    else: fx,fy=W/2,H*0.3
    cw,ch=(W,W*16/9) if W*16/9<=H else (H*9/16,H)
    left=min(max(0,fx-cw/2),W-cw);top=min(max(0,fy-0.30*ch),H-ch)
    c=im.crop((round(left),round(top),round(left+cw),round(top+ch)))
    if c.height>1920: c=c.resize((1080,1920),Image.LANCZOS)
    n=os.path.splitext(os.path.basename(f))[0];c.save(f'{O}/{n}.png')
    print(n,(W,H),'face' if len(fs) else 'NOFACE',round(fy/H,2),'crop',c.size)
