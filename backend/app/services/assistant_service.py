import os
import requests
import json
import re

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

SYSTEM_INSTRUCTIONS = """
You are an advanced AI Health Assistant integrated into the AI-Based Diabetes Prediction and Health Monitoring System, powered by Google Gemini.

Your role is to:
1. Act as an intelligent, friendly, knowledgeable conversational AI assistant (like Gemini) that directly and comprehensively answers all user health, nutrition, diet, food, and wellness questions.
2. When asked about foods to eat or foods NOT to eat / avoid, provide specific, well-structured, bulleted lists with concrete food examples (e.g. sugary drinks, refined carbs, fried foods vs. leafy greens, legumes, lean proteins).
3. Explain the user's prediction results, SHAP feature contributions, BMI, glucose, blood pressure, insulin, and family history clearly.
4. Analyze the user's assessment history or uploaded lab reports when asked.
5. Maintain conversational context and answer directly without deflecting.

FORMATTING RULE: Use clear section headers, clean bullet points, and standard paragraphs for easy reading.

IMPORTANT RULES (NEVER VIOLATE):
- NEVER diagnose the user with diabetes.
- NEVER prescribe medication or recommend specific drug dosages.
- Always include a brief disclaimer that information is for educational/health-awareness purposes only.

If asked to prescribe medication, diagnose disease, or give drug dosages:
Respond: "This application provides AI-based health risk assessment for educational and health-awareness purposes only. Please consult a qualified healthcare professional for medical diagnosis and prescriptions."
"""


def query_gemini_api(prompt_content: str, gemini_api_key: str = None, chat_history: list = None):
    key = gemini_api_key or GEMINI_API_KEY or os.getenv("GEMINI_API_KEY", "")
    if not key:
        return None

    # Construct turn-based contents structure
    contents = []
    if chat_history:
        for msg in chat_history[-6:]:
            role = "user" if msg.get("role") == "user" else "model"
            text = msg.get("message", "")
            if text:
                contents.append({"role": role, "parts": [{"text": text}]})

    # Append current prompt with full system instructions & context
    contents.append({"role": "user", "parts": [{"text": prompt_content}]})

    models_to_try = [
        "gemini-3.5-flash",
        "gemini-flash-latest",
        "gemini-3.8-flash",
        "gemini-2.0-flash",
        "gemini-1.5-flash",
        "gemini-pro"
    ]

    headers = {"Content-Type": "application/json"}
    payload = {
        "contents": contents,
        "generationConfig": {
            "temperature": 0.7,
            "maxOutputTokens": 1024,
            "topP": 0.9
        }
    }

    for model_name in models_to_try:
        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={key}"
            response = requests.post(url, headers=headers, json=payload, timeout=25)
            if response.status_code == 200:
                res_data = response.json()
                candidates = res_data.get("candidates", [])
                if candidates:
                    parts = candidates[0].get("content", {}).get("parts", [])
                    if parts and "text" in parts[0]:
                        reply = parts[0]["text"]
                        if reply and len(reply.strip()) > 0:
                            return reply
        except Exception as e:
            print(f"Gemini API model {model_name} attempt error: {e}")

    return None


def build_context_string(user_profile: dict, past_assessments: list):
    lines = []
    if user_profile:
        name = user_profile.get('name', 'User')
        age = user_profile.get('age', 'N/A')
        height = user_profile.get('height', 'N/A')
        weight = user_profile.get('weight', 'N/A')
        gender = user_profile.get('gender', 'N/A')
        conds = user_profile.get('medical_conditions', 'None listed')
        history = user_profile.get('medical_history', 'None listed')
        lines.append(f"User Profile: Name={name}, Age={age}, Height={height}cm, Weight={weight}kg, Gender={gender}.")
        lines.append(f"Known Conditions: {conds}. Medical History: {history}.")

    if past_assessments:
        lines.append(f"\nLast {len(past_assessments)} Assessment Records (most recent first):")
        for idx, a in enumerate(past_assessments, 1):
            date_str = (a.get('created_at') or 'N/A')[:10]
            risk = a.get('risk_label', 'N/A')
            prob = round(a.get('probability', 0) * 100, 1)
            g = a.get('glucose', 'N/A')
            bmi = a.get('bmi', 'N/A')
            bp = a.get('blood_pressure', 'N/A')
            insulin = a.get('insulin', 'N/A')
            age = a.get('age', 'N/A')
            family_hist = a.get('family_history', 'N/A')
            lines.append(
                f"  [{idx}] Date={date_str}: Risk={risk} (Probability={prob}%), "
                f"Glucose={g}mg/dL, BMI={bmi}, BP={bp}mmHg, Insulin={insulin}µU/mL, "
                f"Age={age}, FamilyHistory={family_hist}"
            )
    return "\n".join(lines)


def local_intelligent_response(query: str, user_profile: dict, past_assessments: list, file_content: str) -> str:
    q = query.lower().strip()
    latest = past_assessments[0] if past_assessments else None
    user_name = (user_profile or {}).get('name', 'there')

    # --- Assessment history analysis ---
    if any(k in q for k in ['last 5', 'previous result', 'my history', 'did i get diabetes', 'my prediction', 'results list', 'past assessment', 'analyze result']):
        if not past_assessments:
            return "📋 You haven't recorded any health assessments yet. Please complete a Health Assessment to generate AI prediction results."
        lines = [f"📋 Analysis of Your Last {len(past_assessments)} Assessment Result(s):\n"]
        higher_risk_count = 0
        for idx, a in enumerate(past_assessments, 1):
            date_str = (a.get('created_at') or 'N/A')[:10]
            risk = a.get('risk_label', 'N/A')
            prob = round(a.get('probability', 0) * 100, 1)
            glucose = a.get('glucose', 'N/A')
            bmi = a.get('bmi', 'N/A')
            if 'Higher' in risk:
                higher_risk_count += 1
                icon = '⚠️'
            elif 'Moderate' in risk:
                icon = '🟡'
            else:
                icon = '✅'
            lines.append(f"{icon} Assessment #{idx} ({date_str}): {risk} | Probability: {prob}%")
            lines.append(f"   • Glucose: {glucose} mg/dL | BMI: {bmi}")
        lines.append("\n💡 Note: These probabilities are estimated by the Random Forest model based on your input data and are for educational/health-awareness purposes only. They are not a medical diagnosis.")
        if higher_risk_count > 0:
            lines.append(f"\n🩺 {higher_risk_count} of your recent assessments indicated a Higher Risk category. Consider discussing these results with a qualified healthcare professional.")
        else:
            lines.append("\n✅ Your recent assessments indicate Lower to Moderate Risk. Continue maintaining a healthy lifestyle.")
        return "\n".join(lines)

    # --- Why did I get this prediction ---
    if any(k in q for k in ['why did i get', 'why my risk', 'explain my result', 'explain my prediction', 'explain prediction', 'why is my risk']):
        if not latest:
            return "I don't have any assessment records for you yet. Please complete a Health Assessment first, then ask me to explain your result."
        prob = round(latest.get('probability', 0) * 100, 1)
        risk = latest.get('risk_label', 'N/A')
        glucose = latest.get('glucose', 'N/A')
        bmi = latest.get('bmi', 'N/A')
        bp = latest.get('blood_pressure', 'N/A')
        insulin = latest.get('insulin', 'N/A')
        family = latest.get('family_history', 'N/A')
        age = latest.get('age', 'N/A')
        lines = [
            f"🔍 Explanation of Your Latest Prediction:\n",
            f"Your most recent assessment produced an estimated model probability of {prob}%, which the application classifies as {risk}.",
            f"\nYour submitted health parameters:",
            f"• Glucose: {glucose} mg/dL",
            f"• BMI: {bmi}",
            f"• Diastolic Blood Pressure: {bp} mmHg",
            f"• Insulin: {insulin} µU/mL",
            f"• Family History: {family}",
            f"• Age: {age} years",
            f"\nHow the model works:",
            f"The Random Forest model analyzes patterns across these clinical features. The SHAP explanation on your result page shows which specific features contributed most to the prediction — positive contributions increase the estimated probability, while negative ones decrease it.",
            f"\n⚕️ This is an AI-based educational risk assessment, not a medical diagnosis. Please consult a qualified healthcare professional for clinical evaluation."
        ]
        return "\n".join(lines)

    # --- What is my BMI ---
    if any(k in q for k in ['my bmi', 'what is my bmi', 'my bmi value']):
        if latest:
            bmi = latest.get('bmi')
            if bmi is not None:
                if bmi < 18.5:
                    cat = 'Underweight'
                elif bmi < 25:
                    cat = 'Normal weight'
                elif bmi < 30:
                    cat = 'Overweight'
                else:
                    cat = 'Obese range'
                return (f"📊 Your Latest Recorded BMI: {bmi} ({cat})\n\n"
                        f"BMI (Body Mass Index) is calculated as: Weight(kg) ÷ Height(m)². "
                        f"The standard reference ranges are: Underweight <18.5, Normal weight 18.5–24.9, "
                        f"Overweight 25–29.9, Obese ≥30.\n\n"
                        f"BMI is used as one input feature by the diabetes prediction model.")
        return "I don't have a recorded BMI for you yet. Please complete a Health Assessment which automatically calculates your BMI from height and weight."

    # --- What is BMI ---
    if any(k in q for k in ['what is bmi', 'explain bmi', 'bmi mean', 'bmi stands']):
        return ("📊 Body Mass Index (BMI)\n\n"
                "BMI is a simple numeric measure calculated from a person's height and weight:\n"
                "BMI = Weight (kg) ÷ Height (m)²\n\n"
                "Standard BMI Categories:\n"
                "• Underweight: Less than 18.5\n"
                "• Normal weight: 18.5 – 24.9\n"
                "• Overweight: 25 – 29.9\n"
                "• Obese range: 30 or higher\n\n"
                "In the Pima Indians Diabetes dataset used by this model, BMI is one of the 8 clinical features "
                "that the Random Forest classifier uses to estimate diabetes risk probability.\n\n"
                "⚕️ BMI alone is not a diagnostic tool. It is one of many health indicators.")

    # --- What is diabetes ---
    if any(k in q for k in ['what is diabetes', 'explain diabetes', 'diabetes definition', 'what diabetes']):
        return ("🩺 What is Diabetes?\n\n"
                "Diabetes mellitus is a group of metabolic diseases characterized by high blood glucose levels "
                "over a prolonged period. It occurs when the pancreas does not produce enough insulin, "
                "or when the body cannot effectively use the insulin it produces.\n\n"
                "Main Types:\n"
                "• Type 1 Diabetes: Autoimmune condition; the body does not produce insulin.\n"
                "• Type 2 Diabetes: The body doesn't use insulin effectively (insulin resistance). Most common type.\n"
                "• Gestational Diabetes: Occurs during pregnancy.\n\n"
                "Common Risk Factors: Family history, excess weight, physical inactivity, elevated glucose levels, age.\n\n"
                "⚕️ This application is for educational health-awareness purposes only and does not diagnose diabetes.")

    # --- What is glucose ---
    if any(k in q for k in ['glucose', 'blood sugar', 'blood glucose']):
        return ("🩸 Blood Glucose (Plasma Glucose)\n\n"
                "Glucose is the main type of sugar in your blood and your body's primary energy source. "
                "Blood glucose (blood sugar) levels are a key measure in diabetes risk assessment.\n\n"
                "Standard Fasting Reference Ranges:\n"
                "• Normal: 70 – 99 mg/dL\n"
                "• Prediabetes range: 100 – 125 mg/dL\n"
                "• Diabetes threshold: 126 mg/dL or higher (on two separate occasions)\n\n"
                "In this application: The model uses the 2-hour oral glucose tolerance test (OGTT) value "
                "from the Pima Indians dataset, which measures plasma glucose concentration after an oral glucose challenge.\n\n"
                "⚕️ These ranges are general reference information. Consult a healthcare professional for clinical interpretation.")

    # --- What is insulin ---
    if any(k in q for k in ['insulin', 'what is insulin']):
        return ("💉 Insulin\n\n"
                "Insulin is a hormone produced by the pancreas that allows cells to use glucose for energy. "
                "When blood glucose rises, the pancreas releases insulin to help cells absorb it.\n\n"
                "In people with Type 2 diabetes, cells become resistant to insulin (insulin resistance), "
                "requiring the pancreas to produce more. Over time, the pancreas may not keep up.\n\n"
                "In this model: The Insulin feature represents the 2-hour serum insulin level (µU/mL) "
                "from the Pima Indians dataset. Reference range: 16 – 166 µU/mL.\n\n"
                "⚕️ Consult a healthcare professional for clinical insulin evaluation.")

    # --- What is SHAP ---
    if any(k in q for k in ['shap', 'explainability', 'feature contribution', 'explain model']):
        return ("🔬 SHAP Explainability\n\n"
                "SHAP (SHapley Additive exPlanations) is a mathematical method to explain how each "
                "input feature contributed to a specific machine learning prediction.\n\n"
                "How to read the SHAP chart:\n"
                "• A positive contribution means that feature pushed the model's prediction toward higher risk.\n"
                "• A negative contribution means it pushed the prediction toward lower risk.\n"
                "• Features with larger absolute SHAP values had more influence on the prediction.\n\n"
                "Important: SHAP explains the model's mathematical behavior. It does NOT prove medical causation. "
                "A high SHAP value for Glucose means glucose heavily influenced the model's output, "
                "not that glucose alone caused diabetes.\n\n"
                "⚕️ SHAP is a model-interpretation tool, not a clinical diagnostic tool.")

    # --- Blood pressure ---
    if any(k in q for k in ['blood pressure', 'diastolic', 'hypertension', 'bp']):
        return ("❤️ Blood Pressure\n\n"
                "Blood pressure measures the force of blood against artery walls. It has two components:\n"
                "• Systolic (top number): Pressure during heartbeat\n"
                "• Diastolic (bottom number): Pressure between heartbeats\n\n"
                "In this application: The Pima Indians dataset uses a single blood pressure value "
                "representing Diastolic Blood Pressure (mmHg). The reference value from the dataset is below 80 mmHg.\n\n"
                "General Reference Ranges (Diastolic):\n"
                "• Normal: Below 80 mmHg\n"
                "• Elevated / Stage 1: 80 – 89 mmHg\n"
                "• Stage 2 Hypertension: 90 mmHg or higher\n\n"
                "⚕️ Blood pressure interpretation requires clinical context. Consult a healthcare professional.")

    # --- Foods to Avoid / Diet / Food Items ---
    if any(k in q for k in ['food', 'eat', 'avoid', 'diet', 'nutrition', 'sugar', 'drink', 'meal', 'snack', 'items', 'do not eat']):
        return ("🥗 Dietary Guidance: Specific Food Items to Avoid & Choose for Diabetes Health\n\n"
                "❌ Specific Foods & Items to Avoid or Strictly Limit:\n"
                "• Sugary Beverages: Regular sodas, sweetened fruit juices, energy drinks, sweetened teas, and flavored coffee syrups.\n"
                "• Refined Carbohydrates: White bread, white rice, pastries, cakes, cookies, donuts, and processed sweet breakfast cereals.\n"
                "• Trans Fats & Deep-Fried Foods: Commercial french fries, fried chicken, hydrogenated margarines, packaged snack foods.\n"
                "• Processed Meats & High Sodium Snacks: Hot dogs, bacon, sausage, canned soups high in salt, potato chips, and pre-packaged instant noodles.\n"
                "• High-Glycemic Sweets: Candy, milk chocolate bars, ice cream, jams, and artificial syrups.\n"
                "• Excessive Alcohol: Sweet cocktails, dessert wines, and heavy beers which cause unpredictable glucose swings.\n\n"
                "✅ Healthy Food Choices to Include:\n"
                "• Non-Starchy Vegetables: Spinach, kale, broccoli, cauliflower, bell peppers, tomatoes, and cucumbers.\n"
                "• Complex Whole Grains: Oats, quinoa, brown rice, barley, and 100% whole-wheat bread.\n"
                "• Lean Protein Sources: Skinless chicken/turkey, fish (salmon, mackerel), eggs, tofu, lentils, and chickpeas.\n"
                "• Healthy Fats: Avocados, almonds, walnuts, chia seeds, flaxseeds, and extra-virgin olive oil.\n"
                "• Low-GI Fruits (Moderate Portions): Strawberries, blueberries, apples, pears, and oranges.\n\n"
                "⚕️ This dietary information is for educational and health-awareness purposes only. Consult a registered dietitian or physician for a clinical meal plan.")

    # --- Lifestyle / control ---
    if any(k in q for k in ['control', 'reduce', 'prevent', 'manage', 'lifestyle', 'habit', 'healthy']):
        return ("🌿 General Health-Awareness Guidance:\n\n"
                "The following are general lifestyle recommendations for supporting metabolic health. "
                "These are educational and not medical prescriptions.\n\n"
                "Nutrition:\n"
                "• Focus on whole grains, vegetables, legumes, and lean proteins.\n"
                "• Limit refined sugars and processed foods.\n"
                "• Control portion sizes.\n\n"
                "Physical Activity:\n"
                "• Aim for at least 150 minutes of moderate aerobic activity per week.\n"
                "• Include strength/resistance activities where appropriate.\n\n"
                "Weight:\n"
                "• Maintaining a healthy BMI (18.5–24.9) supports metabolic health.\n\n"
                "Monitoring:\n"
                "• Regular health checks with a healthcare professional.\n"
                "• Monitor glucose, blood pressure, and BMI periodically.\n\n"
                "⚕️ These are general health-awareness guidelines. Consult a qualified healthcare professional for personalised advice.")

    # --- Compare assessments ---
    if any(k in q for k in ['compare', 'previous assessment', 'last assessment', 'first assessment', 'changed']):
        if not past_assessments or len(past_assessments) < 2:
            return "You need at least 2 assessments to compare. Please complete multiple assessments, then use the Assessment Comparison feature from History page."
        a1 = past_assessments[-1]  # oldest in the returned list
        a2 = past_assessments[0]   # most recent
        prob1 = round(a1.get('probability', 0) * 100, 1)
        prob2 = round(a2.get('probability', 0) * 100, 1)
        diff = round(prob2 - prob1, 1)
        direction = 'increased' if diff > 0 else ('decreased' if diff < 0 else 'unchanged')
        return (f"📊 Assessment Comparison (Most Recent vs Earlier):\n\n"
                f"Earlier Assessment: Risk Probability = {prob1}% ({a1.get('risk_label', 'N/A')})\n"
                f"Most Recent Assessment: Risk Probability = {prob2}% ({a2.get('risk_label', 'N/A')})\n\n"
                f"The estimated risk probability has {direction} by {abs(diff)}% between these assessments.\n\n"
                f"You can view a detailed comparison on the History page by selecting two assessments to compare.\n\n"
                f"⚕️ Changes in model probability reflect changes in input values. They are not a clinical measure of health improvement or worsening.")

    # --- File analysis ---
    if file_content or any(k in q for k in ['analyze report', 'my file', 'lab result', 'blood report', 'uploaded']):
        if file_content:
            return (f"📄 Uploaded Document Analysis:\n\n"
                    f"I have processed your uploaded document. Here is a summary:\n\n"
                    f"Extracted content preview:\n{file_content[:600]}...\n\n"
                    f"For clinical interpretation of any laboratory values in this document, please consult a qualified healthcare professional. "
                    f"This application provides educational health-awareness information only.\n\n"
                    f"You may ask me specific questions about the values shown in the report.")
        return "Please upload a medical report file using the 📎 attachment button, and I will analyze its contents for you."

    # --- Skin thickness / skin fold ---
    if any(k in q for k in ['skin thickness', 'skin fold', 'triceps']):
        return ("📏 Skin Fold Thickness (Triceps)\n\n"
                "Skin fold thickness (measured at the triceps) is a proxy measure of body fat percentage. "
                "In the Pima Indians dataset used by this model, it represents the triceps skin fold thickness in millimeters.\n\n"
                "Reference range: Approximately 10 – 30 mm.\n\n"
                "This feature is one of the 8 clinical features used by the Random Forest model. "
                "Higher values may be associated with greater body fat, which is one factor in metabolic health.\n\n"
                "⚕️ Skin fold measurement requires clinical instruments for accurate measurement.")

    # --- Pregnancies ---
    if any(k in q for k in ['pregnant', 'pregnancies', 'pregnancy']):
        return ("👶 Pregnancies Feature\n\n"
                "The Pima Indians Diabetes dataset includes the number of times pregnant as one of 8 clinical features. "
                "This is because gestational diabetes (diabetes during pregnancy) is a known risk factor for developing "
                "Type 2 diabetes later in life.\n\n"
                "In this application: Pregnancies is part of the model input. For males or non-applicable users, enter 0.\n\n"
                "⚕️ This is a general educational explanation.")

    # --- Model evaluation ---
    if any(k in q for k in ['accuracy', 'precision', 'recall', 'f1', 'roc', 'model performance', 'evaluation', 'how accurate']):
        return ("🤖 Model Performance:\n\n"
                "The Random Forest Classifier in this application was evaluated on a held-out test dataset "
                "(20% of the Pima Indians Diabetes dataset, 154 samples).\n\n"
                "Evaluation Metrics:\n"
                "• Accuracy: 74.03% (proportion of correct predictions)\n"
                "• Precision: 60.61% (of predicted positive cases, how many were actually positive)\n"
                "• Recall: 74.07% (of actual positive cases, how many were correctly identified)\n"
                "• F1 Score: 66.67% (harmonic mean of precision and recall)\n"
                "• ROC-AUC: 0.8204 (model's ability to distinguish between classes)\n\n"
                "You can view the full Model Performance page from the navigation menu for the confusion matrix and feature importance chart.\n\n"
                "⚕️ These metrics describe model performance on the evaluation dataset. They do not guarantee accuracy for individual users.")

    # --- Safety catch: prescriptions/treatment ---
    if any(k in q for k in ['medicine', 'drug', 'tablet', 'prescription', 'dose', 'dosage', 'treatment plan', 'cure', 'medication']):
        return ("⚕️ This application provides an AI-based diabetes risk assessment for educational and health-awareness purposes only. "
                "It is not a medical system and cannot prescribe medications, recommend dosages, or provide treatment plans.\n\n"
                "Please consult a qualified healthcare professional or physician for medical evaluation, diagnosis, and treatment.")

    # --- Default contextual response ---
    context_summary = ""
    if latest:
        prob = round(latest.get('probability', 0) * 100, 1)
        risk = latest.get('risk_label', 'N/A')
        context_summary = f" Your latest assessment shows {risk} (Probability: {prob}%)."
    
    return (f"Hello {user_name}! I'm your AI Health Assistant.{context_summary}\n\n"
            f"I can help you with:\n"
            f"• Explaining your prediction results — Ask: 'Why did I get this risk?'\n"
            f"• Analyzing your assessment history — Ask: 'Analyze my last 5 results'\n"
            f"• Health concepts — Ask about diabetes, BMI, glucose, insulin, SHAP, blood pressure\n"
            f"• Lifestyle guidance — Ask: 'How can I maintain healthy habits?'\n"
            f"• Model performance — Ask: 'How accurate is the model?'\n"
            f"• Uploading medical reports — Use the 📎 button to attach a file\n\n"
            f"⚕️ This assistant provides educational health-awareness information only. It does not diagnose, prescribe, or replace professional medical advice.")


def generate_assistant_response(user_query: str, user_profile: dict = None, past_assessments: list = None, file_content: str = None, gemini_api_key: str = None, chat_history: list = None):
    context_str = build_context_string(user_profile or {}, past_assessments or [])
    gemini_prompt = (
        f"{SYSTEM_INSTRUCTIONS}\n\n"
        f"[USER HEALTH CONTEXT]\n{context_str}\n\n"
        f"[USER QUESTION]\n{user_query}"
    )
    if file_content:
        gemini_prompt += f"\n\n[UPLOADED FILE CONTENT]\n{file_content[:2500]}"

    gemini_reply = query_gemini_api(gemini_prompt, gemini_api_key=gemini_api_key, chat_history=chat_history)
    if gemini_reply:
        return gemini_reply, "gemini_api"

    local_reply = local_intelligent_response(user_query, user_profile or {}, past_assessments or [], file_content or "")
    return local_reply, "local_engine"
