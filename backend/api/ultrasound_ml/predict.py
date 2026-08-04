import os
import numpy as np
import tensorflow as tf
from .preprocess import preprocess_image
from .model import build_cnn_model
from .dataset_loader import load_dataset, CLASSES


class UltrasoundPredictor:
    def __init__(self, model_path: str, dataset_dir: str = None):
        self.model_path = model_path
        self.dataset_dir = dataset_dir
        os.makedirs(os.path.dirname(self.model_path), exist_ok=True)
        self.model = None
        self._ensure_model()

    def _ensure_model(self):
        if os.path.exists(self.model_path):
            try:
                self.model = tf.keras.models.load_model(self.model_path)
                return
            except Exception:
                pass
        # Train a quick model if not exists
        if self.dataset_dir and os.path.exists(self.dataset_dir):
            try:
                X, y = load_dataset(self.dataset_dir)
                model = build_cnn_model()
                model.fit(X, y, epochs=3, batch_size=32, validation_split=0.1, verbose=0)
                model.save(self.model_path)
                self.model = model
                return
            except Exception as e:
                print(f"Training failed: {e}")
        
        # As a fallback, build an untrained model
        self.model = build_cnn_model()
        self.model.save(self.model_path)

    def predict(self, image_path: str):
        img = preprocess_image(image_path)
        img_batch = np.expand_dims(img, axis=0)
        preds = self.model.predict(img_batch, verbose=0)[0]
        class_idx = int(np.argmax(preds))
        pred_class = CLASSES[class_idx] if class_idx < len(CLASSES) else "Normal"
        
        # Simple rules to derive Growth_Status and Risk_Level
        fetal_condition = pred_class
        growth_status = "Normal" if pred_class == "Normal" else "Delayed"
        risk_level = "low" if pred_class == "Normal" else "high"
        
        return {
            "fetal_condition": fetal_condition,
            "growth_status": growth_status,
            "risk_level": risk_level,
            "confidence": float(preds[class_idx]),
            "scores": {CLASSES[i]: float(preds[i]) for i in range(len(CLASSES))}
        }
