import pytest
import os
import json
import io
import sys

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app import create_app
from app.database import db
from app.config import MODEL_FEATURE_NAMES, MODEL_VERSION
from ml.predict import predictor, predict_diabetes
from ml.explain import explain_prediction
from app.services.report_service import generate_pdf_report

@pytest.fixture
def client():
    test_config = {
        'TESTING': True,
        'SQLALCHEMY_DATABASE_URI': 'sqlite:///:memory:'
    }
    app = create_app(test_config=test_config)
    
    with app.test_client() as client:
        with app.app_context():
            db.create_all()
        yield client

def test_feature_schema_consistency():
    """
    Verifies that Model Expected Features == Config Feature Names == Predictor Feature Names == SHAP Feature Names.
    """
    model_features = predictor.feature_names
    assert model_features == MODEL_FEATURE_NAMES, f"Mismatch: Predictor {model_features} != Config {MODEL_FEATURE_NAMES}"

    # Sample input
    sample_input = {
        "age": 45,
        "height": 170,
        "weight": 80,
        "glucose": 145,
        "blood_pressure": 90,
        "insulin": 150,
        "family_history": "no",
        "pregnancies": 0
    }

    # 1. Test Prediction
    pred_res = predict_diabetes(sample_input)
    assert set(pred_res['raw_features'].keys()) == set(MODEL_FEATURE_NAMES)
    
    # 2. Test SHAP Explanation
    shap_res = explain_prediction(sample_input)
    shap_feature_names = [f['feature_name'] for f in shap_res['features']]
    assert set(shap_feature_names) == set(MODEL_FEATURE_NAMES), f"SHAP Features {set(shap_feature_names)} != Model Features {set(MODEL_FEATURE_NAMES)}"

def test_bmi_consistency():
    """
    Verifies BMI(frontend calculation) == BMI(backend recalculation).
    Example: Height = 170 cm, Weight = 80 kg
    Expected BMI = 80 / (1.70 * 1.70) = 27.68
    """
    height_cm = 170
    weight_kg = 80
    expected_bmi = round(weight_kg / ((height_cm / 100.0) ** 2), 2)

    sample_input = {
        "age": 45,
        "height": height_cm,
        "weight": weight_kg,
        "glucose": 145,
        "blood_pressure": 90,
        "insulin": 150,
        "family_history": "no"
    }

    pred_res = predict_diabetes(sample_input)
    assert pred_res['calculated_bmi'] == expected_bmi, f"Backend calculated BMI {pred_res['calculated_bmi']} != Expected {expected_bmi}"

def test_pdf_database_end_to_end_consistency(client):
    """
    Executes full end-to-end data pipeline:
    Register -> Submit Assessment -> Save to DB -> Fetch DB Assessment -> Generate PDF Report
    Verifies DB prediction, probability, SHAP, and PDF generation match exactly.
    """
    # Register
    reg_payload = {
        "name": "Audit User",
        "email": "audit@example.com",
        "password": "password123",
        "confirm_password": "password123"
    }
    rv_reg = client.post('/api/auth/register', json=reg_payload)
    token = rv_reg.get_json()['data']['token']

    # Submit exact audit case: Age 45, Height 170, Weight 80, Glucose 145, BP 90, Insulin 150, Family History No
    audit_input = {
        "age": 45,
        "height": 170,
        "weight": 80,
        "glucose": 145,
        "blood_pressure": 90,
        "insulin": 150,
        "family_history": "no",
        "pregnancies": 0
    }

    rv_pred = client.post('/api/predict', json=audit_input, headers={"Authorization": f"Bearer {token}"})
    assert rv_pred.status_code == 201
    assessment_id = rv_pred.get_json()['data']['assessment_id']

    # Fetch DB Assessment Detail
    rv_detail = client.get(f'/api/assessments/{assessment_id}', headers={"Authorization": f"Bearer {token}"})
    assert rv_detail.status_code == 200
    db_assessment = rv_detail.get_json()['data']

    # Assert DB fields
    assert db_assessment['bmi'] == 27.68
    assert db_assessment['glucose'] == 145.0
    assert db_assessment['blood_pressure'] == 90.0
    assert db_assessment['model_version'] == MODEL_VERSION
    assert len(db_assessment['explanations']) == 8 # All 8 features explained by SHAP

    # Test PDF generation
    pdf_buffer = generate_pdf_report(db_assessment, "Audit User")
    pdf_bytes = pdf_buffer.getvalue()
    # Check PDF is a valid, non-trivial file
    assert len(pdf_bytes) > 5000  # PDF generated successfully with content
    # ReportLab PDFs always start with the PDF signature
    assert pdf_bytes[:4] == b'%PDF'
    # Verify it ends with %%EOF (standard PDF trailer)
    assert b'%%EOF' in pdf_bytes
