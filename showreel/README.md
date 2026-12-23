# AX Studio showreel (27 с, 1080×1920, 30 fps)

Ролик целиком рисуется кодом: canvas + three.js, звук синтезирует `audio.py`.

    npm ci && pip install numpy scipy
    python3 -m http.server 8123 --bind 127.0.0.1 &
    python3 audio.py && bash all.sh && bash enc.sh

Нужны Playwright с Chromium и ffmpeg. Тайминг сцен: `SC` в `film.js`, этикетки: `art.js`, 3D: `w3d.js`.
Все бренды вымышлены. Бюст: The Metropolitan Museum of Art, Open Access (CC0), объект 248722. Шрифты: Fontsource (OFL).

## Чешская версия (31,2 с, 150 BPM)

    python3 audio2.py && bash all2.sh && bash enc2.sh

Сцены и переходы: `SC` и `TX` в `film2.js`, макеты: `art2.js`.
- Автомобиль: Car Concept, Eric Chadwick / Darmstadt Graphics Group GmbH, CC BY 4.0 (изменены стёкла и номерной знак), glTF-Sample-Assets.
- Авокадо: Microsoft, CC0. HDR-панорамы взяты из примеров three.js.
