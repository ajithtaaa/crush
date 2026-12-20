// node shot.js DIR name1 name2 ...  -> name.png (720x1280) and name_2k.png (1440x2560), auto-fit width<=690
const {chromium}=require('playwright');let [W,...names]=process.argv.slice(2);W=require('path').resolve(W);
(async()=>{const b=await chromium.launch();
for(const [sc,suf] of [[1,''],[2,'_2k']]){const p=await b.newPage({viewport:{width:720,height:1280},deviceScaleFactor:sc});
for(const n of names){await p.goto('file://'+W+'/'+n+'.html',{waitUntil:'networkidle'}).catch(()=>{});await p.evaluate(()=>document.fonts.ready);
const r=await p.evaluate(()=>{const c=document.querySelector('.c');if(!c)return 0;let fs=46;while(c.getBoundingClientRect().width>690&&fs>30){fs--;document.querySelectorAll('.b').forEach(e=>e.style.fontSize=fs+'px');}return fs;});
if(sc==1)console.log(n,r);await p.screenshot({path:W+'/'+n+suf+'.png',omitBackground:true});}await p.close();}await b.close();})();
