
import React from 'react';
import { UserSettings, ContentType } from '../types';

interface SettingsProps {
  settings: UserSettings;
  updateSettings: (newSettings: Partial<UserSettings>) => void;
}

const Settings: React.FC<SettingsProps> = ({ settings, updateSettings }) => {
  const toggleType = (type: ContentType) => {
    const newTypes = settings.enabledTypes.includes(type)
      ? settings.enabledTypes.filter(t => t !== type)
      : [...settings.enabledTypes, type];
    
    if (newTypes.length > 0) {
      updateSettings({ enabledTypes: newTypes });
    }
  };

  const calculationMethods = [
    { id: 'MuslimWorldLeague', name: 'Muslim World League' },
    { id: 'Karachi', name: 'Univ. of Islamic Sciences, Karachi' },
    { id: 'NorthAmerica', name: 'ISNA (North America)' },
    { id: 'Egyptian', name: 'Egyptian General Authority' },
    { id: 'UmmAlQura', name: 'Umm Al-Qura University, Makkah' },
    { id: 'Dubai', name: 'Dubai' },
    { id: 'MoonsightingCommittee', name: 'Moonsighting Committee' },
    { id: 'Kuwait', name: 'Kuwait' },
    { id: 'Qatar', name: 'Qatar' },
    { id: 'Singapore', name: 'Singapore' },
    { id: 'Turkey', name: 'Turkey' },
  ];

  return (
    <div className="max-w-md mx-auto py-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-2xl font-serif-elegant mb-8 text-[#f0e6d2]">Preferences</h2>

      <div className="space-y-8">
        <section>
          <h3 className="text-sm font-medium text-[#888] mb-4 uppercase tracking-wider">Content Filters</h3>
          <div className="grid grid-cols-2 gap-3">
            {(['Quran', 'Hadith', 'Reminders', 'Salah'] as ContentType[]).map(type => (
              <button
                key={type}
                onClick={() => toggleType(type)}
                className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                  settings.enabledTypes.includes(type) 
                    ? 'bg-amber-900/20 border-amber-900/40 text-[#f0e6d2]' 
                    : 'bg-[#1a1a1a] border-[#333] text-[#666]'
                }`}
              >
                <span className="text-xs font-bold uppercase tracking-tight">{type}</span>
                {settings.enabledTypes.includes(type) && (
                  <svg className="w-4 h-4 text-amber-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </section>

        <section>
          <h3 className="text-sm font-medium text-[#888] mb-4 uppercase tracking-wider">Namaz Calculation</h3>
          <div className="space-y-4">
            <div>
              <label className="text-[10px] text-amber-500/60 uppercase font-bold tracking-widest block mb-2">Method</label>
              <select 
                value={settings.calculationMethod}
                onChange={(e) => updateSettings({ calculationMethod: e.target.value })}
                className="w-full bg-[#1a1a1a] border border-[#333] text-sm text-[#d1d1d1] rounded-xl p-4 focus:border-amber-900/40 outline-none appearance-none cursor-pointer"
              >
                {calculationMethods.map(m => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] text-amber-500/60 uppercase font-bold tracking-widest block mb-2">Asr Madhhab</label>
              <div className="flex gap-3">
                {['Standard', 'Hanafi'].map(m => (
                  <button
                    key={m}
                    onClick={() => updateSettings({ madhhab: m as any })}
                    className={`flex-1 p-4 rounded-xl border text-xs font-bold transition-all ${
                      settings.madhhab === m 
                        ? 'bg-amber-900/20 border-amber-900/40 text-amber-500' 
                        : 'bg-[#1a1a1a] border-[#333] text-[#666]'
                    }`}
                  >
                    {m === 'Standard' ? 'Standard (Shafi/Others)' : 'Hanafi'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="pt-6">
          <div className="p-6 border border-[#333] rounded-2xl bg-[#0f0f0f]">
            <h4 className="text-amber-500/80 text-[10px] font-bold uppercase tracking-[0.2em] mb-3">Commitment to Authenticity</h4>
            <p className="text-xs text-[#666] leading-relaxed italic">
              "Allah loves that when one of you does something, he does it with excellence (Ihsan)." — Sahih Hadith. 
              <br/><br/>
              Noor Daily ensures all guidance is rooted in the Quran and the Sunnah of the Prophet ﷺ using only authentic sources.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Settings;
