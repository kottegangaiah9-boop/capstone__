import React, { useEffect, useState, useRef } from 'react';
import { Send, Trash2, Bot, User, Sparkles, Paperclip, FileText, CheckCircle2, Mic, MicOff, RefreshCw, Cpu } from 'lucide-react';
import { fetchApi, getAuthToken } from '../services/api';
import { ChatMessage } from '../types';

export const AssistantPage: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadChatHistory();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const loadChatHistory = async () => {
    try {
      const res = await fetchApi<{ success: boolean; data: ChatMessage[] }>('/chat');
      if (res.success && res.data) {
        setMessages(res.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleVoiceInput = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Voice input is not supported in this browser version. Please type input manually.');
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

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognition.start();
    } catch (e) {
      console.error(e);
      setIsListening(false);
    }
  };

  const handleSend = async (e?: React.FormEvent, customText?: string) => {
    if (e) e.preventDefault();
    const queryText = customText || input;
    if (!queryText.trim() || sending) return;

    if (!customText) setInput('');
    setSending(true);

    const tempUserMsg: ChatMessage = { role: 'user', message: queryText.trim() };
    setMessages((prev) => [...prev, tempUserMsg]);

    try {
      const res = await fetchApi<{
        success: boolean;
        data: { user_message: ChatMessage; assistant_message: ChatMessage; engine_type?: string };
      }>('/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: queryText.trim()
        }),
      });

      if (res.success && res.data) {
        setMessages((prev) => [
          ...prev.filter((m) => m !== tempUserMsg),
          res.data.user_message,
          res.data.assistant_message,
        ]);
      }
    } catch (err: any) {
      alert('Assistant error: ' + err.message);
    } finally {
      setSending(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const token = getAuthToken();
      const response = await fetch('/api/chat/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      const res = await response.json();

      if (res.success && res.data) {
        setMessages((prev) => [...prev, res.data.user_message, res.data.assistant_message]);
      } else {
        alert(res.message || 'File upload failed');
      }
    } catch (err: any) {
      alert('Upload error: ' + err.message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleClear = async () => {
    if (!window.confirm('Clear all conversation history?')) return;
    try {
      await fetchApi('/chat/clear', { method: 'DELETE' });
      setMessages([]);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const quickQuestions = [
    { label: 'Analyze my last 5 results', query: 'Tell me my last 5 prediction results and analyze if I get diabetes or not' },
    { label: 'Why did I get this risk?', query: 'Why did I get this risk prediction result? Explain my SHAP features.' },
    { label: 'Normal glucose & HbA1c ranges', query: 'What are the normal fasting blood glucose and HbA1c reference ranges?' },
    { label: 'How to control blood sugar', query: 'How to control blood sugar levels and reduce diabetes risk naturally?' },
    { label: 'Explain my BMI', query: 'What is my current recorded BMI and what does it mean?' },
    { label: 'Model evaluation metrics', query: 'How accurate is the Random Forest model and what are its evaluation metrics?' },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4 flex flex-col h-[calc(100vh-4.5rem)]">
      
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              AI Health Chatbot
              <span className="text-[10px] uppercase font-bold bg-blue-100 text-blue-800 border border-blue-300 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <Cpu className="w-3 h-3 text-blue-600" />
                Gemini & Clinical AI Engine
              </span>
            </h1>
            <p className="text-xs text-slate-500">Conversational AI trained on your medical assessment history & health knowledge.</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {messages.length > 0 && (
            <button
              onClick={handleClear}
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-rose-600 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-rose-50 transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Chat
            </button>
          )}
        </div>
      </div>

      {/* Chat Messages Window */}
      <div className="flex-1 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-6 overflow-y-auto space-y-4">
        {messages.length === 0 ? (
          <div className="text-center py-6 max-w-lg mx-auto space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">How can I assist your health today?</h3>
            <p className="text-xs text-slate-500">Ask any natural language medical question or select a quick query below:</p>

            {/* Quick Questions Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
              {quickQuestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(undefined, q.query)}
                  className="p-3 bg-slate-50 hover:bg-blue-50 border border-slate-200/80 hover:border-blue-300 rounded-xl text-xs font-semibold text-slate-700 hover:text-blue-700 transition text-left flex items-center justify-between gap-2 group"
                >
                  <span>{q.label}</span>
                  <span className="text-slate-400 group-hover:text-blue-600 transition">→</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, idx) => {
            const isUser = m.role === 'user';
            return (
              <div key={idx} className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${
                    isUser
                      ? 'bg-blue-600 text-white'
                      : 'bg-gradient-to-tr from-slate-900 to-blue-950 text-white border border-slate-700'
                  }`}
                >
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                <div
                  className={`max-w-xl rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed shadow-sm ${
                    isUser
                      ? 'bg-blue-600 text-white rounded-tr-none'
                      : 'bg-slate-50 text-slate-800 rounded-tl-none whitespace-pre-line border border-slate-200/80'
                  }`}
                >
                  {m.attachment_name && (
                    <div className="mb-2 p-2 bg-blue-700/50 rounded-lg text-xs font-semibold flex items-center gap-1.5 border border-blue-400/30 text-white">
                      <Paperclip className="w-3.5 h-3.5" />
                      Medical Report Attachment: {m.attachment_name}
                    </div>
                  )}
                  {m.message}
                </div>
              </div>
            );
          })
        )}

        {/* Real-Time Assistant Typing Indicator */}
        {(sending || uploading) && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-slate-900 to-blue-950 text-white flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 animate-spin" />
            </div>
            <div className="bg-slate-100 border border-slate-200/80 rounded-2xl rounded-tl-none px-4 py-3 text-xs text-slate-600 flex items-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 text-blue-600 animate-spin" />
              <span>Analyzing medical context and generating response...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Question Chips Bar */}
      {messages.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="text-slate-400 font-semibold shrink-0">Quick Ask:</span>
          {quickQuestions.slice(0, 4).map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(undefined, q.query)}
              disabled={sending}
              className="px-3 py-1 rounded-full bg-slate-100 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-slate-600 hover:text-blue-700 whitespace-nowrap transition shrink-0 font-medium"
            >
              {q.label}
            </button>
          ))}
        </div>
      )}

      {/* Input Box with Voice & Attachment */}
      <form onSubmit={(e) => handleSend(e)} className="flex items-center gap-2">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          accept=".pdf,.txt,.doc,.docx,.png,.jpg,.jpeg,.csv"
          className="hidden"
        />

        {/* 📎 File Upload Button */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading || sending}
          className="p-3 rounded-xl border border-slate-300 text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition shrink-0"
          title="Attach Medical Report File (PDF, Images, CSV, Doctor Notes)"
        >
          <Paperclip className="w-5 h-5" />
        </button>

        {/* 🎙️ Voice Input Button */}
        <button
          type="button"
          onClick={handleVoiceInput}
          disabled={sending}
          className={`p-3 rounded-xl border transition shrink-0 ${
            isListening
              ? 'bg-rose-600 text-white border-rose-700 animate-pulse'
              : 'border-slate-300 text-slate-600 hover:text-blue-600 hover:bg-blue-50'
          }`}
          title={isListening ? 'Listening... Speak now' : 'Voice Input (Dictate question)'}
        >
          {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isListening ? 'Listening to your voice...' : 'Ask any medical question or ask about your last 5 results...'}
          className="flex-1 px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 text-sm shadow-sm"
        />

        <button
          type="submit"
          disabled={sending || uploading || !input.trim()}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm shadow-md shadow-blue-600/20 transition disabled:opacity-50 flex items-center gap-2 shrink-0"
        >
          <Send className="w-4 h-4" />
          Send
        </button>
      </form>
    </div>
  );
};
