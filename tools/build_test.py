# 시험판: 본 빌드(index.html)에 디자인 확인 모드(design.js)와 시험용 추가(tools/test_*.js)를 붙여 test/index.html 로 만든다.
# 주소: https://pwj906.github.io/random-hero-td/test/   (그림 경로는 <base href="../">로 본 게임 것을 그대로 씀)
import sys,glob,os
root=os.path.dirname(os.path.abspath(__file__))+'/..';src=sys.argv[1] if len(sys.argv)>1 else root+'/index.html'
h=open(src,encoding='utf-8').read()
h=h.replace('<meta charset="utf-8">','<meta charset="utf-8"><base href="../">',1)
add=open(root+'/tools/design.js',encoding='utf-8').read()
for f in sorted(glob.glob(root+'/tools/test_*.js')):add+='\n'+open(f,encoding='utf-8').read()
i=h.rindex('</script>');h=h[:i]+'\n'+add+'\n'+h[i:]
os.makedirs(root+'/test',exist_ok=True);open(root+'/test/index.html','w',encoding='utf-8',newline='\n').write(h);print('시험판 → test/index.html')
