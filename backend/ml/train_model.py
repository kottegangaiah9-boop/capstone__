import os
import json
import joblib
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score, confusion_matrix

import sys
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app.config import MODEL_FEATURE_NAMES, MODEL_VERSION, MODEL_TRAINED_DATE
from ml.dataset.fetch_dataset import fetch_data, DATASET_PATH

MODEL_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "model")

def train_and_save_model():
    os.makedirs(MODEL_DIR, exist_ok=True)
    
    if not os.path.exists(DATASET_PATH):
        print("Dataset not found locally. Fetching dataset...")
        df = fetch_data()
    else:
        df = pd.read_csv(DATASET_PATH)

    print("Cleaning missing/invalid clinical values (zeros in Glucose, BloodPressure, etc.)...")
    zero_invalid_cols = ['Glucose', 'BloodPressure', 'SkinThickness', 'Insulin', 'BMI']
    for col in zero_invalid_cols:
        df[col] = df[col].replace(0, np.nan)
        df[col] = df[col].fillna(df[col].median())

    # Ensure EXACT feature alignment with MODEL_FEATURE_NAMES
    X = df[MODEL_FEATURE_NAMES]
    y = df['Outcome']

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    print("Training Random Forest Classifier...")
    model = RandomForestClassifier(
        n_estimators=120,
        max_depth=7,
        min_samples_split=4,
        random_state=42,
        class_weight='balanced'
    )
    model.fit(X_train_scaled, y_train)

    y_pred = model.predict(X_test_scaled)
    y_proba = model.predict_proba(X_test_scaled)[:, 1]

    acc = float(accuracy_score(y_test, y_pred))
    prec = float(precision_score(y_test, y_pred))
    rec = float(recall_score(y_test, y_pred))
    f1 = float(f1_score(y_test, y_pred))
    roc_auc = float(roc_auc_score(y_test, y_proba))
    cm = confusion_matrix(y_test, y_pred).tolist()

    metrics = {
        "model_version": MODEL_VERSION,
        "model_trained_date": MODEL_TRAINED_DATE,
        "accuracy": round(acc, 4),
        "precision": round(prec, 4),
        "recall": round(rec, 4),
        "f1_score": round(f1, 4),
        "roc_auc": round(roc_auc, 4),
        "confusion_matrix": cm,
        "sample_size": len(df),
        "test_size": len(y_test),
        "feature_names": MODEL_FEATURE_NAMES
    }

    print("Model Evaluation Metrics:")
    print(json.dumps(metrics, indent=2))

    # Save artifacts
    model_path = os.path.join(MODEL_DIR, "diabetes_model.pkl")
    scaler_path = os.path.join(MODEL_DIR, "scaler.pkl")
    features_path = os.path.join(MODEL_DIR, "feature_names.json")
    metrics_path = os.path.join(MODEL_DIR, "metrics.json")
    background_path = os.path.join(MODEL_DIR, "background_data.pkl")

    joblib.dump(model, model_path)
    joblib.dump(scaler, scaler_path)
    joblib.dump(X_train_scaled, background_path)

    with open(features_path, "w") as f:
        json.dump(MODEL_FEATURE_NAMES, f, indent=2)

    with open(metrics_path, "w") as f:
        json.dump(metrics, f, indent=2)

    print(f"Model and preprocessing assets successfully saved to {MODEL_DIR}")
    return metrics

if __name__ == "__main__":
    train_and_save_model()
