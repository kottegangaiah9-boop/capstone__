import React, { useState } from 'react';
import { Sliders, RefreshCw, ArrowRight, Sparkles, TrendingDown, TrendingUp } from 'lucide-react';
import { fetchApi } from '../services/api';
import { HealthAssessment } from '../types';

interface WhatIfSimulatorProps {
  originalAssessment: HealthAssessment;
}

export const WhatIfSimulator: React.FC<WhatIfSimulatorProps> = ({ originalAssessment }) => {
  const [glucose, setGlucose] = useState(originalAssessment.glucose);
  const [weight, setWeight] = useState(originalAssessment.weight);
  const [bloodPressure, setBloodPressure] = useState(originalAssessment.blood_pressure);
  const [insulin, setInsulin] = useState(originalAssessment.insulin);

  const [simulatedResult, setSimulatedResult] = useState<{
    prediction: number;
    risk_label: string;
    probability: number;
    calculated_bmi: number;
  } | null>(null);

  const [simulating, setSimulating] = useState(false);

  // Calculate live BMI for simulation
  const heightM = originalAssessment.height / 100.0;
  const simulatedBmi = Number((weight / (heightM * heightM)).toFixed(2));

  const runSimulation = async () => {
    setSimulating(true);
    try {
      const payload = {
        age: originalAssessment.age,
        height: originalAssessment.height,
        weight: Number(weight),
        glucose: Number(glucose),
        blood_pressure: Number(bloodPressure),
        insulin: Number(insulin),
        family_history: originalAssessment.family_history || 'false',
        pregnancies: originalAssessment.pregnancies || 0,
        skin_thickness: originalAssessment.skin_thickness || 20,
      };

      const res = await fetchApi<{ success: boolean; data: any }>('/predict', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      if (res.success && res.data) {
        setSimulatedResult(res.data);
      }
    } catch (err: any) {
      console.error('Simulation error:', err);
    } finally {
      setSimulating(false);
    }
  };

  const resetSimulation = () => {
    setGlucose(originalAssessment.glucose);
    setWeight(originalAssessment.weight);
    setBloodPressure(originalAssessment.blood_pressure);
    setInsulin(originalAssessment.insulin);
    setSimulatedResult(null);
  };

  const origProbPercent = (originalAssessment.probability * 100).toFixed(1);
  const simProbPercent = simulatedResult ? (simulatedResult.probability * 100).toFixed(1) : null;
  const probDiff = simulatedResult ? Number((simulatedResult.probability * 100 - originalAssessment.probability * 100).toFixed(1)) : null;

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              Interactive "What-If" Risk Simulator
              <span className="text-[10px] uppercase font-bold bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full">
                XAI Sensitivity Tool
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Adjust parameters below to see how changes in your health measurements alter the model's estimated risk probability.
            </p>
          </div>
        </div>

        <button
          onClick={resetSimulation}
          className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 font-semibold border border-slate-200 px-3 py-1.5 rounded-xl hover:bg-slate-50 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Reset Sliders
        </button>
      </div>

      {/* Sliders Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-slate-50 p-5 rounded-2xl border border-slate-100">
        
        {/* Glucose Slider */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-slate-700">Plasma Glucose (mg/dL)</span>
            <span className="text-blue-600 font-mono text-sm">{glucose} mg/dL</span>
          </div>
          <input
            type="range"
            min="70"
            max="300"
            step="1"
            value={glucose}
            onChange={(e) => setGlucose(Number(e.target.value))}
            className="w-full accent-blue-600 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-400">
            <span>70 (Normal)</span>
            <span>140 (Elevated)</span>
            <span>300 (High)</span>
          </div>
        </div>

        {/* Weight Slider */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-slate-700">Weight (kg) — Live BMI: {simulatedBmi}</span>
            <span className="text-indigo-600 font-mono text-sm">{weight} kg</span>
          </div>
          <input
            type="range"
            min="40"
            max="160"
            step="1"
            value={weight}
            onChange={(e) => setWeight(Number(e.target.value))}
            className="w-full accent-indigo-600 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-400">
            <span>40 kg</span>
            <span>80 kg</span>
            <span>160 kg</span>
          </div>
        </div>

        {/* Blood Pressure Slider */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-slate-700">Diastolic BP (mmHg)</span>
            <span className="text-violet-600 font-mono text-sm">{bloodPressure} mmHg</span>
          </div>
          <input
            type="range"
            min="50"
            max="140"
            step="1"
            value={bloodPressure}
            onChange={(e) => setBloodPressure(Number(e.target.value))}
            className="w-full accent-violet-600 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-400">
            <span>50 (Normal)</span>
            <span>80 (Stage 1)</span>
            <span>140 (High)</span>
          </div>
        </div>

        {/* Insulin Slider */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-slate-700">2-Hr Serum Insulin (µU/mL)</span>
            <span className="text-purple-600 font-mono text-sm">{insulin} µU/mL</span>
          </div>
          <input
            type="range"
            min="10"
            max="400"
            step="5"
            value={insulin}
            onChange={(e) => setInsulin(Number(e.target.value))}
            className="w-full accent-purple-600 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-400">
            <span>10 µU/mL</span>
            <span>160 µU/mL</span>
            <span>400 µU/mL</span>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={runSimulation}
          disabled={simulating}
          className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md shadow-purple-600/20 transition disabled:opacity-50 flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4" />
          {simulating ? 'Simulating New Risk...' : 'Run "What-If" Simulation'}
        </button>
      </div>

      {/* Simulation Result Comparison Box */}
      {simulatedResult && (
        <div className="bg-gradient-to-r from-purple-900 to-slate-900 text-white p-5 rounded-2xl border border-purple-700/50 space-y-3 shadow-md animate-fadeIn">
          <div className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center justify-between">
            <span>Simulation Result vs Original Assessment</span>
            <span className="text-[10px] bg-purple-950 px-2 py-0.5 rounded-full border border-purple-700">
              Live Model Execution
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center py-2 border-y border-purple-800/60">
            <div>
              <span className="text-[10px] text-slate-400 uppercase tracking-wide block">Original Risk</span>
              <span className="text-lg font-black text-slate-200">{originalAssessment.risk_label}</span>
              <span className="text-xs font-mono text-slate-300 block">{origProbPercent}%</span>
            </div>

            <div className="flex flex-col items-center justify-center">
              <ArrowRight className="w-5 h-5 text-purple-400" />
              {probDiff !== null && (
                <span className={`text-xs font-extrabold flex items-center gap-1 mt-1 ${
                  probDiff < 0 ? 'text-emerald-400' : probDiff > 0 ? 'text-rose-400' : 'text-slate-300'
                }`}>
                  {probDiff < 0 ? <TrendingDown className="w-3.5 h-3.5" /> : probDiff > 0 ? <TrendingUp className="w-3.5 h-3.5" /> : null}
                  {probDiff > 0 ? `+${probDiff}%` : `${probDiff}%`}
                </span>
              )}
            </div>

            <div>
              <span className="text-[10px] text-purple-300 uppercase tracking-wide block">Simulated Risk</span>
              <span className="text-lg font-black text-white">{simulatedResult.risk_label}</span>
              <span className="text-xs font-mono text-purple-300 block">{simProbPercent}%</span>
            </div>
          </div>

          <p className="text-xs text-purple-200 leading-relaxed">
            💡 <strong>XAI Insight:</strong> By changing parameters to Glucose: <strong>{glucose} mg/dL</strong>, Weight: <strong>{weight} kg</strong> (BMI: {simulatedBmi}), BP: <strong>{bloodPressure} mmHg</strong>, the Random Forest model estimated risk probability shifted from <strong>{origProbPercent}%</strong> to <strong>{simProbPercent}%</strong>.
          </p>
        </div>
      )}
    </div>
  );
};
