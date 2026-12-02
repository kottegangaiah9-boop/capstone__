def generate_recommendations(prediction_result: dict, shap_explanation: dict):
    """
    Generates rule-based general health-awareness guidance
    based on predicted risk score and physiological parameters.
    """
    risk_label = prediction_result.get("risk_label", "Lower Risk")
    bmi = prediction_result.get("calculated_bmi", 24.0)
    raw_features = prediction_result.get("raw_features", {})
    
    glucose = raw_features.get("Glucose", 100)
    bp = raw_features.get("BloodPressure", 80)

    recommendations = []

    # Category 1: Nutrition Guidance
    if glucose >= 140:
        nutrition = (
            f"Your Plasma Glucose level is recorded at {glucose} mg/dL. "
            "Consider following a balanced eating pattern with low-glycemic, fiber-rich foods while limiting refined sugars."
        )
    elif glucose >= 100:
        nutrition = (
            f"Your Plasma Glucose level is recorded at {glucose} mg/dL (Elevated fasting range). "
            "Focus on whole grains, non-starchy vegetables, and lean proteins to support glucose stability."
        )
    else:
        nutrition = (
            f"Your Plasma Glucose level is recorded at {glucose} mg/dL (Normal range). "
            "Maintain a balanced eating pattern rich in fiber, vegetables, and complex carbohydrates."
        )
    recommendations.append({"category": "Nutrition Guidance", "recommendation": nutrition})

    # Category 2: Physical Activity Guidance
    if bmi >= 25 or risk_label == "Higher Risk":
        activity = (
            "Maintain regular physical activity appropriate for you, such as 150 minutes of moderate aerobic exercise "
            "(brisk walking, swimming) per week combined with light resistance training."
        )
    else:
        activity = (
            "Maintain regular physical activity appropriate for you. Aim for at least 30 minutes of daily movement."
        )
    recommendations.append({"category": "Physical Activity", "recommendation": activity})

    # Category 3: Weight Management Guidance
    if bmi >= 30:
        weight_mgmt = (
            f"Your calculated BMI is {bmi} (Obesity range). Consider discussing healthy weight-management strategies "
            "with a qualified healthcare professional."
        )
    elif bmi >= 25:
        weight_mgmt = (
            f"Your calculated BMI is {bmi} (Overweight range). Gradual weight management through dietary adjustment "
            "and active lifestyle helps support metabolic wellness."
        )
    else:
        weight_mgmt = (
            f"Your calculated BMI is {bmi} (Healthy range). Focus on weight maintenance through consistent exercise "
            "and balanced nutrition."
        )
    recommendations.append({"category": "Weight Management", "recommendation": weight_mgmt})

    # Category 4: Health Monitoring Guidance
    if risk_label == "Higher Risk" or glucose >= 140 or bp >= 90:
        monitoring = (
            "Monitor your health measurements regularly. Schedule routine fasting blood glucose and blood pressure checks "
            "with your primary care provider."
        )
    else:
        monitoring = (
            "Monitor your health measurements regularly during annual routine healthcare visits."
        )
    recommendations.append({"category": "Health Monitoring", "recommendation": monitoring})

    # Category 5: Value-Specific Safety Precautions & Action Plan
    precautions = []
    if glucose >= 140:
        precautions.append(
            f"High plasma glucose ({glucose} mg/dL): Stay hydrated by drinking plenty of water. "
            "Avoid high-sugar beverages and heavy refined carbohydrates. Be aware of symptoms like excessive thirst or fatigue, "
            "and schedule a formal lab evaluation with a medical doctor."
        )
    elif glucose >= 100:
        precautions.append(
            f"Elevated glucose range ({glucose} mg/dL): Monitor your fasting blood glucose bi-weekly and reduce processed sweet snacks."
        )

    if bp >= 85:
        precautions.append(
            f"Elevated diastolic blood pressure ({bp} mmHg): Reduce dietary sodium/salt intake, limit excessive caffeine, "
            "and avoid heavy isometric physical straining until reviewed by a physician."
        )

    if bmi >= 30:
        precautions.append(
            f"Obesity BMI range ({bmi}): When engaging in physical exercise, choose joint-friendly low-impact movement "
            "(brisk walking, swimming) to protect joint health."
        )

    if not precautions:
        precautions.append(
            "Maintain consistent daily sleep (7-8 hours), stay well-hydrated, and schedule annual routine wellness check-ups with your healthcare provider."
        )

    safety_text = " | ".join(precautions)
    recommendations.append({"category": "Safety Precautions & Precautions to Take", "recommendation": safety_text})

    # Category 6: Professional Consultation
    if risk_label == "Higher Risk":
        care = (
            "Discuss concerning results with a qualified healthcare professional or endocrinologist for clinical evaluation."
        )
    else:
        care = (
            "Discuss concerning results or health questions with a qualified healthcare professional."
        )
    recommendations.append({"category": "Professional Consultation", "recommendation": care})

    return recommendations
