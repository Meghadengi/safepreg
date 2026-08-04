"""
AI Model for Nutrition Prediction
Uses PyTorch for nutrient requirement prediction based on user profile
"""
import torch
import torch.nn as nn
import numpy as np
import os
from pathlib import Path


class NutritionPredictor(nn.Module):
    """
    PyTorch model for predicting daily nutrient requirements
    Input: age, weight, height, trimester, activity_level, glucose_level
    Output: calories, protein, carbs, fats, iron, calcium, folic_acid, vitamin_d
    """
    def __init__(self, input_size=10, hidden_size=64, output_size=8):
        super(NutritionPredictor, self).__init__()
        self.fc1 = nn.Linear(input_size, hidden_size)
        self.relu1 = nn.ReLU()
        self.dropout1 = nn.Dropout(0.2)
        self.fc2 = nn.Linear(hidden_size, hidden_size)
        self.relu2 = nn.ReLU()
        self.dropout2 = nn.Dropout(0.2)
        self.fc3 = nn.Linear(hidden_size, output_size)
        
    def forward(self, x):
        x = self.fc1(x)
        x = self.relu1(x)
        x = self.dropout1(x)
        x = self.fc2(x)
        x = self.relu2(x)
        x = self.dropout2(x)
        x = self.fc3(x)
        return x


class NutritionAI:
    """
    Wrapper class for nutrition prediction
    """
    def __init__(self, model_path=None):
        self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        self.model = NutritionPredictor()
        
        # Load pre-trained model if available
        if model_path and os.path.exists(model_path):
            try:
                self.model.load_state_dict(torch.load(model_path, map_location=self.device))
                self.model.eval()
                self.model_loaded = True
            except Exception as e:
                print(f"Warning: Could not load model from {model_path}: {e}")
                self.model_loaded = False
        else:
            self.model_loaded = False
            # Initialize with demo weights for testing
            self._initialize_demo_weights()
        
        self.model.to(self.device)
    
    def _initialize_demo_weights(self):
        """Initialize model with reasonable demo weights for testing"""
        # This creates a simple linear relationship for demo purposes
        pass
    
    def _encode_profile(self, profile):
        """
        Encode user profile into model input tensor
        
        Args:
            profile: dict with keys: age, weight_kg, height_cm, trimester, 
                     diet_type, glucose_level_mg_dl, activity_level, symptoms
        
        Returns:
            torch.Tensor: encoded profile
        """
        # Activity level encoding
        activity_map = {
            'sedentary': 1.2,
            'light': 1.375,
            'moderate': 1.55,
            'active': 1.725,
            'very_active': 1.9
        }
        
        # Diet type encoding
        diet_map = {
            'vegetarian': 0,
            'non_vegetarian': 1,
            'mixed': 0.5
        }
        
        # Extract features
        age = profile.get('age', 28)
        weight = profile.get('weight_kg', 60)
        height = profile.get('height_cm', 160)
        trimester = profile.get('trimester', 2)
        activity = activity_map.get(profile.get('activity_level', 'light'), 1.375)
        diet_type = diet_map.get(profile.get('diet_type', 'mixed'), 0.5)
        glucose = profile.get('glucose_level_mg_dl', 90) / 100.0  # Normalize
        
        # BMI
        bmi = weight / ((height / 100) ** 2)
        
        # Symptom flags
        symptoms = profile.get('symptoms', [])
        has_nausea = 1 if 'nausea' in symptoms else 0
        has_anemia = 1 if 'anemia' in symptoms else 0
        
        # Create feature vector
        features = [
            age / 100.0,  # Normalize age
            weight / 100.0,  # Normalize weight
            height / 200.0,  # Normalize height
            trimester / 3.0,  # Normalize trimester
            bmi / 30.0,  # Normalize BMI
            activity,
            diet_type,
            glucose,
            has_nausea,
            has_anemia
        ]
        
        return torch.tensor(features, dtype=torch.float32).unsqueeze(0)
    
    def predict_nutrients(self, profile):
        """
        Predict daily nutrient requirements
        
        Args:
            profile: dict with user profile data
        
        Returns:
            dict: predicted nutrient requirements
        """
        # Encode profile
        input_tensor = self._encode_profile(profile).to(self.device)
        
        # Predict
        with torch.no_grad():
            if self.model_loaded:
                output = self.model(input_tensor)
                output = output.cpu().numpy()[0]
            else:
                # Use rule-based fallback if model not loaded
                output = self._rule_based_prediction(profile)
        
        # Decode output
        nutrients = {
            'calories': max(1800, min(2800, float(output[0]) * 2200 + 2000)),
            'protein_g': max(60, min(100, float(output[1]) * 30 + 70)),
            'carbs_g': max(200, min(350, float(output[2]) * 100 + 250)),
            'fats_g': max(50, min(90, float(output[3]) * 30 + 60)),
            'iron_mg': max(25, min(35, float(output[4]) * 10 + 27)),
            'calcium_mg': max(1000, min(1300, float(output[5]) * 200 + 1000)),
            'folic_acid_mcg': max(500, min(800, float(output[6]) * 200 + 600)),
            'vitamin_d_iu': max(400, min(800, float(output[7]) * 300 + 600))
        }
        
        return nutrients
    
    def _rule_based_prediction(self, profile):
        """
        Fallback rule-based prediction when ML model is not available
        Based on WHO and ICMR guidelines
        """
        trimester = profile.get('trimester', 2)
        weight = profile.get('weight_kg', 60)
        activity_level = profile.get('activity_level', 'light')
        
        # Base metabolic rate (Harris-Benedict)
        age = profile.get('age', 28)
        height = profile.get('height_cm', 160)
        bmr = 655 + (9.6 * weight) + (1.8 * height) - (4.7 * age)
        
        # Activity multiplier
        activity_multipliers = {
            'sedentary': 1.2,
            'light': 1.375,
            'moderate': 1.55,
            'active': 1.725,
            'very_active': 1.9
        }
        multiplier = activity_multipliers.get(activity_level, 1.375)
        
        # Pregnancy additional calories
        trimester_calories = {
            1: 0,      # No additional calories in 1st trimester
            2: 340,    # Additional 340 kcal in 2nd trimester
            3: 452     # Additional 452 kcal in 3rd trimester
        }
        
        base_calories = bmr * multiplier
        total_calories = base_calories + trimester_calories.get(trimester, 340)
        
        # Macronutrient distribution (ICMR guidelines)
        protein_g = weight * 1.1 + (trimester * 5)  # Additional protein for pregnancy
        carbs_g = (total_calories * 0.55) / 4  # 55% from carbs
        fats_g = (total_calories * 0.25) / 9   # 25% from fats
        
        # Micronutrients (ICMR pregnancy recommendations)
        iron_mg = 35 if trimester >= 2 else 30
        calcium_mg = 1200
        folic_acid_mcg = 500 if trimester == 1 else 600
        vitamin_d_iu = 600
        
        # Return as numpy array matching model output format
        return np.array([
            (total_calories - 2000) / 2200,
            (protein_g - 70) / 30,
            (carbs_g - 250) / 100,
            (fats_g - 60) / 30,
            (iron_mg - 27) / 10,
            (calcium_mg - 1000) / 200,
            (folic_acid_mcg - 600) / 200,
            (vitamin_d_iu - 600) / 300
        ])


# Global instance
_nutrition_ai = None


def get_nutrition_ai():
    """Get or create global NutritionAI instance"""
    global _nutrition_ai
    if _nutrition_ai is None:
        model_path = Path(__file__).parent / 'data' / 'nutrition_model.pt'
        _nutrition_ai = NutritionAI(model_path if model_path.exists() else None)
    return _nutrition_ai


def predict_nutrients(profile):
    """
    Convenience function to predict nutrients
    
    Args:
        profile: dict with user profile data
    
    Returns:
        dict: predicted nutrient requirements
    """
    ai = get_nutrition_ai()
    return ai.predict_nutrients(profile)
