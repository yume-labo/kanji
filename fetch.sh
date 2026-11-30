#!/bin/sh
# KanjiVG(CC BY-SA 3.0)の筆順SVGを data/ に取得する（list.txt の80字分）
mkdir -p data
while read c h; do
  [ -z "$h" ] && continue
  [ -f "data/$h.svg" ] || curl -sS -f -o "data/$h.svg" "https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/$h.svg" || echo "FAIL $c"
done < list.txt
