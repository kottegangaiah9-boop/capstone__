import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Square } from 'lucide-react';

interface AudioReadoutProps {
  textToRead: string;
  label?: string;
  className?: string;
}

export const AudioReadout: React.FC<AudioReadoutProps> = ({ textToRead, label, className }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    if (!('speechSynthesis' in window)) {
      setSupported(false);
    }
  }, []);

  const cleanTextForSpeech = (rawText: string): string => {
    return rawText
      .replace(/[*#_`~]/g, '') // remove markdown syntax
      .replace(/https?:\/\/\S+/g, '') // remove links
      .replace(/⚕️|📋|💡|⚠️|🟡|✅|📊|🩺|💉|🩸|❤️|🌿|🔬|👶|🤖/g, '') // remove emoji noise
      .trim();
  };

  const handleToggleSpeech = () => {
    if (!supported) {
      alert('Speech synthesis is not supported in this browser version.');
      return;
    }

    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }

    window.speechSynthesis.cancel(); // stop any current speech

    const text = cleanTextForSpeech(textToRead);
    if (!text) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95; // pleasant speech speed
    utterance.pitch = 1.0;

    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);

    setIsPlaying(true);
    window.speechSynthesis.speak(utterance);
  };

  if (!supported) return null;

  return (
    <button
      type="button"
      onClick={handleToggleSpeech}
      className={className || `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition border ${
        isPlaying
          ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
          : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200'
      }`}
      title={isPlaying ? 'Stop Audio Readout' : 'Listen to Audio Readout'}
    >
      {isPlaying ? <Square className="w-3.5 h-3.5 fill-current" /> : <Volume2 className="w-3.5 h-3.5 text-blue-600" />}
      <span>{isPlaying ? 'Stop Listening' : label || 'Listen (Audio Readout)'}</span>
    </button>
  );
};
