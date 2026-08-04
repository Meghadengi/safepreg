import os
import numpy as np
from typing import Tuple
from PIL import Image

CLASSES = ["Normal", "Abnormal"]


def load_dataset(dataset_dir: str, img_size=(128, 128)) -> Tuple[np.ndarray, np.ndarray]:
    X = []
    y = []
    normal_aliases = {"normal", "benign", "healthy"}
    abnormal_aliases = {"abnormal", "malignant", "pathologic", "pathological"}
    allowed_ext = (".png", ".jpg", ".jpeg")
    for root, _, files in os.walk(dataset_dir):
        dirname = os.path.basename(root).lower()
        cls_idx = None
        if dirname in normal_aliases:
            cls_idx = 0
        elif dirname in abnormal_aliases:
            cls_idx = 1
        if cls_idx is None:
            continue
        for f in files:
            if f.lower().endswith(allowed_ext):
                path = os.path.join(root, f)
                try:
                    img = Image.open(path).convert('L').resize(img_size)
                    arr = np.array(img, dtype=np.float32) / 255.0
                    arr = np.expand_dims(arr, axis=-1)
                    X.append(arr)
                    y.append(cls_idx)
                except Exception:
                    continue
    if not X:
        raise RuntimeError(f"No images found in dataset_dir={dataset_dir} matching class aliases.")
    X = np.stack(X)
    y = np.array(y, dtype=np.int64)
    return X, y
