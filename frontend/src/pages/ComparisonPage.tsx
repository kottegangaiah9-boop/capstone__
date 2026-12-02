import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { GitCompare, ArrowLeft, TrendingUp, TrendingDown, Minus, Download } from 'lucide-react';
import { fetchApi, getAuthToken } from '../services/api';
import { HealthAssessment } from '../types';
import { LoadingState } from '../components/LoadingState';

interface ComparisonData {
  assessment_1: HealthAssessment;
  assessment_2: HealthAssessment;
  comparison: Record<string, {
    previous: number;
    current: number;
    change: number;
    direction: 'increased' | 'decreased' | 'unchanged';
  }>;
}

const familyHistoryLabel = (val: string): string => {
  if (!val) return 'N/A';
  const v = val.toLowerCase();
  if (v === 'high') return 'Multiple Family Members';
  if (v === 'true' || v === 'yes') return 'Family History Present';
  return 'No Family History';
};

const DirectionIcon: React.FC<{ direction: string }> = ({ direction }) => {
  if (direction === 'increased') return <TrendingUp className="w-4 h-4 text-rose-500" />;
  if (direction === 'decreased') return <TrendingDown className="w-4 h-4 text-emerald-500" />;
  return <Minus className="w-4 h-4 text-slate-400" />;
};

export const ComparisonPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const id1 = searchParams.get('id1');
  const id2 = searchParams.get('id2');

  const [data, setData] = useState<ComparisonData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id1 || !id2) {
      setError('Please select two assessments to compare from the History page.');
      setLoading(false);
      return;
    }
    const fetchComparison = async () => {
      try {
        const res = await fetchApi<{ success: boolean; data: ComparisonData }>(
          `/assessments/compare?id1=${id1}&id2=${id2}`
        );
        if (res.success) setData(res.data);
        else setError('Failed to load comparison data.');
      } catch (err: any) {
        setError(err.message || 'Failed to load comparison.');
      } finally {
        setLoading(false);
      }
    };
    fetchComparison();
  }, [id1, id2]);

  if (loading) return <LoadingState message="Loading assessment comparison..." />;

  if (error || !data) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center space-y-4">
        <div className="bg-red-50 text-red-700 p-6 rounded-2xl border border-red-200">{error}</div>
        <Link to="/history" className="inline-block text-blue-600 font-semibold hover:underline">
          ← Back to History
        </Link>
      </div>
    );
  }

  const { assessment_1: a1, assessment_2: a2, comparison } = data;

  const compFields = [
    { key: 'bmi', label: 'BMI', unit: 'kg/m²' },
    { key: 'glucose', label: 'Plasma Glucose', unit: 'mg/dL' },
    { key: 'blood_pressure', label: 'Diastolic BP', unit: 'mmHg' },
    { key: 'insulin', label: '2-Hr Serum Insulin', unit: 'µU/mL' },
    { key: 'probability', label: 'Risk Probability', unit: '', isPercent: true },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/history" className="p-2 rounded-xl hover:bg-slate-100 transition">
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center">
            <GitCompare className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Assessment Comparison</h1>
            <p className="text-xs text-slate-500">Comparing Assessment #{a1.id} vs #{a2.id}</p>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-800">
        <strong>Note:</strong> Changes in model probability reflect changes in input values. They are not a clinical measure of health improvement or worsening. This comparison is for educational health-awareness purposes only.
      </div>

      {/* Side by side info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          { label: 'Assessment 1 (Earlier)', a: a1 },
          { label: 'Assessment 2 (Later)', a: a2 },
        ].map(({ label, a }, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</div>
            <div className="text-lg font-extrabold text-slate-900">
              {a.risk_label}
              <span className={`ml-2 text-sm font-bold ${
                a.risk_label === 'Higher Risk' ? 'text-rose-600' :
                a.risk_label === 'Moderate Risk' ? 'text-amber-600' : 'text-emerald-600'
              }`}>
                ({(a.probability * 100).toFixed(1)}%)
              </span>
            </div>
            <div className="text-xs text-slate-500">{a.created_at ? new Date(a.created_at).toLocaleDateString() : 'N/A'}</div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-slate-50 p-2.5 rounded-lg"><span className="text-slate-400 block">BMI</span><strong>{a.bmi}</strong></div>
              <div className="bg-slate-50 p-2.5 rounded-lg"><span className="text-slate-400 block">Glucose</span><strong>{a.glucose} mg/dL</strong></div>
              <div className="bg-slate-50 p-2.5 rounded-lg"><span className="text-slate-400 block">BP</span><strong>{a.blood_pressure} mmHg</strong></div>
              <div className="bg-slate-50 p-2.5 rounded-lg"><span className="text-slate-400 block">Insulin</span><strong>{a.insulin} µU/mL</strong></div>
              <div className="bg-slate-50 p-2.5 rounded-lg col-span-2"><span className="text-slate-400 block">Family History</span><strong>{familyHistoryLabel(a.family_history || '')}</strong></div>
            </div>
            <div className="flex gap-2">
              <Link
                to={`/result/${a.id}`}
                className="text-xs text-blue-600 font-semibold hover:underline"
              >
                View Full Result →
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Comparison Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
        <h3 className="text-base font-bold text-slate-900">Parameter Comparison</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b border-slate-200">
                <th className="py-3 pr-4 text-xs font-bold uppercase text-slate-500">Parameter</th>
                <th className="py-3 px-4 text-xs font-bold uppercase text-slate-500">Assessment 1</th>
                <th className="py-3 px-4 text-xs font-bold uppercase text-slate-500">Assessment 2</th>
                <th className="py-3 px-4 text-xs font-bold uppercase text-slate-500">Change</th>
                <th className="py-3 pl-4 text-xs font-bold uppercase text-slate-500">Direction</th>
              </tr>
            </thead>
            <tbody>
              {compFields.map(({ key, label, unit, isPercent }) => {
                const c = comparison[key];
                if (!c) return null;
                const formatVal = (v: number) => isPercent ? `${(v * 100).toFixed(1)}%` : `${v} ${unit}`;
                const formatChange = (v: number) => isPercent
                  ? `${v > 0 ? '+' : ''}${(v * 100).toFixed(1)}%`
                  : `${v > 0 ? '+' : ''}${v} ${unit}`;
                return (
                  <tr key={key} className="border-b border-slate-100 hover:bg-slate-50 transition">
                    <td className="py-3 pr-4 font-semibold text-slate-700">{label}</td>
                    <td className="py-3 px-4 text-slate-600">{formatVal(c.previous)}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">{formatVal(c.current)}</td>
                    <td className={`py-3 px-4 font-semibold ${
                      c.direction === 'unchanged' ? 'text-slate-400' :
                      c.direction === 'increased' ? 'text-rose-500' : 'text-emerald-500'
                    }`}>
                      {formatChange(c.change)}
                    </td>
                    <td className="py-3 pl-4">
                      <div className="flex items-center gap-1.5">
                        <DirectionIcon direction={c.direction} />
                        <span className="text-xs capitalize text-slate-500">{c.direction}</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-400">Increased/decreased values indicate a change in the recorded measurement between the two assessments. This does not represent a clinical interpretation of health improvement or worsening.</p>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <Link to="/assistant" className="px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition">
          Ask AI to Explain Comparison
        </Link>
        <Link to="/history" className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-bold hover:bg-slate-200 transition">
          Back to History
        </Link>
      </div>
    </div>
  );
};
