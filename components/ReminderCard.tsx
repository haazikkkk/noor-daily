import React, { useRef, useState } from 'react';
import { Reminder } from '../types';
import * as htmlToImage from 'html-to-image';

interface ReminderCardProps {
  reminder: Reminder;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
}

const ReminderCard: React.FC<ReminderCardProps> = ({ reminder, isFavorite, onToggleFavorite }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isSharing, setIsSharing] = useState(false);

  const copyToClipboard = () => {
    const text = `${reminder.arabicText ? reminder.arabicText + '\n\n' : ''}${reminder.englishText}\n\n— ${reminder.source}`;
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard');
  };

  const shareCardAsImage = async () => {
    if (!cardRef.current) return;
    setIsSharing(true);
    
    try {
      // Small delay to ensure any hover states are cleared
      await new Promise(r => setTimeout(r, 100));
      
      const dataUrl = await htmlToImage.toPng(cardRef.current, {
        backgroundColor: '#0a0a0a',
        style: {
          borderRadius: '0', // Square for sharing
        }
      });

      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], `noor-daily-${reminder.id}.png`, { type: 'image/png' });

      if (navigator.share) {
        await navigator.share({
          files: [file],
          title: 'Noor Daily Reflection',
          text: `"${reminder.englishText}" — Shared from Noor Daily`
        });
      } else {
        const link = document.createElement('a');
        link.download = `noor-daily-${reminder.id}.png`;
        link.href = dataUrl;
        link.click();
      }
    } catch (error) {
      console.error('Sharing failed', error);
      copyToClipboard();
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <div 
      ref={cardRef}
      className="gpu animate-card rounded-2xl p-6 transition-all shadow-xl relative overflow-hidden border bg-[#121212] border-[#2a2a2a] hover:border-amber-900/30 group"
    >
      {/* Decorative background element for share aesthetics */}
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-amber-500/5 blur-[80px] rounded-full group-hover:bg-amber-500/10 transition-colors" />
      
      <div className="flex justify-between items-center mb-6 relative z-10">
        <span className="text-[10px] uppercase tracking-[0.2em] text-amber-500 font-bold px-2 py-1 bg-amber-900/10 border border-amber-900/20 rounded-md">
          {reminder.type}
        </span>
        <div className="flex items-center gap-2">
           <span className="text-[9px] text-[#444] font-medium uppercase tracking-widest">Noor Daily</span>
           <div className="w-1 h-1 rounded-full bg-amber-500/30" />
           <span className="text-[10px] text-[#555]">
             {new Date(reminder.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
           </span>
        </div>
      </div>

      {reminder.arabicText && (
        <div className="mb-8 text-right relative z-10" dir="rtl">
          <p className="font-arabic text-3xl leading-[1.6] text-[#f0e6d2] selection:bg-[#3d3a33] drop-shadow-sm">
            {reminder.arabicText}
          </p>
        </div>
      )}

      <div className="mb-10 relative z-10">
        <p className="font-serif-elegant text-2xl leading-relaxed text-[#f5f5f5] italic tracking-tight">
          "{reminder.englishText}"
        </p>
        <div className="mt-5 flex items-center gap-3">
          <div className="h-[1px] w-8 bg-amber-500/30" />
          <p className="text-[11px] text-amber-500/70 font-bold uppercase tracking-[0.15em]">
            {reminder.source}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4 pt-5 border-t border-[#1e1e1e] relative z-10">
        <button 
          onClick={() => onToggleFavorite(reminder.id)}
          className={`p-2.5 rounded-full transition-all active:scale-90 ${isFavorite ? 'text-amber-400 bg-amber-900/10' : 'text-[#444] hover:text-[#888] hover:bg-[#1a1a1a]'}`}
          title="Favorite"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill={isFavorite ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
        <button 
          onClick={copyToClipboard}
          className="p-2.5 text-[#444] hover:text-[#888] hover:bg-[#1a1a1a] rounded-full transition-all active:scale-90"
          title="Copy"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
          </svg>
        </button>
        <button 
          onClick={shareCardAsImage}
          disabled={isSharing}
          className={`p-2.5 text-[#444] hover:text-amber-500 hover:bg-amber-900/5 rounded-full transition-all active:scale-90 flex items-center gap-2 ${isSharing ? 'animate-pulse' : ''}`}
          title="Share Card"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
          </svg>
          <span className="text-[10px] font-bold uppercase tracking-widest">{isSharing ? 'Saving...' : 'Share'}</span>
        </button>
      </div>
    </div>
  );
};

export default ReminderCard;