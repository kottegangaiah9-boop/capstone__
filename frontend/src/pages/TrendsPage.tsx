import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine, Legend } from 'recharts';
import { Activity, Scale, Droplet, HeartPulse, TrendingUp, Info, ArrowUpRight, ArrowDownRight, Minus, Sparkles } from 'lucide-react';
import { fetchApi } from '../services/api';
import { TrendItem } from '../types';
import { LoadingState } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';

export const TrendsPage: React.FC = () => {
  const [trends, setTrends] = useState<TrendItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrends = async () => {
      try {
        const res = await fetchApi<{ success: boolean; data: { has_data: boolean; trends: TrendItem[] } }>('/trends');
        if (res.success && res.data.trends) {
          setTrends(res.data.trends);
        }
      } catch (err: any) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTrends();
  }, []);

  if (loading) return <LoadingState message="Calculating health parameter trends..." />;

  if (trends.length < 1) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <EmptyState
          title="Insufficient Historical Data"
          description="Complete additional health assessments over time to view your personal health trends and longitudinal graphs."
        />
      </div>
    );
  }

  // Calculate Net Delta from first assessment to latest assessment
  const first = trends[0];
  const latest = trends[trends.length - 1];

  const glucoseDelta = latest.glucose - first.glucose;
  const bmiDelta = latest.bmi - first.bmi;
  const riskDelta = (latest.probability - first.probability) * 100;

  const renderDeltaBadge = (delta: number, unit = '', invertRisk = false) => {
    const isIncrease = delta > 0;
    const isGood = invertRisk ? !isIncrease : isIncrease;
    if (Math.abs(delta) < 0.01) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">
          <Minus className="w-3 h-3" /> No Change
        </span>
      );
    }
    return (
      <span
        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
          isGood
            ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
            : 'bg-rose-100 text-rose-700 border border-rose-200'
        }`}
      >
        {isIncrease ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
        {isIncrease ? '+' : ''}
        {delta.toFixed(1)}
        {unit}
      </span>
    );
  };

  const CustomTooltip = ({ active, payload, label, unit }: any) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0].payload;
      return (
        <div className="bg-slate-900/95 text-white p-3 rounded-xl border border-slate-700 shadow-xl text-xs space-y-1">
          <p className="font-bold text-slate-300 border-b border-slate-800 pb-1">{dataPoint.date}</p>
          <p className="font-mono text-sm text-blue-400 font-bold">
            {payload[0].name}: {payload[0].value} {unit}
          </p>
          <p className="text-slate-400">
            Risk Assessment: <strong className="text-white">{dataPoint.risk_label}</strong>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Health Trends & Longitudinal Monitoring
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Clear visual progression of your blood glucose, BMI, blood pressure, and Random Forest risk predictions over time.
        </p>
      </div>

      {/* Summary Trajectory Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-1">Glucose Trajectory</span>
            <div className="text-2xl font-extrabold text-slate-900 font-mono">{latest.glucose} <span className="text-xs text-slate-500 font-normal">mg/dL</span></div>
          </div>
          <div>{renderDeltaBadge(glucoseDelta, ' mg/dL', true)}</div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-1">BMI Trajectory</span>
            <div className="text-2xl font-extrabold text-slate-900 font-mono">{latest.bmi}</div>
          </div>
          <div>{renderDeltaBadge(bmiDelta, '', true)}</div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-1">Risk Probability</span>
            <div className="text-2xl font-extrabold text-slate-900 font-mono">{(latest.probability * 100).toFixed(0)}%</div>
          </div>
          <div>{renderDeltaBadge(riskDelta, '%', true)}</div>
        </div>
      </div>

      {/* Detailed Trend Graphs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Graph 1: Glucose Trend */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                <Droplet className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Plasma Glucose Trend</h3>
                <p className="text-xs text-slate-400">Normal Fasting Range: &lt; 100 mg/dL</p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
              Latest: {latest.glucose} mg/dL
            </span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trends} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="date" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} domain={['dataMin - 15', 'dataMax + 20']} tickLine={false} />
                <Tooltip content={<CustomTooltip unit="mg/dL" />} />
                
                {/* Reference Lines for Standard Medical Ranges */}
                <ReferenceLine y={100} label={{ value: 'Normal (<100)', fill: '#10B981', fontSize: 10, position: 'insideTopRight' }} stroke="#10B981" strokeDasharray="4 4" />
                <ReferenceLine y={125} label={{ value: 'Prediabetes (125)', fill: '#F59E0B', fontSize: 10, position: 'insideTopRight' }} stroke="#F59E0B" strokeDasharray="4 4" />
                
                <Line name="Glucose" type="monotone" dataKey="glucose" stroke="#D97706" strokeWidth={3} dot={{ r: 5, fill: '#D97706', strokeWidth: 2, stroke: '#FFF' }} activeDot={{ r: 7 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-600 flex items-start gap-2">
            <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <span>Fasting blood glucose levels consistently below 100 mg/dL indicate healthy glycemic regulation.</span>
          </div>
        </div>

        {/* Graph 2: BMI Trend */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                <Scale className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Body Mass Index (BMI) Trend</h3>
                <p className="text-xs text-slate-400">Normal Range: 18.5 – 24.9</p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
              Latest: {latest.bmi}
            </span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trends} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="date" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} domain={['dataMin - 3', 'dataMax + 3']} tickLine={false} />
                <Tooltip content={<CustomTooltip unit="" />} />
                
                {/* Reference Lines */}
                <ReferenceLine y={24.9} label={{ value: 'Normal Max (24.9)', fill: '#10B981', fontSize: 10, position: 'insideTopRight' }} stroke="#10B981" strokeDasharray="4 4" />
                <ReferenceLine y={30.0} label={{ value: 'Obesity Threshold (30.0)', fill: '#EF4444', fontSize: 10, position: 'insideTopRight' }} stroke="#EF4444" strokeDasharray="4 4" />

                <Line name="BMI" type="monotone" dataKey="bmi" stroke="#2563EB" strokeWidth={3} dot={{ r: 5, fill: '#2563EB', strokeWidth: 2, stroke: '#FFF' }} activeDot={{ r: 7 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-600 flex items-start gap-2">
            <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <span>Maintaining a BMI between 18.5 and 24.9 reduces metabolic risk factors.</span>
          </div>
        </div>

        {/* Graph 3: Blood Pressure Trend */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                <HeartPulse className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Diastolic Blood Pressure Trend</h3>
                <p className="text-xs text-slate-400">Normal Range: &lt; 80 mmHg</p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-200">
              Latest: {latest.blood_pressure} mmHg
            </span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trends} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="date" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} domain={['dataMin - 10', 'dataMax + 10']} tickLine={false} />
                <Tooltip content={<CustomTooltip unit="mmHg" />} />

                <ReferenceLine y={80} label={{ value: 'Normal Max (80)', fill: '#10B981', fontSize: 10, position: 'insideTopRight' }} stroke="#10B981" strokeDasharray="4 4" />
                <ReferenceLine y={90} label={{ value: 'High BP (90)', fill: '#EF4444', fontSize: 10, position: 'insideTopRight' }} stroke="#EF4444" strokeDasharray="4 4" />

                <Line name="Blood Pressure" type="monotone" dataKey="blood_pressure" stroke="#4F46E5" strokeWidth={3} dot={{ r: 5, fill: '#4F46E5', strokeWidth: 2, stroke: '#FFF' }} activeDot={{ r: 7 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-600 flex items-start gap-2">
            <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <span>Blood pressure control protects vascular health and reduces cardiovascular strain.</span>
          </div>
        </div>

        {/* Graph 4: Risk Probability Trend */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">AI Risk Probability Trend</h3>
                <p className="text-xs text-slate-400">Random Forest prediction confidence score</p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200">
              Latest: {(latest.probability * 100).toFixed(0)}%
            </span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trends} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="date" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} domain={[0, 1]} tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} tickLine={false} />
                <Tooltip content={<CustomTooltip unit="" />} />

                <ReferenceLine y={0.40} label={{ value: 'Moderate Risk (40%)', fill: '#F59E0B', fontSize: 10, position: 'insideTopRight' }} stroke="#F59E0B" strokeDasharray="4 4" />
                <ReferenceLine y={0.65} label={{ value: 'Higher Risk (65%)', fill: '#EF4444', fontSize: 10, position: 'insideTopRight' }} stroke="#EF4444" strokeDasharray="4 4" />

                <Line name="Risk Probability" type="monotone" dataKey="probability" stroke="#E11D48" strokeWidth={3} dot={{ r: 5, fill: '#E11D48', strokeWidth: 2, stroke: '#FFF' }} activeDot={{ r: 7 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-600 flex items-start gap-2">
            <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <span>Tracks the model's computed risk probability score across your sequence of health assessments.</span>
          </div>
        </div>

      </div>
    </div>
  );
};
