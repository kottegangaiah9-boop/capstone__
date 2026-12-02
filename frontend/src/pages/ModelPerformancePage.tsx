import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Brain, Target, Activity, CheckCircle2, AlertCircle } from 'lucide-react';
import { fetchApi } from '../services/api';
import { LoadingState } from '../components/LoadingState';

interface ModelMetrics {
  model_version: string;
  model_trained_date: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  roc_auc: number;
  confusion_matrix: number[][];
  sample_size: number;
  test_size: number;
  feature_names: string[];
}

interface FeatureImportance {
  feature: string;
  importance: number;
}

export const ModelPerformancePage: React.FC = () => {
  const [metrics, setMetrics] = useState<ModelMetrics | null>(null);
  const [featureImportance, setFeatureImportance] = useState<FeatureImportance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [metricsRes, fiRes] = await Promise.all([
          fetchApi<{ success: boolean; data: ModelMetrics }>('/model/evaluation'),
          fetchApi<{ success: boolean; data: { feature_importance: FeatureImportance[] } }>('/model/feature-importance')
        ]);
        if (metricsRes.success) setMetrics(metricsRes.data);
        if (fiRes.success) setFeatureImportance(fiRes.data.feature_importance);
      } catch (err: any) {
        setError(err.message || 'Failed to load model performance data.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingState message="Loading model evaluation metrics..." />;

  if (error || !metrics) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <div className="bg-red-50 text-red-700 p-6 rounded-2xl border border-red-200">
          {error || 'Failed to load model metrics.'}
        </div>
      </div>
    );
  }

  const metricCards = [
    { label: 'Accuracy', value: (metrics.accuracy * 100).toFixed(2) + '%', desc: '(TP+TN)/(TP+TN+FP+FN)', color: 'bg-blue-50 border-blue-200 text-blue-700' },
    { label: 'Precision', value: (metrics.precision * 100).toFixed(2) + '%', desc: 'TP / (TP+FP)', color: 'bg-indigo-50 border-indigo-200 text-indigo-700' },
    { label: 'Recall', value: (metrics.recall * 100).toFixed(2) + '%', desc: 'TP / (TP+FN)', color: 'bg-violet-50 border-violet-200 text-violet-700' },
    { label: 'F1 Score', value: (metrics.f1_score * 100).toFixed(2) + '%', desc: '2 × (Prec × Recall) / (Prec+Recall)', color: 'bg-purple-50 border-purple-200 text-purple-700' },
    { label: 'ROC-AUC', value: metrics.roc_auc.toFixed(4), desc: 'Area under the ROC curve', color: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
  ];

  const cm = metrics.confusion_matrix;
  const TP = cm?.[1]?.[1] ?? 0;
  const TN = cm?.[0]?.[0] ?? 0;
  const FP = cm?.[0]?.[1] ?? 0;
  const FN = cm?.[1]?.[0] ?? 0;

  const FEATURE_DISPLAY: Record<string, string> = {
    Pregnancies: 'Pregnancies',
    Glucose: 'Plasma Glucose',
    BloodPressure: 'Diastolic BP',
    SkinThickness: 'Skin Fold Thickness',
    Insulin: '2-Hr Serum Insulin',
    BMI: 'Body Mass Index',
    DiabetesPedigreeFunction: 'Family History Factor',
    Age: 'Age',
  };

  const fiData = featureImportance.map(f => ({
    name: FEATURE_DISPLAY[f.feature] || f.feature,
    importance: +(f.importance * 100).toFixed(2),
  }));

  const colors = ['#3B82F6','#6366F1','#8B5CF6','#A855F7','#EC4899','#F59E0B','#10B981','#14B8A6'];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="space-y-1">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center">
            <Brain className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Model Performance</h1>
            <p className="text-xs text-slate-500">{metrics.model_version} · Trained on {metrics.model_trained_date} · Dataset: {metrics.sample_size} records · Test set: {metrics.test_size} records</p>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-800">
        <strong>Note:</strong> These metrics describe the model's performance on the evaluation (test) dataset and do not represent a guaranteed prediction accuracy for any individual user. The application is for educational and health-awareness purposes only.
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {metricCards.map((m, i) => (
          <div key={i} className={`rounded-2xl border p-5 text-center space-y-1 ${m.color}`}>
            <div className="text-2xl sm:text-3xl font-extrabold tracking-tight">{m.value}</div>
            <div className="text-xs font-bold uppercase tracking-wide">{m.label}</div>
            <div className="text-[10px] opacity-70">{m.desc}</div>
          </div>
        ))}
      </div>

      {/* Confusion Matrix + Explanation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2"><Target className="w-5 h-5 text-blue-600" />Confusion Matrix</h3>
          <div className="grid grid-cols-3 gap-2 text-sm text-center font-semibold">
            <div className="text-slate-400"></div>
            <div className="text-slate-600 text-xs">Predicted: No Diabetes</div>
            <div className="text-slate-600 text-xs">Predicted: Diabetes</div>
            <div className="text-slate-600 text-xs text-right pr-2">Actual: No Diabetes</div>
            <div className="bg-emerald-100 border border-emerald-300 rounded-xl p-4">
              <div className="text-2xl font-extrabold text-emerald-700">{TN}</div>
              <div className="text-[10px] text-emerald-600 mt-1">True Negative</div>
            </div>
            <div className="bg-rose-100 border border-rose-300 rounded-xl p-4">
              <div className="text-2xl font-extrabold text-rose-700">{FP}</div>
              <div className="text-[10px] text-rose-600 mt-1">False Positive</div>
            </div>
            <div className="text-slate-600 text-xs text-right pr-2">Actual: Diabetes</div>
            <div className="bg-amber-100 border border-amber-300 rounded-xl p-4">
              <div className="text-2xl font-extrabold text-amber-700">{FN}</div>
              <div className="text-[10px] text-amber-600 mt-1">False Negative</div>
            </div>
            <div className="bg-emerald-100 border border-emerald-300 rounded-xl p-4">
              <div className="text-2xl font-extrabold text-emerald-700">{TP}</div>
              <div className="text-[10px] text-emerald-600 mt-1">True Positive</div>
            </div>
          </div>
          <div className="text-xs text-slate-500 space-y-1 pt-2 border-t border-slate-100">
            <div><span className="font-semibold">TN:</span> Correctly predicted No Diabetes</div>
            <div><span className="font-semibold">TP:</span> Correctly predicted Diabetes</div>
            <div><span className="font-semibold">FP:</span> Predicted Diabetes, actually No Diabetes (False Alarm)</div>
            <div><span className="font-semibold">FN:</span> Predicted No Diabetes, actually Diabetes (Missed)</div>
          </div>
        </div>

        {/* Training Info */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2"><Activity className="w-5 h-5 text-indigo-600" />Training Configuration</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between py-2 border-b border-slate-100"><span className="text-slate-500">Dataset</span><span className="font-semibold">Pima Indians Diabetes</span></div>
            <div className="flex justify-between py-2 border-b border-slate-100"><span className="text-slate-500">Algorithm</span><span className="font-semibold">Random Forest Classifier</span></div>
            <div className="flex justify-between py-2 border-b border-slate-100"><span className="text-slate-500">Total Records</span><span className="font-semibold">{metrics.sample_size}</span></div>
            <div className="flex justify-between py-2 border-b border-slate-100"><span className="text-slate-500">Train/Test Split</span><span className="font-semibold">80% / 20%</span></div>
            <div className="flex justify-between py-2 border-b border-slate-100"><span className="text-slate-500">Test Records</span><span className="font-semibold">{metrics.test_size}</span></div>
            <div className="flex justify-between py-2 border-b border-slate-100"><span className="text-slate-500">Number of Features</span><span className="font-semibold">{metrics.feature_names?.length || 8}</span></div>
            <div className="flex justify-between py-2 border-b border-slate-100"><span className="text-slate-500">Trees (n_estimators)</span><span className="font-semibold">120</span></div>
            <div className="flex justify-between py-2"><span className="text-slate-500">Preprocessing</span><span className="font-semibold">StandardScaler</span></div>
          </div>
        </div>
      </div>

      {/* Global Feature Importance */}
      {fiData.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Global Feature Importance</h3>
            <p className="text-xs text-slate-500 mt-0.5">Which features generally matter most to the Random Forest model across all predictions?</p>
          </div>
          <div style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fiData} layout="vertical" margin={{ left: 100, right: 40, top: 5, bottom: 5 }}>
                <XAxis type="number" tickFormatter={(v) => v + '%'} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={100} />
                <Tooltip formatter={(v: number) => v.toFixed(2) + '%'} />
                <Bar dataKey="importance" radius={[0, 6, 6, 0]}>
                  {fiData.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-slate-400">Global feature importance shows the average contribution of each feature across ALL predictions. Compare with the individual SHAP chart on your result page which shows contributions for YOUR specific prediction.</p>
        </div>
      )}

      {/* Features List */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-emerald-600" />Model Feature Set</h3>
        <p className="text-xs text-slate-500">The model was trained on these 8 features from the Pima Indians Diabetes dataset. All features are verified consistent across: Training → Model → Backend → SHAP → Database → PDF.</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {(metrics.feature_names || []).map((f, i) => (
            <div key={i} className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700">
              {FEATURE_DISPLAY[f] || f}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
