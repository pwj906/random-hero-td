# GPT 재작화 묶음(폴더마다 <uid>_<이름>/pose.png·fire_up.png·fire_down.png·contact.json, 256칸)을 게임에 넣는다.
#   py -X utf8 tools/install_redesign.py <풀어 둔 폴더> [백업 폴더]
# - 그 uid의 POSE.dir 폴더에 WebP로 덮어씀(효과 그림 swing·shot·hit·aura 등은 그대로 둠)
# - POSE: diag = contact fire_up/fire_down, mz = contact fire (256칸 그대로). 옛 그림용 보정 dsz·doff·foff·auo는 지움
# - 크기: 대기 그림의 보이는 키가 예전과 같도록 KFIX3에 비율을 곱함
import json,os,re,sys,shutil
from PIL import Image
ROOT=os.path.dirname(os.path.abspath(__file__))+'/..'
SRC,BAK=sys.argv[1],(sys.argv[2] if len(sys.argv)>2 else None)
P=ROOT+'/src/game.js';s=open(P,encoding='utf-8',newline='').read()
def entry(u):
    m=re.search(r'(?<![0-9.])%d:\{(?:reach:[^,]*,)?' % u,s)
    m=re.search(r'(?<![0-9.])%d:\{' % u,s);a=m.start();i=s.index('{',a);dep=0
    while True:
        if s[i]=='{':dep+=1
        elif s[i]=='}':
            dep-=1
            if not dep:return a,i+1
        i+=1
def height(im):bb=im.getchannel('A').point(lambda v:255 if v>60 else 0).getbbox();return bb[3]-bb[1]
ratio={}
for name in sorted(os.listdir(SRC)):
    m=re.match(r'(\d+)_',name)
    if not m or not os.path.isdir(f'{SRC}/{name}'):continue
    u=int(m.group(1));a,b=entry(u);e=s[a:b];d=re.search(r'dir:"([^"]+)"',e).group(1);sd=f'{ROOT}/sprites/{d}/'
    old=Image.open(sd+'pose.webp').convert('RGBA');fw=old.width//4;oh=height(old.crop((0,0,fw,old.height)))*256/fw
    for f in('pose','fire_up','fire_down'):
        if BAK:os.makedirs(f'{BAK}/{d}',exist_ok=True);os.path.exists(sd+f+'.webp') and shutil.copy(sd+f+'.webp',f'{BAK}/{d}/{f}.webp')
        Image.open(f'{SRC}/{name}/{f}.png').convert('RGBA').save(sd+f+'.webp','WEBP',quality=88,method=6)
    nh=height(Image.open(sd+'pose.webp').convert('RGBA').crop((0,0,256,256)));ratio[str(u)]=round(oh/nh,3)
    c={k:v['point'] for k,v in json.load(open(f'{SRC}/{name}/contact.json',encoding='utf-8'))['contacts'].items()}
    n=re.sub(r'diag:\{up:\[[^\]]*\],down:\[[^\]]*\]\}','diag:{up:[%g,%g],down:[%g,%g]}'%(*c['fire_up'],*c['fire_down']),e)
    n=re.sub(r'mz:\[[^\]]*\]','mz:[%g,%g]'%tuple(c['fire']),n)
    for k in('dsz','doff'):n=re.sub(k+r':\{[^}]*\},?','',n)
    for k in('foff','auo'):n=re.sub(k+r':\[(?:\[[^\]]*\],?)*\],?','',n)
    s=s[:a]+n+s[b:];print(u,d,'키',round(oh),'->',nh,'x',ratio[str(u)]);print('  ',n[:200])
m=re.search(r'const KFIX3=(\{[^}]*\})',s);K=json.loads(m.group(1))
for u,f in ratio.items():K[u]=round(K.get(u,1)*f,3)
s=s[:m.start(1)]+json.dumps(K,separators=(',',':'))+s[m.end(1):]
open(P,'w',encoding='utf-8',newline='').write(s)
