from flask import Blueprint, request, jsonify
from app.models import HealthAssessment
from app.services.auth_service import login_required

compare_bp = Blueprint('compare', __name__, url_prefix='/api')

@compare_bp.route('/assessments/compare', methods=['GET'])
@login_required
def compare_assessments():
    user = request.current_user
    id1 = request.args.get('id1', type=int)
    id2 = request.args.get('id2', type=int)
    if not id1 or not id2:
        return jsonify({'success': False, 'message': 'Both id1 and id2 query parameters are required.'}), 400
    a1 = HealthAssessment.query.filter_by(id=id1, user_id=user.id).first()
    a2 = HealthAssessment.query.filter_by(id=id2, user_id=user.id).first()
    if not a1 or not a2:
        return jsonify({'success': False, 'message': 'One or both assessments not found or access denied.'}), 404
    d1 = a1.to_dict()
    d2 = a2.to_dict()
    fields = ['bmi', 'glucose', 'blood_pressure', 'insulin', 'probability']
    comparison = {}
    for f in fields:
        v1 = d1.get(f, 0) or 0
        v2 = d2.get(f, 0) or 0
        diff = round(v2 - v1, 2)
        if abs(diff) < 0.01:
            direction = 'unchanged'
        elif diff > 0:
            direction = 'increased'
        else:
            direction = 'decreased'
        comparison[f] = {
            'previous': v1,
            'current': v2,
            'change': diff,
            'direction': direction
        }
    return jsonify({
        'success': True,
        'data': {
            'assessment_1': d1,
            'assessment_2': d2,
            'comparison': comparison
        }
    }), 200
