#!/usr/bin/env bash
# 배포 묶음(20MB 제한용, 12-09): 게임에 필요한 파일만 ../rh_pack/ 폴더와 ../rh_pack.zip 으로 만든다.
#   빼는 것: src/ tools/ test/ *.md *.py (빌드하면 src는 index.html 안에 합쳐짐)
#   bash tools/pack.sh
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)";cd "$ROOT"
bash tools/build.sh >/dev/null
OUT="$ROOT/../rh_pack";rm -rf "$OUT" "$OUT.zip";mkdir -p "$OUT"
git ls-files --cached --others --exclude-standard | grep -v '^src/\|^tools/\|^test/\|\.md$\|\.py$' | while read -r f; do [ -f "$f" ] && mkdir -p "$OUT/$(dirname "$f")" && cp "$f" "$OUT/$f"; done
py -X utf8 -c "
import os,zipfile,sys
o=sys.argv[1];t=0;n=0
z=zipfile.ZipFile(o+'.zip','w',zipfile.ZIP_DEFLATED)
for d,_,fs in os.walk(o):
  for f in fs:p=os.path.join(d,f);t+=os.path.getsize(p);n+=1;z.write(p,os.path.relpath(p,o))
z.close();print('묶음 파일 %d개 %.2fMB · zip %.2fMB'%(n,t/1e6,os.path.getsize(o+'.zip')/1e6))" "$OUT"
