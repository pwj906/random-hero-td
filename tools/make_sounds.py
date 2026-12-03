# ElevenLabs로 소리 후보 만들기. 키는 ~/.elevenlabs_key 에서 읽는다(화면·저장소에 남기지 않음).
#   py -X utf8 tools/make_sounds.py sfx [id,id…] [후보수]     효과음 → sounds/cand/<id>_<n>.mp3
#   py -X utf8 tools/make_sounds.py music [id,id…] [후보수]   배경음 → sounds/cand/<id>_<n>.mp3
# 이미 있는 파일은 건너뛴다(다시 만들려면 그 파일을 지운다). 각 줄에 쓴 크레딧을 찍는다.
import sys,os,json,time,requests
ROOT=os.path.dirname(os.path.abspath(__file__))+'/..'
KEY=open(os.path.expanduser('~/.elevenlabs_key'),encoding='utf-8').read().strip()
L=json.load(open(ROOT+'/tools/sound_list.json',encoding='utf-8'))
kind=sys.argv[1];ids=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] not in('all','') else None;NA=sys.argv[3] if len(sys.argv)>3 else '2'  # '+2' = 지금 있는 후보 뒤에 2개 더
os.makedirs(ROOT+'/sounds/cand',exist_ok=True)
H={'xi-api-key':KEY,'Content-Type':'application/json'}
def used():
    r=requests.get('https://api.elevenlabs.io/v1/user/subscription',headers={'xi-api-key':KEY},timeout=30);return r.json().get('character_count')
u0=used();print('start credits used',u0,flush=True)
items=[x for x in L[kind] if not ids or x['id'] in ids]
for it in items:
    have=max([n for n in range(1,60) if os.path.exists(f"{ROOT}/sounds/cand/{it['id']}_{n}.mp3")] or [0])
    N=have+int(NA[1:]) if NA.startswith('+') else int(NA)
    for n in range(1,N+1):
        out=f"{ROOT}/sounds/cand/{it['id']}_{n}.mp3"
        if os.path.exists(out):continue
        for tries in range(3):
            try:
                if kind=='sfx':
                    r=requests.post('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_64',headers=H,
                        json={'text':it['p'] if it.get('nostyle') else f"{it['p']}. {L['style']}",'duration_seconds':max(0.5,it.get('gen_dur',it['dur'])),'prompt_influence':0.6},timeout=120)
                else:
                    r=requests.post('https://api.elevenlabs.io/v1/music?output_format=mp3_44100_96',headers=H,
                        json={'prompt':it['p'],'music_length_ms':it['sec']*1000},timeout=600)
                if r.status_code==200 and r.content[:3] in (b'ID3',b'\xff\xfb',b'\xff\xf3',b'\xff\xf2') or (r.status_code==200 and len(r.content)>1000):
                    open(out,'wb').write(r.content);print('ok',it['id'],n,len(r.content)//1024,'KB',flush=True);break
                print('fail',it['id'],n,r.status_code,r.text[:200],flush=True);time.sleep(3)
            except Exception as e:print('err',it['id'],n,str(e)[:120],flush=True);time.sleep(3)
print('credits used this run',(used() or 0)-(u0 or 0),flush=True)
