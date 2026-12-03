# 배경음·대사 압축(12-03): 배경음 56kbps 스테레오, 대사 48kbps 모노. 이미 낮으면 건너뜀.
#   py -X utf8 tools/compress_audio.py [파일…]   (없으면 sounds/bgm_*.mp3 + sounds/voice/*.mp3 전부)
import imageio_ffmpeg,subprocess,glob,os,sys,re
F=imageio_ffmpeg.get_ffmpeg_exe();R=os.path.dirname(os.path.abspath(__file__))+'/..'
fs=sys.argv[1:] or glob.glob(R+'/sounds/bgm_*.mp3')+glob.glob(R+'/sounds/voice/*.mp3')
for f in fs:
    voice='voice' in f.replace(chr(92),'/');kb=48 if voice else 56
    info=subprocess.run([F,'-hide_banner','-i',f],capture_output=True,text=True,errors='ignore').stderr
    m=re.search(r'(\d+) kb/s',info)
    if m and int(m.group(1))<=kb+12:continue  # 이미 압축됨(전체 bitrate는 헤더 때문에 조금 높게 나옴)
    t=f+'.tmp.mp3';subprocess.run([F,'-y','-loglevel','error','-i',f,'-codec:a','libmp3lame','-b:a',f'{kb}k','-ac','1' if voice else '2','-ar','44100',t],check=True);os.replace(t,f);print('압축',os.path.basename(f))
