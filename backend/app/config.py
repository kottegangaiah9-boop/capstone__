import os

# System & Model Versioning Constants
MODEL_VERSION = "Random Forest Classifier v1.0"
MODEL_TRAINED_DATE = "2026-09-22"
MODEL_FEATURE_VERSION = "pima_clinical_v1.0"

# Application Classification Thresholds (Educational & Model Boundaries)
# These represent model probability classification boundaries, NOT clinical diagnostic thresholds.
LOWER_RISK_THRESHOLD = 0.40
HIGHER_RISK_THRESHOLD = 0.65

# Authoritative Single Source of Truth Model Feature Schema
# EXACT feature list and order expected by trained Random Forest pipeline
MODEL_FEATURE_SCHEMA = [
    {
        "name": "Pregnancies",
        "display_name": "Pregnancies",
        "unit": "count",
        "type": "float",
        "default": 0.0,
        "description": "Number of times pregnant (0 for males or non-applicable)"
    },
    {
        "name": "Glucose",
        "display_name": "Plasma Glucose",
        "unit": "mg/dL",
        "type": "float",
        "default": 120.0,
        "reference_range": "70 – 99 mg/dL (Fasting)"
    },
    {
        "name": "BloodPressure",
        "display_name": "Diastolic Blood Pressure",
        "unit": "mmHg",
        "type": "float",
        "default": 80.0,
        "reference_range": "< 80 mmHg"
    },
    {
        "name": "SkinThickness",
        "display_name": "Skin Fold Thickness",
        "unit": "mm",
        "type": "float",
        "default": 20.0,
        "reference_range": "10 – 30 mm"
    },
    {
        "name": "Insulin",
        "display_name": "2-Hour Serum Insulin",
        "unit": "µU/mL",
        "type": "float",
        "default": 80.0,
        "reference_range": "16 – 166 µU/mL"
    },
    {
        "name": "BMI",
        "display_name": "Body Mass Index (BMI)",
        "unit": "kg/m²",
        "type": "float",
        "default": 24.0,
        "reference_range": "18.5 – 24.9"
    },
    {
        "name": "DiabetesPedigreeFunction",
        "display_name": "Family History Factor",
        "unit": "score",
        "type": "float",
        "default": 0.15,
        "mapping": {
            "false": 0.15,
            "no": 0.15,
            "true": 0.55,
            "yes": 0.55,
            "high": 1.20
        }
    },
    {
        "name": "Age",
        "display_name": "Age",
        "unit": "years",
        "type": "float",
        "default": 35.0,
        "reference_range": "General Adult"
    }
]

MODEL_FEATURE_NAMES = [f["name"] for f in MODEL_FEATURE_SCHEMA]

# Standard Medical Disclaimer
STANDARD_MEDICAL_DISCLAIMER = (
    "Medical Disclaimer: This AI-generated assessment is intended for educational and "
    "health-awareness purposes only. It is not a clinical diagnosis and should not replace "
    "professional medical advice, diagnosis, or treatment. Discuss concerning results with a "
    "qualified healthcare professional."
)
