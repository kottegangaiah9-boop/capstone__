from flask import Blueprint, request, jsonify
from app.database import db
from app.models import HealthAssessment, ShapExplanation, Recommendation
from app.services.auth_service import login_required
from app.utils.validators import validate_health_input
from ml.predict import predict_diabetes
from ml.explain import explain_prediction
from app.services.recommendation_service import generate_recommendations

predict_bp = Blueprint('predict', __name__, url_prefix='/api')

@predict_bp.route('/predict', methods=['POST'])
@login_required
def predict():
    data = request.get_json() or {}
    user = request.current_user

    # 1. Validation
    is_valid, err_msg = validate_health_input(data)
    if not is_valid:
        return jsonify({"success": False, "message": err_msg}), 400

    try:
        # 2. ML Prediction (Calculates BMI independently)
        pred_res = predict_diabetes(data)
        
        # 3. SHAP Explanation
        shap_res = explain_prediction(data)

        # 4. Tailored Health Recommendations
        recs_list = generate_recommendations(pred_res, shap_res)

        # 5. Persist Assessment to Database
        assessment = HealthAssessment(
            user_id=user.id,
            age=int(data['age']),
            height=float(data['height']),
            weight=float(data['weight']),
            bmi=float(pred_res['calculated_bmi']),
            glucose=float(data['glucose']),
            blood_pressure=float(data['blood_pressure']),
            insulin=float(data['insulin']),
            family_history=str(data.get('family_history', 'false')),
            pregnancies=int(data.get('pregnancies', 0)),
            skin_thickness=float(data.get('skin_thickness', 20.0)),
            prediction=int(pred_res['prediction']),
            risk_label=str(pred_res['risk_label']),
            probability=float(pred_res['probability'])
        )

        db.session.add(assessment)
        db.session.flush() # Get assessment.id

        # Persist SHAP Explanations
        for exp in shap_res.get('features', []):
            shap_obj = ShapExplanation(
                assessment_id=assessment.id,
                feature_name=exp['feature_name'],
                display_name=exp['display_name'],
                feature_value=exp['feature_value'],
                shap_value=exp['shap_value'],
                impact=exp['impact']
            )
            db.session.add(shap_obj)

        # Persist Recommendations
        for r in recs_list:
            rec_obj = Recommendation(
                assessment_id=assessment.id,
                category=r['category'],
                recommendation=r['recommendation']
            )
            db.session.add(rec_obj)

        db.session.commit()

        # 6. Return response
        return jsonify({
            "success": True,
            "message": "Health assessment completed successfully.",
            "data": {
                "assessment_id": assessment.id,
                "prediction": pred_res['prediction'],
                "risk_label": pred_res['risk_label'],
                "probability": pred_res['probability'],
                "calculated_bmi": pred_res['calculated_bmi'],
                "created_at": assessment.created_at.isoformat(),
                "explanations": shap_res['features'],
                "recommendations": recs_list
            }
        }), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({"success": False, "message": f"Prediction service error: {str(e)}"}), 500
