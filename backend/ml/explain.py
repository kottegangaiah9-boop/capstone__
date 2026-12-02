import os
import json
import joblib
import numpy as np
import shap

import sys
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from ml.predict import predictor, MODEL_DIR
from app.config import MODEL_FEATURE_SCHEMA

BACKGROUND_PATH = os.path.join(MODEL_DIR, "background_data.pkl")

class DiabetesExplainer:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(DiabetesExplainer, cls).__new__(cls)
            cls._instance._init_explainer()
        return cls._instance

    def _init_explainer(self):
        self.model = predictor.model
        self.scaler = predictor.scaler
        self.feature_names = predictor.feature_names
        
        if os.path.exists(BACKGROUND_PATH):
            background_data = joblib.load(BACKGROUND_PATH)
            if len(background_data) > 100:
                background_data = background_data[:100]
            self.explainer = shap.TreeExplainer(self.model, data=background_data)
        else:
            self.explainer = shap.TreeExplainer(self.model)

    def explain(self, input_data: dict):
        raw_vector, bmi, pedigree_score = predictor.prepare_features(input_data)
        scaled_vector = self.scaler.transform(raw_vector)

        # Compute dynamic SHAP values
        shap_values_raw = self.explainer.shap_values(scaled_vector)

        if isinstance(shap_values_raw, list):
            shap_values = shap_values_raw[1][0]
            base_val = self.explainer.expected_value[1] if isinstance(self.explainer.expected_value, (list, np.ndarray)) else self.explainer.expected_value
            base_value = float(base_val)
        elif isinstance(shap_values_raw, np.ndarray) and len(shap_values_raw.shape) == 3:
            shap_values = shap_values_raw[0, :, 1]
            base_value = float(self.explainer.expected_value[1])
        else:
            shap_values = shap_values_raw[0]
            base_value = float(self.explainer.expected_value)

        # Single source of truth display map from config
        schema_map = {item["name"]: item for item in MODEL_FEATURE_SCHEMA}

        explanation_features = []
        for i, name in enumerate(self.feature_names):
            val = float(raw_vector[0][i])
            sv = float(shap_values[i])
            impact = "increases_risk" if sv > 0 else ("decreases_risk" if sv < 0 else "neutral")
            
            schema_item = schema_map.get(name, {})
            display_name = schema_item.get("display_name", name)

            explanation_features.append({
                "feature_name": name,
                "display_name": display_name,
                "feature_value": round(val, 2),
                "shap_value": round(sv, 4),
                "abs_shap_value": round(abs(sv), 4),
                "impact": impact,
                "interpretation": f"This feature ({display_name} = {round(val, 2)}) contributed to the model's prediction."
            })

        # Sort features by absolute contribution magnitude
        explanation_features.sort(key=lambda x: x["abs_shap_value"], reverse=True)

        return {
            "base_value": round(base_value, 4),
            "features": explanation_features
        }

explainer = DiabetesExplainer()

def explain_prediction(input_data: dict):
    return explainer.explain(input_data)
