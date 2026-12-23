rm -rf fr2; export PG=i2.html
for l in "0 96;672 768" "96 192;576 672" "192 288;480 576" "288 480"; do (IFS=';'; for r in $l; do IFS=' '; node r.cjs seq fr2 $r; done) & done; wait
node r.cjs seq fr2 768 816 & node r.cjs seq fr2 816 936 & wait; ls fr2 | wc -l
