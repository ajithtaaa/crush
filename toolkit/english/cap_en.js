// node cap_en.js OUT.png "mint line1|mint line2" "white line1|white line2"  -> 1440x2560 transparent English Style 2 caption (Poppins 700 72px, mint #3DFFB0, box at 66,1184; matches the Saida/Soumya/Noel English reels)
const {chromium}=require('playwright');
const [,,out,mint,white]=process.argv;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:2560}});
const html=`<!doctype html><meta charset=utf-8><style>
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@700&display=block');
html,body{margin:0;background:transparent}
.box{position:absolute;left:66px;top:1184px;background:#fff;padding:28px 44px 14px 24px;font-family:Poppins;font-weight:700;font-size:72px;line-height:108px;color:#000}
.ln{height:108px}.m{display:inline-block;background:#3DFFB0;padding:0 20px;height:92px;line-height:92px;vertical-align:top}
.wl{padding:0 20px;display:block;height:108px;line-height:92px}
</style><div class=box>${mint.split('|').map(s=>'<div class=ln><span class=m>'+s+'</span></div>').join('')}${white.split('|').map(s=>'<span class=wl>'+s+'</span>').join('')}</div>`;
await p.setContent(html,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
await p.screenshot({path:out,omitBackground:true});await b.close();})();
