import React, { useState, useEffect } from 'react';
import { User as UserIcon, Mail, Lock, Save, AlertCircle, CheckCircle2, HeartPulse, Scale, Activity, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchApi } from '../services/api';
import { User } from '../types';

export const ProfilePage: React.FC = () => {
  const { user, updateUser } = useAuth();

  // Basic Auth
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');

  // Extended Body & Medical Profile
  const [age, setAge] = useState<number | ''>(user?.age ?? '');
  const [height, setHeight] = useState<number | ''>(user?.height ?? '');
  const [weight, setWeight] = useState<number | ''>(user?.weight ?? '');
  const [gender, setGender] = useState<string>(user?.gender || 'Male');
  const [medicalConditions, setMedicalConditions] = useState<string>(user?.medical_conditions || '');
  const [medicalHistory, setMedicalHistory] = useState<string>(user?.medical_history || '');
  const [familyHistoryNotes, setFamilyHistoryNotes] = useState<string>(user?.family_history_notes || '');
  const [activityLevel, setActivityLevel] = useState<string>(user?.activity_level || 'Moderate');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setAge(user.age ?? '');
      setHeight(user.height ?? '');
      setWeight(user.weight ?? '');
      setGender(user.gender || 'Male');
      setMedicalConditions(user.medical_conditions || '');
      setMedicalHistory(user.medical_history || '');
      setFamilyHistoryNotes(user.family_history_notes || '');
      setActivityLevel(user.activity_level || 'Moderate');
    }
  }, [user]);

  const calculateBmi = () => {
    if (typeof height === 'number' && height > 0 && typeof weight === 'number' && weight > 0) {
      const hM = height / 100.0;
      return (weight / (hM * hM)).toFixed(2);
    }
    return null;
  };

  const bmiVal = calculateBmi();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsSubmitting(true);

    try {
      const payload: any = {
        name,
        email,
        age: age === '' ? null : Number(age),
        height: height === '' ? null : Number(height),
        weight: weight === '' ? null : Number(weight),
        gender,
        medical_conditions: medicalConditions,
        medical_history: medicalHistory,
        family_history_notes: familyHistoryNotes,
        activity_level: activityLevel
      };
      if (password) payload.password = password;

      const res = await fetchApi<{ success: boolean; message: string; data: User }>('/profile', {
        method: 'PUT',
        body: JSON.stringify(payload),
      });

      if (res.success) {
        updateUser(res.data);
        setSuccess('Dynamic health profile and credentials updated successfully.');
        setPassword('');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Dynamic Health Profile & Medical History
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Keep your physiological measurements, existing conditions, and medical history updated to personalize AI Assistant insights.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-500" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Section 1: Account Credentials */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <UserIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Account Credentials</h3>
              <p className="text-xs text-slate-400">Manage login details</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                New Password (Leave blank to keep current)
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Human Body Measurements */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Personal & Body Metrics</h3>
              <p className="text-xs text-slate-400">Physical measurements used for health assessment</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Age (Years)</label>
              <input
                type="number"
                min="1"
                max="120"
                value={age}
                onChange={(e) => setAge(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="e.g. 45"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Height (cm)</label>
              <input
                type="number"
                min="50"
                max="250"
                value={height}
                onChange={(e) => setHeight(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="e.g. 170"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Weight (kg)</label>
              <input
                type="number"
                min="20"
                max="300"
                value={weight}
                onChange={(e) => setWeight(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="e.g. 80"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Physical Activity Level</label>
              <select
                value={activityLevel}
                onChange={(e) => setActivityLevel(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="Sedentary">Sedentary (Little or no exercise)</option>
                <option value="Moderate">Moderate (1-3 days/week exercise)</option>
                <option value="Active">Active (4-7 days/week exercise)</option>
              </select>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between">
              <span className="text-xs text-slate-500 font-medium">Calculated BMI:</span>
              <span className="text-lg font-bold font-mono text-blue-600">{bmiVal ? bmiVal : '--'}</span>
            </div>
          </div>
        </div>

        {/* Section 3: Diseases & Medical History */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <HeartPulse className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Medical Conditions & Diseases History</h3>
              <p className="text-xs text-slate-400">Context used by AI Assistant when evaluating your health queries</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Existing Medical Conditions / Diseases
              </label>
              <input
                type="text"
                value={medicalConditions}
                onChange={(e) => setMedicalConditions(e.target.value)}
                placeholder="e.g. Hypertension, High Cholesterol, Thyroid, PCOS"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Previous Medical History / Past Surgeries / Allergies
              </label>
              <textarea
                rows={2}
                value={medicalHistory}
                onChange={(e) => setMedicalHistory(e.target.value)}
                placeholder="e.g. Gallbladder surgery 2024, allergic to penicillin, previous gestational diabetes..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Family Medical History Notes
              </label>
              <textarea
                rows={2}
                value={familyHistoryNotes}
                onChange={(e) => setFamilyHistoryNotes(e.target.value)}
                placeholder="e.g. Father has Type-2 Diabetes, Mother has hypertension..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-600/20 transition disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {isSubmitting ? 'Saving Profile...' : 'Save Health Profile'}
          </button>
        </div>
      </form>
    </div>
  );
};
