# только звук: видео копируется без пережатия
ffmpeg -v error -y -i ../AX-Studio-produkt-3D.mp4 -i a6.wav -map 0:v -map 1:a -c:v copy -af "volume=${1:-0}dB,alimiter=limit=0.84:attack=2:release=60:level=0:latency=1" -ar 48000 -c:a aac -b:a 320k -shortest -movflags +faststart ../AX-Studio-kino.mp4
