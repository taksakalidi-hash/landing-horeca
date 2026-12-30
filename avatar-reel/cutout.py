"""python cutout.py photo.jpg out.png u2net.onnx  - removes the background so that only the person (or character) becomes particles."""
import sys, numpy as np, cv2, onnxruntime as ort
im = cv2.imread(sys.argv[1], cv2.IMREAD_COLOR); h, w = im.shape[:2]
x = cv2.resize(im, (320, 320), interpolation=cv2.INTER_AREA)[..., ::-1].astype(np.float32); x = (x / x.max() - [.485, .456, .406]) / [.229, .224, .225]
o = ort.SessionOptions(); o.intra_op_num_threads = 1
s = ort.InferenceSession(sys.argv[3], o, providers=["CPUExecutionProvider"])
m = s.run(None, {s.get_inputs()[0].name: x.transpose(2, 0, 1)[None].astype(np.float32)})[0][0, 0]
m = cv2.resize((m - m.min()) / (np.ptp(m) + 1e-6), (w, h), interpolation=cv2.INTER_CUBIC); m = np.clip((m - .35) / .4, 0, 1)
cv2.imwrite(sys.argv[2], np.dstack([im, (m * 255).astype(np.uint8)]))
