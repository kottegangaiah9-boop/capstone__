import React from 'react';
import { Activity, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { HealthAssessment } from '../types';

interface ClinicalMatrixWidgetProps {
  assessment: HealthAssessment;
}

export const ClinicalMatrixWidget: React.FC<ClinicalMatrixWidgetProps> = ({ assessment }) => {
  const parameters = [
    {
      name: 'Plasma Glucose',
      value: `${assessment.glucose} mg/dL`,
      status: assessment.glucose < 100 ? 'normal' : assessment.glucose < 126 ? 'borderline' : 'high',
      range: '70 – 99 mg/dL',
      notes: 'Fasting / OGTT Reference'
    },
    {
      name: 'Body Mass Index (BMI)',
      value: `${assessment.bmi}`,
      status: assessment.bmi >= 18.5 && assessment.bmi < 25 ? 'normal' : assessment.bmi < 30 ? 'borderline' : 'high',
      range: '18.5 – 24.9',
      notes: 'Weight (kg) / Height (m)²'
    },
    {
      name: 'Diastolic Blood Pressure',
      value: `${assessment.blood_pressure} mmHg`,
      status: assessment.blood_pressure < 80 ? 'normal' : assessment.blood_pressure < 90 ? 'borderline' : 'high',
      range: '< 80 mmHg',
      notes: 'Diastolic Reading'
    },
    {
      name: '2-Hr Serum Insulin',
      value: `${assessment.insulin} µU/mL`,
      status: assessment.insulin >= 16 && assessment.insulin <= 166 ? 'normal' : 'borderline',
      range: '16 – 166 µU/mL',
      notes: 'Post-challenge Insulin'
    },
    {
      name: 'Skin Fold Thickness',
      value: `${assessment.skin_thickness ?? 20} mm`,
      status: 'normal',
      range: '10 – 30 mm',
      notes: 'Triceps Skin Fold'
    },
    {
      name: 'Family History Score',
      value: assessment.family_history === 'high' ? 'High Risk' : assessment.family_history === 'true' ? 'Present' : 'No History',
      status: assessment.family_history === 'high' ? 'high' : assessment.family_history === 'true' ? 'borderline' : 'normal',
      range: 'Low Pedigree (0.15)',
      notes: 'Genetic Pedigree Factor'
    }
  ];

  const getStatusBadge = (status: string) => {
    if (status === 'normal') {
      return (
        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 inline-flex items-center gap-1">
          <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Normal Target
        </span>
      );
    }
    if (status === 'borderline') {
      return (
        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200 inline-flex items-center gap-1">
          <Info className="w-3 h-3 text-amber-600" /> Borderline / Elevated
        </span>
      );
    }
    return (
      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-200 inline-flex items-center gap-1">
        <AlertTriangle className="w-3 h-3 text-rose-600" /> High Indicator
      </span>
    );
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Activity className="w-5 h-5 text-indigo-600" />
          Multi-Parameter Clinical Reference Matrix (Risk Heatmap)
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">Comparison of your assessment parameters against standard clinical reference boundaries.</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="py-2.5 px-3 font-bold uppercase text-slate-600">Parameter</th>
              <th className="py-2.5 px-3 font-bold uppercase text-slate-600">Your Value</th>
              <th className="py-2.5 px-3 font-bold uppercase text-slate-600">Reference Target</th>
              <th className="py-2.5 px-3 font-bold uppercase text-slate-600">Clinical Boundary Status</th>
            </tr>
          </thead>
          <tbody>
            {parameters.map((p, i) => (
              <tr key={i} className="border-b border-slate-100 hover:bg-slate-50/80 transition">
                <td className="py-3 px-3 font-bold text-slate-800">{p.name}</td>
                <td className="py-3 px-3 font-mono font-bold text-slate-900 text-sm">{p.value}</td>
                <td className="py-3 px-3 text-slate-500">{p.range}</td>
                <td className="py-3 px-3">{getStatusBadge(p.status)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
