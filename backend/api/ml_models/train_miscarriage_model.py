"""
Miscarriage Risk Detection Model Training Script
Based on Maternal Health Risk Dataset from Kaggle
"""

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from imblearn.over_sampling import SMOTE
from xgboost import XGBClassifier
import joblib
import os
from collections import Counter

# Configuration
MODEL_DIR = os.path.join(os.path.dirname(__file__), 'saved_models')
os.makedirs(MODEL_DIR, exist_ok=True)

MODEL_PATH = os.path.join(MODEL_DIR, 'miscarriage_risk_model.pkl')
SCALER_PATH = os.path.join(MODEL_DIR, 'miscarriage_scaler.pkl')
ENCODER_PATH = os.path.join(MODEL_DIR, 'miscarriage_encoder.pkl')


def load_and_preprocess_data(csv_path):
    """
    Load and preprocess the maternal health dataset
    
    Args:
        csv_path: Path to the CSV file
        
    Returns:
        X_train, X_test, y_train, y_test, scaler, label_encoder, feature_names
    """
    print("📊 Loading dataset...")
    df = pd.read_csv(csv_path)
    print(f"✅ Dataset loaded: {df.shape[0]} rows, {df.shape[1]} columns")
    print(f"\nColumns: {list(df.columns)}")
    print(f"\nFirst few rows:\n{df.head()}")
    
    # Feature Engineering
    print("\n🔧 Engineering features...")
    df['PulsePressure'] = df['SystolicBP'] - df['DiastolicBP']
    df['BP_Ratio'] = df['SystolicBP'] / (df['DiastolicBP'] + 1)
    df['BS_Squared'] = df['BS'] ** 2
    
    # Drop any missing values
    df.dropna(inplace=True)
    print(f"✅ After cleaning: {df.shape[0]} rows")
    
    # Separate features and target
    X = df.drop("RiskLevel", axis=1)
    y = df["RiskLevel"]
    
    feature_names = X.columns.tolist()
    print(f"\n📋 Features: {feature_names}")
    print(f"\n🎯 Target distribution:\n{y.value_counts()}")
    
    # Encode target variable
    le = LabelEncoder()
    y_encoded = le.fit_transform(y)
    print(f"\n🔢 Encoded classes: {le.classes_}")
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X, y_encoded, test_size=0.2, random_state=42, stratify=y_encoded
    )
    print(f"\n✂️ Train set: {X_train.shape[0]}, Test set: {X_test.shape[0]}")
    
    # Apply SMOTE for class balancing
    print("\n⚖️ Applying SMOTE for class balancing...")
    print(f"Before SMOTE: {Counter(y_train)}")
    
    smote = SMOTE(random_state=42, sampling_strategy='not majority')
    X_train_res, y_train_res = smote.fit_resample(X_train, y_train)
    
    print(f"After SMOTE: {Counter(y_train_res)}")
    
    # Scale features
    print("\n📏 Scaling features...")
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train_res)
    X_test_scaled = scaler.transform(X_test)
    
    return X_train_scaled, X_test_scaled, y_train_res, y_test, scaler, le, feature_names


def train_model(X_train, y_train, X_test, y_test):
    """
    Train XGBoost model with optimized hyperparameters
    
    Args:
        X_train: Training features
        y_train: Training labels
        X_test: Test features
        y_test: Test labels
        
    Returns:
        Trained model
    """
    print("\n🚀 Training XGBoost model...")
    
    model = XGBClassifier(
        n_estimators=1200,
        max_depth=8,
        learning_rate=0.05,
        subsample=0.9,
        colsample_bytree=0.9,
        gamma=0.1,
        tree_method='hist',
        random_state=42,
        eval_metric='mlogloss',
        n_jobs=-1
    )
    
    # Train with early stopping
    model.fit(
        X_train, y_train,
        eval_set=[(X_test, y_test)],
        verbose=False
    )
    
    print("✅ Model training completed!")
    return model


def evaluate_model(model, X_test, y_test, label_encoder):
    """
    Evaluate model performance
    
    Args:
        model: Trained model
        X_test: Test features
        y_test: Test labels
        label_encoder: Label encoder for class names
    """
    print("\n📊 Evaluating model...")
    
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    
    print(f"\n✅ Test Accuracy: {accuracy*100:.2f}%")
    print("\n📋 Classification Report:")
    print(classification_report(y_test, y_pred, target_names=label_encoder.classes_))
    print("\n🔢 Confusion Matrix:")
    print(confusion_matrix(y_test, y_pred))
    
    return accuracy


def save_model(model, scaler, label_encoder):
    """
    Save trained model, scaler, and encoder
    
    Args:
        model: Trained model
        scaler: Fitted scaler
        label_encoder: Fitted label encoder
    """
    print(f"\n💾 Saving model to {MODEL_DIR}...")
    
    joblib.dump(model, MODEL_PATH)
    joblib.dump(scaler, SCALER_PATH)
    joblib.dump(label_encoder, ENCODER_PATH)
    
    print("✅ Model, scaler, and encoder saved successfully!")
    print(f"   - Model: {MODEL_PATH}")
    print(f"   - Scaler: {SCALER_PATH}")
    print(f"   - Encoder: {ENCODER_PATH}")


def main(csv_path):
    """
    Main training pipeline
    
    Args:
        csv_path: Path to the maternal health CSV dataset
    """
    print("=" * 60)
    print("🏥 MISCARRIAGE RISK DETECTION MODEL TRAINING")
    print("=" * 60)
    
    # Load and preprocess data
    X_train, X_test, y_train, y_test, scaler, le, feature_names = load_and_preprocess_data(csv_path)
    
    # Train model
    model = train_model(X_train, y_train, X_test, y_test)
    
    # Evaluate model
    accuracy = evaluate_model(model, X_test, y_test, le)
    
    # Save model
    save_model(model, scaler, le)
    
    print("\n" + "=" * 60)
    print(f"🎉 TRAINING COMPLETED! Final Accuracy: {accuracy*100:.2f}%")
    print("=" * 60)
    
    return model, scaler, le, feature_names


if __name__ == "__main__":
    import sys
    
    if len(sys.argv) < 2:
        print("Usage: python train_miscarriage_model.py <path_to_csv>")
        print("\nExample:")
        print("  python train_miscarriage_model.py data/Maternal_Health_Risk_Data.csv")
        sys.exit(1)
    
    csv_path = sys.argv[1]
    
    if not os.path.exists(csv_path):
        print(f"❌ Error: File not found: {csv_path}")
        sys.exit(1)
    
    main(csv_path)
