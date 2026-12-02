import os
import json
import joblib
import numpy as np

import sys
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app.config import (
    MODEL_FEATURE_NAMES,
    MODEL_VERSION,
    LOWER_RISK_THRESHOLD,
    HIGHER_RISK_THRESHOLD
)

MODEL_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "model")
MODEL_PATH = os.path.join(MODEL_DIR, "diabetes_model.pkl")
SCALER_PATH = os.path.join(MODEL_DIR, "scaler.pkl")

class DiabetesPredictor:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(DiabetesPredictor, cls).__new__(cls)
            cls._instance._load_model()
        return cls._instance

    def _load_model(self):
        if not os.path.exists(MODEL_PATH) or not os.path.exists(SCALER_PATH):
            raise FileNotFoundError("Trained model or scaler not found. Please run train_model.py first.")
        
        self.model = joblib.load(MODEL_PATH)
        self.scaler = joblib.load(SCALER_PATH)
        self.feature_names = MODEL_FEATURE_NAMES

    def prepare_features(self, input_data: dict):
        """
        Maps user input dict to exact feature vector expected by the model.
        Features: ['Pregnancies', 'Glucose', 'BloodPressure', 'SkinThickness', 'Insulin', 'BMI', 'DiabetesPedigreeFunction', 'Age']
        """
        # Independent Backend BMI Calculation
        height_m = float(input_data.get('height', 170)) / 100.0
        weight_kg = float(input_data.get('weight', 70))
        bmi = round(weight_kg / (height_m * height_m), 2)

        # Family History mapping to DiabetesPedigreeFunction
        pedigree_raw = input_data.get('diabetes_pedigree_function', input_data.get('family_history'))
        if isinstance(pedigree_raw, (int, float)):
            pedigree = float(pedigree_raw)
        elif isinstance(pedigree_raw, bool):
            pedigree = 0.55 if pedigree_raw else 0.15
        elif isinstance(pedigree_raw, str):
            p_lower = pedigree_raw.lower()
            if p_lower in ['high', 'strong']:
                pedigree = 1.20
            elif p_lower in ['true', 'yes', 'moderate']:
                pedigree = 0.55
            else:
                pedigree = 0.15
        else:
            pedigree = 0.15

        pregnancies = float(input_data.get('pregnancies', 0))
        glucose = float(input_data.get('glucose', 120))
        bp = float(input_data.get('blood_pressure', 80))
        skin_thickness = float(input_data.get('skin_thickness', 20))
        insulin = float(input_data.get('insulin', 80))
        age = float(input_data.get('age', 35))

        # Vector MUST match MODEL_FEATURE_NAMES in exact position
        feature_vector = [pregnancies, glucose, bp, skin_thickness, insulin, bmi, pedigree, age]
        return np.array(feature_vector).reshape(1, -1), bmi, pedigree

    def predict(self, input_data: dict):
        raw_vector, calculated_bmi, pedigree_score = self.prepare_features(input_data)
        scaled_vector = self.scaler.transform(raw_vector)

        prediction_val = int(self.model.predict(scaled_vector)[0])
        probabilities = self.model.predict_proba(scaled_vector)[0]
        model_probability = float(probabilities[1])

        # Define clear risk labels using configurable application classification thresholds
        if model_probability >= HIGHER_RISK_THRESHOLD:
            risk_label = "Higher Risk"
        elif model_probability >= LOWER_RISK_THRESHOLD:
            risk_label = "Moderate Risk"
        else:
            risk_label = "Lower Risk"

        return {
            "prediction": prediction_val,
            "risk_label": risk_label,
            "probability": round(model_probability, 4),
            "calculated_bmi": calculated_bmi,
            "pedigree_score": pedigree_score,
            "model_version": MODEL_VERSION,
            "raw_features": {name: float(val) for name, val in zip(self.feature_names, raw_vector[0])}
        }

predictor = DiabetesPredictor()

def predict_diabetes(input_data: dict):
    return predictor.predict(input_data)
