# python3 build2k.py PROJECT_DIR PHOTO_DIR ENDCARD_2K.png SEGDIR LIST.txt   (ONLY=0,3 re-renders listed segments)
# Jayam Vala timing: 7 slides x151f, burst 146f (frames per clip in slides.json), 3 slides x151f, end card 144f.
import json,subprocess,sys,os
T=os.path.dirname(os.path.abspath(__file__))
W,P,END,SEG,LIST=sys.argv[1:6];os.makedirs(SEG,exist_ok=True)
sl=json.load(open(W+'/slides.json'));ONLY=[int(x) for x in os.environ.get('ONLY','').split(',') if x]
WM=os.environ.get('WM',T+'/assets/wm_2k.png');CAP=os.environ.get('CAP','cap')
def run(a):
    f=a[-1]
    if ONLY and os.path.exists(f) and int(os.path.basename(f)[:2]) not in ONLY: return
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y']+a,check=True)
enc=['-colorspace','smpte170m','-color_primaries','bt470bg','-color_trc','smpte170m','-color_range','tv','-c:v','libx264','-preset','medium','-crf','16','-pix_fmt','yuv420p','-r','30','-an']
lst=[];n=0
def seg():
    global n;f=f'{SEG}/{n:02d}.mp4';n+=1;lst.append(f);return f
for i,s in enumerate(sl):
    if s.get('burst'):
        for (src,t),fr in zip([tuple(c) for c in s['clips']],s['frames']):
            run(['-ss',str(t),'-i',src,'-i',W+'/base_2k.png','-i',WM,'-filter_complex',
                 '[0]fps=30,scale=1440:2560:force_original_aspect_ratio=increase,crop=1440:2560,setsar=1[a];[a][1]overlay=format=rgb[b];[b][2]overlay=format=rgb,format=yuv420p',
                 '-frames:v',str(fr)]+enc+[seg()])
        continue
    D=151;img=f"{P}/{s['img']}.png" if os.path.exists(f"{P}/{s['img']}.png") else f"{P}/{s['img']}.jpg"
    fc=("[0]scale=2880:5120:force_original_aspect_ratio=increase,crop=2880:5120[c];"
        f"[c]zoompan=z='1+0.07*on/{D}':d={D}:x='iw/2-iw/zoom/2':y='(ih-ih/zoom)*0.5':s=1440x2560:fps=30,setsar=1[v];"
        "[v][1]overlay=format=rgb[v2];[3]format=rgba[wm];[v2][wm]overlay=format=rgb[v3];"
        "[2]format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='alpha(X,Y)*(1-pow(max(0,1-N/23),2))'[t];"
        "[v3][t]overlay=format=rgb,format=yuv420p")
    run(['-loop','1','-i',img,'-loop','1','-i',W+'/base_2k.png','-loop','1','-framerate','30','-i',f"{W}/{CAP}{i}_2k.png",'-loop','1','-i',WM,
         '-filter_complex',fc,'-frames:v',str(D)]+enc+[seg()])
run(['-loop','1','-framerate','30','-i',END,'-vf','format=yuv420p','-frames:v','144']+enc+[seg()])
open(LIST,'w').write(''.join(f"file '{x}'\n" for x in lst))
