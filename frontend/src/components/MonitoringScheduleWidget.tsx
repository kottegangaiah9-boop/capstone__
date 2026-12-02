import React, { useState, useEffect } from 'react';
import { Calendar, CheckCircle2, Circle, Clock, Plus, Sparkles, Trash2, RotateCcw } from 'lucide-react';

interface ScheduleTask {
  id: string;
  title: string;
  frequency: string;
  category: string;
  completed: boolean;
}

const DEFAULT_TASKS: ScheduleTask[] = [
  { id: '1', title: 'Fasting Blood Glucose Test', frequency: 'Every 3 Months', category: 'Lab Monitoring', completed: true },
  { id: '2', title: 'Weekly Weight & BMI Check-in', frequency: 'Weekly', category: 'Body Measurement', completed: false },
  { id: '3', title: 'Diastolic Blood Pressure Check', frequency: 'Bi-Weekly', category: 'Vital Sign', completed: false },
  { id: '4', title: '150-Min Weekly Moderate Aerobic Exercise', frequency: 'Daily Habit', category: 'Lifestyle', completed: true },
];

export const MonitoringScheduleWidget: React.FC = () => {
  const [tasks, setTasks] = useState<ScheduleTask[]>(() => {
    try {
      const saved = localStorage.getItem('monitoring_schedule_tasks');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Failed to load saved monitoring tasks', e);
    }
    return DEFAULT_TASKS;
  });

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('monitoring_schedule_tasks', JSON.stringify(tasks));
    } catch (e) {
      console.error('Failed to save monitoring tasks', e);
    }
  }, [tasks]);

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const resetDefaultTasks = () => {
    setTasks(DEFAULT_TASKS);
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const newTask: ScheduleTask = {
      id: Date.now().toString(),
      title: newTaskTitle.trim(),
      frequency: 'Routine',
      category: 'Custom Goal',
      completed: false,
    };
    setTasks(prev => [...prev, newTask]);
    setNewTaskTitle('');
    setShowAdd(false);
  };

  const completedCount = tasks.filter(t => t.completed).length;

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              Routine Health Monitoring Schedule
              <span className="text-[10px] uppercase font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                {completedCount}/{tasks.length} Completed
              </span>
            </h3>
            <p className="text-xs text-slate-500">Track your routine clinical checks and metabolic health habits.</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={resetDefaultTasks}
            title="Reset to Default Goals"
            className="text-xs text-slate-500 hover:text-slate-700 font-medium flex items-center gap-1 border border-slate-200 px-2.5 py-1.5 rounded-xl hover:bg-slate-100 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="text-xs text-blue-600 hover:text-blue-800 font-bold flex items-center gap-1 border border-blue-200 px-3 py-1.5 rounded-xl hover:bg-blue-50 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Custom Goal
          </button>
        </div>
      </div>

      {showAdd && (
        <form onSubmit={addTask} className="flex gap-2 pt-2">
          <input
            type="text"
            placeholder="Enter custom goal (e.g., Morning 30-min walk)..."
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl hover:bg-blue-700 transition"
          >
            Add Goal
          </button>
        </form>
      )}

      {/* Task List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
        {tasks.map((t) => (
          <div
            key={t.id}
            onClick={() => toggleTask(t.id)}
            className={`p-3.5 rounded-xl border cursor-pointer transition flex items-center justify-between gap-3 group ${
              t.completed
                ? 'bg-emerald-50/60 border-emerald-200 text-slate-700'
                : 'bg-slate-50 border-slate-200 hover:border-blue-300 text-slate-800'
            }`}
          >
            <div className="flex items-center gap-3">
              {t.completed ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <Circle className="w-5 h-5 text-slate-400 shrink-0" />
              )}
              <div>
                <span className={`text-xs font-bold block ${t.completed ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                  {t.title}
                </span>
                <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                  <Clock className="w-3 h-3 text-slate-400" />
                  {t.frequency} · {t.category}
                </span>
              </div>
            </div>
            <button
              onClick={(e) => deleteTask(e, t.id)}
              className="text-slate-400 hover:text-rose-600 p-1 rounded-lg hover:bg-white/80 opacity-60 hover:opacity-100 transition"
              title="Delete goal"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
