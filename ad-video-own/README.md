# Ролик AX Studio со своим текстом
Боль «клиент спросил цену и ушёл» → что делает сайт → условия. Без призыва в конце.
- `python3 voice.py <ru_RU-denis-medium.onnx>` — голос Piper (CC0) → `voice.wav`, `timing.js`; сцены сами встают по меткам
- `python3 audio.py` → `mix.wav`; `node render.js frames`; дальше ffmpeg, как в `../ad-video/README.md`
Барбершоп, кафе, пекарня и сообщения в ролике — примеры, не реальные клиенты.
