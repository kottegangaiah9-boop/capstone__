import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Scale, HeartPulse, User, Calculator, AlertCircle, ArrowRight, Sparkles, Mic, MicOff } from 'lucide-react';
import { fetchApi } from '../services/api';

export const AssessmentPage: React.FC = () => {
  const navigate = useNavigate();

  // Form Fields (Empty initial state so refresh starts clean)
  const [age, setAge] = useState<number | ''>('');
  const [height, setHeight] = useState<number | ''>('');
  const [weight, setWeight] = useState<number | ''>('');
  const [glucose, setGlucose] = useState<number | ''>('');
  const [bloodPressure, setBloodPressure] = useState<number | ''>('');
  const [insulin, setInsulin] = useState<number | ''>('');
  const [skinThickness, setSkinThickness] = useState<number | ''>('');
  const [familyHistory, setFamilyHistory] = useState<string>('false');
  const [pregnancies, setPregnancies] = useState<number | ''>('');

  // Live Calculated BMI
  const [calculatedBmi, setCalculatedBmi] = useState<number | null>(null);

  // Status
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [spokenTranscript, setSpokenTranscript] = useState('');
  const [error, setError] = useState<string>('');

  // Live BMI Auto-Calculation Effect
  useEffect(() => {
    if (typeof height === 'number' && height > 0 && typeof weight === 'number' && weight > 0) {
      const heightM = height / 100.0;
      const bmi = weight / (heightM * heightM);
      setCalculatedBmi(Number(bmi.toFixed(2)));
    } else {
      setCalculatedBmi(null);
    }
  }, [height, weight]);

  // Voice Input (Speech-to-Text) Handler
  const handleVoiceInput = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Voice speech recognition is not supported in this browser version. Please type input manually or use Chrome/Edge.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        setSpokenTranscript('Listening... Speak numbers e.g. "age 45, height 170, weight 80, glucose 145"');
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript.toLowerCase();
        setSpokenTranscript(`Heard: "${transcript}"`);
        parseVoiceTranscript(transcript);
        setIsListening(false);
      };

      recognition.onerror = (err: any) => {
        console.error(err);
        setSpokenTranscript('Voice input error. Please try speaking again.');
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (e) {
      console.error(e);
      setIsListening(false);
    }
  };

  const parseVoiceTranscript = (text: string) => {
    const matchNumber = (regex: RegExp) => {
      const m = text.match(regex);
      return m ? Number(m[1]) : null;
    };

    const parsedAge = matchNumber(/age\s*(?:is|=|:)?\s*(\d+)/i);
    const parsedHeight = matchNumber(/height\s*(?:is|=|:)?\s*(\d+)/i);
    const parsedWeight = matchNumber(/weight\s*(?:is|=|:)?\s*(\d+)/i);
    const parsedGlucose = matchNumber(/glucose\s*(?:is|=|:)?\s*(\d+)/i);
    const parsedBP = matchNumber(/blood pressure\s*(?:is|=|:)?\s*(\d+)|bp\s*(?:is|=|:)?\s*(\d+)/i);

    if (parsedAge) setAge(parsedAge);
    if (parsedHeight) setHeight(parsedHeight);
    if (parsedWeight) setWeight(parsedWeight);
    if (parsedGlucose) setGlucose(parsedGlucose);
    if (parsedBP) setBloodPressure(parsedBP);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!age || age <= 0 || age > 120) {
      setError('Please enter a valid age between 1 and 120.');
      return;
    }
    if (!height || height < 50 || height > 250) {
      setError('Please enter a valid height in centimeters (50 – 250 cm).');
      return;
    }
    if (!weight || weight < 20 || weight > 300) {
      setError('Please enter a valid weight in kilograms (20 – 300 kg).');
      return;
    }
    if (!glucose || glucose < 30 || glucose > 600) {
      setError('Please enter a valid glucose level (30 – 600 mg/dL).');
      return;
    }
    if (!bloodPressure || bloodPressure < 30 || bloodPressure > 250) {
      setError('Please enter a valid blood pressure (30 – 250 mmHg).');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        age: Number(age),
        height: Number(height),
        weight: Number(weight),
        glucose: Number(glucose),
        blood_pressure: Number(bloodPressure),
        insulin: Number(insulin || 80),
        skin_thickness: Number(skinThickness || 20),
        family_history: familyHistory,
        pregnancies: Number(pregnancies || 0)
      };

      const res = await fetchApi<{ success: boolean; message: string; data: any }>('/predict', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      if (res.success && res.data.assessment_id) {
        navigate(`/result/${res.data.assessment_id}`, { state: { resultData: res.data } });
      }
    } catch (err: any) {
      setError(err.message || 'Failed to analyze health parameters.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getBmiCategory = (bmi: number | null) => {
    if (!bmi) return null;
    if (bmi < 18.5) return { label: 'Underweight', color: 'text-amber-600 bg-amber-50 border-amber-200' };
    if (bmi < 25) return { label: 'Normal Weight', color: 'text-emerald-600 bg-emerald-50 border-emerald-200' };
    if (bmi < 30) return { label: 'Overweight', color: 'text-amber-600 bg-amber-50 border-amber-200' };
    return { label: 'Obesity Range', color: 'text-rose-600 bg-rose-50 border-rose-200' };
  };

  const fillSampleData = () => {
    setAge(45);
    setHeight(170);
    setWeight(80);
    setGlucose(145);
    setBloodPressure(90);
    setInsulin(150);
    setSkinThickness(20);
    setFamilyHistory('true');
    setPregnancies(1);
  };

  const resetForm = () => {
    setAge('');
    setHeight('');
    setWeight('');
    setGlucose('');
    setBloodPressure('');
    setInsulin('');
    setSkinThickness('');
    setFamilyHistory('false');
    setPregnancies('');
    setCalculatedBmi(null);
    setError('');
  };

  const bmiCat = getBmiCategory(calculatedBmi);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header with Voice Input Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Health Assessment & Risk Prediction
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Enter your health parameters manually or speak using Voice Input for Random Forest AI evaluation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Fill Sample Data */}
          <button
            type="button"
            onClick={fillSampleData}
            className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 transition"
            title="Load sample test numbers"
          >
            Load Sample Values
          </button>

          {/* Reset Form */}
          <button
            type="button"
            onClick={resetForm}
            className="px-3 py-2 rounded-xl text-xs font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 transition"
            title="Clear all fields"
          >
            Clear Form
          </button>

          {/* 🎙️ Voice Input Button */}
          <button
            type="button"
            onClick={handleVoiceInput}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-sm border ${
              isListening
                ? 'bg-rose-600 text-white border-rose-700 animate-pulse'
                : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-300'
            }`}
          >
            {isListening ? <MicOff className="w-4 h-4 text-white" /> : <Mic className="w-4 h-4 text-blue-600" />}
            {isListening ? 'Listening...' : 'Voice Input'}
          </button>
        </div>
      </div>

      {spokenTranscript && (
        <div className="bg-blue-50 border border-blue-200 text-blue-900 px-4 py-2 rounded-xl text-xs font-medium">
          🎙️ {spokenTranscript}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-500" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Section A — Personal Information */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Section A — Personal Information</h3>
              <p className="text-xs text-slate-400">Basic age context</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Age (Years) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                required
                min="1"
                max="120"
                value={age}
                onChange={(e) => setAge(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Pregnancies (Optional)
              </label>
              <input
                type="number"
                min="0"
                max="20"
                value={pregnancies}
                onChange={(e) => setPregnancies(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="0"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Section B — Body Measurements */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Section B — Body Measurements & Live BMI</h3>
              <p className="text-xs text-slate-400">Height and weight with real-time BMI calculation</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Height (Centimeters) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                required
                min="50"
                max="250"
                value={height}
                onChange={(e) => setHeight(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="e.g. 170"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Weight (Kilograms) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                required
                min="20"
                max="300"
                value={weight}
                onChange={(e) => setWeight(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="e.g. 80"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>
          </div>

          <div className="bg-gradient-to-r from-slate-900 to-blue-950 text-white rounded-xl p-4 flex items-center justify-between shadow-inner">
            <div className="flex items-center gap-3">
              <Calculator className="w-6 h-6 text-blue-400" />
              <div>
                <span className="text-xs text-slate-300 font-medium uppercase tracking-wide block">
                  Automatic Live Calculated BMI
                </span>
                <span className="text-xs text-slate-400 font-mono">BMI = weight_kg / (height_m)²</span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-2xl sm:text-3xl font-extrabold font-mono text-blue-400">
                {calculatedBmi ? calculatedBmi.toFixed(2) : '--'}
              </span>
              {bmiCat && (
                <div className={`text-xs px-2.5 py-0.5 rounded-full border mt-1 font-semibold ${bmiCat.color}`}>
                  {bmiCat.label}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Section C — Health Parameters */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <HeartPulse className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Section C — Physiological Health Parameters</h3>
              <p className="text-xs text-slate-400">Clinical indicators evaluated by Random Forest model</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Plasma Glucose (mg/dL) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                required
                min="30"
                max="600"
                value={glucose}
                onChange={(e) => setGlucose(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="e.g. 145"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Diastolic Blood Pressure (mmHg) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                required
                min="30"
                max="250"
                value={bloodPressure}
                onChange={(e) => setBloodPressure(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="e.g. 85"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                2-Hour Serum Insulin (µU/mL)
              </label>
              <input
                type="number"
                min="0"
                max="900"
                value={insulin}
                onChange={(e) => setInsulin(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="e.g. 150"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Skin Fold Thickness (mm)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={skinThickness}
                onChange={(e) => setSkinThickness(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="e.g. 20"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 text-sm"
              />
              <p className="text-xs text-slate-400 mt-1">Triceps skin fold thickness. Default 20 mm if unknown.</p>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Family History of Diabetes
              </label>
              <select
                value={familyHistory}
                onChange={(e) => setFamilyHistory(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="false">No Family History (Low Pedigree Score)</option>
                <option value="true">Family History Present (Moderate Pedigree Score)</option>
                <option value="high">Multiple Immediate Family Members (High Pedigree Score)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Submit Action */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-base shadow-lg shadow-blue-600/30 transition transform hover:-translate-y-0.5 disabled:opacity-50"
          >
            <Sparkles className="w-5 h-5" />
            {isSubmitting ? 'Analyzing Health Information...' : 'Submit Health Assessment'}
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </form>
    </div>
  );
};
