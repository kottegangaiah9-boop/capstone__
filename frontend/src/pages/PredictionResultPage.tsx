import React, { useEffect, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { Download, History, PlusCircle, Heart, Sparkles, Brain, Activity, Info, Printer, ShieldAlert } from 'lucide-react';
import confetti from 'canvas-confetti';
import { fetchApi, getAuthToken } from '../services/api';
import { HealthAssessment } from '../types';
import { SHAPBarChart } from '../components/SHAPBarChart';
import { LoadingState } from '../components/LoadingState';
import { WhatIfSimulator } from '../components/WhatIfSimulator';
import { AudioReadout } from '../components/AudioReadout';
import { ClinicalMatrixWidget } from '../components/ClinicalMatrixWidget';

const familyHistoryLabel = (val: string): string => {
  if (!val) return 'N/A';
  const v = val.toLowerCase();
  if (v === 'high') return 'Multiple Immediate Family Members';
  if (v === 'true' || v === 'yes') return 'Family History Present';
  if (v === 'false' || v === 'no') return 'No Family History';
  return val;
};

export const PredictionResultPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();

  const [assessment, setAssessment] = useState<HealthAssessment | null>(location.state?.resultData || null);
  const [loading, setLoading] = useState(!location.state?.resultData);
  const [error, setError] = useState('');
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  useEffect(() => {
    if (!assessment && id) {
      const fetchAssessment = async () => {
        try {
          const res = await fetchApi<{ success: boolean; data: HealthAssessment }>(`/assessments/${id}`);
          if (res.success) setAssessment(res.data);
        } catch (err: any) {
          setError(err.message || 'Failed to load assessment result.');
        } finally {
          setLoading(false);
        }
      };
      fetchAssessment();
    }
  }, [id, assessment]);

  useEffect(() => {
    if (assessment && assessment.risk_label === 'Lower Risk') {
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
    }
  }, [assessment]);

  const handleDownloadPdf = async (pdfMode: 'summary' | 'detailed' = 'detailed') => {
    if (!id && !assessment?.id) return;
    const targetId = assessment?.id || id;
    setDownloadingPdf(true);
    try {
      const token = getAuthToken();
      let response = await fetch(`/api/assessments/${targetId}/report?mode=${pdfMode}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok || (response.headers.get('content-type') || '').includes('text/html')) {
        response = await fetch(`http://127.0.0.1:5000/api/assessments/${targetId}/report?mode=${pdfMode}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
      }
      if (!response.ok) throw new Error('PDF download failed.');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `diabetes_health_report_${targetId}_${pdfMode}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      alert('Failed to download PDF report: ' + err.message);
    } finally {
      setDownloadingPdf(false);
    }
  };

  if (loading) return <LoadingState message="Generating prediction explanation and SHAP values..." />;

  if (error || !assessment) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <div className="bg-red-50 text-red-700 p-6 rounded-2xl border border-red-200">
          {error || 'Assessment result not found.'}
        </div>
        <Link to="/assessment" className="inline-block mt-4 text-blue-600 font-semibold hover:underline">
          Start New Assessment
        </Link>
      </div>
    );
  }

  const isHigherRisk = assessment.risk_label === 'Higher Risk';
  const isModerateRisk = assessment.risk_label === 'Moderate Risk';
  const probPercent = (assessment.probability * 100).toFixed(1);

  const getBmiCategory = (bmi: number) => {
    if (bmi < 18.5) return 'Underweight';
    if (bmi < 25) return 'Normal Weight';
    if (bmi < 30) return 'Overweight';
    return 'Obese Range';
  };

  const riskColors = isHigherRisk
    ? 'from-rose-900 via-red-900 to-slate-900 border-rose-700/50'
    : isModerateRisk
    ? 'from-amber-900 via-amber-800 to-slate-900 border-amber-700/50'
    : 'from-emerald-900 via-teal-900 to-slate-900 border-emerald-700/50';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* SECTION 1: Risk Banner */}
      <div className={`rounded-3xl p-8 border text-white shadow-xl relative overflow-hidden bg-gradient-to-br ${riskColors}`}>
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-white/10 backdrop-blur-md border border-white/20 mb-4">
            <Sparkles className="w-4 h-4 text-amber-300" />
            Estimated Diabetes Risk Based on Current Inputs
          </div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <h1 className="text-4xl font-black tracking-tight">{assessment.risk_label}</h1>
              <p className="text-sm text-slate-300 max-w-xl">
                The Random Forest model estimated a risk probability of{' '}
                <strong className="text-white text-base">{probPercent}%</strong> based on your submitted health information.
              </p>
              <p className="text-xs text-slate-400 italic">
                Assessment #{assessment.id} · {assessment.created_at ? new Date(assessment.created_at).toLocaleDateString() : 'N/A'}
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20 text-center min-w-[150px] shrink-0">
              <span className="text-xs text-slate-300 uppercase tracking-wide font-semibold block">Estimated Risk</span>
              <span className="text-4xl font-black font-mono tracking-tight text-white block my-1">{probPercent}%</span>
              <span className="text-[10px] text-slate-300 block">Predicted Probability</span>
            </div>
          </div>
        </div>
      </div>

      {/* Probability explanation */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <div className="text-xs text-blue-800">
          <strong>What does {probPercent}% mean?</strong> This value is the estimated probability generated by the Random Forest model using your input features via model.predict_proba(). It represents the model's mathematical estimate based on patterns in training data. It is <strong>not a medical diagnosis or a guaranteed prediction of future disease</strong>.
        </div>
      </div>

      {/* SECTION 2: Health Parameters Summary */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-5">
        <div>
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-600" />
            Your Health Information
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">Values submitted for this assessment.</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-1">
            <div className="text-xs text-slate-400 font-medium">Age</div>
            <div className="text-xl font-extrabold text-slate-900">{assessment.age}</div>
            <div className="text-[10px] text-slate-400">years</div>
          </div>
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-1">
            <div className="text-xs text-slate-400 font-medium">BMI</div>
            <div className="text-xl font-extrabold text-slate-900">{assessment.bmi}</div>
            <div className="text-[10px] text-slate-400">{getBmiCategory(assessment.bmi)}</div>
          </div>
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-1">
            <div className="text-xs text-slate-400 font-medium">Plasma Glucose</div>
            <div className="text-xl font-extrabold text-slate-900">{assessment.glucose}</div>
            <div className="text-[10px] text-slate-400">mg/dL</div>
          </div>
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-1">
            <div className="text-xs text-slate-400 font-medium">Diastolic BP</div>
            <div className="text-xl font-extrabold text-slate-900">{assessment.blood_pressure}</div>
            <div className="text-[10px] text-slate-400">mmHg (diastolic)</div>
          </div>
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-1">
            <div className="text-xs text-slate-400 font-medium">2-Hr Serum Insulin</div>
            <div className="text-xl font-extrabold text-slate-900">{assessment.insulin}</div>
            <div className="text-[10px] text-slate-400">µU/mL</div>
          </div>
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-1">
            <div className="text-xs text-slate-400 font-medium">Skin Fold Thickness</div>
            <div className="text-xl font-extrabold text-slate-900">{assessment.skin_thickness ?? 20}</div>
            <div className="text-[10px] text-slate-400">mm</div>
          </div>
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-1">
            <div className="text-xs text-slate-400 font-medium">Pregnancies</div>
            <div className="text-xl font-extrabold text-slate-900">{assessment.pregnancies ?? 0}</div>
            <div className="text-[10px] text-slate-400">count</div>
          </div>
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-1">
            <div className="text-xs text-slate-400 font-medium">Family History</div>
            <div className="text-sm font-bold text-slate-900">{familyHistoryLabel(assessment.family_history || '')}</div>
            <div className="text-[10px] text-slate-400">Pedigree Factor</div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm text-slate-500">
          <div>Height: <strong className="text-slate-800">{assessment.height} cm</strong></div>
          <div>Weight: <strong className="text-slate-800">{assessment.weight} kg</strong></div>
        </div>
      </div>

      {/* Audio Readout & Print Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-100 p-3 rounded-2xl border border-slate-200 text-xs">
        <span className="font-semibold text-slate-600 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-500" />
          Accessibility & Export Tools:
        </span>
        <div className="flex items-center gap-2">
          <AudioReadout
            textToRead={`Your estimated diabetes risk category is ${assessment.risk_label} with an estimated model probability of ${probPercent} percent. Your recorded glucose is ${assessment.glucose} milligrams per deciliter, and your BMI is ${assessment.bmi}.`}
            label="Listen to Summary (Audio Readout)"
          />
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 transition"
          >
            <Printer className="w-3.5 h-3.5 text-slate-600" />
            Print Summary
          </button>
        </div>
      </div>

      {/* SECTION 2: Clinical Matrix Heatmap */}
      <ClinicalMatrixWidget assessment={assessment} />

      {/* SECTION 3: SHAP Explanation */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-indigo-600" />
          <h3 className="text-lg font-bold text-slate-900">Why Did the Model Predict This?</h3>
        </div>
        <p className="text-xs text-slate-500">SHAP (SHapley Additive exPlanations) shows which features contributed to this specific prediction. Positive contributions increased the estimated risk; negative contributions decreased it. SHAP explains model behavior — it does not prove medical causation.</p>
        <SHAPBarChart explanations={assessment.explanations || []} />
      </div>

      {/* SECTION 4: Interactive What-If Simulator */}
      <WhatIfSimulator originalAssessment={assessment} />

      {/* SECTION 5: Health Recommendations & Safety Precautions */}
      {(() => {
        const safetyRec = assessment.recommendations?.find(r => 
          r.category.toLowerCase().includes('safety') || r.category.toLowerCase().includes('precaution')
        );
        const otherRecs = assessment.recommendations?.filter(r => 
          !(r.category.toLowerCase().includes('safety') || r.category.toLowerCase().includes('precaution'))
        ) || [];

        return (
          <div className="space-y-6">
            {/* Dedicated Safety Guidance Card */}
            {safetyRec && (
              <div className="bg-amber-50/90 border border-amber-200/90 rounded-2xl p-6 shadow-sm space-y-3">
                <div className="flex items-center gap-2.5 text-amber-900">
                  <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0" />
                  <h3 className="text-base font-bold tracking-tight">Value-Specific Safety Precautions & Action Plan</h3>
                </div>
                <p className="text-xs text-amber-800 leading-relaxed">
                  Based on your submitted health parameters (Glucose: <strong>{assessment.glucose} mg/dL</strong>, BP: <strong>{assessment.blood_pressure} mmHg</strong>, BMI: <strong>{assessment.bmi}</strong>), here are targeted health precautions:
                </p>
                <div className="grid grid-cols-1 gap-2.5 pt-1">
                  {safetyRec.recommendation.split(' | ').map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-amber-950 font-medium bg-white/90 p-3.5 rounded-xl border border-amber-200/70 shadow-2xs">
                      <span className="text-amber-500 font-bold text-base leading-none">•</span>
                      <span className="leading-snug">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* General Health Recommendations Grid */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Heart className="w-5 h-5 text-rose-500" />
                  General Health-Awareness Guidance
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Educational recommendations based on your submitted health values. Not medical prescriptions.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {otherRecs.map((rec, i) => (
                  <div key={i} className="bg-slate-50 rounded-xl p-4 border border-slate-200/70 space-y-1.5">
                    <div className="text-xs font-bold uppercase tracking-wider text-blue-700">{rec.category}</div>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{rec.recommendation}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Action Buttons with Dual PDF Export */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200">
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => handleDownloadPdf('detailed')}
            disabled={downloadingPdf}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-600/20 transition disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            {downloadingPdf ? 'Generating PDF...' : 'Download Detailed Report PDF'}
          </button>

          <button
            onClick={() => handleDownloadPdf('summary')}
            disabled={downloadingPdf}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition disabled:opacity-50 border border-slate-200"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            Download Summary PDF
          </button>

          <Link
            to="/history"
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition"
          >
            <History className="w-4 h-4" />
            History
          </Link>
        </div>

        <Link
          to="/assessment"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition"
        >
          <PlusCircle className="w-4 h-4" />
          New Assessment
        </Link>
      </div>
    </div>
  );
};
