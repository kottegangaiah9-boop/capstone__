import pytest
import os
import json
from app import create_app
from app.database import db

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

def test_health_endpoint(client):
    rv = client.get('/api/health')
    assert rv.status_code == 200
    data = rv.get_json()
    assert data['status'] == 'online'

def test_auth_workflow(client):
    # Register
    reg_payload = {
        "name": "Jane Doe",
        "email": "jane@example.com",
        "password": "password123",
        "confirm_password": "password123"
    }
    rv = client.post('/api/auth/register', json=reg_payload)
    assert rv.status_code == 201
    data = rv.get_json()
    assert data['success'] is True
    token = data['data']['token']

    # Me
    rv_me = client.get('/api/auth/me', headers={"Authorization": f"Bearer {token}"})
    assert rv_me.status_code == 200
    assert rv_me.get_json()['data']['user']['email'] == "jane@example.com"

def test_prediction_workflow(client):
    # Register and get token
    reg_payload = {
        "name": "John Smith",
        "email": "john@example.com",
        "password": "password123",
        "confirm_password": "password123"
    }
    rv = client.post('/api/auth/register', json=reg_payload)
    token = rv.get_json()['data']['token']

    # Predict payload
    pred_payload = {
        "age": 45,
        "height": 170,
        "weight": 85,
        "glucose": 145,
        "blood_pressure": 85,
        "insulin": 150,
        "family_history": "true",
        "pregnancies": 2
    }

    rv_pred = client.post('/api/predict', json=pred_payload, headers={"Authorization": f"Bearer {token}"})
    assert rv_pred.status_code == 201
    pred_data = rv_pred.get_json()['data']
    assert 'prediction' in pred_data
    assert 'risk_label' in pred_data
    assert 'explanations' in pred_data
    assert 'recommendations' in pred_data
    assert pred_data['calculated_bmi'] == 29.41

    # Verify Dashboard
    rv_dash = client.get('/api/dashboard', headers={"Authorization": f"Bearer {token}"})
    assert rv_dash.status_code == 200
    dash_data = rv_dash.get_json()['data']
    assert dash_data['has_data'] is True
    assert dash_data['statistics']['total_assessments'] == 1
