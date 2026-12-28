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

## Чешская версия на основе первого ролика (34,4 с)

Первые 147 кадров (взрыв и машина) берутся из `film2.js`, остальное: `film3.js`, `art3.js`, `w3d3.js`.
Нужен сервер в этой папке: `python3 -m http.server 8123 --bind 127.0.0.1`.

    python3 audio2.py && bash all2.sh   # кадры fr2 и a2.wav
    python3 audio3.py && bash all3.sh && bash enc3.sh

## Текущая чешская версия: без машины, медленные визитки (38,6 с)

`film4.js` + `w3d4.js` + `art3.js`, рендер с разрешением 1,5x. Кадры fr2 и a2.wav нужны только для вступления.

    python3 opening.py && python3 audio4.py && bash all4.sh && bash enc4.sh

## Продуктовый ролик в стиле интерфейса (36,2 с, 129,2 BPM)

`film5.js` (сцены: `SC`, время в долях такта) + `ui5.js` (макеты и курсоры). Бистро U Karla и все цифры вымышлены.

    python3 audio5.py && mkdir -p fr5 && bash all5.sh && bash enc5.sh

## Та же лента в 3D (36,2 с)

`film6.js` + `stage.js` (процедурные PBR-карты, планарное отражение, объёмный свет, InstancedMesh, блум и цветокоррекция) + `ui6.js`.
Фото: Unsplash (Unsplash License), burger2.jpg = photo-1586190848861-99aa4a171e90, pasta2.jpg = photo-1551892374-ecf8754cf8b0.

    python3 audio5.py && bash all6.sh && bash enc6.sh

## Звук «кино» для 3D-ролика
`sounds6.sh` скачивает записи (все CC0), `SND=sounds python3 audio6.py` собирает `a6.wav`, `enc6s.sh` подкладывает звук к готовому видео без пережатия картинки.

## Мягкий звук для 3D-ролика (выбранное направление)
`python3 audio7.py` собирает `a7.wav` (та же музыка, что в `audio5.py`, с округлыми тембрами), `enc7s.sh` подкладывает его к видео.

## История гостя и взрыв бургера (32 с)

`film7.js` (порядок сцен `SC`) + `guest7.js` (ночь, гость, телефон, взрыв бургера, кухня, оплата) + `stage.js`, `ui6.js`. Сцены системы, предметов и финала взяты из `film6.js` со сдвигом по времени.
Слои бургера вырезаны из `burger2.jpg` и дорисованы под соседями; скрипты в `tools7/` (пути внутри рассчитаны на рабочую папку, модели SAM2, LaMa и Depth Anything V2 скачиваются отдельно).
Фото Pexels (Pexels License): out 6103827, guest 6279107, hand 6279108, grill 8365312, котлета 31587899, томаты 8771640. Экран телефона нарисован поверх пустого экрана на снимке.
Имя гостя, бистро и все цифры вымышлены.

    python3 audio8.py && bash all7.sh && bash enc8.sh
