import os
import jwt
from datetime import datetime, timedelta
from functools import wraps
from flask import request, jsonify
from app.models import User

SECRET_KEY = os.getenv("SECRET_KEY", "diabetes-health-secret-key-2026-capstone-prod-change-in-env")

def generate_token(user_id: int):
    payload = {
        "user_id": user_id,
        "exp": datetime.utcnow() + timedelta(days=7),
        "iat": datetime.utcnow()
    }
    return jwt.encode(payload, SECRET_KEY, algorithm="HS256")

def decode_token(token: str):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        return payload["user_id"]
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None

def login_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get("Authorization")
        if not auth_header:
            return jsonify({"success": False, "message": "Authentication token missing."}), 401
        
        parts = auth_header.split()
        if len(parts) != 2 or parts[0].lower() != "bearer":
            return jsonify({"success": False, "message": "Invalid authorization header format."}), 401

        token = parts[1]
        user_id = decode_token(token)
        if not user_id:
            return jsonify({"success": False, "message": "Invalid or expired token."}), 401

        user = User.query.get(user_id)
        if not user:
            return jsonify({"success": False, "message": "User account not found."}), 401

        request.current_user = user
        return f(*args, **kwargs)
    return decorated
