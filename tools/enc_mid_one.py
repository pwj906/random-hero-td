# 중거리 지정 8명 GPT zip(압축 푼 폴더, 여러 개 가능) → sprites/md*/ WebP.  python3 -I tools/enc_mid_one.py <폴더1> [<폴더2>]
# hit·shot은 큰 판에서 잘라 낸 옆 그림 조각이 붙어 와서, 가운데 덩어리만 남기고 hit은 타원 밖을 흐리게 지운다(재요청 그림이 오면 다시 돌린다).
import sys,os,numpy as np
from PIL import Image
from collections import deque
def label(m):  # 4방향 연결 덩어리 번호(scipy 없이)
    H,W=m.shape;lab=np.zeros((H,W),np.int32);n=0
    for y0,x0 in zip(*np.nonzero(m)):
        if lab[y0,x0]:continue
        n+=1;lab[y0,x0]=n;q=deque([(y0,x0)])
        while q:
            y,x=q.popleft()
            for yy,xx in((y-1,x),(y+1,x),(y,x-1),(y,x+1)):
                if 0<=yy<H and 0<=xx<W and m[yy,xx] and not lab[yy,xx]:lab[yy,xx]=n;q.append((yy,xx))
    return lab,n
def dilate(m,it=1):
    for _ in range(it):
        d=m.copy();d[1:]|=m[:-1];d[:-1]|=m[1:];d[:,1:]|=m[:,:-1];d[:,:-1]|=m[:,1:];m=d
    return m
G=os.path.dirname(os.path.abspath(__file__))+'/../sprites/'
N=['md1_blowgun','md2_yoyo','md3_revolver','md4_kunai','md5_hadoken','md6_spiritbow','md7_chain','md8_orbs']
HALO={'md5_hadoken','md6_spiritbow','md7_chain','md8_orbs'}
def dehalo(im):  # GPT가 남긴 하얀 테두리: 바깥 투명 영역과 이어진 밝은 무채색 픽셀을 지운다
    a=np.array(im).astype(np.int16);rgb=a[...,:3];al=a[...,3]
    mn=rgb.min(-1);sat=rgb.max(-1)-mn;halo=(al>0)&(sat<40)&(mn>140)
    lab,_=label(halo|(al==0));bg=set(np.unique(lab[al==0]))-{0}
    al=np.where(np.isin(lab,list(bg))&halo,0,al);edge=(al>0)&dilate(al==0);al=np.where(edge,al//2,al)
    a[...,3]=al;return Image.fromarray(a.astype(np.uint8))
def main_blob(im):  # 가운데(가장 큰) 덩어리와 그 주변만 남기고 떨어진 조각을 지운다
    a=np.array(im);al=a[...,3];lab,n=label(dilate(al>8,6))
    if n<2:return im
    sz=np.bincount(lab.ravel())[1:];keep=1+int(np.argmax(sz))
    a[...,3]=np.where(lab==keep,al,0);return Image.fromarray(a)
def oval(im,rx=76,ry=42):  # hit: 잘린 아래 변과 옆 그림 조각을 가운데 타원 밖으로 부드럽게 지운다
    a=np.array(im).astype(np.float32);H,W=a.shape[:2];yy,xx=np.mgrid[0:H,0:W]
    d=np.sqrt(((xx-W/2)/rx)**2+((yy-H/2)/ry)**2);a[...,3]*=np.clip((1.0-d)/.25,0,1)
    return Image.fromarray(a.astype(np.uint8))
def save(im,dst,size=None):
    if size and im.size!=size:im=im.resize(size,Image.LANCZOS)
    im.save(G+dst,'WEBP',quality=86,method=6)
for s in N:
    S=next((r.rstrip('/')+'/' for r in sys.argv[1:] if os.path.isdir(r+'/'+s)),None)
    if not S:print('없음',s);continue
    L=lambda k:Image.open(S+f'{s}/{k}.png').convert('RGBA')
    fx=lambda k:dehalo(L(k)) if s in HALO else L(k)
    os.makedirs(G+s,exist_ok=True)
    o=Image.new('RGBA',(1024,256))
    for i,k in enumerate(['idle','ready','fire','recover']):o.paste(L(k).resize((256,256),Image.LANCZOS),(i*256,0))
    save(o,f'{s}/pose.webp')
    for k in ['fire_up','fire_down']:save(L(k),f'{s}/{k}.webp',(256,256))
    for k in ['swing','swing_up','swing_down']:save(fx(k),f'{s}/{k}.webp',(256,256))
    save(main_blob(L('shot')),f'{s}/shot.webp',(192,192));save(oval(main_blob(L('hit'))),f'{s}/hit.webp',(192,192))
    if os.path.exists(S+f'{s}/aura.png'):save(L('aura'),f'{s}/aura.webp',(384,384))
print('ok')
