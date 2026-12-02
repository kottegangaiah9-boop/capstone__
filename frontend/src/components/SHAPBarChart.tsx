import React from 'react';
import { ShapExplanation } from '../types';

interface Props {
  explanations: ShapExplanation[];
}

export const SHAPBarChart: React.FC<Props> = ({ explanations }) => {
  if (!explanations || explanations.length === 0) {
    return <div className="text-sm text-slate-500 py-4 text-center">No SHAP explanation data available.</div>;
  }

  const maxShap = Math.max(...explanations.map((e) => Math.abs(e.shap_value)), 0.05);

  const getImpactBadge = (absVal: number, isIncrease: boolean) => {
    let label = "Low Impact";
    let colorClass = "bg-slate-100 text-slate-600 border-slate-200";

    if (absVal > 0.20) {
      label = "Very High";
      colorClass = isIncrease ? "bg-rose-100 text-rose-800 border-rose-300 font-bold" : "bg-emerald-100 text-emerald-800 border-emerald-300 font-bold";
    } else if (absVal > 0.10) {
      label = "High";
      colorClass = isIncrease ? "bg-rose-50 text-rose-700 border-rose-200 font-semibold" : "bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold";
    } else if (absVal > 0.04) {
      label = "Moderate";
      colorClass = "bg-amber-50 text-amber-700 border-amber-200 font-medium";
    }

    return (
      <span className={`text-[11px] px-2 py-0.5 rounded-md border ${colorClass}`}>
        {label}
      </span>
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 tracking-tight">
            Why is the predicted risk level high / moderate / low?
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Explainable AI (SHAP) feature attributions showing how individual parameters influenced the model's prediction.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs font-semibold shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-rose-500 inline-block"></span>
            <span className="text-slate-600">Increases Risk</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block"></span>
            <span className="text-slate-600">Decreases Risk</span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {explanations.map((item, idx) => {
          const isIncrease = item.shap_value > 0;
          const absVal = Math.abs(item.shap_value);
          const barWidthPercent = Math.min(Math.max((absVal / maxShap) * 100, 8), 100);

          return (
            <div key={idx} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <div className="font-semibold text-slate-800 flex items-center gap-2">
                  <span>{item.display_name || item.feature_name}</span>
                  <span className="text-xs font-normal text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                    Value: {item.feature_value}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {getImpactBadge(absVal, isIncrease)}
                  <span className={`font-mono text-xs font-bold ${isIncrease ? 'text-rose-600' : 'text-emerald-600'}`}>
                    {isIncrease ? `+${item.shap_value.toFixed(3)}` : item.shap_value.toFixed(3)}
                  </span>
                </div>
              </div>

              {/* Progress Bar Container */}
              <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden flex items-center p-0.5">
                <div
                  className={`h-2.5 rounded-full transition-all duration-700 ${
                    isIncrease
                      ? 'bg-gradient-to-r from-rose-400 to-rose-600'
                      : 'bg-gradient-to-r from-emerald-400 to-emerald-600'
                  }`}
                  style={{ width: `${barWidthPercent}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="pt-3 border-t border-slate-100 text-xs text-slate-500 leading-relaxed bg-slate-50 p-3 rounded-xl">
        💡 <strong>Model Association Note:</strong> These attributions represent model-derived feature associations calculated by Random Forest and SHAP, not independent clinical diagnoses.
      </div>
    </div>
  );
};
