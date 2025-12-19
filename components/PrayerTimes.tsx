
import React from 'react';
import { PrayerTimeInfo } from '../types';

interface PrayerTimesProps {
  times: PrayerTimeInfo[];
}

const PrayerTimes: React.FC<PrayerTimesProps> = ({ times }) => {
  const nextPrayer = times.find(t => t.isNext);
  
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  return (
    <div className="mb-10">
      {nextPrayer && (
        <div className="bg-gradient-to-br from-[#1a1a1a] to-[#0d0d0d] border border-amber-900/30 rounded-3xl p-6 mb-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5">
             <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24">
               <path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71L12 2z" />
             </svg>
          </div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-amber-500/60 font-bold mb-1">Upcoming Prayer</p>
          <div className="flex justify-between items-end">
            <div>
              <h3 className="text-3xl font-serif-elegant text-[#f0e6d2]">{nextPrayer.name}</h3>
              <p className="text-sm text-[#888] mt-1">{formatTime(nextPrayer.time)}</p>
            </div>
            <div className="text-right">
               <span className="text-xs bg-amber-900/20 text-amber-500 px-3 py-1 rounded-full border border-amber-900/40">
                 Prepare for Salah
               </span>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        {times.map((p) => (
          <div 
            key={p.name}
            className={`p-4 rounded-2xl border transition-all ${
              p.isActive 
                ? 'prayer-active border-amber-800 shadow-[0_0_20px_rgba(146,64,14,0.1)]' 
                : 'bg-[#141414] border-[#222]'
            }`}
          >
            <div className="flex justify-between items-start mb-2">
              <span className={`text-xs font-medium ${p.isActive ? 'text-amber-500' : 'text-[#666]'}`}>
                {p.name}
              </span>
              {p.isActive && (
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                </span>
              )}
            </div>
            <p className={`text-lg font-serif-elegant ${p.isActive ? 'text-[#f0e6d2]' : 'text-[#aaa]'}`}>
              {formatTime(p.time)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PrayerTimes;
