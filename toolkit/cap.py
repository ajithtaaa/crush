# cap.py PROJECT_DIR  -> writes cap{i}.html + base.html into PROJECT_DIR
# Uses FML (assets/fml.otf + fml.py/karthika.map) when present, else Unicode Noto Sans Malayalam.
import sys,json,html,re,os
T=os.path.dirname(os.path.abspath(__file__));W=sys.argv[1]
FML=os.path.exists(T+'/assets/fml.otf') and os.path.exists(T+'/fml.py')
if FML: sys.path.insert(0,T); from fml import conv
else: conv=lambda s:s
def box(lines,cls):
    seg=lambda l:''.join((f'<span class="en">{html.escape(p)}</span>' if k%2 else html.escape(conv(p))) for k,p in enumerate(re.split('[«»]',l)))
    return f'<div class="b {cls}">'+'<br>'.join(seg(l) for l in lines)+'</div>'
CSS=open(T+'/style.css').read().replace('url(assets/','url('+T+'/assets/')
page=lambda inner:f'<!doctype html><meta charset="utf-8"><style>{CSS}</style><body class="{"" if FML else "uni"}">{inner}</body>'
for i,s in enumerate(json.load(open(W+'/slides.json'))):
    if 'w' in s: open(f'{W}/cap{i}.html','w').write(page(f'<div class="c">{box(s["w"],"w")}{box(s["y"],"y")}</div>'))
open(W+'/base.html','w').write(page('<div class="g"></div>'))
print('font:', 'FML' if FML else 'Noto Sans Malayalam (placeholder)')
