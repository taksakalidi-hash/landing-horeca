# Avatar reel

1080x1920, 14.4 s looped video: a person made of particles falls apart and comes back, with live code underneath.

```
pip install numpy numba scipy opencv-python-headless pillow onnxruntime
python cutout.py photo.jpg cut.png u2net.onnx        # model: github.com/danielgatis/rembg, release v0.0.0
python sound.py sound.wav
python render.py --avatar cut.png --audio sound.wav --out reel.mp4    # about 1.5 min on 4 cores
```

Without `--avatar` a neutral stand-in figure is used. `--still 0.2,5,14` renders a contact sheet instead of the video.
