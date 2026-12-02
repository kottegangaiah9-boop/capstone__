from flask import Blueprint, request, jsonify, send_file
from app.database import db
from app.models import HealthAssessment, ShapExplanation, Recommendation
from app.services.auth_service import login_required
from app.services.report_service import generate_pdf_report

assessment_bp = Blueprint('assessments', __name__, url_prefix='/api/assessments')

@assessment_bp.route('', methods=['GET'])
@login_required
def get_assessments():
    user = request.current_user
    assessments = HealthAssessment.query.filter_by(user_id=user.id).order_by(HealthAssessment.created_at.desc()).all()
    return jsonify({
        "success": True,
        "data": [a.to_dict() for a in assessments]
    }), 200


@assessment_bp.route('/<int:assessment_id>', methods=['GET'])
@login_required
def get_assessment_detail(assessment_id):
    user = request.current_user
    assessment = HealthAssessment.query.filter_by(id=assessment_id, user_id=user.id).first()
    if not assessment:
        return jsonify({"success": False, "message": "Assessment not found or access denied."}), 404

    return jsonify({
        "success": True,
        "data": assessment.to_dict()
    }), 200


@assessment_bp.route('/<int:assessment_id>', methods=['DELETE'])
@login_required
def delete_assessment(assessment_id):
    user = request.current_user
    assessment = HealthAssessment.query.filter_by(id=assessment_id, user_id=user.id).first()
    if not assessment:
        return jsonify({"success": False, "message": "Assessment not found or access denied."}), 404

    try:
        db.session.delete(assessment)
        db.session.commit()
        return jsonify({"success": True, "message": "Assessment deleted successfully."}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"success": False, "message": f"Failed to delete assessment: {str(e)}"}), 500


@assessment_bp.route('/<int:assessment_id>/explanation', methods=['GET'])
@login_required
def get_assessment_explanation(assessment_id):
    user = request.current_user
    assessment = HealthAssessment.query.filter_by(id=assessment_id, user_id=user.id).first()
    if not assessment:
        return jsonify({"success": False, "message": "Assessment not found or access denied."}), 404

    explanations = [e.to_dict() for e in assessment.explanations]
    return jsonify({
        "success": True,
        "data": {
            "assessment_id": assessment.id,
            "risk_label": assessment.risk_label,
            "explanations": explanations
        }
    }), 200


@assessment_bp.route('/<int:assessment_id>/report', methods=['GET'])
@login_required
def download_pdf_report(assessment_id):
    user = request.current_user
    assessment = HealthAssessment.query.filter_by(id=assessment_id, user_id=user.id).first()
    if not assessment:
        return jsonify({"success": False, "message": "Assessment not found or access denied."}), 404

    mode = request.args.get('mode', 'detailed')
    try:
        pdf_buffer = generate_pdf_report(assessment.to_dict(), user.name, mode=mode)
        return send_file(
            pdf_buffer,
            as_attachment=True,
            download_name=f"diabetes_health_report_{assessment.id}_{mode}.pdf",
            mimetype="application/pdf"
        )
    except Exception as e:
        return jsonify({"success": False, "message": f"Failed to generate PDF report: {str(e)}"}), 500
