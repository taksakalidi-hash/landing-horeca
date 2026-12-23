export PG=i3.html
for r in "0 270" "270 480" "480 660" "660 885"; do node r.cjs seq fr3 $r & done; wait; rm -f fr3/*.l; ls fr3 | wc -l
