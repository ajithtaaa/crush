# cap.py PROJECT_DIR  -> writes cap{i}.html + base.html into PROJECT_DIR
# Malayalam is converted to FML ASCII with fml.py and set in assets/FML-Padmanabha-Bold.ttf.
# Latin words (and text in «») are set in Roboto 900 via fml.parts().
import sys,json,html,re,os
T=os.path.dirname(os.path.abspath(__file__));W=sys.argv[1]
sys.path.insert(0,T); from fml import parts
def box(lines,cls):
    seg=lambda l:''.join((f'<span class="en">{html.escape(p)}</span>' if en else html.escape(p)) for en,p in parts(l))
    return f'<div class="b {cls}">'+'<br>'.join(seg(l) for l in lines)+'</div>'
CSS=open(T+'/style.css').read().replace('url(assets/','url('+T+'/assets/')
page=lambda inner:f'<!doctype html><meta charset="utf-8"><style>{CSS}</style><body>{inner}</body>'
for i,s in enumerate(json.load(open(W+'/slides.json'))):
    if 'w' in s: open(f'{W}/cap{i}.html','w').write(page(f'<div class="c">{box(s["w"],"w")}{box(s["y"],"y")}</div>'))
open(W+'/base.html','w').write(page('<div class="g"></div>'))
print('font: FML-Padmanabha-Bold')
