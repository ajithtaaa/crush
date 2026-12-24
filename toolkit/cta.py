# python3 cta.py OUT_2k.png VARIANT [BG_PHOTO]   VARIANT: a1 (grouped: save/share, then big STARTUP TALKS + follow) | a2 (even lines, one size) | a3 (a1 + yellow divider) | a (big centred text) | b (caption boxes) | c (big STARTUP TALKS + follow button) | d (= a over a dark blurred photo)
# CTA-only end card (no quote) + Startup Talks watermark.
import sys,os,subprocess,html
T=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,T); from fml import parts
out,v=sys.argv[1],sys.argv[2]; bg=sys.argv[3] if len(sys.argv)>3 else ''
e=lambda s:''.join((f'<span class=r>{html.escape(p)}</span>' if en else html.escape(p)) for en,p in parts(s))
SAVE,SHARE,FOL=e("ഈ റീൽ സേവ് ചെയ്യൂ"),e("ഒരു സുഹൃത്തിന് ഷെയർ ചെയ്യൂ"),e("ഫോളോ ചെയ്യൂ")
css=f'''@import url('https://fonts.googleapis.com/css2?family=Roboto:wght@900&display=block');
@font-face{{font-family:FML;src:url({T}/assets/FML-Padmanabha-Bold.ttf)}}
html,body{{margin:0;width:720px;height:1280px;background:#000;overflow:hidden}}
.bg{{position:absolute;inset:-40px;background:url('file://{bg}') center/cover;filter:blur(18px) brightness(.35)}}
.w{{position:absolute;left:0;right:0;text-align:center;font-family:FML;color:#fff}}
.r,.en{{font-family:Roboto;font-weight:900}} .r{{font-size:.66em}} .y{{color:#FFF500}}
.box{{display:inline-block;font-size:46px;line-height:46px;padding:15px 18px 14px;margin:9px 0}}
.bw{{background:#fff;color:#000}} .by{{background:#FFF500;color:#000}}
.pill{{display:inline-block;background:#FFF500;color:#000;font-size:48px;padding:22px 54px 18px;border-radius:60px}}'''
A=f'''<div class=w style="top:420px;font-size:50px;line-height:96px">{SAVE}<br>{SHARE}<br><span class="en y" style="font-size:58px">STARTUP TALKS</span><br>{FOL} ✅</div>'''
A1=f'''<div class=w style="top:440px;font-size:42px;line-height:70px">{SAVE}<br>{SHARE}</div>
<div class=w style="top:640px"><div class="en y" style="font-size:66px;line-height:70px">STARTUP TALKS</div><div style="font-size:42px;line-height:66px">{FOL} ✅</div></div>'''
A2=f'''<div class=w style="top:500px;font-size:40px;line-height:76px">{SAVE}<br>{SHARE}<br><span class="en y" style="font-size:44px">STARTUP TALKS</span> {FOL} ✅</div>'''
A3=f'''<div class=w style="top:450px;font-size:42px;line-height:70px">{SAVE}<br>{SHARE}</div>
<div class=w style="top:610px"><div style="width:120px;height:5px;background:#FFF500;margin:0 auto 30px"></div><div class="en y" style="font-size:66px;line-height:70px">STARTUP TALKS</div><div style="font-size:42px;line-height:66px">{FOL} ✅</div></div>'''
body={'a1':A1,'a2':A2,'a3':A3,'a':A,'d':f'<div class=bg></div>'+A,
'b':f'''<div class=w style="top:440px"><span class="box bw">{SAVE} 📌</span><br><span class="box bw">{SHARE} 🔁</span><br><span class="box by"><span class=en style="font-size:40px">STARTUP TALKS</span> {FOL}</span></div>''',
'c':f'''<div class=w style="top:360px;font-size:30px;line-height:56px">{SAVE} 📌 &nbsp;<span class=en>|</span>&nbsp; {SHARE}</div>
<div class="w en" style="top:470px;font-size:104px;line-height:110px">STARTUP<br><span class=y>TALKS</span></div>
<div class=w style="top:735px"><span class=pill>{FOL} 👆</span></div>'''}[v]
tmp=out[:-4]+'.html';open(tmp,'w').write(f'<!doctype html><meta charset=utf-8><style>{css}</style><body>{body}</body>')
js=f"""const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage({{viewport:{{width:720,height:1280}},deviceScaleFactor:2}});
await p.goto('file://{tmp}',{{waitUntil:'networkidle'}});await p.evaluate(()=>document.fonts.ready);await p.screenshot({{path:'{out}'}});await b.close();}})();"""
subprocess.run(['node','-e',js],check=True,env=dict(os.environ,NODE_PATH=subprocess.run(['npm','root','-g'],capture_output=True,text=True).stdout.strip()))
from PIL import Image
im=Image.open(out).convert('RGBA');im.alpha_composite(Image.open(T+'/assets/wm_2k.png').convert('RGBA'));im.convert('RGB').save(out)
