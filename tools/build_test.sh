#!/usr/bin/env bash
# 시험판 만들기: tools/build_test.py 참고
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
py -X utf8 "$ROOT/tools/build_test.py" "${1:-$ROOT/index.html}"
