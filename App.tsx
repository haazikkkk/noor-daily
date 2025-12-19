import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Reminder, UserSettings, AppView, PrayerTimeInfo } from './types';
import { INITIAL_REMINDERS } from './constants';
import ReminderCard from './components/ReminderCard';
import Settings from './components/Settings';
import PrayerTimes from './components/PrayerTimes';
import { fetchDailyReminder, fetchHomeTrio } from './services/geminiService';
import { getPrayerTimes } from './services/prayerService';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>(AppView.FEED);
  const [reminders, setReminders] = useState<Reminder[]>(() => {
    const saved = localStorage.getItem('reminders');
    return saved ? JSON.parse(saved) : INITIAL_REMINDERS;
  });
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('favorites');
    return saved ? JSON.parse(saved) : [];
  });
  const [settings, setSettings] = useState<UserSettings>(() => {
    const saved = localStorage.getItem('settings');
    return saved ? JSON.parse(saved) : {
      notificationTime: '06:00',
      enabledTypes: ['Quran', 'Hadith', 'Reminders', 'Salah'],
      isDarkMode: true,
      location: null,
      calculationMethod: 'MuslimWorldLeague',
      madhhab: 'Standard',
      enabledPrayers: ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'],
      lastHighlightDate: ''
    };
  });
  const [isLoading, setIsLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    localStorage.setItem('reminders', JSON.stringify(reminders));
    localStorage.setItem('favorites', JSON.stringify(favorites));
    localStorage.setItem('settings', JSON.stringify(settings));
  }, [reminders, favorites, settings]);

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  const requestLocation = useCallback(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((position) => {
        setSettings(prev => ({
          ...prev,
          location: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          }
        }));
      }, (error) => {
        console.error("Location access denied", error);
      });
    }
  }, []);

  useEffect(() => {
    if (view === AppView.SALAH && !settings.location) {
      requestLocation();
    }
  }, [view, settings.location, requestLocation]);

  const prayerTimesList = useMemo(() => {
    if (!settings.location) return [];
    return getPrayerTimes(settings.location, settings);
  }, [settings.location, settings, currentTime]);

  const handleRefreshFeed = useCallback(async () => {
    setIsLoading(true);
    try {
      if (view === AppView.FEED) {
        const newTrio = await fetchHomeTrio();
        setReminders(prev => {
          const onlySalahAndFavs = prev.filter(r => r.type === 'Salah' || favorites.includes(r.id));
          return [...newTrio, ...onlySalahAndFavs];
        });
      } else if (view === AppView.SALAH) {
        const newSalah = await fetchDailyReminder(['Salah']);
        setReminders(prev => [newSalah, ...prev]);
      }
    } catch (e) {
      console.error("Refresh Error:", e);
    } finally {
      setIsLoading(false);
    }
  }, [view, favorites]);

  const toggleFavorite = (id: string) => {
    setFavorites(prev => 
      prev.includes(id) ? prev.filter(fid => fid !== id) : [...prev, id]
    );
  };

  const updateSettings = (newSettings: Partial<UserSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const filteredReminders = useMemo(() => {
    if (view === AppView.SALAH) {
      const list = reminders.filter(r => r.type === 'Salah');
      return [...list].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }
    
    if (view === AppView.FAVORITES) {
      return reminders.filter(r => favorites.includes(r.id));
    }

    const homeTypes: Record<string, number> = { 'Quran': 1, 'Hadith': 2, 'Reminders': 3 };
    const homeSet = reminders.filter(r => r.type !== 'Salah');
    
    const uniqueHomeSet = homeSet.reduce((acc: Reminder[], curr) => {
      if (!acc.find(item => item.type === curr.type)) {
        acc.push(curr);
      }
      return acc;
    }, []);

    return uniqueHomeSet.sort((a, b) => (homeTypes[a.type] || 99) - (homeTypes[b.type] || 99)).slice(0, 3);
  }, [reminders, favorites, view]);

  return (
    <div className="min-h-screen pb-28 max-w-lg mx-auto px-5 pt-10 selection:bg-amber-900/40">
      <header className="flex flex-col items-center mb-12 text-center gpu">
        <div className="w-16 h-16 bg-gradient-to-b from-[#1e1e1e] to-[#0a0a0a] rounded-full flex items-center justify-center border border-[#333] mb-5 shadow-[0_15px_35px_rgba(0,0,0,0.6)] relative group">
          <div className="absolute inset-0 rounded-full bg-amber-500/10 blur-2xl group-hover:bg-amber-500/20 transition-all"></div>
          <svg className="w-8 h-8 text-amber-500 opacity-90 relative" fill="currentColor" viewBox="0 0 24 24">
             <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z" />
          </svg>
        </div>
        <h1 className="text-4xl font-serif-elegant tracking-tight text-[#fdfcf5] drop-shadow-sm">Noor Daily</h1>
        <p className="text-[10px] text-amber-500/50 uppercase tracking-[0.5em] mt-2 font-black">
          {view === AppView.SALAH ? 'Salah Companion' : 'Authentic Reminders'}
        </p>
      </header>

      <main className="min-h-[60vh]">
        {view === AppView.SETTINGS ? (
          <Settings settings={settings} updateSettings={updateSettings} />
        ) : (
          <div className="gpu">
            {view === AppView.SALAH && (
              <div className="animate-in slide-in-from-bottom-3 duration-500">
                {settings.location ? (
                  <PrayerTimes times={prayerTimesList} />
                ) : (
                  <div className="p-10 bg-[#0d0d0d] border border-amber-900/20 rounded-[2rem] text-center mb-10 shadow-inner">
                    <p className="text-sm text-[#777] mb-8 leading-relaxed">Salah times are calculated based on your precise location for maximum accuracy.</p>
                    <button onClick={requestLocation} className="text-[11px] text-amber-500 font-black uppercase tracking-[0.2em] border border-amber-500/40 px-8 py-4 rounded-full hover:bg-amber-500/5 transition-all active:scale-95">
                      Enable Location
                    </button>
                  </div>
                )}
              </div>
            )}

            {view !== AppView.FAVORITES && (
              <div className="flex gap-2 mb-12">
                <button 
                  onClick={handleRefreshFeed}
                  disabled={isLoading}
                  className="flex-1 py-6 border border-dashed border-[#2a2a2a] bg-[#0d0d0d] rounded-[2rem] text-[11px] uppercase tracking-[0.2em] font-black text-[#666] hover:border-amber-900/30 hover:text-amber-500/70 transition-all flex items-center justify-center gap-4 group active:scale-[0.98]"
                >
                  {isLoading ? (
                    <span className="animate-pulse italic normal-case font-medium">Seeking Reflection...</span>
                  ) : (
                    <>
                      <svg className="w-5 h-5 transition-transform group-hover:rotate-180 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      {view === AppView.SALAH ? 'New Salah Wisdom' : 'New Daily Trio'}
                    </>
                  )}
                </button>
              </div>
            )}

            <div className="space-y-8">
              {filteredReminders.length > 0 ? (
                filteredReminders.map(reminder => (
                  <ReminderCard 
                    key={reminder.id} 
                    reminder={reminder} 
                    isFavorite={favorites.includes(reminder.id)}
                    onToggleFavorite={toggleFavorite}
                  />
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-24 text-center opacity-30 gpu">
                  <p className="font-serif-elegant text-2xl">
                    {view === AppView.FAVORITES ? 'No saved reflections.' : 'Establishing connection...'}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <nav className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[92%] max-w-md bg-[#0d0d0d]/90 backdrop-blur-2xl border border-[#2a2a2a] rounded-[2.5rem] p-2 flex justify-between items-center shadow-[0_25px_60px_rgba(0,0,0,0.9)] z-50 gpu">
        <button 
          onClick={() => setView(AppView.FEED)}
          className={`flex-1 flex flex-col items-center gap-1.5 py-4 rounded-[2rem] transition-all duration-300 ${view === AppView.FEED ? 'bg-[#1a1a1a] text-amber-500 shadow-xl ring-1 ring-white/5' : 'text-[#444] hover:text-[#777]'}`}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          <span className="text-[10px] uppercase font-black tracking-widest">Home</span>
        </button>
        <button 
          onClick={() => setView(AppView.SALAH)}
          className={`flex-1 flex flex-col items-center gap-1.5 py-4 rounded-[2rem] transition-all duration-300 ${view === AppView.SALAH ? 'bg-[#1a1a1a] text-amber-500 shadow-xl ring-1 ring-white/5' : 'text-[#444] hover:text-[#777]'}`}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71L12 2z" />
          </svg>
          <span className="text-[10px] uppercase font-black tracking-widest">Salah</span>
        </button>
        <button 
          onClick={() => setView(AppView.FAVORITES)}
          className={`flex-1 flex flex-col items-center gap-1.5 py-4 rounded-[2rem] transition-all duration-300 ${view === AppView.FAVORITES ? 'bg-[#1a1a1a] text-amber-500 shadow-xl ring-1 ring-white/5' : 'text-[#444] hover:text-[#777]'}`}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          <span className="text-[10px] uppercase font-black tracking-widest">Saved</span>
        </button>
        <button 
          onClick={() => setView(AppView.SETTINGS)}
          className={`flex-1 flex flex-col items-center gap-1.5 py-4 rounded-[2rem] transition-all duration-300 ${view === AppView.SETTINGS ? 'bg-[#1a1a1a] text-amber-500 shadow-xl ring-1 ring-white/5' : 'text-[#444] hover:text-[#777]'}`}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          </svg>
          <span className="text-[10px] uppercase font-black tracking-widest">Menu</span>
        </button>
      </nav>
    </div>
  );
};

export default App;