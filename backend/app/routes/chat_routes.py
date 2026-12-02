import os
from flask import Blueprint, request, jsonify
from app.database import db
from app.models import ChatMessage, HealthAssessment
from app.services.auth_service import login_required
from app.services.assistant_service import generate_assistant_response

chat_bp = Blueprint('chat', __name__, url_prefix='/api/chat')

@chat_bp.route('', methods=['GET'])
@login_required
def get_chat_history():
    user = request.current_user
    messages = ChatMessage.query.filter_by(user_id=user.id).order_by(ChatMessage.created_at.asc()).all()
    return jsonify({
        "success": True,
        "data": [m.to_dict() for m in messages]
    }), 200


@chat_bp.route('', methods=['POST'])
@login_required
def send_message():
    user = request.current_user
    data = request.get_json() or {}
    user_msg = data.get('message', '').strip()
    file_content = data.get('file_content', None)
    gemini_key = data.get('gemini_api_key') or request.headers.get('X-Gemini-API-Key')

    if not user_msg and not file_content:
        return jsonify({"success": False, "message": "Message text or file upload is required."}), 400

    try:
        # Save user message
        attachment_name = data.get('attachment_name', None)
        user_chat = ChatMessage(user_id=user.id, role='user', message=user_msg or f"Uploaded file: {attachment_name}", attachment_name=attachment_name)
        db.session.add(user_chat)
        db.session.commit()

        # Fetch recent chat history
        recent_chats = ChatMessage.query.filter_by(user_id=user.id).order_by(ChatMessage.created_at.asc()).all()
        chat_history_dicts = [c.to_dict() for c in recent_chats[:-1]]

        # Fetch user's LAST 5 assessment records
        past_assessments = HealthAssessment.query.filter_by(user_id=user.id).order_by(HealthAssessment.created_at.desc()).limit(5).all()
        past_dicts = [a.to_dict() for a in past_assessments]

        # Generate response using User profile, past assessments, and file content
        assistant_reply, engine_type = generate_assistant_response(
            user_msg,
            user_profile=user.to_dict(),
            past_assessments=past_dicts,
            file_content=file_content,
            gemini_api_key=gemini_key,
            chat_history=chat_history_dicts
        )

        # Save assistant message
        assistant_chat = ChatMessage(user_id=user.id, role='assistant', message=assistant_reply)
        db.session.add(assistant_chat)
        db.session.commit()

        res_assistant = assistant_chat.to_dict()
        res_assistant['engine_type'] = engine_type

        return jsonify({
            "success": True,
            "data": {
                "user_message": user_chat.to_dict(),
                "assistant_message": res_assistant,
                "engine_type": engine_type
            }
        }), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({"success": False, "message": f"Chat assistant error: {str(e)}"}), 500


@chat_bp.route('/upload', methods=['POST'])
@login_required
def upload_file_report():
    user = request.current_user
    if 'file' not in request.files:
        return jsonify({"success": False, "message": "No file uploaded."}), 400

    file = request.files['file']
    filename = file.filename
    gemini_key = request.headers.get('X-Gemini-API-Key') or request.form.get('gemini_api_key')

    try:
        file_bytes = file.read()
        try:
            file_text = file_bytes.decode('utf-8', errors='ignore')
        except Exception:
            file_text = f"Binary file: {filename} (Size: {len(file_bytes)} bytes)"

        user_msg = f"Please analyze my uploaded medical report: {filename}"
        user_chat = ChatMessage(user_id=user.id, role='user', message=user_msg, attachment_name=filename)
        db.session.add(user_chat)
        db.session.commit()

        recent_chats = ChatMessage.query.filter_by(user_id=user.id).order_by(ChatMessage.created_at.asc()).all()
        chat_history_dicts = [c.to_dict() for c in recent_chats[:-1]]

        past_assessments = HealthAssessment.query.filter_by(user_id=user.id).order_by(HealthAssessment.created_at.desc()).limit(5).all()
        past_dicts = [a.to_dict() for a in past_assessments]

        assistant_reply, engine_type = generate_assistant_response(
            user_msg,
            user_profile=user.to_dict(),
            past_assessments=past_dicts,
            file_content=file_text,
            gemini_api_key=gemini_key,
            chat_history=chat_history_dicts
        )

        assistant_chat = ChatMessage(user_id=user.id, role='assistant', message=assistant_reply)
        db.session.add(assistant_chat)
        db.session.commit()

        res_assistant = assistant_chat.to_dict()
        res_assistant['engine_type'] = engine_type

        return jsonify({
            "success": True,
            "data": {
                "user_message": user_chat.to_dict(),
                "assistant_message": res_assistant,
                "engine_type": engine_type
            }
        }), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({"success": False, "message": f"File report analysis error: {str(e)}"}), 500


@chat_bp.route('/clear', methods=['DELETE'])
@login_required
def clear_chat_history():
    user = request.current_user
    try:
        ChatMessage.query.filter_by(user_id=user.id).delete()
        db.session.commit()
        return jsonify({"success": True, "message": "Chat history cleared successfully."}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"success": False, "message": f"Failed to clear chat: {str(e)}"}), 500
