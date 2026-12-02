import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, Heart, Shield, Award, Users, BookOpen, Brain } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 pt-10 pb-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          
          {/* Col 1: App Info */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
                <Activity className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-lg tracking-tight text-white">
                Diabetes<span className="text-blue-500">AI</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              AI-Based Diabetes Prediction & Health Monitoring System. Explainable Random Forest model with SHAP feature attributions.
            </p>
            <div className="text-[11px] text-slate-500">
              Final-Year B.Tech Capstone Project
            </div>
          </div>

          {/* Col 2: Project Guidance Credits */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-400" />
              Guided By
            </h4>
            <ul className="text-xs text-slate-300 space-y-1.5 font-medium">
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                N. Subbu Lakshmi
              </li>
            </ul>
          </div>

          {/* Col 3: Student Team Credits */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-indigo-400" />
              Developed By (Team)
            </h4>
            <ul className="text-xs text-slate-300 space-y-1.5 font-medium">
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                N. Praveen Kumar Yadav
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                B. Benarji Kumar Reddy
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                K. Gangaiah
              </li>
            </ul>
          </div>

          {/* Col 4: Quick Navigation Links */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Quick Links
            </h4>
            <div className="grid grid-cols-2 gap-1.5 text-xs">
              <Link to="/dashboard" className="text-slate-400 hover:text-white transition">Dashboard</Link>
              <Link to="/assessment" className="text-slate-400 hover:text-white transition">Assessment</Link>
              <Link to="/history" className="text-slate-400 hover:text-white transition">History</Link>
              <Link to="/trends" className="text-slate-400 hover:text-white transition">Trends</Link>
              <Link to="/assistant" className="text-slate-400 hover:text-white transition">AI Assistant</Link>
              <Link to="/model-performance" className="text-slate-400 hover:text-white transition">Model Evaluation</Link>
              <Link to="/knowledge" className="text-slate-400 hover:text-white transition">Knowledge Base</Link>
            </div>
          </div>
        </div>

        {/* Bottom Bar & Disclaimer */}
        <div className="pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[11px] text-slate-500">
          <div>
            © {new Date().getFullYear()} AI-Based Diabetes Prediction & Health Monitoring System. All rights reserved.
          </div>
          <div className="flex items-center gap-1 text-slate-400">
            <Shield className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            Educational & Health-Awareness Purposes Only. Not a medical diagnosis tool.
          </div>
        </div>
      </div>
    </footer>
  );
};
