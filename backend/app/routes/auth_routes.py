from flask import Blueprint, request, jsonify
from app.database import db
from app.models import User
from app.services.auth_service import generate_token, login_required
from app.utils.validators import validate_email, validate_password

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    name = data.get('name', '').strip()
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')
    confirm_password = data.get('confirm_password', '')

    if not name or not email or not password:
        return jsonify({"success": False, "message": "All fields are required."}), 400

    if not validate_email(email):
        return jsonify({"success": False, "message": "Please enter a valid email address."}), 400

    is_valid_pw, pw_msg = validate_password(password)
    if not is_valid_pw:
        return jsonify({"success": False, "message": pw_msg}), 400

    if password != confirm_password:
        return jsonify({"success": False, "message": "Passwords do not match."}), 400

    existing_user = User.query.filter_by(email=email).first()
    if existing_user:
        return jsonify({"success": False, "message": "An account with this email already exists."}), 409

    try:
        user = User(name=name, email=email)
        user.set_password(password)
        db.session.add(user)
        db.session.commit()

        token = generate_token(user.id)
        return jsonify({
            "success": True,
            "message": "Registration successful.",
            "data": {
                "token": token,
                "user": user.to_dict()
            }
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"success": False, "message": f"Registration failed: {str(e)}"}), 500


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')

    if not email or not password:
        return jsonify({"success": False, "message": "Email and password are required."}), 400

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({"success": False, "message": "Invalid email or password."}), 401

    token = generate_token(user.id)
    return jsonify({
        "success": True,
        "message": "Login successful.",
        "data": {
            "token": token,
            "user": user.to_dict()
        }
    }), 200


@auth_bp.route('/logout', methods=['POST'])
@login_required
def logout():
    return jsonify({"success": True, "message": "Logout successful."}), 200


@auth_bp.route('/me', methods=['GET'])
@login_required
def me():
    return jsonify({
        "success": True,
        "data": {
            "user": request.current_user.to_dict()
        }
    }), 200
