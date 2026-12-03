#!/bin/sh
set -e
export PATH="$HOME/.local/bin:$PATH"
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$(cd "$HERE/../.." && pwd)}
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
cd "$LIB"

.venv/bin/python core/tts/tts_zh.py "$HERE/lines.json" "$HERE/voices"
.venv/bin/python core/tts/asr_check.py "$HERE/lines.json" "$HERE/voices" --lang zh
node core/render/events.mjs "$HERE" --size 1080x1920
node core/render/readcheck.mjs "$HERE" --size 1080x1920 --q texts=1 --step 0.25
node core/render/video.mjs "$HERE" --fps 12 --size 540x960 --workers 3 --out "$HERE/out/video_540.mp4"
ffmpeg -y -loglevel error -i "$HERE/out/video_540.mp4" -vf "scale=1080:1920:flags=lanczos,fps=24" -c:v libx264 -preset medium -crf 14 -pix_fmt yuv420p "$HERE/out/video.mp4"
"$LIB/.venv/bin/python" "$HERE/mix.py"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/ichigo-ichie.mp4" 24 0
.venv/bin/python core/render/srt.py "$HERE/cues.json" "$HERE/subtitles_zh.srt"
node core/render/still.mjs "$HERE" 24.0 --size 1080x1920 --out "$HERE/out" --prefix poster
mv "$HERE/out/poster24.0.jpg" "$HERE/poster.jpg" 2>/dev/null || cp "$HERE/out/stills/t_22.5.jpg" "$HERE/poster.jpg"
