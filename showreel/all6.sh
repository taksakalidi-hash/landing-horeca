export PG=i6.html; mkdir -p fr6
seq 0 40 1086 | xargs -P 4 -I{} sh -c 'e=$(( {} + 40 )); [ $e -gt 1087 ] && e=1087; node r.cjs seq fr6 {} $e'
rm -f fr6/*.l; ls fr6 | grep -c jpg$
