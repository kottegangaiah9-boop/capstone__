import json
import os
import joblib
from flask import Blueprint, jsonify

model_bp = Blueprint('model', __name__, url_prefix='/api/model')

MODEL_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'ml', 'model')

@model_bp.route('/evaluation', methods=['GET'])
def get_model_evaluation():
    metrics_path = os.path.join(MODEL_DIR, 'metrics.json')
    if not os.path.exists(metrics_path):
        return jsonify({'success': False, 'message': 'Model metrics not found. Please retrain the model.'}), 404
    with open(metrics_path, 'r') as f:
        metrics = json.load(f)
    return jsonify({'success': True, 'data': metrics}), 200

@model_bp.route('/feature-importance', methods=['GET'])
def get_feature_importance():
    try:
        model_path = os.path.join(MODEL_DIR, 'diabetes_model.pkl')
        features_path = os.path.join(MODEL_DIR, 'feature_names.json')
        if not os.path.exists(model_path) or not os.path.exists(features_path):
            return jsonify({'success': False, 'message': 'Model artifacts not found.'}), 404
        model = joblib.load(model_path)
        with open(features_path, 'r') as f:
            feature_names = json.load(f)
        importances = model.feature_importances_.tolist()
        importance_list = sorted(
            [{'feature': n, 'importance': round(v, 4)} for n, v in zip(feature_names, importances)],
            key=lambda x: x['importance'], reverse=True
        )
        return jsonify({'success': True, 'data': {'feature_importance': importance_list}}), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
