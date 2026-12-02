import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Search, Filter, Trash2, Eye, Download, Calendar, ClipboardList, Clock, ArrowRight, Sliders } from 'lucide-react';
import { fetchApi, getAuthToken } from '../services/api';
import { HealthAssessment } from '../types';
import { LoadingState } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';

export const HistoryPage: React.FC = () => {
  const [assessments, setAssessments] = useState<HealthAssessment[]>([]);
  const [filtered, setFiltered] = useState<HealthAssessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<'date' | 'bmi' | 'glucose' | 'risk'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    loadAssessments();
  }, []);

  const loadAssessments = async () => {
    try {
      const res = await fetchApi<{ success: boolean; data: HealthAssessment[] }>('/assessments');
      if (res.success) {
        setAssessments(res.data);
        setFiltered(res.data);
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let result = [...assessments];

    if (search.trim()) {
      const term = search.toLowerCase();
      result = result.filter(
        (a) =>
          a.risk_label.toLowerCase().includes(term) ||
          a.bmi.toString().includes(term) ||
          a.glucose.toString().includes(term) ||
          a.blood_pressure.toString().includes(term)
      );
    }

    result.sort((a, b) => {
      let valA = sortField === 'date' ? new Date(a.created_at).getTime() : (sortField === 'risk' ? a.probability : a[sortField]);
      let valB = sortField === 'date' ? new Date(b.created_at).getTime() : (sortField === 'risk' ? b.probability : b[sortField]);

      if (sortOrder === 'asc') return valA > valB ? 1 : -1;
      return valA < valB ? 1 : -1;
    });

    setFiltered(result);
  }, [search, sortField, sortOrder, assessments]);

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this assessment record?')) return;
    setDeletingId(id);

    try {
      const res = await fetchApi<{ success: boolean }>(`/assessments/${id}`, {
        method: 'DELETE',
      });
      if (res.success) {
        setAssessments((prev) => prev.filter((a) => a.id !== id));
      }
    } catch (err: any) {
      alert('Failed to delete assessment: ' + err.message);
    } finally {
      setDeletingId(null);
    }
  };

  const handleDownloadPdf = async (id: number) => {
    try {
      const token = getAuthToken();
      let response = await fetch(`/api/assessments/${id}/report`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok || (response.headers.get('content-type') || '').includes('text/html')) {
        response = await fetch(`http://127.0.0.1:5000/api/assessments/${id}/report`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
      }
      if (!response.ok) throw new Error('Download failed');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `diabetes_health_report_${id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const handleSelectToggle = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : prev.length < 2 ? [...prev, id] : [prev[1], id]
    );
  };

  const exportToCSV = () => {
    if (assessments.length === 0) return;
    const headers = [
      'Assessment ID', 'Date', 'Age', 'Height (cm)', 'Weight (kg)', 'BMI',
      'Glucose (mg/dL)', 'Blood Pressure (mmHg)', 'Insulin (uU/mL)',
      'Family History', 'Risk Label', 'Risk Probability (%)', 'Model Version'
    ];
    const rows = assessments.map((a) => [
      a.id,
      a.created_at ? a.created_at.slice(0, 10) : '',
      a.age,
      a.height,
      a.weight,
      a.bmi,
      a.glucose,
      a.blood_pressure,
      a.insulin,
      `"${a.family_history || 'false'}"`,
      `"${a.risk_label}"`,
      (a.probability * 100).toFixed(1),
      `"${a.model_version || 'Random Forest v1.0'}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `diabetes_health_history_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToJSON = () => {
    if (assessments.length === 0) return;
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(assessments, null, 2))}`;
    const link = document.createElement('a');
    link.setAttribute('href', jsonString);
    link.setAttribute('download', `diabetes_health_history_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) return <LoadingState message="Fetching your assessment history..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Prediction History & Stored Records
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Store, export, and compare every health assessment performed over time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Export Dropdown / Buttons */}
          <button
            onClick={exportToCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition border border-slate-200"
            title="Export full assessment history as CSV file"
          >
            <Download className="w-3.5 h-3.5 text-emerald-600" />
            Export CSV
          </button>

          <button
            onClick={exportToJSON}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition border border-slate-200"
            title="Export full assessment history as JSON file"
          >
            <Download className="w-3.5 h-3.5 text-blue-600" />
            Export JSON
          </button>

          {selectedIds.length === 2 && (
            <Link
              to={`/compare?id1=${selectedIds[0]}&id2=${selectedIds[1]}`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition"
            >
              Compare Selected ({selectedIds.length}) →
            </Link>
          )}

          <Link
            to="/assessment"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-600/20 transition shrink-0"
          >
            <ClipboardList className="w-4 h-4" />
            New Assessment
          </Link>
        </div>
      </div>

      {assessments.length === 0 ? (
        <EmptyState title="No past assessment records" description="You have not completed any health assessments yet." />
      ) : (
        <div className="space-y-6">
          {/* Quick Date vs Risk Score Comparison Card (Matching Image 1 & Image 5 Wireframes) */}
          <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white rounded-2xl p-6 shadow-md border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-blue-300">
                <Clock className="w-4 h-4" />
                Assessment History Comparison View
              </div>
              <span className="text-xs text-slate-400">Total Saved: {assessments.length}</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 font-mono text-xs text-slate-300">
              {assessments.slice(0, 5).map((a, idx) => (
                <div key={idx} className="bg-white/10 backdrop-blur-md p-3 rounded-xl border border-white/10 space-y-1">
                  <span className="text-[10px] text-slate-400 block">{new Date(a.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                  <div className="text-base font-bold text-white">{(a.probability * 100).toFixed(0)}%</div>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded ${a.risk_label.includes('Higher') ? 'bg-rose-500/30 text-rose-300' : 'bg-emerald-500/30 text-emerald-300'}`}>
                    {a.risk_label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Search & Sort Controls Bar */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by risk, glucose, or BP..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <Filter className="w-4 h-4" /> Sort By:
              </div>
              <select
                value={sortField}
                onChange={(e: any) => setSortField(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="date">Date</option>
                <option value="risk">Risk Score</option>
                <option value="bmi">BMI</option>
                <option value="glucose">Glucose</option>
              </select>
              <button
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-slate-50 hover:bg-slate-100"
              >
                {sortOrder.toUpperCase()}
              </button>
            </div>
          </div>

          {/* Main Assessment History Table (Matching Image 1 Requirement List) */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider border-b border-slate-200">
                    <th className="py-4 px-4">Date</th>
                    <th className="py-4 px-4">Glucose</th>
                    <th className="py-4 px-4">BMI</th>
                    <th className="py-4 px-4">Blood Pressure</th>
                    <th className="py-4 px-4">Age</th>
                    <th className="py-4 px-4">Risk Score</th>
                    <th className="py-4 px-4">Risk Category</th>
                    <th className="py-4 px-4">Model Engine</th>
                    <th className="py-4 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                  {filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-4 px-4 font-medium text-slate-900 whitespace-nowrap">
                        {new Date(item.created_at).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </td>
                      <td className="py-4 px-4 font-mono font-semibold text-slate-800 whitespace-nowrap">{item.glucose} mg/dL</td>
                      <td className="py-4 px-4 font-mono font-semibold text-slate-800 whitespace-nowrap">{item.bmi}</td>
                      <td className="py-4 px-4 font-mono text-slate-600 whitespace-nowrap">{item.blood_pressure} mmHg</td>
                      <td className="py-4 px-4 text-slate-600 whitespace-nowrap">{item.age} yrs</td>
                      <td className="py-4 px-4 font-mono font-bold text-slate-900 whitespace-nowrap">
                        {(item.probability * 100).toFixed(0)}%
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            item.risk_label === 'Higher Risk'
                              ? 'bg-rose-100 text-rose-700 border border-rose-200'
                              : item.risk_label === 'Moderate Risk'
                              ? 'bg-amber-100 text-amber-700 border border-amber-200'
                              : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                          }`}
                        >
                          {item.risk_label}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-xs text-slate-400 font-mono whitespace-nowrap">
                        Random Forest v1.0
                      </td>
                      <td className="py-4 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            to={`/result/${item.id}`}
                            className="p-1.5 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition"
                            title="View Full Report & SHAP"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                          <Link
                            to={`/result/${item.id}`}
                            className="p-1.5 rounded-lg text-purple-600 hover:text-purple-800 hover:bg-purple-50 transition"
                            title="Launch Interactive What-If Risk Simulator"
                          >
                            <Sliders className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={() => handleDownloadPdf(item.id)}
                            className="p-1.5 rounded-lg text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 transition"
                            title="Download PDF"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(item.id)}
                            disabled={deletingId === item.id}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition disabled:opacity-50"
                            title="Delete Record"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
