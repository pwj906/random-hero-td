# 보스 등장 대사(12-03): tools/boss_lines.json 마다 목소리를 설계해 한 줄 읽힌 뒤 목소리는 지움 → sounds/voice/boss_<spr>.mp3
#   py -X utf8 tools/make_boss_voice.py [spr,spr…]   (이미 있으면 건너뜀) → 뒤에 tools/compress_audio.py 로 압축
import sys,os,json,requests
R=os.path.dirname(os.path.abspath(__file__))+'/..'
K=open(os.path.expanduser('~/.elevenlabs_key'),encoding='utf-8').read().strip();H={'xi-api-key':K,'Content-Type':'application/json'}
want=sys.argv[1].split(',') if len(sys.argv)>1 else None
FILL=' 감히 여기까지 오다니. 너희의 여정은 이곳에서 끝난다. 모두 쓰러뜨려 주마. 각오해라. 이 땅의 주인은 바로 나다. 도망칠 곳은 없다. 너희의 영웅들도 결국 무너질 것이다. 자, 덤벼라!'
for L in json.load(open(R+'/tools/boss_lines.json',encoding='utf-8')):
    if want and L['spr'] not in want:continue
    f=f"{R}/sounds/voice/boss_{L['spr']}.mp3"
    if os.path.exists(f):continue
    r=requests.post('https://api.elevenlabs.io/v1/text-to-voice/design',headers=H,json={'voice_description':L['desc'],'text':L['tts'].split('] ')[-1]+FILL,'model_id':'eleven_ttv_v3'},timeout=180)
    if r.status_code!=200:print('design fail',L['spr'],r.status_code,r.text[:200]);continue
    p=r.json()['previews'][0]
    r=requests.post('https://api.elevenlabs.io/v1/text-to-voice',headers=H,json={'voice_name':'RHD boss '+L['spr'],'voice_description':L['desc'],'generated_voice_id':p['generated_voice_id']},timeout=120)
    if r.status_code!=200:print('save fail',L['spr'],r.status_code,r.text[:200]);continue
    vid=r.json()['voice_id']
    r=requests.post(f"https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_96",headers=H,json={'text':L['tts'],'model_id':'eleven_v3','voice_settings':{'stability':0.5}},timeout=120)
    if r.status_code==200:open(f,'wb').write(r.content);print('ok',L['spr'])
    else:print('tts fail',L['spr'],r.status_code,r.text[:200])
    requests.delete(f"https://api.elevenlabs.io/v1/voices/{vid}",headers=H,timeout=60)
