from flask import Blueprint, request, jsonify
from app.models import HealthAssessment
from app.services.auth_service import login_required

dashboard_bp = Blueprint('dashboard', __name__, url_prefix='/api')

@dashboard_bp.route('/dashboard', methods=['GET'])
@login_required
def get_dashboard_data():
    user = request.current_user
    assessments = HealthAssessment.query.filter_by(user_id=user.id).order_by(HealthAssessment.created_at.asc()).all()

    if not assessments:
        return jsonify({
            "success": True,
            "data": {
                "has_data": False,
                "latest_assessment": None,
                "statistics": {
                    "total_assessments": 0,
                    "current_risk": "No Data",
                    "current_bmi": None,
                    "current_glucose": None
                },
                "bmi_history": [],
                "glucose_history": [],
                "risk_history": []
            }
        }), 200

    latest = assessments[-1].to_dict()
    total_count = len(assessments)

    bmi_history = [{"date": a.created_at.strftime("%b %d"), "bmi": round(a.bmi, 2)} for a in assessments]
    glucose_history = [{"date": a.created_at.strftime("%b %d"), "glucose": round(a.glucose, 1)} for a in assessments]
    risk_history = [{"date": a.created_at.strftime("%b %d"), "risk": a.risk_label, "probability": round(a.probability, 2)} for a in assessments]

    return jsonify({
        "success": True,
        "data": {
            "has_data": True,
            "latest_assessment": latest,
            "statistics": {
                "total_assessments": total_count,
                "current_risk": latest["risk_label"],
                "current_bmi": latest["bmi"],
                "current_glucose": latest["glucose"]
            },
            "bmi_history": bmi_history,
            "glucose_history": glucose_history,
            "risk_history": risk_history
        }
    }), 200


@dashboard_bp.route('/trends', methods=['GET'])
@login_required
def get_trends_data():
    user = request.current_user
    assessments = HealthAssessment.query.filter_by(user_id=user.id).order_by(HealthAssessment.created_at.asc()).all()

    if not assessments:
        return jsonify({
            "success": True,
            "data": {
                "has_data": False,
                "trends": []
            }
        }), 200

    trends_data = []
    for a in assessments:
        trends_data.append({
            "id": a.id,
            "date": a.created_at.strftime("%b %d, %Y"),
            "bmi": round(a.bmi, 2),
            "glucose": round(a.glucose, 1),
            "blood_pressure": round(a.blood_pressure, 1),
            "insulin": round(a.insulin, 1),
            "probability": round(a.probability, 4),
            "risk_label": a.risk_label
        })

    return jsonify({
        "success": True,
        "data": {
            "has_data": True,
            "trends": trends_data
        }
    }), 200
