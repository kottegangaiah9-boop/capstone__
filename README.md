# AI-Based Diabetes Prediction and Health Monitoring System

An end-to-end, production-ready, full-stack web application designed for health awareness, diabetes risk assessment using a trained **Random Forest Classifier**, explainable AI using **SHAP (SHapley Additive exPlanations)**, longitudinal health tracking, AI Health Assistant chat support, and downloadable PDF health reports.

---

## ⚠️ Important Medical Disclaimer

> **Medical Disclaimer:** This application provides AI-based health-risk assessment for awareness and educational purposes only. It is not a clinical diagnostic tool and must never replace consultation with a qualified healthcare professional, physician, or endocrinologist.

---

## 🌟 Key Features

1. **User Authentication & Security**:
   - Secure registration, login, logout, password hashing (`werkzeug.security`), and JWT session token authorization.
2. **Multi-Section Health Assessment**:
   - Inputs: Age, Height, Weight, Glucose, Blood Pressure, Insulin, Family History, Pregnancies.
   - Real-time live automatic **BMI Calculation** (`Weight / Height²`).
   - Comprehensive frontend and backend validation for health parameter ranges.
3. **Machine Learning Risk Prediction**:
   - Model: **Random Forest Classifier** trained on real-world clinical Pima Indians Diabetes Dataset.
   - Evaluated Metrics: Accuracy (74.03%), ROC-AUC (0.8204), Precision, Recall, F1-Score.
   - Risk categorization: *Lower Risk*, *Moderate Risk*, *Higher Risk* with model confidence probability.
4. **Explainable AI (SHAP)**:
   - Real, un-fabricated SHAP TreeExplainer feature attributions explaining *why* the model made a specific prediction.
   - Interactive horizontal bar chart visualization highlighting risk-increasing vs. risk-decreasing factors.
5. **Personalized Health Recommendations**:
   - Tailored advice across 5 categories: Nutrition, Physical Activity, Weight Management, Monitoring, and Professional Care.
6. **Health Tracking & Trends**:
   - Interactive Recharts visual graphs tracking BMI, Glucose, Blood Pressure, and Risk Probability over time.
7. **AI Health Assistant Chatbot**:
   - Context-aware chatbot answering general diabetes, nutrition, and exercise questions with medical safety guardrails.
8. **Downloadable PDF Health Reports**:
   - Professional PDF summary reports generated on the backend via ReportLab.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Recharts, Lucide Icons, Canvas-Confetti.
- **Backend**: Python 3.14, Flask, Flask-CORS, Flask-SQLAlchemy, ReportLab, PyJWT.
- **Machine Learning**: scikit-learn (Random Forest Classifier), pandas, numpy, SHAP (TreeExplainer), joblib.
- **Database**: MySQL (supported via PyMySQL) with automatic SQLite fallback (`diabetes_app.db`) for zero-configuration local execution.

---

## 📁 Project Directory Structure

```text
Capstone Project/
├── backend/
│   ├── app/
│   │   ├── routes/          # API Blueprints (auth, predict, assessments, dashboard, chat, profile)
│   │   ├── services/        # Services (auth, ml, shap, recommendations, report, assistant)
│   │   ├── utils/           # Input validators
│   │   ├── database.py      # SQLAlchemy initialization
│   │   └── models.py        # User, HealthAssessment, ShapExplanation, Recommendation, ChatMessage
│   ├── ml/
│   │   ├── dataset/         # fetch_dataset.py & diabetes.csv
│   │   ├── model/           # Saved diabetes_model.pkl, scaler.pkl, metrics.json
│   │   ├── train_model.py   # Training pipeline & metric evaluation
│   │   ├── predict.py       # ML predictor service
│   │   └── explain.py       # SHAP TreeExplainer service
│   ├── tests/               # Pytest suite
│   ├── requirements.txt     # Python dependencies
│   └── run.py               # Flask entry point
│
├── frontend/
│   ├── src/
│   │   ├── components/      # Navbar, MedicalDisclaimer, SHAPBarChart, LoadingState, EmptyState
│   │   ├── pages/           # Landing, Login, Register, Dashboard, Assessment, Result, History, Trends, Assistant, Profile
│   │   ├── context/         # AuthContext
│   │   ├── services/        # API client
│   │   ├── types/           # TypeScript interfaces
│   │   ├── App.tsx          # Router configuration
│   │   └── main.tsx
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.ts
│
├── database/
│   └── schema.sql           # MySQL database creation script
├── .env.example
└── README.md
```

---

## 🚀 Quick Start & Installation

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### 1. Machine Learning & Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install Python requirements
python -m pip install -r requirements.txt

# Train Machine Learning Model (Downloads Pima Diabetes dataset & saves model assets)
python ml/train_model.py

# Run Pytest Suite
python -m pytest

# Start Flask Backend Server (Runs on http://localhost:5000)
python run.py
```

### 2. Frontend Setup

```bash
# Open a new terminal and navigate to frontend directory
cd frontend

# Install Node packages
npm install

# Start Development Server (Runs on http://localhost:3000)
npm run dev
```

Visit **`http://localhost:3000`** in your browser to interact with the application.

---

## 📡 API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register new user account |
| `POST` | `/api/auth/login` | Authenticate user & return JWT token |
| `POST` | `/api/auth/logout` | Invalidate session |
| `GET`  | `/api/auth/me` | Fetch current user session details |
| `POST` | `/api/predict` | Run Random Forest prediction & SHAP explanation |
| `GET`  | `/api/assessments` | Retrieve user's assessment history |
| `GET`  | `/api/assessments/<id>` | Fetch specific assessment record |
| `DELETE`|`/api/assessments/<id>` | Delete assessment record |
| `GET`  | `/api/assessments/<id>/explanation` | Fetch SHAP explanation scores |
| `GET`  | `/api/assessments/<id>/report` | Download PDF health report |
| `GET`  | `/api/dashboard` | Fetch user dashboard summary statistics |
| `GET`  | `/api/trends` | Fetch longitudinal health metric trends |
| `POST` | `/api/chat` | AI Health Assistant conversational endpoint |
| `DELETE`|`/api/chat/clear` | Clear chat history |
| `GET/PUT`|`/api/profile` | View or update profile details |

---

## 🔬 Machine Learning & Explainable AI Pipeline

```text
Dataset (Pima Indians Clinical Features)
     ↓
Preprocessing (Median Imputation for physiological zeros + StandardScaler)
     ↓
Random Forest Classifier (n_estimators=120, max_depth=7)
     ↓
Evaluation (Accuracy: 74.03%, ROC-AUC: 0.8204)
     ↓
SHAP TreeExplainer (Computes exact Shapley feature attributions)
     ↓
Tailored Recommendations & PDF Report
```
