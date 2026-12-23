# AX Studio showreel (27 с, 1080×1920, 30 fps)

Ролик целиком рисуется кодом: canvas + three.js, звук синтезирует `audio.py`.

    npm ci && pip install numpy scipy
    python3 -m http.server 8123 --bind 127.0.0.1 &
    python3 audio.py && bash all.sh && bash enc.sh

Нужны Playwright с Chromium и ffmpeg. Тайминг сцен: `SC` в `film.js`, этикетки: `art.js`, 3D: `w3d.js`.
Все бренды вымышлены. Бюст: The Metropolitan Museum of Art, Open Access (CC0), объект 248722. Шрифты: Fontsource (OFL).
