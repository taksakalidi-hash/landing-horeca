# Рекламный ролик AX Studio (1080×1920, 48,8 с)
- `index.html` — сцены и тексты; откройте в браузере для просмотра без звука
- `python3 audio.py` — голос + музыка + эффекты → `mix.wav`
- `node render.js frames` — кадры 30 fps, затем:
  `ffmpeg -framerate 30 -i frames/%05d.jpg -i mix.wav -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:v libx264 -crf 22 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart ax-studio-reklama.mp4`
