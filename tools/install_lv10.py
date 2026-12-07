# LV10 6명(GPT lv10_heroes_01-06.zip, 512칸 전달본)을 게임 크기(256칸)로 바꿔 sprites/<폴더>에 넣는다.
#   py -X utf8 tools/install_lv10.py <풀어 둔 폴더(lv10_m_single 등이 들어 있는 곳)>
# - pose.webp = poses.png(idle·ready·fire·recover) 반, fire_up/down·swing*·aura·hit·impact·shot 모두 반
# - 뮤제트(r_area) hit는 운석이 떨어지는 점을 폭발 기준점(가로 가운데, 세로 hy .72)으로 옮김
import os,sys,json
from PIL import Image
ROOT=os.path.dirname(os.path.abspath(__file__))+'/..'
SRC=sys.argv[1]
H=['lv10_m_single','lv10_m_area','lv10_s_single','lv10_s_area','lv10_r_single','lv10_r_area']
def save(im,p):im.save(p,'WEBP',quality=88,method=6,alpha_quality=95)
for h in H:
  s=f'{SRC}/{h}/';d=f'{ROOT}/sprites/{h}/';os.makedirs(d,exist_ok=True)
  im=Image.open(s+'poses.png').convert('RGBA');save(im.resize((im.width//2,im.height//2),Image.LANCZOS),d+'pose.webp')
  for f in['fire_up','fire_down','swing','swing_up','swing_down','aura','hit','impact','shot']:
    if not os.path.exists(s+f+'.png'):continue
    im=Image.open(s+f+'.png').convert('RGBA')
    if h=='lv10_r_area' and f=='hit':
      o=Image.new('RGBA',im.size);o.alpha_composite(im,(384-336,553-292));im=o
    save(im.resize((im.width//2,im.height//2),Image.LANCZOS),d+f+'.webp')
  c=json.load(open(s+'contact.json',encoding='utf-8'))['contacts']
  print(h,{k:[v['x']/2,v['y']/2] for k,v in c.items()},sorted(os.listdir(d)))
