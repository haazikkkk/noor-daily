
import React from 'react';
import { Reminder } from '../types';

interface ReminderCardProps {
  reminder: Reminder;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
}

const ReminderCard: React.FC<ReminderCardProps> = ({ reminder, isFavorite, onToggleFavorite }) => {
  const copyToClipboard = () => {
    const text = `${reminder.arabicText ? reminder.arabicText + '\n\n' : ''}${reminder.englishText}\n\n— ${reminder.source}`;
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard');
  };

  const shareText = () => {
    const text = `Daily Reminder from Noor Daily:\n\n${reminder.englishText}\n\n— ${reminder.source}`;
    if (navigator.share) {
      navigator.share({
        title: 'Noor Daily Reminder',
        text: text,
      }).catch(console.error);
    } else {
      copyToClipboard();
    }
  };

  return (
    <div className={`rounded-2xl p-6 mb-6 transition-all shadow-xl relative overflow-hidden border ${
      reminder.isDailyHighlight 
        ? 'bg-gradient-to-br from-[#1d1d1d] to-[#121212] border-amber-900/40 ring-1 ring-amber-500/10' 
        : 'bg-[#1a1a1a] border-[#333] hover:border-[#444]'
    }`}>
      {reminder.isDailyHighlight && (
        <div className="absolute top-0 right-0 bg-amber-500 text-[8px] text-black font-black uppercase tracking-widest px-3 py-1.5 rounded-bl-xl shadow-lg">
          Daily Reflection
        </div>
      )}

      <div className="flex justify-between items-center mb-6">
        <span className="text-[10px] uppercase tracking-widest text-[#888] font-medium px-2 py-1 border border-[#333] rounded">
          {reminder.type}
        </span>
        <span className="text-[10px] text-[#555]">
          {new Date(reminder.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
        </span>
      </div>

      {reminder.arabicText && (
        <div className="mb-6 text-right" dir="rtl">
          <p className="font-arabic text-2xl leading-relaxed text-[#f0e6d2] selection:bg-[#3d3a33]">
            {reminder.arabicText}
          </p>
        </div>
      )}

      <div className="mb-8">
        <p className="font-serif-elegant text-xl leading-relaxed text-[#d1d1d1] italic">
          "{reminder.englishText}"
        </p>
        <p className="mt-4 text-xs text-[#888] font-medium tracking-wide">
          — {reminder.source}
        </p>
      </div>

      <div className="flex items-center gap-4 pt-4 border-t border-[#2a2a2a]">
        <button 
          onClick={() => onToggleFavorite(reminder.id)}
          className={`p-2 rounded-full transition-colors ${isFavorite ? 'text-amber-400' : 'text-[#555] hover:text-[#888]'}`}
          title="Favorite"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill={isFavorite ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
        <button 
          onClick={copyToClipboard}
          className="p-2 text-[#555] hover:text-[#888] rounded-full transition-colors"
          title="Copy"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
          </svg>
        </button>
        <button 
          onClick={shareText}
          className="p-2 text-[#555] hover:text-[#888] rounded-full transition-colors"
          title="Share"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default ReminderCard;
