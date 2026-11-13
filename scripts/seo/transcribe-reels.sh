#!/bin/zsh
# Turkish transcripts of the downloaded Instagram reels (whisper.cpp).
# Usage: transcribe-reels.sh <model.bin>
# Skips reels that already have a transcript (an empty file counts as done:
# music-only reels legitimately produce no text). Delete a file to redo it.
# Output: campusglobal-instagram/transcripts/<id>.txt
# Two reels appear in both account folders with identical bytes; the id is
# shared, so the second copy is skipped automatically.
# Reels without an audio stream get an empty transcript (reported as NOAUDIO).
# whisper-cli can emit a stray invalid UTF-8 byte when it garbles a passage, so
# the output is passed through iconv -c (drops invalid bytes only).
set -e
setopt pipefail
MODEL=${1:?usage: transcribe-reels.sh <model.bin>}
IG=/Users/sucreistaken/Desktop/Projects/avrupa/campusglobal-instagram
OUT=$IG/transcripts
mkdir -p $OUT
TMP=$(mktemp -d -t reels)
trap 'rm -rf $TMP' EXIT
for f in $IG/campusgloball/*.mp4 $IG/campus.italya/*.mp4; do
  id=${${f:t:r}#*_UTC_}
  [[ -e $OUT/$id.txt ]] && continue
  wav=$TMP/$id.wav
  if [[ -z $(ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 $f) ]]; then
    echo "NOAUDIO $id"
    : > $OUT/$id.txt
    continue
  fi
  if ! ffmpeg -loglevel error -y -i $f -vn -ar 16000 -ac 1 $wav; then
    echo "FAILED $id (ffmpeg)"
    continue
  fi
  if whisper-cli -m $MODEL -l tr -nt -f $wav 2>/dev/null | iconv -f UTF-8 -t UTF-8 -c > $OUT/$id.txt.part; then
    mv $OUT/$id.txt.part $OUT/$id.txt
  else
    echo "FAILED $id (whisper-cli)"
    rm -f $OUT/$id.txt.part
  fi
  rm -f $wav
done
ls $OUT/*.txt | wc -l
