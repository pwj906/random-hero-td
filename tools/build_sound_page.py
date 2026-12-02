# 소리 고르기 페이지: sounds/cand/*.mp3 후보를 듣고 고르는 test/sounds.html 을 만든다.
# 주소: https://pwj906.github.io/random-hero-td/test/sounds.html
import json,os,html
ROOT=os.path.dirname(os.path.abspath(__file__))+'/..'
L=json.load(open(ROOT+'/tools/sound_list.json',encoding='utf-8'))
PRI={1:'1순위 · 계속 들리는 소리',2:'2순위 · 자주 누르는 행동',3:'3순위 · 기쁨·긴장 순간',4:'4순위 · 있으면 좋은 것'}
rows=[]
def cands(i):
    out=[]
    for n in range(1,40):
        if os.path.exists(f"{ROOT}/sounds/cand/{i}_{n}.mp3"):out.append(n)
    return out
items=[dict(x,kind='sfx') for x in L['sfx']]+[dict(x,kind='music',pri=0,dur=x['sec']) for x in L['music']]
data=[{'id':x['id'],'ko':x['ko'],'pri':x['pri'],'dur':x['dur'],'kind':x['kind'],'c':cands(x['id'])} for x in items]
page='''<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="../"><title>소리 고르기</title>
<style>
:root{--bg:#f6f1e3;--card:#fffaf0;--ink:#14284e;--mut:#5a6a8a;--acc:#1686c5;--ok:#2f9e57;--warn:#c0392b}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.45 system-ui,-apple-system,"Malgun Gothic",sans-serif}
header{position:sticky;top:0;background:#14284e;color:#fff;padding:12px 16px;z-index:2}header h1{margin:0;font-size:18px}header p{margin:4px 0 0;font-size:12.5px;opacity:.85}
main{max-width:720px;margin:0 auto;padding:12px 16px 120px}h2{font-size:15px;margin:22px 0 8px;color:var(--acc)}
.it{background:var(--card);border:2px solid #d9d0b8;border-radius:12px;padding:10px 12px;margin:8px 0}
.it.done{border-color:var(--ok)}.it.redo{border-color:var(--warn)}
.top{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}.top b{font-size:15.5px}.top small{color:var(--mut)}
.btns{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
button{font:600 14px system-ui,sans-serif;border:2px solid var(--ink);border-radius:999px;background:#fff;color:var(--ink);padding:7px 12px;cursor:pointer;min-height:38px}
button.play{background:#e8f3fb}button.on{background:var(--ok);color:#fff;border-color:var(--ok)}button.rd.on{background:var(--warn);border-color:var(--warn)}
input{width:100%;margin-top:8px;padding:8px 10px;border:2px solid #d9d0b8;border-radius:10px;font:14px system-ui,sans-serif;display:none}.it.redo input{display:block}
footer{position:fixed;left:0;right:0;bottom:0;background:#fff;border-top:2px solid #d9d0b8;padding:10px 16px}
footer .row{max-width:720px;margin:0 auto;display:flex;gap:8px;align-items:center}footer span{flex:1;font-size:13px;color:var(--mut)}
textarea{width:100%;height:160px;margin-top:8px;font:13px monospace;display:none}
</style></head><body>
<header><h1>소리 고르기</h1><p>▶로 들어 보고 마음에 드는 후보를 고르세요. 둘 다 별로면 '다시'를 누르고 원하는 느낌을 적어 주세요. 다 고르면 아래 '결과 복사'를 눌러 채팅에 붙여 주세요.</p></header>
<main id="m"></main>
<footer><div class="row"><span id="st"></span><button id="cp">결과 복사</button></div><textarea id="ta" readonly></textarea></footer>
<script>
const D=__DATA__,P=__PRI__;let S={};try{S=JSON.parse(localStorage.getItem("sndPick")||"{}")}catch(e){}
const save=()=>{try{localStorage.setItem("sndPick",JSON.stringify(S))}catch(e){}stat()};let cur=null;
const play=u=>{if(cur){cur.pause();cur.currentTime=0}cur=new Audio(u);cur.play()};
function render(){const m=document.getElementById("m");m.innerHTML="";let last=null;
 for(const x of D){const g=x.kind==="music"?"배경음":P[x.pri];if(g!==last){const h=document.createElement("h2");h.textContent=g;m.append(h);last=g}
  const d=document.createElement("div");d.className="it";const s=S[x.id]||{};if(s.v==="redo")d.classList.add("redo");else if(s.v)d.classList.add("done");
  d.innerHTML=`<div class="top"><b>${x.ko}</b><small>${x.id} · ${x.kind==="music"?x.dur+"초":x.dur+"초"}</small></div><div class="btns"></div><input placeholder="원하는 느낌 (예: 더 묵직하게, 더 짧게)">`;
  const b=d.querySelector(".btns");
  for(const n of x.c){const p=document.createElement("button");p.className="play";p.textContent=n+" ▶";p.onclick=()=>play(`sounds/cand/${x.id}_${n}.mp3`);b.append(p)}
  for(const n of x.c){const q=document.createElement("button");q.textContent=n+"번 선택";if(s.v==n)q.classList.add("on");q.onclick=()=>{S[x.id]={v:n};save();render()};b.append(q)}
  const r=document.createElement("button");r.className="rd";r.textContent="다시";if(s.v==="redo")r.classList.add("on");r.onclick=()=>{S[x.id]={v:"redo",t:(S[x.id]||{}).t||""};save();render()};b.append(r);
  if(!x.c.length){const w=document.createElement("small");w.textContent="(아직 없음)";b.prepend(w)}
  const i=d.querySelector("input");i.value=s.t||"";i.oninput=()=>{S[x.id]={v:"redo",t:i.value};save()};m.append(d)}stat()}
function stat(){const n=D.filter(x=>S[x.id]).length;document.getElementById("st").textContent=`${n} / ${D.length} 골랐어요`}
document.getElementById("cp").onclick=()=>{const t="소리 고르기 결과\\n"+D.map(x=>{const s=S[x.id];return `${x.id}: `+(!s?"(안 고름)":s.v==="redo"?"다시 "+(s.t||""):s.v+"번")}).join("\\n");
 const ta=document.getElementById("ta");ta.style.display="block";ta.value=t;ta.select();try{navigator.clipboard.writeText(t)}catch(e){}document.getElementById("cp").textContent="복사됨"};
render();
</script></body></html>'''
page=page.replace('__DATA__',json.dumps(data,ensure_ascii=False)).replace('__PRI__',json.dumps(PRI,ensure_ascii=False))
os.makedirs(ROOT+'/test',exist_ok=True);open(ROOT+'/test/sounds.html','w',encoding='utf-8',newline='\n').write(page)
print('test/sounds.html',sum(len(x['c']) for x in data),'files')
