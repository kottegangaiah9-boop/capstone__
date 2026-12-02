from flask import Blueprint, request, jsonify
from app.database import db
from app.services.auth_service import login_required
from app.utils.validators import validate_email, validate_password

profile_bp = Blueprint('profile', __name__, url_prefix='/api/profile')

@profile_bp.route('', methods=['GET'])
@login_required
def get_profile():
    user = request.current_user
    return jsonify({
        "success": True,
        "data": user.to_dict()
    }), 200


@profile_bp.route('', methods=['PUT'])
@login_required
def update_profile():
    user = request.current_user
    data = request.get_json() or {}
    
    name = data.get('name', '').strip()
    email = data.get('email', '').strip().lower()
    new_password = data.get('password', '')

    if name:
        user.name = name

    if email and email != user.email:
        if not validate_email(email):
            return jsonify({"success": False, "message": "Invalid email format."}), 400
        user.email = email

    if new_password:
        is_valid, msg = validate_password(new_password)
        if not is_valid:
            return jsonify({"success": False, "message": msg}), 400
        user.set_password(new_password)

    # Extended Health & Body Parameters
    if 'age' in data:
        user.age = int(data['age']) if data['age'] is not None and data['age'] != '' else None
    if 'height' in data:
        user.height = float(data['height']) if data['height'] is not None and data['height'] != '' else None
    if 'weight' in data:
        user.weight = float(data['weight']) if data['weight'] is not None and data['weight'] != '' else None
    if 'gender' in data:
        user.gender = str(data['gender']).strip()
    if 'medical_conditions' in data:
        user.medical_conditions = str(data['medical_conditions']).strip()
    if 'medical_history' in data:
        user.medical_history = str(data['medical_history']).strip()
    if 'family_history_notes' in data:
        user.family_history_notes = str(data['family_history_notes']).strip()
    if 'activity_level' in data:
        user.activity_level = str(data['activity_level']).strip()

    try:
        db.session.commit()
        return jsonify({
            "success": True,
            "message": "Profile and health history updated successfully.",
            "data": user.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"success": False, "message": f"Failed to update profile: {str(e)}"}), 500
