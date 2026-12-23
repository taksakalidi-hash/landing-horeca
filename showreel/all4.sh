export PG=i4.html
for r in "0 300" "300 545" "545 720" "720 1065"; do node r.cjs seq fr4 $r & done; wait; rm -f fr4/*.l; ls fr4 | wc -l
