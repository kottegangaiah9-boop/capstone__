import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, Brain, Calculator, LineChart, FileText, MessageSquare, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';

export const LandingPage: React.FC = () => {
  const features = [
    {
      icon: Brain,
      title: "AI Risk Prediction",
      description: "Trained Random Forest Classifier model evaluating clinical health indicators to estimate diabetes risk levels."
    },
    {
      icon: Calculator,
      title: "Automatic BMI Calculation",
      description: "Instant real-time Body Mass Index (BMI) computation from your height and weight inputs."
    },
    {
      icon: Activity,
      title: "Explainable AI (SHAP)",
      description: "Transparent feature-level attribution showing exactly why the model made a specific prediction."
    },
    {
      icon: LineChart,
      title: "Health Monitoring & Trends",
      description: "Track your glucose, BMI, and risk trajectory over time with interactive visualization charts."
    },
    {
      icon: MessageSquare,
      title: "AI Health Assistant",
      description: "Interactive chatbot to answer general questions regarding diabetes, diet, exercise, and health stats."
    },
    {
      icon: FileText,
      title: "Downloadable PDF Reports",
      description: "Generate comprehensive medical-style PDF summary reports containing assessments and recommendations."
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/80 via-white to-slate-50 pt-16 pb-20 sm:pt-24 sm:pb-28 border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100/80 border border-blue-200 text-blue-800 text-xs font-semibold tracking-wide uppercase">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              Explainable AI-Powered Health Awareness
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
              AI-Based Diabetes Prediction & <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Health Monitoring</span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-600 font-normal leading-relaxed">
              Understand your diabetes risk, explore contributing health factors using SHAP explainable AI, and monitor your health metrics through a modern explainable platform.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link
                to="/register"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-base shadow-lg shadow-blue-600/30 transition transform hover:-translate-y-0.5"
              >
                Get Started Free
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 font-bold text-base shadow-sm transition"
              >
                Log In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-white border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">How It Works</h2>
            <p className="text-slate-500 mt-2">Simple 4-step workflow to assess and track your health risk.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: "01", title: "Enter Data", desc: "Input physiological parameters like Glucose, BP, Height, Weight, and Age." },
              { step: "02", title: "AI Analysis", desc: "Trained Random Forest Classifier evaluates your risk profile." },
              { step: "03", title: "Understand Risk", desc: "View SHAP feature attributions explaining contributing factors." },
              { step: "04", title: "Monitor Progress", desc: "Track health trends over time and export downloadable PDF reports." }
            ].map((s, idx) => (
              <div key={idx} className="bg-slate-50 rounded-2xl p-6 border border-slate-200/80 relative">
                <span className="text-3xl font-black text-blue-500/30 font-mono mb-2 block">{s.step}</span>
                <h3 className="text-lg font-bold text-slate-900 mb-1">{s.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Comprehensive Platform Features</h2>
            <p className="text-slate-500 mt-2">Designed for accuracy, transparency, and personal health monitoring.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div key={i} className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition">
                  <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 mb-5">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{f.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{f.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-10 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-4">
          <div className="flex items-center justify-center gap-2 text-white font-extrabold text-lg">
            <Activity className="w-5 h-5 text-blue-400" />
            AI Diabetes Health Monitoring
          </div>
          <p className="text-xs text-slate-500 max-w-2xl mx-auto">
            This platform is developed for educational risk awareness and academic demonstration. It is not a substitute for clinical medical diagnosis.
          </p>
          <p className="text-xs text-slate-600">© 2026 Capstone Healthcare AI Project. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};
