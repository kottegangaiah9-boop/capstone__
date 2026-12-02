import os
import docx
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

def set_cell_background(cell, fill_hex):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), fill_hex)
    tcPr.append(shd)

def create_code_block(doc, code_text):
    table = doc.add_table(rows=1, cols=1)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    
    cell = table.cell(0, 0)
    cell.width = Inches(6.8)
    set_cell_background(cell, "F8F9FA")
    
    # Border
    tcPr = cell._tc.get_or_add_tcPr()
    tcBorders = OxmlElement('w:tcBorders')
    for border_name in ['top', 'left', 'bottom', 'right']:
        b = OxmlElement(f'w:{border_name}')
        b.set(qn('w:val'), 'single')
        b.set(qn('w:sz'), '4')
        b.set(qn('w:space'), '0')
        b.set(qn('w:color'), 'E2E8F0')
        tcBorders.append(b)
    tcPr.append(tcBorders)

    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.line_spacing = 1.05
    
    lines = code_text.splitlines()
    for i, line in enumerate(lines):
        run = p.add_run(line + ("\n" if i < len(lines) - 1 else ""))
        run.font.name = 'Consolas'
        run.font.size = Pt(8.5)
        run.font.color.rgb = RGBColor(30, 41, 59)

def build_document():
    doc = Document()
    
    # Page setup - 0.75 in margins
    for section in doc.sections:
        section.top_margin = Inches(0.75)
        section.bottom_margin = Inches(0.75)
        section.left_margin = Inches(0.75)
        section.right_margin = Inches(0.75)

    # Title
    title_p = doc.add_paragraph()
    title_p.paragraph_format.space_before = Pt(24)
    title_p.paragraph_format.space_after = Pt(6)
    title_run = title_p.add_run("AI-Based Diabetes Prediction &\nHealth Monitoring System")
    title_run.font.name = 'Calibri'
    title_run.font.size = Pt(26)
    title_run.font.bold = True
    title_run.font.color.rgb = RGBColor(30, 58, 138)

    sub_p = doc.add_paragraph()
    sub_p.paragraph_format.space_after = Pt(18)
    sub_run = sub_p.add_run("Complete Source Code & Architecture Specification Document")
    sub_run.font.name = 'Calibri'
    sub_run.font.size = Pt(14)
    sub_run.font.color.rgb = RGBColor(75, 85, 99)

    # Metadata Table
    meta_table = doc.add_table(rows=6, cols=2)
    meta_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    meta_data = [
        ("Project Type", "Full-Stack Machine Learning & Clinical Decision Support System"),
        ("Machine Learning", "scikit-learn RandomForestClassifier (120 Trees) + SHAP TreeExplainer"),
        ("Generative AI", "Google Gemini REST API with Local Rule-Based NLP Fallback"),
        ("Backend Framework", "Flask 3.0.2 REST API with Flask-SQLAlchemy (SQLite / MySQL)"),
        ("Frontend Architecture", "React 18.2, TypeScript 5.2, Vite 5.1, Tailwind CSS, Recharts"),
        ("Documentation Date", "November 2026 | Capstone Project")
    ]
    for row_idx, (k, v) in enumerate(meta_data):
        row = meta_table.rows[row_idx]
        c0, c1 = row.cells[0], row.cells[1]
        c0.width = Inches(2.2)
        c1.width = Inches(4.6)
        set_cell_background(c0, "F1F5F9")
        set_cell_background(c1, "FFFFFF")
        
        p0 = c0.paragraphs[0]
        r0 = p0.add_run(k)
        r0.font.bold = True
        r0.font.size = Pt(9.5)
        
        p1 = c1.paragraphs[0]
        r1 = p1.add_run(v)
        r1.font.size = Pt(9.5)

    doc.add_page_break()

    # List of files to include
    project_root = r"c:\Users\kotte\OneDrive\Documents\Capstone Project"
    
    files_to_include = [
        # ML
        ("1. Machine Learning Pipeline", "backend/ml/train_model.py", "Supervised training pipeline script with median zero-imputation and metric serialization"),
        ("1. Machine Learning Pipeline", "backend/ml/predict.py", "Singleton predictor handling feature preprocessing, scaling, and probability classification"),
        ("1. Machine Learning Pipeline", "backend/ml/explain.py", "SHAP TreeExplainer implementation computing local feature attributions"),
        ("1. Machine Learning Pipeline", "backend/ml/dataset/fetch_dataset.py", "Dataset loading and verification utility"),
        ("1. Machine Learning Pipeline", "backend/ml/model/metrics.json", "Trained model evaluation metrics and confusion matrix"),

        # Backend Core
        ("2. Backend Application Core & Configuration", "backend/run.py", "Flask application entrypoint script"),
        ("2. Backend Application Core & Configuration", "backend/app/__init__.py", "Application factory (create_app), CORS, route registration, and database setup"),
        ("2. Backend Application Core & Configuration", "backend/app/config.py", "Single Source of Truth for model feature schema, display names, and risk thresholds"),
        ("2. Backend Application Core & Configuration", "backend/app/database.py", "SQLAlchemy database instance and initialization wrapper"),
        ("2. Backend Application Core & Configuration", "backend/app/models.py", "ORM Data Models: User, HealthAssessment, ShapExplanation, Recommendation, ChatMessage"),
        ("2. Backend Application Core & Configuration", "backend/app/utils/validators.py", "Input validation logic for authentication and clinical metric parameters"),

        # Backend Services
        ("3. Backend Service Layer", "backend/app/services/auth_service.py", "JWT token generation, verification, and @login_required decorator"),
        ("3. Backend Service Layer", "backend/app/services/assistant_service.py", "Multi-model Gemini REST API caller with dynamic patient context & local NLP fallback"),
        ("3. Backend Service Layer", "backend/app/services/recommendation_service.py", "Rule-based clinical threshold recommendation and safety precaution engine"),
        ("3. Backend Service Layer", "backend/app/services/report_service.py", "ReportLab dual-mode programmatic PDF report generator"),

        # Backend Routes
        ("4. Backend REST API Endpoints", "backend/app/routes/predict_routes.py", "POST /api/predict: ML risk evaluation, SHAP calculation, and database persistence"),
        ("4. Backend REST API Endpoints", "backend/app/routes/auth_routes.py", "Authentication routes: /api/auth/register, /api/auth/login, /api/auth/me"),
        ("4. Backend REST API Endpoints", "backend/app/routes/chat_routes.py", "Conversational routes: /api/chat, /api/chat/upload, /api/chat/clear"),
        ("4. Backend REST API Endpoints", "backend/app/routes/assessment_routes.py", "Assessment management and /api/assessments/<id>/report PDF export"),
        ("4. Backend REST API Endpoints", "backend/app/routes/dashboard_routes.py", "GET /api/dashboard: latest assessment summary and trajectory time-series"),
        ("4. Backend REST API Endpoints", "backend/app/routes/compare_routes.py", "GET /api/assessments/compare: side-by-side delta calculation"),
        ("4. Backend REST API Endpoints", "backend/app/routes/model_routes.py", "GET /api/model/evaluation and GET /api/model/feature-importance"),
        ("4. Backend REST API Endpoints", "backend/app/routes/profile_routes.py", "GET/PUT /api/profile: medical history and demographic profile editor"),

        # Tests
        ("5. Automated Unit & Integration Tests", "backend/tests/test_api.py", "Pytest suite for authentication, prediction endpoints, and health check"),
        ("5. Automated Unit & Integration Tests", "backend/tests/test_consistency.py", "Pytest suite for schema consistency, BMI formula verification, and PDF generation"),

        # Frontend Core & Types
        ("6. Frontend Core & Type Contracts", "frontend/package.json", "Frontend dependencies and build scripts"),
        ("6. Frontend Core & Type Contracts", "frontend/vite.config.ts", "Vite build configuration and backend API proxy settings"),
        ("6. Frontend Core & Type Contracts", "frontend/src/types/index.ts", "Full TypeScript interface definitions for User, Assessment, SHAP, Recs, Chat"),
        ("6. Frontend Core & Type Contracts", "frontend/src/services/api.ts", "Centralized Fetch API client with automatic JWT Bearer token injection"),
        ("6. Frontend Core & Type Contracts", "frontend/src/context/AuthContext.tsx", "Global React Authentication Context managing login session and localStorage"),
        ("6. Frontend Core & Type Contracts", "frontend/src/App.tsx", "React Router DOM route declarations and ProtectedRoute guards"),
        ("6. Frontend Core & Type Contracts", "frontend/src/main.tsx", "React 18 DOM mount entrypoint"),

        # Frontend Components
        ("7. Frontend UI Components & Visualizations", "frontend/src/components/SHAPBarChart.tsx", "Recharts horizontal bar chart visualizing SHAP feature attributions"),
        ("7. Frontend UI Components & Visualizations", "frontend/src/components/WhatIfSimulator.tsx", "Interactive sensitivity sliders for real-time risk recalculation"),
        ("7. Frontend UI Components & Visualizations", "frontend/src/components/AudioReadout.tsx", "Web Speech API SpeechSynthesis audio reader for assessments"),
        ("7. Frontend UI Components & Visualizations", "frontend/src/components/ClinicalMatrixWidget.tsx", "Clinical reference threshold heatmap matrix"),
        ("7. Frontend UI Components & Visualizations", "frontend/src/components/MonitoringScheduleWidget.tsx", "LocalStorage-persisted routine health checklist widget"),
        ("7. Frontend UI Components & Visualizations", "frontend/src/components/MedicalDisclaimer.tsx", "Educational health awareness disclaimer banner"),
        ("7. Frontend UI Components & Visualizations", "frontend/src/components/Navbar.tsx", "Sticky responsive top navigation header with user profile menu"),
        ("7. Frontend UI Components & Visualizations", "frontend/src/components/Footer.tsx", "Application footer with system metadata and credits"),

        # Frontend Pages
        ("8. Frontend Application Pages", "frontend/src/pages/AssessmentPage.tsx", "8-feature clinical input form with Web Speech voice input and preset loaders"),
        ("8. Frontend Application Pages", "frontend/src/pages/PredictionResultPage.tsx", "Detailed prediction breakdown, SHAP chart, safety action plan, dual PDF download"),
        ("8. Frontend Application Pages", "frontend/src/pages/AssistantPage.tsx", "Conversational AI Chat interface with medical report file uploader"),
        ("8. Frontend Application Pages", "frontend/src/pages/DashboardPage.tsx", "Metric summary cards, trajectory charts, recent assessments, and checklist"),
        ("8. Frontend Application Pages", "frontend/src/pages/TrendsPage.tsx", "Recharts longitudinal health trajectory curves (Glucose, BP, BMI, Risk %)"),
        ("8. Frontend Application Pages", "frontend/src/pages/HistoryPage.tsx", "Assessment history table with search, filter, CSV/JSON export, and compare picker"),
        ("8. Frontend Application Pages", "frontend/src/pages/ComparisonPage.tsx", "Side-by-side assessment parameter delta comparison screen"),
        ("8. Frontend Application Pages", "frontend/src/pages/ModelPerformancePage.tsx", "Model metrics dashboard (Accuracy, ROC-AUC, 2x2 Confusion Matrix, Global FI)"),
        ("8. Frontend Application Pages", "frontend/src/pages/KnowledgeCenterPage.tsx", "Search-filterable educational health topics database"),
        ("8. Frontend Application Pages", "frontend/src/pages/ProfilePage.tsx", "User demographic and clinical profile management editor"),
        ("8. Frontend Application Pages", "frontend/src/pages/LoginPage.tsx", "User authentication sign-in screen"),
        ("8. Frontend Application Pages", "frontend/src/pages/RegisterPage.tsx", "User account signup screen"),
        ("8. Frontend Application Pages", "frontend/src/pages/LandingPage.tsx", "Public landing page with feature showcase and navigation CTAs"),

        # Server Orchestration & Manifests
        ("9. Server Orchestration & Package Manifests", "start_servers.py", "Multi-process launcher executing Flask backend and Vite frontend concurrently"),
        ("9. Server Orchestration & Package Manifests", ".env.example", "Environment configuration template"),
        ("9. Server Orchestration & Package Manifests", "backend/requirements.txt", "Backend Python package dependency manifest")
    ]

    current_section = ""
    for sec_title, rel_path, description in files_to_include:
        full_path = os.path.join(project_root, rel_path.replace('/', os.sep))
        if not os.path.exists(full_path):
            print(f"Skipping missing file: {full_path}")
            continue

        if sec_title != current_section:
            current_section = sec_title
            sec_h = doc.add_heading(level=1)
            sec_h.paragraph_format.space_before = Pt(20)
            sec_h.paragraph_format.space_after = Pt(8)
            sec_run = sec_h.add_run(sec_title)
            sec_run.font.name = 'Calibri'
            sec_run.font.size = Pt(18)
            sec_run.font.bold = True
            sec_run.font.color.rgb = RGBColor(30, 58, 138)

        # File Heading
        fh = doc.add_heading(level=2)
        fh.paragraph_format.space_before = Pt(12)
        fh.paragraph_format.space_after = Pt(2)
        frun = fh.add_run(f"File: {rel_path}")
        frun.font.name = 'Calibri'
        frun.font.size = Pt(13)
        frun.font.bold = True
        frun.font.color.rgb = RGBColor(15, 23, 42)

        dp = doc.add_paragraph()
        dp.paragraph_format.space_after = Pt(4)
        drun = dp.add_run(f"Description: {description}")
        drun.font.italic = True
        drun.font.size = Pt(9.5)
        drun.font.color.rgb = RGBColor(100, 116, 139)

        # Read content
        try:
            with open(full_path, 'r', encoding='utf-8', errors='replace') as f:
                code_content = f.read()
            create_code_block(doc, code_content)
        except Exception as e:
            err_p = doc.add_paragraph(f"Error reading file {rel_path}: {e}")
            err_p.runs[0].font.color.rgb = RGBColor(220, 38, 38)

    output_path = os.path.join(project_root, "diabetes_prediction_source_code.docx")
    doc.save(output_path)
    print(f"Document successfully created at: {output_path}")
    print(f"File size: {os.path.getsize(output_path) / (1024*1024):.2f} MB")

if __name__ == "__main__":
    build_document()
