# 영웅 등장 대사: 설명으로 목소리를 만들고(Voice Design) 그 목소리로 대사를 읽힌다. 키는 ~/.elevenlabs_key.
#   py -X utf8 tools/make_voice.py <out폴더> <uid,uid…|all>
# 목소리는 한 번 만들면 tools/voice_ids.json 에 저장해서 다시 쓴다. tmp:true 인 줄은 읽힌 뒤 목소리를 지운다(계정 슬롯 10개 제한).
import sys,os,json,base64,requests
ROOT=os.path.dirname(os.path.abspath(__file__))+'/..'
K=open(os.path.expanduser('~/.elevenlabs_key'),encoding='utf-8').read().strip();H={'xi-api-key':K,'Content-Type':'application/json'}
out=sys.argv[1];os.makedirs(out,exist_ok=True)
LINES=json.load(open(ROOT+'/tools/voice_lines.json',encoding='utf-8'))
want=None if len(sys.argv)<3 or sys.argv[2]=='all' else sys.argv[2].split(',')
VP=ROOT+'/tools/voice_ids.json';V=json.load(open(VP,encoding='utf-8')) if os.path.exists(VP) else {}
FILL=' 동료들이여, 나를 믿고 따라와라. 이 숲을 지키는 건 바로 우리다. 몰려오는 적들이 아무리 많아도 절대 물러서지 않는다. 끝까지 함께 싸우자. 모두 준비됐나? 지금 바로 간다!'
for L in LINES:
    if want and str(L['uid']) not in want:continue
    key=L['voice']
    if key not in V:
        txt=L['line']+FILL
        r=requests.post('https://api.elevenlabs.io/v1/text-to-voice/design',headers=H,json={'voice_description':L['desc'],'text':txt,'model_id':'eleven_ttv_v3'},timeout=180)
        if r.status_code!=200:print('design fail',key,r.status_code,r.text[:200]);continue
        p=r.json()['previews'][0]
        r2=requests.post('https://api.elevenlabs.io/v1/text-to-voice',headers=H,json={'voice_name':'RHD '+key,'voice_description':L['desc'],'generated_voice_id':p['generated_voice_id']},timeout=120)
        if r2.status_code!=200:print('save fail',key,r2.status_code,r2.text[:200]);continue
        V[key]=r2.json()['voice_id'];json.dump(V,open(VP,'w',encoding='utf-8'),ensure_ascii=False,indent=1);print('voice',key)
    for n in range(1,3):
        f=f"{out}/{L['uid']}_{n}.mp3"
        if os.path.exists(f):continue
        r=requests.post(f"https://api.elevenlabs.io/v1/text-to-speech/{V[key]}?output_format=mp3_44100_96",headers=H,
            json={'text':L['tts'],'model_id':'eleven_v3','voice_settings':{'stability':0.5}},timeout=120)
        if r.status_code==200:open(f,'wb').write(r.content);print('ok',L['uid'],L['name'],n)
        else:print('tts fail',L['uid'],r.status_code,r.text[:200])
    if L.get('tmp') and all(os.path.exists(f"{out}/{L['uid']}_{n}.mp3") for n in (1,2)):
        requests.delete(f"https://api.elevenlabs.io/v1/voices/{V[key]}",headers=H,timeout=60);V.pop(key);json.dump(V,open(VP,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
