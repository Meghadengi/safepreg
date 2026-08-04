"""
Risk Prediction Module for Miscarriage Risk Detection
"""

import os
import numpy as np
import joblib
from typing import Dict, List


class MiscarriageRiskPredictor:
    """Predictor for miscarriage risk assessment"""
    
    def __init__(self):
        self.model_dir = os.path.join(os.path.dirname(__file__), 'saved_models')
        self.model_path = os.path.join(self.model_dir, 'miscarriage_risk_model.pkl')
        self.scaler_path = os.path.join(self.model_dir, 'miscarriage_scaler.pkl')
        self.encoder_path = os.path.join(self.model_dir, 'miscarriage_encoder.pkl')
        
        self.model = None
        self.scaler = None
        self.encoder = None
        self.feature_names = ['Age', 'SystolicBP', 'DiastolicBP', 'BS', 'BodyTemp', 'HeartRate', 
                             'PulsePressure', 'BP_Ratio', 'BS_Squared']
        
        self._load_models()
    
    def _load_models(self):
        """Load trained model, scaler, and encoder"""
        try:
            if os.path.exists(self.model_path):
                self.model = joblib.load(self.model_path)
                self.scaler = joblib.load(self.scaler_path)
                self.encoder = joblib.load(self.encoder_path)
                print("✅ Miscarriage risk model loaded successfully")
            else:
                print("⚠️ Miscarriage risk model not found. Please train the model first.")
        except Exception as e:
            print(f"❌ Error loading model: {str(e)}")
    
    def _engineer_features(self, data: Dict) -> np.ndarray:
        """Engineer features from input data"""
        pulse_pressure = data['SystolicBP'] - data['DiastolicBP']
        bp_ratio = data['SystolicBP'] / (data['DiastolicBP'] + 1)
        bs_squared = data['BS'] ** 2
        
        features = np.array([[
            data['Age'], data['SystolicBP'], data['DiastolicBP'],
            data['BS'], data['BodyTemp'], data['HeartRate'],
            pulse_pressure, bp_ratio, bs_squared
        ]])
        
        return features
    
    def predict(self, data: Dict) -> Dict:
        """Predict miscarriage risk"""
        if self.model is None:
            return {'error': 'Model not loaded', 'risk_level': 'unknown'}
        
        try:
            features = self._engineer_features(data)
            features_scaled = self.scaler.transform(features)
            
            prediction = self.model.predict(features_scaled)[0]
            probabilities = self.model.predict_proba(features_scaled)[0]
            
            risk_level = self.encoder.inverse_transform([prediction])[0]
            confidence = float(np.max(probabilities))
            
            recommendations = self._generate_recommendations(risk_level, data)
            
            return {
                'risk_level': risk_level.lower(),
                'risk_score': float(probabilities[prediction]),
                'confidence': confidence,
                'recommendations': recommendations
            }
            
        except Exception as e:
            return {'error': str(e), 'risk_level': 'unknown'}
    
    def _generate_recommendations(self, risk_level: str, data: Dict) -> List[str]:
        """Generate recommendations based on risk level"""
        if 'high' in risk_level.lower():
            return [
                "⚠️ URGENT: Immediate consultation with obstetrician required",
                "🏥 Consider hospitalization for monitoring",
                "🛏️ Complete bed rest recommended",
                "📞 Keep emergency contacts available"
            ]
        elif 'mid' in risk_level.lower():
            return [
                "⚠️ Schedule checkup within 3-5 days",
                "📊 Monitor vitals daily",
                "🥗 Follow balanced diet",
                "💧 Stay hydrated"
            ]
        else:
            return [
                "✅ Continue healthy lifestyle",
                "📅 Regular prenatal checkups",
                "🧘‍♀️ Practice prenatal yoga",
                "🥗 Maintain balanced diet"
            ]
