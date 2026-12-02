import io
from datetime import datetime
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

from app.config import STANDARD_MEDICAL_DISCLAIMER, MODEL_VERSION

FAMILY_HISTORY_LABELS = {
    'false': 'No Family History (Pedigree Score: 0.15)',
    'no': 'No Family History (Pedigree Score: 0.15)',
    'true': 'Family History Present (Pedigree Score: 0.55)',
    'yes': 'Family History Present (Pedigree Score: 0.55)',
    'high': 'Multiple Immediate Family Members (Pedigree Score: 1.20)',
    'strong': 'Multiple Immediate Family Members (Pedigree Score: 1.20)',
}

def get_family_history_display(raw_value: str) -> str:
    if not raw_value:
        return 'No Family History (Pedigree Score: 0.15)'
    return FAMILY_HISTORY_LABELS.get(str(raw_value).lower(), str(raw_value))

def get_bmi_category(bmi: float) -> str:
    if bmi < 18.5:
        return 'Underweight'
    elif bmi < 25:
        return 'Normal Weight'
    elif bmi < 30:
        return 'Overweight'
    else:
        return 'Obese Range'

def generate_pdf_report(assessment_dict: dict, user_name: str, mode: str = 'detailed'):
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer, pagesize=letter,
        rightMargin=40, leftMargin=40, topMargin=40, bottomMargin=40
    )

    styles = getSampleStyleSheet()

    title_style = ParagraphStyle('DocTitle', parent=styles['Heading1'], fontSize=16, leading=20,
        textColor=colors.HexColor('#0F172A'), fontName='Helvetica-Bold', alignment=1)
    subtitle_style = ParagraphStyle('DocSubTitle', parent=styles['Normal'], fontSize=10,
        leading=14, textColor=colors.HexColor('#2563EB'), fontName='Helvetica-Bold', alignment=1)
    section_style = ParagraphStyle('Section', parent=styles['Heading2'], fontSize=11, leading=14,
        textColor=colors.HexColor('#1E293B'), fontName='Helvetica-Bold', spaceBefore=10, spaceAfter=4)
    body_style = ParagraphStyle('Body', parent=styles['Normal'], fontSize=9, leading=12.5,
        textColor=colors.HexColor('#334155'))
    small_style = ParagraphStyle('Small', parent=styles['Normal'], fontSize=8, leading=11,
        textColor=colors.HexColor('#64748B'))
    disclaimer_style = ParagraphStyle('Disclaimer', parent=styles['Normal'], fontSize=8, leading=11,
        textColor=colors.HexColor('#64748B'), fontName='Helvetica-Oblique')

    story = []

    # --- Title ---
    story.append(Paragraph('AI-Based Diabetes Prediction and Health Monitoring System', title_style))
    story.append(Spacer(1, 4))
    story.append(Paragraph('Explainable AI-Based Diabetes Risk Prediction Report', subtitle_style))
    story.append(Spacer(1, 4))
    story.append(Paragraph('Random Forest Classifier \u00b7 SHAP Feature Attribution \u00b7 Educational & Health-Awareness Purposes Only', small_style))
    story.append(Spacer(1, 8))
    story.append(HRFlowable(width='100%', thickness=1.5, color=colors.HexColor('#3B82F6'), spaceAfter=10))

    # --- Assessment Meta Data ---
    created_at_str = assessment_dict.get('created_at', datetime.utcnow().strftime('%Y-%m-%d %H:%M'))
    if created_at_str and len(created_at_str) >= 10:
        created_at_str = created_at_str[:10]
    model_ver = assessment_dict.get('model_version', MODEL_VERSION)

    meta_data = [
        [Paragraph(f'<b>User Name:</b> {user_name}', body_style),
         Paragraph(f'<b>Assessment Date:</b> {created_at_str}', body_style)],
        [Paragraph(f'<b>Assessment ID:</b> #{assessment_dict.get("id", "N/A")}', body_style),
         Paragraph(f'<b>Model Engine:</b> {model_ver}', body_style)]
    ]
    t_meta = Table(meta_data, colWidths=[260, 270])
    t_meta.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#F8FAFC')),
        ('PADDING', (0,0), (-1,-1), 7),
        ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(t_meta)
    story.append(Spacer(1, 14))

    # --- Health Parameters ---
    story.append(Paragraph('Health Parameters', section_style))
    story.append(HRFlowable(width='100%', thickness=0.5, color=colors.HexColor('#CBD5E1'), spaceAfter=8))

    bmi = assessment_dict.get('bmi', 0)
    bmi_cat = get_bmi_category(float(bmi))
    family_hist_raw = assessment_dict.get('family_history', 'false')
    family_hist_display = get_family_history_display(family_hist_raw)

    params = [
        ['Parameter', 'Recorded Value', 'Unit / Notes'],
        ['Age', str(assessment_dict.get('age', 'N/A')), 'years'],
        ['Height', str(assessment_dict.get('height', 'N/A')), 'cm'],
        ['Weight', str(assessment_dict.get('weight', 'N/A')), 'kg'],
        ['Body Mass Index (BMI)', str(bmi), f'kg/m\u00b2 \u2014 {bmi_cat}'],
        ['Plasma Glucose (OGTT)', str(assessment_dict.get('glucose', 'N/A')), 'mg/dL (Reference: 70\u201399 fasting)'],
        ['Diastolic Blood Pressure', str(assessment_dict.get('blood_pressure', 'N/A')), 'mmHg (Reference: <80 mmHg)'],
        ['2-Hr Serum Insulin', str(assessment_dict.get('insulin', 'N/A')), '\u00b5U/mL (Reference: 16\u2013166)'],
        ['Skin Fold Thickness', str(assessment_dict.get('skin_thickness', 20)), 'mm (Triceps)'],
        ['Pregnancies', str(assessment_dict.get('pregnancies', 0)), 'count (0 if not applicable)'],
        ['Family History', family_hist_display, 'Pedigree factor mapping'],
    ]

    param_table = Table(params, colWidths=[160, 130, 240])
    param_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#1E293B')),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
        ('FONTSIZE', (0,0), (-1,-1), 8.5),
        ('PADDING', (0,0), (-1,-1), 6),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.HexColor('#F8FAFC'), colors.white]),
        ('GRID', (0,0), (-1,-1), 0.3, colors.HexColor('#E2E8F0')),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(param_table)
    story.append(Spacer(1, 14))

    # --- Prediction Result ---
    story.append(Paragraph('Prediction Result', section_style))
    story.append(HRFlowable(width='100%', thickness=0.5, color=colors.HexColor('#CBD5E1'), spaceAfter=8))

    probability = assessment_dict.get('probability', 0)
    risk_label = assessment_dict.get('risk_label', 'N/A')
    prob_percent = f'{round(float(probability) * 100, 1)}%'

    pred_data = [
        ['Estimated Risk Probability', prob_percent, 'Generated by model.predict_proba()'],
        ['Risk Category', risk_label, 'App classification (not clinical diagnostic threshold)'],
        ['Model Classification', 'Positive' if assessment_dict.get('prediction') == 1 else 'Negative', 'Binary output from Random Forest'],
    ]
    pred_table = Table(pred_data, colWidths=[175, 90, 265])
    pred_table.setStyle(TableStyle([
        ('FONTSIZE', (0,0), (-1,-1), 8.5),
        ('PADDING', (0,0), (-1,-1), 6),
        ('ROWBACKGROUNDS', (0,0), (-1,-1), [colors.HexColor('#EFF6FF'), colors.HexColor('#DBEAFE')]),
        ('FONTNAME', (0,0), (0,-1), 'Helvetica-Bold'),
        ('GRID', (0,0), (-1,-1), 0.3, colors.HexColor('#BFDBFE')),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(pred_table)
    story.append(Spacer(1, 6))
    story.append(Paragraph(
        f'Risk Classification Thresholds (Application-Defined, NOT clinical): '
        f'Lower Risk < 40% | Moderate Risk 40\u201364% | Higher Risk \u2265 65%',
        small_style
    ))
    story.append(Spacer(1, 14))

    # --- SHAP Explanations ---
    explanations = assessment_dict.get('explanations', [])
    if explanations:
        story.append(Paragraph('Explainable AI — SHAP Feature Attribution', section_style))
        story.append(HRFlowable(width='100%', thickness=0.5, color=colors.HexColor('#CBD5E1'), spaceAfter=8))
        story.append(Paragraph(
            'SHAP (SHapley Additive exPlanations) shows the contribution of each feature to this specific prediction. '
            'Positive values increase the estimated risk probability; negative values decrease it. '
            'SHAP explains model behavior \u2014 it does NOT prove medical causation.',
            small_style
        ))
        story.append(Spacer(1, 6))

        shap_data = [['Feature', 'Input Value', 'SHAP Contribution', 'Impact']]
        for exp in sorted(explanations, key=lambda x: abs(x.get('shap_value', 0)), reverse=True):
            shap_val = exp.get('shap_value', 0)
            impact = exp.get('impact', 'neutral')
            if impact == 'increases_risk':
                impact_label = 'Increases Risk'
            elif impact == 'decreases_risk':
                impact_label = 'Decreases Risk'
            else:
                impact_label = 'Neutral'
            shap_data.append([
                exp.get('display_name', exp.get('feature_name', 'N/A')),
                str(round(exp.get('feature_value', 0), 2)),
                f"+{round(shap_val, 4)}" if shap_val >= 0 else str(round(shap_val, 4)),
                impact_label
            ])

        shap_table = Table(shap_data, colWidths=[170, 90, 115, 155])
        shap_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#312E81')),
            ('TEXTCOLOR', (0,0), (-1,0), colors.white),
            ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
            ('FONTSIZE', (0,0), (-1,-1), 8.5),
            ('PADDING', (0,0), (-1,-1), 6),
            ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.HexColor('#F5F3FF'), colors.white]),
            ('GRID', (0,0), (-1,-1), 0.3, colors.HexColor('#DDD6FE')),
            ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ]))
        story.append(shap_table)
        story.append(Spacer(1, 14))

    # --- Recommendations ---
    recommendations = assessment_dict.get('recommendations', [])
    if recommendations:
        story.append(Paragraph('General Health-Awareness Recommendations', section_style))
        story.append(HRFlowable(width='100%', thickness=0.5, color=colors.HexColor('#CBD5E1'), spaceAfter=6))
        story.append(Paragraph(
            'These recommendations are general educational health-awareness guidance and do NOT constitute '
            'medical advice, prescriptions, or treatment plans.',
            small_style
        ))
        story.append(Spacer(1, 8))
        for rec in recommendations:
            story.append(Paragraph(f'<b>{rec.get("category", "")}:</b>', body_style))
            story.append(Paragraph(rec.get('recommendation', ''), body_style))
            story.append(Spacer(1, 6))

    story.append(Spacer(1, 10))
    story.append(HRFlowable(width='100%', thickness=1, color=colors.HexColor('#3B82F6'), spaceAfter=8))
    story.append(Paragraph('Medical Disclaimer', section_style))
    story.append(Paragraph(STANDARD_MEDICAL_DISCLAIMER, disclaimer_style))

    doc.build(story)
    buffer.seek(0)
    return buffer
