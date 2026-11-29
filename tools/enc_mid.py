# 중거리 범위 8명 GPT zip(압축 푼 폴더) → sprites/mid_*/ WebP.  python3 -I tools/enc_mid.py <압축 푼 폴더>
import sys,os,numpy as np
from PIL import Image
from scipy import ndimage
S=sys.argv[1].rstrip('/')+'/';G=os.path.dirname(os.path.abspath(__file__))+'/../sprites/'
M={'m1_slingshot':'mid_slingshot','m2_bomb':'mid_bomb','m3_grenade':'mid_grenade','m4_barrel':'mid_shotgun',
   'm5_light':'mid_light','m6_fire':'mid_fire','m7_arcane':'mid_arcane','m8_star':'mid_star'}
HALO={'m5_light','m6_fire','m7_arcane','m8_star'}
def L(p):return Image.open(S+p).convert('RGBA')
def dehalo(im):  # GPT가 남긴 하얀 테두리: 바깥 투명 영역과 이어진 밝은 무채색 픽셀을 지운다
    a=np.array(im).astype(np.int16);rgb=a[...,:3];al=a[...,3]
    mn=rgb.min(-1);sat=rgb.max(-1)-mn
    halo=(al>0)&(sat<40)&(mn>140)
    lab,_=ndimage.label(halo|(al==0))
    bg=set(np.unique(lab[al==0]))-{0}
    m=np.isin(lab,list(bg))&halo
    al=np.where(m,0,al)
    # 남은 가장자리 1px도 반투명으로
    edge=(al>0)&ndimage.binary_dilation(al==0)
    al=np.where(edge,al//2,al)
    a[...,3]=al;return Image.fromarray(a.astype(np.uint8))
def save(im,dst,size=None):
    if size and im.size!=size:im=im.resize(size,Image.LANCZOS)
    im.save(G+dst,'WEBP',quality=86,method=6)
for s,d in M.items():
    os.makedirs(G+d,exist_ok=True)
    o=Image.new('RGBA',(1024,256))
    for i,k in enumerate(['idle','ready','fire','recover']):o.paste(L(f'{s}/{k}.png').resize((256,256),Image.LANCZOS),(i*256,0))
    save(o,f'{d}/pose.webp')
    fx=lambda k:dehalo(L(f'{s}/{k}.png')) if s in HALO else L(f'{s}/{k}.png')
    save(fx('swing'),f'{d}/swing.webp',(256,256))  # 384 칸이 공격 그림과 같은 좌표
    save(fx('shot'),f'{d}/shot.webp',(192,192))
    save(fx('hit'),f'{d}/hit.webp');save(fx('impact'),f'{d}/impact.webp')
    if os.path.exists(S+f'{s}/aura.png'):save(L(f'{s}/aura.png'),f'{d}/aura.webp',(384,384))
print('ok')
