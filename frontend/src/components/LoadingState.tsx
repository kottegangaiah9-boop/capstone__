import React from 'react';
import { Loader2 } from 'lucide-react';

interface Props {
  message?: string;
}

export const LoadingState: React.FC<Props> = ({ message = 'Analyzing health information...' }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 mb-4 animate-pulse">
        <Loader2 className="w-7 h-7 animate-spin" />
      </div>
      <h3 className="text-base font-semibold text-slate-800">{message}</h3>
      <p className="text-xs text-slate-500 mt-1 max-w-sm">
        Please wait a moment while our AI engine calculates features and explanations.
      </p>
    </div>
  );
};
