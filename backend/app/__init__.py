import os
from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

from app.database import db, init_db
from app.routes.auth_routes import auth_bp
from app.routes.predict_routes import predict_bp
from app.routes.assessment_routes import assessment_bp
from app.routes.dashboard_routes import dashboard_bp
from app.routes.chat_routes import chat_bp
from app.routes.profile_routes import profile_bp

load_dotenv()

def create_app(test_config=None):
    app = Flask(__name__)

    # Secret Key
    app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'diabetes-health-secret-key-2026-capstone-prod')

    # Database Configuration (MySQL with automatic SQLite fallback)
    db_url = os.getenv('DATABASE_URL')
    if not db_url:
        db_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'diabetes_app.db')
        db_url = f"sqlite:///{os.path.abspath(db_path)}"
        print(f"Using default SQLite database at: {db_url}")

    app.config['SQLALCHEMY_DATABASE_URI'] = db_url
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

    # Apply test overrides BEFORE init_db so in-memory DB is used
    if test_config is not None:
        app.config.update(test_config)

    # Enable CORS for React Frontend
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    # Initialize Database
    init_db(app)

    from app.routes.model_routes import model_bp
    from app.routes.compare_routes import compare_bp
    
    # Register Blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(predict_bp)
    app.register_blueprint(assessment_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(chat_bp)
    app.register_blueprint(profile_bp)
    app.register_blueprint(model_bp)
    app.register_blueprint(compare_bp)

    # Global Error Handlers
    @app.errorhandler(404)
    def handle_404(e):
        return jsonify({"success": False, "message": "Resource or endpoint not found."}), 404

    @app.errorhandler(500)
    def handle_500(e):
        return jsonify({"success": False, "message": "An internal server error occurred. Please try again later."}), 500

    @app.route('/api/health', methods=['GET'])
    def health_check():
        return jsonify({
            "status": "online",
            "service": "AI Diabetes Risk Prediction API",
            "version": "1.0.0"
        }), 200

    return app
