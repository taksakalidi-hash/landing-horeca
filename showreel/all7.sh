export PG=i7.html; mkdir -p fr7
seq 0 24 960 | xargs -P 4 -I{} sh -c 'e=$(( {} + 24 )); [ $e -gt 961 ] && e=961; node r.cjs seq fr7 {} $e'
ls fr7 | grep -c jpg$
