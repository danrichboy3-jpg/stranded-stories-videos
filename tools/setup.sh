#!/bin/bash
# One-time (idempotent) setup for a fresh machine. Safe to re-run.
set -e
cd "$(dirname "$0")/.."
CACHE="${STRANDED_CACHE:-$HOME/.cache/stranded}"; mkdir -p "$CACHE"
[ -d node_modules/three ] || npm install --no-audit --no-fund >/dev/null
python3 -c "import kokoro_onnx, soundfile, scipy, fontTools" 2>/dev/null || pip install --break-system-packages -q kokoro-onnx soundfile scipy fonttools brotli
[ -s "$CACHE/kokoro.onnx" ] || curl -sSL -o "$CACHE/kokoro.onnx" https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.int8.onnx
[ -s "$CACHE/voices.bin" ] || curl -sSL -o "$CACHE/voices.bin" https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
[ -s "$CACHE/LuckiestGuy.ttf" ] || python3 -c "
from fontTools.ttLib import TTFont; f=TTFont('node_modules/@fontsource/luckiest-guy/files/luckiest-guy-latin-400-normal.woff2'); f.flavor=None; f.save('$CACHE/LuckiestGuy.ttf')"
command -v ffmpeg >/dev/null || { echo "ffmpeg missing"; exit 1; }
echo "setup ok ($CACHE)"
