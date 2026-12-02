# 소리 후보 재기: 브라우저로 디코딩해 앞 무음·본체 길이·RMS·최대값을 tools/sound_stats.json 에 쓴다.  py -X utf8 tools/sound_stats.py [id,id…]
import sys,json,os,http.server,threading,functools
from playwright.sync_api import sync_playwright
root=os.path.dirname(os.path.abspath(__file__))+'/..'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8765),functools.partial(Q,directory=root));threading.Thread(target=srv.serve_forever,daemon=True).start()
L=json.load(open(root+'/tools/sound_list.json',encoding='utf-8'));want=sys.argv[1].split(',') if len(sys.argv)>1 else None
ids=[x['id'] for x in L['sfx']+L['music'] if not want or x['id'] in want]
files={i:sorted(f for f in os.listdir(root+'/sounds/cand') if f.startswith(i+'_') and f[len(i)+1:-4].isdigit()) for i in ids}
JS="""async(files)=>{const ac=new OfflineAudioContext(1,44100,44100);const out={};
for(const [id,fs] of Object.entries(files)){out[id]=[];for(const f of fs){const b=await (await fetch('/sounds/cand/'+f)).arrayBuffer();const a=await ac.decodeAudioData(b);const d=a.getChannelData(0),sr=a.sampleRate;
 let pk=0;for(const v of d)pk=Math.max(pk,Math.abs(v));const th=pk*.08;let i0=0;while(i0<d.length&&Math.abs(d[i0])<th)i0++;let i1=d.length-1;while(i1>0&&Math.abs(d[i1])<th)i1--;
 let s=0;for(let i=i0;i<=i1;i++)s+=d[i]*d[i];out[id].push({f,dur:+a.duration.toFixed(2),lead:+(i0/sr).toFixed(3),body:+((i1-i0)/sr).toFixed(2),pk:+pk.toFixed(2),rms:+Math.sqrt(s/Math.max(1,i1-i0)).toFixed(3)})}}return out}"""
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();pg.goto('http://127.0.0.1:8765/index.html');r=pg.evaluate(JS,files);b.close()
srv.shutdown()
P=root+'/tools/sound_stats.json';old=json.load(open(P,encoding='utf-8')) if os.path.exists(P) else {};old.update(r);json.dump(old,open(P,'w',encoding='utf-8'),ensure_ascii=False,indent=0)
for k,v in r.items():print(k,' | '.join(f"{x['f'][len(k)+1:-4]}: body{x['body']} rms{x['rms']} pk{x['pk']}" for x in v))
