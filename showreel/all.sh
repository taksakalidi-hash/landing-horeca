rm -rf fr; for l in "0 90;525 562" "90 180;562 600;700 720" "180 270;480 525;600 622" "270 420"; do (IFS=';'; for r in $l; do IFS=' '; node r.cjs seq fr $r; done) & done; wait
for l in "420 480" "622 645" "645 700" "720 810"; do node r.cjs seq fr $l & done; wait; ls fr | wc -l
