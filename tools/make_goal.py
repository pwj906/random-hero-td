# 나가는 길(-1) 조각을 그 맵 바닥 그림에서 잘라 만든다: 위쪽 = 왼쪽 위 모서리 연석, 아래 = 왼쪽 직선 길, 오른쪽 절반은 왼쪽을 뒤집어 붙임.
#   py -X utf8 tools/make_goal.py map_meadow      → ui/maps/<맵>/goal.webp (150x110, 바닥 그림과 같은 해상도)
# 그리는 곳: game.js drawStart (x 0~PADX, y -0.95~+0.35 WT). THEMES 에 goal:1 이 있어야 쓴다.
import sys,os
import numpy as np
from PIL import Image,ImageOps
ROOT=os.path.dirname(os.path.abspath(__file__))+'/..';m=sys.argv[1]
f=Image.open(f'{ROOT}/ui/maps/{m}/floor.webp').convert('RGBA')
pw,ph,kh,sy=150,110,30,420
L=Image.new('RGBA',(pw//2,ph));L.paste(f.crop((0,0,pw//2,kh)),(0,0));L.paste(f.crop((0,sy,pw//2,sy+ph-kh)),(0,kh))
g=Image.new('RGBA',(pw,ph));g.paste(L,(0,0));g.paste(ImageOps.mirror(L),(pw//2,0))
a=np.asarray(g).astype(int).copy();r=a[0:kh,55:95];k=r[...,1]>r[...,0]+10;r[k,0],r[k,1],r[k,2]=118,78,46;a[0:kh,55:95]=r  # 가운데 연석 이음새에 낀 풀 → 이음새 그림자색
Image.fromarray(a.astype('uint8'),'RGBA').save(f'{ROOT}/ui/maps/{m}/goal.webp',quality=92,method=6)
