# balance.py: measure caption line widths (FML) and suggest the most even 2-line split.
import sys,os
T=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,T)
from fml import parts
from PIL import ImageFont
F=ImageFont.truetype(T+'/assets/FML-Padmanabha-Bold.ttf',46)
R=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',30)
def width(s): return sum((R if en else F).getlength(p) for en,p in parts(s))
def best(text):
    w=text.split(); c=[(' '.join(w[:k]),' '.join(w[k:])) for k in range(1,len(w))]
    return min(c,key=lambda ab:max(width(ab[0]),width(ab[1]))+0.01*abs(width(ab[0])-width(ab[1])))
