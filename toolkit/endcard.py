# python3 endcard.py OUT_2k.png '["white line 1","white line 2"]' "yellow line" "— name"
# Black quote card + save/share/follow lines + Startup Talks watermark image (same as slides).
import sys,json,os,subprocess,html
T=os.path.dirname(os.path.abspath(__file__))
out,wl,yl,name=sys.argv[1],json.loads(sys.argv[2]),sys.argv[3],sys.argv[4]
FML=os.path.exists(T+'/assets/fml.otf') and os.path.exists(T+'/fml.py')
if FML: sys.path.insert(0,T); from fml import conv
else: conv=lambda s:s
F="FML" if FML else "'Noto Sans Malayalam'"
e=lambda s:html.escape(conv(s))
h=f'''<!doctype html><meta charset=utf-8><style>
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Malayalam:wdth,wght@62.5..100,800&family=Roboto:wght@900&display=block');
@font-face{{font-family:FML;src:url({T}/assets/fml.otf)}}
html,body{{margin:0;width:720px;height:1280px;background:#000;overflow:hidden}}
div{{position:absolute;width:100%;text-align:center;font-family:{F},sans-serif;font-weight:800;color:#fff}}
.q{{top:345px;font-family:Roboto;font-size:130px;color:#FFF500;line-height:1}}
.l{{font-size:40px;line-height:70px}} .y{{color:#FFF500}} .n{{font-size:20px}} .s{{font-size:19px}} .en{{font-family:Roboto;font-weight:900;color:#FFF500}}
</style><body><div class=q>&#8220;</div>
<div class=l style="top:{480-35*(len(wl)-2)}px">{"<br>".join(e(x) for x in wl)}<br><span class=y>{e(yl)}</span></div>
<div class=n style="top:712px">&mdash;&mdash; {e(name)}</div>
<div class=s style="top:790px;line-height:40px">{e("ഈ റീൽ സേവ് ചെയ്യൂ")} 📌<br>{e("ഒരു സുഹൃത്തിനു ഷെയർ ചെയ്യൂ")}<br><span class=en>STARTUP TALKS</span> {e("ഫോളോ ചെയ്യൂ")}</div></body>'''
tmp=out[:-4]+'.html';open(tmp,'w').write(h)
js=f"""const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage({{viewport:{{width:720,height:1280}},deviceScaleFactor:2}});
await p.goto('file://{tmp}',{{waitUntil:'networkidle'}});await p.evaluate(()=>document.fonts.ready);await p.screenshot({{path:'{out}'}});await b.close();}})();"""
subprocess.run(['node','-e',js],check=True,env=dict(os.environ,NODE_PATH=subprocess.run(['npm','root','-g'],capture_output=True,text=True).stdout.strip()))
from PIL import Image
im=Image.open(out).convert('RGBA');im.alpha_composite(Image.open(T+'/assets/wm_2k.png').convert('RGBA'));im.convert('RGB').save(out)
