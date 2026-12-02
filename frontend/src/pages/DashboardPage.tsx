import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ClipboardPlus, TrendingUp, Scale, Droplet, Award, ArrowRight, HeartPulse, History, Sparkles, FileText } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useAuth } from '../context/AuthContext';
import { fetchApi } from '../services/api';
import { DashboardData } from '../types';
import { LoadingState } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';
import { SHAPBarChart } from '../components/SHAPBarChart';
import { MonitoringScheduleWidget } from '../components/MonitoringScheduleWidget';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const res = await fetchApi<{ success: boolean; data: DashboardData }>('/dashboard');
        if (res.success) {
          setData(res.data);
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (loading) return <LoadingState message="Loading your health dashboard..." />;

  const stats = data?.statistics;
  const latest = data?.latest_assessment;

  const getRiskBadge = (risk?: string) => {
    if (!risk || risk === 'No Data') return <span className="text-slate-400 font-semibold">No Data</span>;
    if (risk.includes('Higher')) {
      return (
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-700 border border-rose-200">
          Higher Risk
        </span>
      );
    }
    if (risk.includes('Moderate')) {
      return (
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700 border border-amber-200">
          Moderate Risk
        </span>
      );
    }
    return (
      <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
        Lower Risk
      </span>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Diabetes Health Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Good morning, {user?.name}. Here is your AI risk assessment summary and health tracking dashboard.
          </p>
        </div>
        <Link
          to="/assessment"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-600/20 transition shrink-0"
        >
          <ClipboardPlus className="w-4 h-4" />
          New Health Assessment
        </Link>
      </div>

      {!data?.has_data ? (
        <EmptyState />
      ) : (
        <>
          {/* Main Dashboard Hero Grid - Matching Image 1 & Image 3 Wireframes */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Primary Status Card (Estimated Risk Score % & Parameters) */}
            <div className="lg:col-span-2 bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-800 space-y-6 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-white/10 backdrop-blur-md border border-white/20 text-blue-200">
                  <Activity className="w-4 h-4 text-blue-400" />
                  Latest AI Diabetes Assessment
                </div>
                <span className="text-xs text-slate-400 font-mono">
                  {latest?.created_at ? new Date(latest.created_at).toLocaleDateString() : ''}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                <div>
                  <span className="text-xs text-slate-400 uppercase font-semibold tracking-wider block">Estimated Risk Score</span>
                  <div className="text-4xl sm:text-5xl font-black font-mono tracking-tight text-white mt-1">
                    {latest?.probability ? `${(latest.probability * 100).toFixed(0)}%` : '--'}
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-xs text-slate-300 font-medium">Category:</span>
                    {getRiskBadge(latest?.risk_label)}
                  </div>
                </div>

                {/* Patient Health Parameters Grid (Matching Image 1 Wireframe) */}
                <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10 space-y-2 text-xs">
                  <div className="text-slate-300 font-bold uppercase tracking-wider text-[11px] mb-2 border-b border-white/10 pb-1">
                    Physiological Parameters
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Glucose:</span>
                    <strong className="text-white font-mono">{latest?.glucose} mg/dL</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">BMI:</span>
                    <strong className="text-white font-mono">{latest?.bmi}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Blood Pressure:</span>
                    <strong className="text-white font-mono">{latest?.blood_pressure} mmHg</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Age:</span>
                    <strong className="text-white font-mono">{latest?.age} yrs</strong>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs border-t border-white/10">
                <span className="text-slate-300">Model Engine: Random Forest Classifier + SHAP TreeExplainer</span>
                {latest?.id && (
                  <Link to={`/result/${latest.id}`} className="text-blue-300 hover:text-white font-bold flex items-center gap-1">
                    View Full Report & Explanation <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </div>

            {/* Recent Assessments List Widget (Matching Image 3 Wireframe) */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <History className="w-5 h-5 text-blue-600" />
                    <h3 className="text-base font-bold text-slate-900">Recent Assessments</h3>
                  </div>
                  <Link to="/history" className="text-xs font-bold text-blue-600 hover:underline">
                    View All
                  </Link>
                </div>

                <div className="space-y-3">
                  {data?.risk_history?.slice(-4).reverse().map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                      <div>
                        <span className="font-semibold text-slate-800 block">{item.date}</span>
                        <span className="text-slate-400 text-[11px]">{item.risk}</span>
                      </div>
                      <div className="font-mono font-bold text-slate-900 text-sm">
                        {(item.probability * 100).toFixed(0)}%
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 text-center">
                <Link
                  to="/history"
                  className="inline-flex items-center justify-center gap-2 text-xs font-bold text-slate-700 hover:text-blue-600"
                >
                  <FileText className="w-4 h-4" /> Manage Assessment Records
                </Link>
              </div>
            </div>
          </div>

          {/* Health Targets & Reference Milestone Tracker */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-500" />
                  Health Reference Targets & Status Tracker
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Comparison of your latest recorded parameters against general adult reference targets.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex justify-between items-center font-bold text-slate-700">
                  <span>Target Fasting Glucose</span>
                  <span className="text-slate-400">70 – 99 mg/dL</span>
                </div>
                <div className="flex justify-between items-center text-sm font-extrabold text-slate-900">
                  <span>Latest: {latest?.glucose ? `${latest.glucose} mg/dL` : '--'}</span>
                  {latest?.glucose && latest.glucose <= 99 ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-800 font-semibold">In Target Range</span>
                  ) : latest?.glucose && latest.glucose <= 125 ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-100 text-amber-800 font-semibold">Prediabetes Range</span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-rose-100 text-rose-800 font-semibold">Elevated Range</span>
                  )}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex justify-between items-center font-bold text-slate-700">
                  <span>Target Body Mass Index (BMI)</span>
                  <span className="text-slate-400">18.5 – 24.9</span>
                </div>
                <div className="flex justify-between items-center text-sm font-extrabold text-slate-900">
                  <span>Latest: {latest?.bmi ? latest.bmi : '--'}</span>
                  {latest?.bmi && latest.bmi >= 18.5 && latest.bmi <= 24.9 ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-800 font-semibold">Normal Weight</span>
                  ) : latest?.bmi && latest.bmi < 30 ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-100 text-amber-800 font-semibold">Overweight</span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-rose-100 text-rose-800 font-semibold">Obesity Range</span>
                  )}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex justify-between items-center font-bold text-slate-700">
                  <span>Target Diastolic BP</span>
                  <span className="text-slate-400">&lt; 80 mmHg</span>
                </div>
                <div className="flex justify-between items-center text-sm font-extrabold text-slate-900">
                  <span>Latest: {latest?.blood_pressure ? `${latest.blood_pressure} mmHg` : '--'}</span>
                  {latest?.blood_pressure && latest.blood_pressure < 80 ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-800 font-semibold">Normal BP</span>
                  ) : latest?.blood_pressure && latest.blood_pressure < 90 ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-100 text-amber-800 font-semibold">Stage 1 Elevated</span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-rose-100 text-rose-800 font-semibold">Stage 2 Elevated</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Routine Health Monitoring Schedule & Reminders */}
          <MonitoringScheduleWidget />

          {/* Main Factors (SHAP Risk Factors Bar Chart - Matching Image 1 & 3 Wireframe) */}
          {latest?.explanations && latest.explanations.length > 0 && (
            <SHAPBarChart explanations={latest.explanations} />
          )}

          {/* Visual Trend Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Risk Probability Trend */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Diabetes Risk Probability Trend</h3>
                  <p className="text-xs text-slate-500">Model predicted probability score over time.</p>
                </div>
                <TrendingUp className="w-5 h-5 text-blue-600" />
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data?.risk_history || []}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="date" stroke="#64748B" fontSize={12} />
                    <YAxis domain={[0, 1]} stroke="#64748B" fontSize={12} tickFormatter={(val) => `${(val * 100).toFixed(0)}%`} />
                    <Tooltip
                      formatter={(val: any) => [`${(Number(val) * 100).toFixed(1)}%`, 'Risk Probability']}
                      contentStyle={{ backgroundColor: '#1E293B', borderRadius: '12px', color: '#fff', border: 'none' }}
                    />
                    <Line type="monotone" dataKey="probability" stroke="#EF4444" strokeWidth={3} dot={{ r: 5, fill: '#EF4444' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* BMI Trend */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-base font-bold text-slate-900">BMI Progress Trend</h3>
                  <p className="text-xs text-slate-500">Track changes in Body Mass Index over time.</p>
                </div>
                <Scale className="w-5 h-5 text-blue-600" />
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data?.bmi_history || []}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="date" stroke="#64748B" fontSize={12} />
                    <YAxis domain={['auto', 'auto']} stroke="#64748B" fontSize={12} />
                    <Tooltip
                      formatter={(val: any) => [val, 'BMI']}
                      contentStyle={{ backgroundColor: '#1E293B', borderRadius: '12px', color: '#fff', border: 'none' }}
                    />
                    <Line type="monotone" dataKey="bmi" stroke="#2563EB" strokeWidth={3} dot={{ r: 5, fill: '#2563EB' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Quick Actions Footer */}
          <div className="bg-gradient-to-r from-blue-900 to-indigo-900 rounded-2xl p-6 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
            <div>
              <h3 className="text-lg font-bold">Have questions about your health stats?</h3>
              <p className="text-xs text-blue-200 mt-1">Ask our AI Health Assistant about BMI, blood glucose ranges, or nutrition tips.</p>
            </div>
            <Link
              to="/assistant"
              className="px-5 py-2.5 rounded-xl bg-white hover:bg-blue-50 text-blue-900 font-bold text-sm shadow-md transition shrink-0 flex items-center gap-2"
            >
              Ask AI Assistant
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </>
      )}
    </div>
  );
};
