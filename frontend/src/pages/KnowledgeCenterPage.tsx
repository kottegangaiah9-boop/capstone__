import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, Heart, Activity, Scale, Droplets, Users, AlertTriangle, CheckCircle2, HelpCircle } from 'lucide-react';

interface Topic {
  id: string;
  icon: React.ReactNode;
  title: string;
  summary: string;
  content: string;
}

const topics: Topic[] = [
  {
    id: 'diabetes',
    icon: <Heart className="w-5 h-5" />,
    title: 'What is Diabetes?',
    summary: 'An overview of diabetes mellitus and its types.',
    content: `Diabetes mellitus is a group of metabolic diseases characterized by elevated blood glucose (blood sugar) levels over a prolonged period. It occurs when the pancreas does not produce enough insulin or when the body cannot effectively use the insulin it produces.

Types of Diabetes:

Type 1 Diabetes: An autoimmune condition where the immune system attacks insulin-producing cells in the pancreas. Requires insulin therapy. Usually diagnosed in childhood or young adulthood.

Type 2 Diabetes: The most common form (~90% of all diabetes cases). The body develops insulin resistance — cells don't respond efficiently to insulin. Strongly associated with lifestyle factors, obesity, and family history.

Gestational Diabetes: Occurs during pregnancy when the body cannot produce enough insulin to meet increased demands. Women with gestational diabetes have a higher risk of developing Type 2 diabetes later in life.

Prediabetes: Blood glucose levels are higher than normal but not yet high enough for a Type 2 diabetes diagnosis. A critical period for lifestyle interventions.

Medical Disclaimer: This information is for educational purposes only. Consult a healthcare professional for diagnosis and treatment.`
  },
  {
    id: 'glucose',
    icon: <Droplets className="w-5 h-5" />,
    title: 'Blood Glucose',
    summary: 'Understanding blood sugar levels and reference ranges.',
    content: `Blood glucose (blood sugar) is the concentration of glucose present in the blood. The body regulates this level through insulin and glucagon hormones produced by the pancreas.

Standard Fasting Reference Ranges:
• Normal: 70 – 99 mg/dL
• Prediabetes: 100 – 125 mg/dL
• Diabetes threshold: 126 mg/dL or higher (on two separate occasions)

Oral Glucose Tolerance Test (OGTT) — 2-Hour Values:
• Normal: Below 140 mg/dL
• Prediabetes: 140 – 199 mg/dL
• Diabetes: 200 mg/dL or higher

HbA1c (Glycated Hemoglobin):
• Normal: Less than 5.7%
• Prediabetes: 5.7% – 6.4%
• Diabetes: 6.5% or higher

In this application: The Glucose feature represents the 2-hour plasma glucose concentration from the Oral Glucose Tolerance Test (OGTT) as recorded in the Pima Indians dataset.

These reference values are general educational information. Clinical interpretation requires a healthcare professional.`
  },
  {
    id: 'bmi',
    icon: <Scale className="w-5 h-5" />,
    title: 'Body Mass Index (BMI)',
    summary: 'How BMI is calculated and what the values mean.',
    content: `Body Mass Index (BMI) is a simple numeric measure derived from height and weight:

Formula: BMI = Weight (kg) ÷ Height (m)²

Example: Height = 170 cm, Weight = 80 kg
Height in metres = 1.70 m
BMI = 80 ÷ (1.70 × 1.70) = 27.68

Standard BMI Categories:
• Underweight: Less than 18.5
• Normal weight: 18.5 – 24.9
• Overweight: 25 – 29.9
• Obese range: 30 or higher

Why BMI matters for diabetes risk:
Excess body fat — particularly around the abdomen — is associated with increased insulin resistance and risk of Type 2 diabetes.

In this application:
• BMI is automatically calculated from your entered Height and Weight.
• The backend independently recalculates BMI to ensure accuracy.
• BMI is one of 8 features used by the Random Forest model.

BMI is a general screening tool, not a comprehensive health measure. Consult a professional for clinical assessment.`
  },
  {
    id: 'insulin',
    icon: <Activity className="w-5 h-5" />,
    title: 'Insulin',
    summary: 'The role of insulin in blood sugar regulation.',
    content: `Insulin is a hormone produced by beta cells in the pancreas. Its primary function is to allow cells to absorb glucose from the bloodstream for energy or storage.

How insulin works:
1. Blood glucose rises after eating.
2. Pancreas releases insulin.
3. Insulin binds to cell receptors, allowing glucose uptake.
4. Blood glucose level returns to normal.

Insulin Resistance:
In Type 2 diabetes, cells become resistant to insulin — they require more insulin to take in the same amount of glucose. The pancreas compensates by producing more insulin, but eventually may not keep up.

In this application:
The Insulin feature represents the 2-hour serum insulin level (µU/mL) as measured in the Pima Indians dataset.

Reference range: 16 – 166 µU/mL

Insulin levels must be interpreted clinically by a healthcare professional.`
  },
  {
    id: 'blood_pressure',
    icon: <Heart className="w-5 h-5" />,
    title: 'Blood Pressure',
    summary: 'Understanding blood pressure readings and their significance.',
    content: `Blood pressure measures the force of blood against artery walls. It is expressed as two numbers:

• Systolic (top number): Pressure when the heart beats
• Diastolic (bottom number): Pressure between heartbeats

Standard Reference Ranges (mmHg):
• Normal: Below 120/80
• Elevated: 120–129 / Below 80
• Stage 1 Hypertension: 130–139 / 80–89
• Stage 2 Hypertension: 140/90 or higher

In this application:
The Pima Indians dataset uses a single blood pressure measurement representing the Diastolic Blood Pressure (mmHg), not a combined reading.

Diastolic reference: Below 80 mmHg is generally considered normal.

Connection to diabetes:
Hypertension and diabetes frequently occur together. Both conditions increase the risk of cardiovascular complications.

Blood pressure interpretation requires clinical context. Consult a healthcare professional.`
  },
  {
    id: 'family_history',
    icon: <Users className="w-5 h-5" />,
    title: 'Family History & Genetic Risk',
    summary: 'How family history influences diabetes risk.',
    content: `Family history is a significant risk factor for Type 2 diabetes. Having a close relative (parent or sibling) with diabetes increases your risk substantially.

Why family history matters:
• Genetic factors affect insulin secretion and sensitivity.
• Families often share lifestyle, dietary patterns, and environmental factors.

In this application:
The Diabetes Pedigree Function from the Pima Indians dataset is a composite score that quantifies the genetic influence based on the diabetic history of relatives.

How we map your input:
• No Family History → Lower pedigree score (0.15)
• Family History Present → Moderate pedigree score (0.55)
• Multiple Immediate Family Members → High pedigree score (1.20)

Important: This mapping is an approximation used to represent the pedigree function. The actual Pima dataset pedigree score is a continuous variable calculated from detailed family genealogy data.

Family history is one risk factor. It does not guarantee disease development.`
  },
  {
    id: 'risk_factors',
    icon: <AlertTriangle className="w-5 h-5" />,
    title: 'Risk Factors for Diabetes',
    summary: 'Key factors that contribute to diabetes risk.',
    content: `Major Risk Factors for Type 2 Diabetes:

• Weight: Excess body fat, especially abdominal fat, is a strong risk factor.
• Physical inactivity: Regular physical activity helps control weight and improves insulin sensitivity.
• Family history: Having a parent or sibling with diabetes increases risk.
• Age: Risk generally increases with age, particularly after 35–45 years.
• Elevated blood glucose: Prediabetes (elevated but sub-diagnostic glucose) increases risk.
• High blood pressure: Hypertension frequently co-occurs with insulin resistance.
• Abnormal cholesterol/triglyceride levels: Metabolic syndrome is associated with diabetes risk.
• Gestational diabetes history: Women who had gestational diabetes have higher risk.
• Ethnicity: Certain populations have higher prevalence.

Modifiable vs Non-Modifiable Risk Factors:
• Modifiable: Weight, physical activity, diet, smoking
• Non-modifiable: Age, family history, genetics, ethnicity

This is educational information. Consult a healthcare professional for personalised risk assessment.`
  },
  {
    id: 'healthy_lifestyle',
    icon: <CheckCircle2 className="w-5 h-5" />,
    title: 'Healthy Lifestyle',
    summary: 'General health-awareness guidance for metabolic wellness.',
    content: `General Health-Awareness Guidance (Educational Only):

Nutrition:
• Focus on whole grains, vegetables, legumes, and lean protein.
• Limit refined sugars, processed foods, and sugary beverages.
• Control portion sizes and eating frequency.
• Include fiber-rich foods to support glucose regulation.

Physical Activity:
• Aim for at least 150 minutes of moderate aerobic activity per week (e.g., brisk walking, swimming).
• Include resistance/strength training where appropriate.
• Reduce prolonged sitting — even brief walking breaks help.

Weight Management:
• Maintaining a healthy BMI (18.5–24.9) supports metabolic health.
• Even modest weight reduction (5–7%) can improve insulin sensitivity.

Monitoring:
• Regular health checks including blood glucose and blood pressure.
• Schedule routine visits with a healthcare professional.
• Track health measurements over time.

Sleep and Stress:
• Aim for 7–8 hours of sleep per night.
• Chronic stress affects cortisol levels and can impact blood glucose.

These are general health-awareness guidelines, not medical prescriptions. Consult a qualified healthcare professional for personalised advice.`
  },
  {
    id: 'monitoring',
    icon: <Activity className="w-5 h-5" />,
    title: 'Importance of Regular Monitoring',
    summary: 'Why tracking health measurements over time matters.',
    content: `Regular health monitoring allows early detection of changes in metabolic health indicators. In the context of diabetes risk:

What to monitor:
• Fasting blood glucose — key indicator of insulin function
• HbA1c — reflects average blood glucose over 2–3 months
• Blood pressure — frequently elevated in metabolic syndrome
• BMI — tracks body composition changes over time
• Waist circumference — central obesity measure

Why this application tracks your history:
This application stores your assessment records over time, allowing you to see trends in:
• Risk probability
• Glucose levels
• BMI
• Blood pressure
• Insulin levels

Important: This application provides risk assessment based on your input data. It is NOT equivalent to clinical laboratory testing or medical examination.

When to seek professional advice:
• Fasting glucose 100 mg/dL or higher
• BMI 30 or higher
• Blood pressure 130/80 mmHg or higher
• Family history of diabetes
• Symptoms of high blood sugar (excessive thirst, frequent urination, unexplained fatigue)

This application is for educational health-awareness only. Regular professional medical check-ups are essential.`
  },
  {
    id: 'faq',
    icon: <HelpCircle className="w-5 h-5" />,
    title: 'Frequently Asked Questions',
    summary: 'Common questions about this application and diabetes risk.',
    content: `Q: Does this application diagnose diabetes?
No. This application provides an AI-based probability estimate for educational and health-awareness purposes only. It does not diagnose, confirm, or rule out diabetes or any other medical condition.

Q: What does the risk probability percentage mean?
The percentage is the estimated probability generated by the Random Forest model based on your input values. It is derived from model.predict_proba() — the model's mathematical estimate of likelihood based on patterns in training data. It is not a clinical diagnostic result.

Q: Why does the model use Pregnancies as a feature?
The model is trained on the Pima Indians Diabetes dataset, which includes Pregnancies as one of 8 clinical features. Gestational diabetes (during pregnancy) is a known risk factor for Type 2 diabetes. Male users or non-applicable users should enter 0.

Q: What is the SHAP explanation?
SHAP (SHapley Additive exPlanations) shows how each input feature influenced the model's specific prediction. Positive SHAP values pushed the prediction toward higher risk; negative values pushed it toward lower risk.

Q: Why does blood pressure show only one value (not systolic/diastolic)?
The Pima Indians dataset uses a single blood pressure value representing Diastolic Blood Pressure (mmHg). This is a dataset characteristic, not an application choice.

Q: Can I use this application to track my health over time?
Yes. The application stores your assessment history and displays trends for BMI, glucose, blood pressure, and risk probability. However, these are educational tracking features only — not medical monitoring.

Q: Should I change my diet or medication based on this result?
No. Never change medication or treatment based on this application. Consult a qualified healthcare professional for any medical decisions.

This FAQ is for educational purposes only.`
  }
];

const TopicCard: React.FC<{ topic: Topic }> = ({ topic }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5 text-left hover:bg-slate-50 transition"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            {topic.icon}
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900">{topic.title}</div>
            <div className="text-xs text-slate-500 mt-0.5">{topic.summary}</div>
          </div>
        </div>
        {open ? <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" /> : <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />}
      </button>
      {open && (
        <div className="px-5 pb-5 border-t border-slate-100">
          <div className="pt-4 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
            {topic.content}
          </div>
        </div>
      )}
    </div>
  );
};

export const KnowledgeCenterPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const filtered = topics.filter(t =>
    t.title.toLowerCase().includes(search.toLowerCase()) ||
    t.summary.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="space-y-1">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-600 text-white flex items-center justify-center">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Diabetes Knowledge Center</h1>
            <p className="text-xs text-slate-500">Educational health-awareness information about diabetes, risk factors, and health parameters.</p>
          </div>
        </div>
      </div>

      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-xs text-emerald-800">
        <strong>Educational Content:</strong> All information here is for general health-awareness and educational purposes only. It does not constitute medical advice, diagnosis, or treatment. Please consult a qualified healthcare professional for medical evaluation.
      </div>

      <input
        type="text"
        placeholder="Search topics..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 text-sm shadow-sm"
      />

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-slate-400">No topics found for "{search}"</div>
        ) : (
          filtered.map((topic) => <TopicCard key={topic.id} topic={topic} />)
        )}
      </div>
    </div>
  );
};
