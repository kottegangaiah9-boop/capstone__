import React from 'react';
import { Link } from 'react-router-dom';
import { ClipboardPlus } from 'lucide-react';

interface Props {
  title?: string;
  description?: string;
  actionText?: string;
  actionLink?: string;
}

export const EmptyState: React.FC<Props> = ({
  title = "No assessments yet.",
  description = "Complete your first health assessment to start monitoring your health trends and ML predictions.",
  actionText = "Start Assessment",
  actionLink = "/assessment"
}) => {
  return (
    <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center max-w-xl mx-auto my-8">
      <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 mx-auto mb-4">
        <ClipboardPlus className="w-8 h-8" />
      </div>
      <h3 className="text-xl font-bold text-slate-900 tracking-tight mb-2">{title}</h3>
      <p className="text-sm text-slate-500 leading-relaxed mb-6">{description}</p>
      {actionLink && (
        <Link
          to={actionLink}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md shadow-blue-600/20 transition"
        >
          <ClipboardPlus className="w-4 h-4" />
          {actionText}
        </Link>
      )}
    </div>
  );
};
