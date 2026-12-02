from datetime import datetime
from app.database import db
from werkzeug.security import generate_password_hash, check_password_hash
from app.config import MODEL_VERSION

class User(db.Model):
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    
    # Extended Medical Profile
    age = db.Column(db.Integer, nullable=True)
    height = db.Column(db.Float, nullable=True)
    weight = db.Column(db.Float, nullable=True)
    gender = db.Column(db.String(50), nullable=True)
    medical_conditions = db.Column(db.Text, nullable=True)
    medical_history = db.Column(db.Text, nullable=True)
    family_history_notes = db.Column(db.Text, nullable=True)
    activity_level = db.Column(db.String(100), nullable=True)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    assessments = db.relationship('HealthAssessment', backref='user', lazy=True, cascade="all, delete-orphan")
    chat_messages = db.relationship('ChatMessage', backref='user', lazy=True, cascade="all, delete-orphan")

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "age": self.age,
            "height": self.height,
            "weight": self.weight,
            "gender": self.gender,
            "medical_conditions": self.medical_conditions or "",
            "medical_history": self.medical_history or "",
            "family_history_notes": self.family_history_notes or "",
            "activity_level": self.activity_level or "Moderate",
            "created_at": self.created_at.isoformat() if self.created_at else None
        }


class HealthAssessment(db.Model):
    __tablename__ = 'health_assessments'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete="CASCADE"), nullable=False, index=True)
    age = db.Column(db.Integer, nullable=False)
    height = db.Column(db.Float, nullable=False)
    weight = db.Column(db.Float, nullable=False)
    bmi = db.Column(db.Float, nullable=False)
    glucose = db.Column(db.Float, nullable=False)
    blood_pressure = db.Column(db.Float, nullable=False)
    insulin = db.Column(db.Float, nullable=False)
    family_history = db.Column(db.String(100), nullable=False, default="false")
    pregnancies = db.Column(db.Integer, default=0)
    skin_thickness = db.Column(db.Float, default=20.0)
    
    prediction = db.Column(db.Integer, nullable=False)
    risk_label = db.Column(db.String(100), nullable=False)
    probability = db.Column(db.Float, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)

    explanations = db.relationship('ShapExplanation', backref='assessment', lazy=True, cascade="all, delete-orphan")
    recommendations = db.relationship('Recommendation', backref='assessment', lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "age": self.age,
            "height": self.height,
            "weight": self.weight,
            "bmi": round(self.bmi, 2),
            "glucose": self.glucose,
            "blood_pressure": self.blood_pressure,
            "insulin": self.insulin,
            "family_history": self.family_history,
            "pregnancies": self.pregnancies,
            "skin_thickness": self.skin_thickness,
            "prediction": self.prediction,
            "risk_label": self.risk_label,
            "probability": round(self.probability, 4),
            "model_version": MODEL_VERSION,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "explanations": [exp.to_dict() for exp in self.explanations],
            "recommendations": [rec.to_dict() for rec in self.recommendations]
        }


class ShapExplanation(db.Model):
    __tablename__ = 'shap_explanations'

    id = db.Column(db.Integer, primary_key=True)
    assessment_id = db.Column(db.Integer, db.ForeignKey('health_assessments.id', ondelete="CASCADE"), nullable=False, index=True)
    feature_name = db.Column(db.String(100), nullable=False)
    display_name = db.Column(db.String(150), nullable=False)
    feature_value = db.Column(db.Float, nullable=False)
    shap_value = db.Column(db.Float, nullable=False)
    impact = db.Column(db.String(50), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "assessment_id": self.assessment_id,
            "feature_name": self.feature_name,
            "display_name": self.display_name,
            "feature_value": self.feature_value,
            "shap_value": round(self.shap_value, 4),
            "impact": self.impact
        }


class Recommendation(db.Model):
    __tablename__ = 'recommendations'

    id = db.Column(db.Integer, primary_key=True)
    assessment_id = db.Column(db.Integer, db.ForeignKey('health_assessments.id', ondelete="CASCADE"), nullable=False, index=True)
    category = db.Column(db.String(100), nullable=False)
    recommendation = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "assessment_id": self.assessment_id,
            "category": self.category,
            "recommendation": self.recommendation
        }


class ChatMessage(db.Model):
    __tablename__ = 'chat_messages'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete="CASCADE"), nullable=False, index=True)
    role = db.Column(db.String(50), nullable=False)
    message = db.Column(db.Text, nullable=False)
    attachment_name = db.Column(db.String(255), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "role": self.role,
            "message": self.message,
            "attachment_name": self.attachment_name,
            "created_at": self.created_at.isoformat() if self.created_at else None
        }
