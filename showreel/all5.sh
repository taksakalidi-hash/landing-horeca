export PG=i5.html
for r in "0 240" "240 500" "500 760" "760 1088"; do node r.cjs seq fr5 $r & done; wait; rm -f fr5/*.l; ls fr5 | grep -c jpg$
