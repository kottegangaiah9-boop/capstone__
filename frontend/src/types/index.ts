export interface User {
  id: number;
  name: string;
  email: string;
  age?: number | null;
  height?: number | null;
  weight?: number | null;
  gender?: string | null;
  medical_conditions?: string;
  medical_history?: string;
  family_history_notes?: string;
  activity_level?: string;
  created_at?: string;
}

export interface ShapExplanation {
  id?: number;
  feature_name: string;
  display_name: string;
  feature_value: number;
  shap_value: number;
  impact: 'increases_risk' | 'decreases_risk' | 'neutral';
}

export interface Recommendation {
  id?: number;
  category: string;
  recommendation: string;
}

export interface HealthAssessment {
  id: number;
  user_id: number;
  age: number;
  height: number;
  weight: number;
  bmi: number;
  glucose: number;
  blood_pressure: number;
  insulin: number;
  family_history: string;
  pregnancies?: number;
  skin_thickness?: number;
  prediction: number;
  risk_label: 'Higher Risk' | 'Moderate Risk' | 'Lower Risk';
  probability: number;
  model_version?: string;
  created_at: string;
  explanations: ShapExplanation[];
  recommendations: Recommendation[];
}

export interface DashboardData {
  has_data: boolean;
  latest_assessment: HealthAssessment | null;
  statistics: {
    total_assessments: number;
    current_risk: string;
    current_bmi: number | null;
    current_glucose: number | null;
  };
  bmi_history: Array<{ date: string; bmi: number }>;
  glucose_history: Array<{ date: string; glucose: number }>;
  risk_history: Array<{ date: string; risk: string; probability: number }>;
}

export interface TrendItem {
  id: number;
  date: string;
  bmi: number;
  glucose: number;
  blood_pressure: number;
  insulin: number;
  probability: number;
  risk_label: string;
}

export interface ChatMessage {
  id?: number;
  role: 'user' | 'assistant';
  message: string;
  attachment_name?: string | null;
  created_at?: string;
}
