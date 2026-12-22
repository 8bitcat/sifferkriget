#!/bin/bash
# alla lägen i prov13 i fyra delar samtidigt -> tools/out/omritning/ui-*-efter.png
cd "$(dirname "$0")/.."; P=${PORT:-8978}; mkdir -p tools/out/log tools/out/omritning
L=${*:-$(tr -d '\r' < tools/lagen.txt)}; for i in 0 1 2 3; do D=$(echo $L | tr ' ' '\n' | awk "NR%4==$i"); [ -n "$D" ] && node tools/prov13.mjs $D --port $P > tools/out/log/p$i.txt 2>&1 & done; wait
cat tools/out/log/p[0-3].txt; for x in $L; do cp shots/p13-$x.png tools/out/omritning/ui-$x-efter.png; done
