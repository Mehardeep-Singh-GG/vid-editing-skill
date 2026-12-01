#!/usr/bin/env bash
set -euo pipefail

# Sequential BT.709 / yuv420p / AAC-256k renderer for Remotion Three.js compositions.
# Usage: ./render_template.sh <CompId> [OutputBaseName] [AudioWavPath]
COMP="${1:?Usage: $0 <CompId> [OutputBaseName] [AudioWavPath]}"
NAME="${2:-$COMP}"
AUDIO_WAV="${3:-public/music.wav}"

mkdir -p out
SILENT_MP4="out/silent_${COMP}.mp4"
FINAL_MP4="out/${NAME}.mp4"

# Cap headless Chromium concurrency automatically on <= 10 GB RAM hosts to avoid WebGL swap stalls.
CONCURRENCY="${REMOTION_CONCURRENCY:-4}"
if command -v sysctl >/dev/null 2>&1; then
  MEM_BYTES=$(sysctl -n hw.memsize 2>/dev/null || echo 0)
  if [ "$MEM_BYTES" -gt 0 ] && [ "$MEM_BYTES" -le 10737418240 ]; then
    CONCURRENCY="${REMOTION_CONCURRENCY:-2}"
  fi
fi

echo "Rendering ${COMP} (concurrency=${CONCURRENCY}) -> ${SILENT_MP4}..."
npx remotion render src/index.ts "${COMP}" "${SILENT_MP4}" \
  --codec=h264 \
  --crf=17 \
  --pixel-format=yuv420p \
  --color-space=bt709 \
  --gl=angle \
  --concurrency="${CONCURRENCY}" \
  --muted \
  --log=error

if [ ! -f "${AUDIO_WAV}" ]; then
  if [ "${ALLOW_SILENT:-0}" = "1" ]; then
    cp "${SILENT_MP4}" "${FINAL_MP4}"
    echo "WARNING: ${AUDIO_WAV} missing; copied silent render to ${FINAL_MP4}"
    exit 0
  fi
  echo "ERROR: ${AUDIO_WAV} not found. Build mastered audio first (or set ALLOW_SILENT=1)." >&2
  exit 1
fi

echo "Muxing ${AUDIO_WAV} (AAC 256k 48kHz stereo, BT.709 limited range) -> ${FINAL_MP4}..."
ffmpeg -v error -y \
  -i "${SILENT_MP4}" \
  -i "${AUDIO_WAV}" \
  -map 0:v:0 -map 1:a:0 \
  -c:v copy \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv \
  -c:a aac -b:a 256k -ar 48000 -ac 2 \
  -shortest -movflags +faststart \
  "${FINAL_MP4}"

ffmpeg -v error -y -i "${AUDIO_WAV}" -lavfi showspectrumpic=s=1600x500:legend=1:scale=log "out/${NAME}_spectrum.png"
echo "Done: ${FINAL_MP4}"
