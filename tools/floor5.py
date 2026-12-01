# 옛 4x7 바닥(1200x1520) → 5x7 바닥(1300x1500).  python3 -I tools/floor5.py map_cave map_city ...
# 가운데: 칸 홈 선(x=400·600)에서 잘라 [칸0·1][칸1][칸2·3]으로 이어 5칸. 양옆 길 200→150, 위·아래 길 160→150, 칸 줄 높이 그대로.
import sys,os
from PIL import Image
G=os.path.dirname(os.path.abspath(__file__))+'/../ui/maps/'
def remap_y(im):  # 세로: 위 길 0-160→0-150, 칸 160-1280 그대로, 아래 길 1280-1440→1270-1420, 앞면 1440-1520→1420-1500
    W=im.width;o=Image.new('RGBA',(W,1500))
    for (a,b),(c,d) in [((0,160),(0,150)),((160,1280),(150,1270)),((1280,1440),(1270,1420)),((1440,1520),(1420,1500))]:
        o.paste(im.crop((0,a,W,b)).resize((W,d-c),Image.LANCZOS),(0,c))
    return o
for m in sys.argv[1:]:
    f=G+m+'/floor.webp';old=Image.open(f).convert('RGBA');assert old.size==(1200,1520),(m,old.size)
    mid=Image.new('RGBA',(1000,1520));x=0
    for a,b in [(200,600),(400,600),(600,1000)]:mid.paste(old.crop((a,0,b,1520)),(x,0));x+=b-a
    new=Image.new('RGBA',(1300,1520))
    new.paste(old.crop((0,0,200,1520)).resize((150,1520),Image.LANCZOS),(0,0));new.paste(mid,(150,0));new.paste(old.crop((1000,0,1200,1520)).resize((150,1520),Image.LANCZOS),(1150,0))
    remap_y(new).save(f,'WEBP',quality=88,method=6);print('ok',m)
