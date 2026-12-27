# мягкий звук: видео копируется без пережатия
ffmpeg -v error -y -i ../AX-Studio-produkt-3D.mp4 -i a7.wav -map 0:v -map 1:a -c:v copy -af "volume=${1:-0}dB,alimiter=limit=0.8:attack=5:release=120:level=0:latency=1" -ar 48000 -c:a aac -b:a 320k -shortest -movflags +faststart ../AX-Studio-soft.mp4
