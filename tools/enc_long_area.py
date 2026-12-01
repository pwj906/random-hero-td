# 원거리 범위 8명 GPT zip(압축 푼 폴더, 여러 개 가능) → sprites/lr*/ WebP.  python3 -I tools/enc_long_area.py <폴더1> [<폴더2>]
# 하늘로 쏘아 올리는 4자세 + 대각선(fire_up/down·swing_up/down, 있는 폴더에서만). 효과는 GPT가 한 장에 하나씩 깨끗하게 그려 와서 잘라 내지 않는다.
import sys,os
from PIL import Image
G=os.path.dirname(os.path.abspath(__file__))+'/../sprites/'
N=['lr1_firecracker','lr2_acidbug','lr3_barrel','lr4_blizzard','lr5_rocket','lr6_arcane','lr7_lich','lr8_stardragon']
def save(im,dst,size=None):
    if size and im.size!=size:im=im.resize(size,Image.LANCZOS)
    im.save(G+dst,'WEBP',quality=86,method=6)
for s in N:
    S=next((r.rstrip('/')+'/' for r in sys.argv[1:] if os.path.isdir(r+'/'+s)),None)
    if not S:print('없음',s);continue
    L=lambda k:Image.open(S+f'{s}/{k}.png').convert('RGBA')
    os.makedirs(G+s,exist_ok=True)
    o=Image.new('RGBA',(1024,256))
    for i,k in enumerate(['idle','ready','fire','recover']):o.paste(L(k).resize((256,256),Image.LANCZOS),(i*256,0))
    save(o,f'{s}/pose.webp');save(L('swing'),f'{s}/swing.webp',(256,256))
    save(L('shot'),f'{s}/shot.webp',(192,192));save(L('hit'),f'{s}/hit.webp',(256,256))
    if os.path.exists(S+f'{s}/aura.png'):save(L('aura'),f'{s}/aura.webp',(384,384))
for s in N:  # 대각선 자세: 받은 폴더 중 fire_up이 있는 곳
    D=next((r.rstrip('/')+'/' for r in sys.argv[1:] if os.path.exists(r+'/'+s+'/fire_up.png')),None)
    if not D:continue
    for k in ['fire_up','fire_down','swing_up','swing_down']:save(Image.open(D+f'{s}/{k}.png').convert('RGBA'),f'{s}/{k}.webp',(256,256))
print('ok')
