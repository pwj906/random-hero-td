# 원거리 지정 8명 개발자 전달본(ranged-single-dev, 압축 푼 폴더) → sprites/r*/ WebP.  python3 -I tools/enc_ranged_single.py <폴더>
# 몸 512칸(발 256,464) → 256칸. swing 384칸은 몸과 같은 표시 크기라 256으로, shot 384칸(앞끝 320,192) → 192칸(앞끝 160,96).
import sys,os
from PIL import Image
G=os.path.dirname(os.path.abspath(__file__))+'/../sprites/'
N=['r1_reed','r2_kestrel','r3_copper','r4_rime','r5_vesper','r6_echo','r7_thorn','r8_meridian']
S=sys.argv[1].rstrip('/')+'/'
def save(im,dst,size):
    im.resize(size,Image.LANCZOS).save(G+dst,'WEBP',quality=86,method=6)
for s in N:
    L=lambda k:Image.open(S+f'{s}/{k}.png').convert('RGBA')
    os.makedirs(G+s,exist_ok=True);o=Image.new('RGBA',(1024,256))
    for i,k in enumerate(['idle','ready','fire','recover']):o.paste(L(k).resize((256,256),Image.LANCZOS),(i*256,0))
    o.save(G+f'{s}/pose.webp','WEBP',quality=86,method=6)
    for k in ['fire_up','fire_down','swing','swing_up','swing_down']:save(L(k),f'{s}/{k}.webp',(256,256))
    save(L('shot'),f'{s}/shot.webp',(192,192));save(L('hit'),f'{s}/hit.webp',(192,192))
    if os.path.exists(S+f'{s}/aura.png'):
        au=L('aura')
        if s=='r8_meridian': # LV8 golden ring spilled into the next cells: shrink it to 72% around its centre (256,250)
            f=.72;n=round(512*f);sm=au.resize((n,n),Image.LANCZOS);au=Image.new('RGBA',(512,512));au.alpha_composite(sm,(round(256-256*f),round(250-250*f)))
        save(au,f'{s}/aura.webp',(384,384))
print('ok')
