
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Reminder, UserSettings, AppView, PrayerTimeInfo } from './types';
import { INITIAL_REMINDERS } from './constants';
import ReminderCard from './components/ReminderCard';
import Settings from './components/Settings';
import PrayerTimes from './components/PrayerTimes';
import { fetchDailyReminder } from './services/geminiService';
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

  // Persistence
  useEffect(() => {
    localStorage.setItem('reminders', JSON.stringify(reminders));
    localStorage.setItem('favorites', JSON.stringify(favorites));
    localStorage.setItem('settings', JSON.stringify(settings));
  }, [reminders, favorites, settings]);

  // Check for Daily Highlight Refresh
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    if (settings.lastHighlightDate !== today) {
      handleFetchNewReminder(true);
      setSettings(prev => ({ ...prev, lastHighlightDate: today }));
    }
  }, [settings.lastHighlightDate]);

  // Update time for prayer times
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
        alert("Please enable location for accurate prayer times.");
      });
    }
  }, []);

  // Automatically request location if on Nimaz view and it's missing
  useEffect(() => {
    if (view === AppView.NIMAZ && !settings.location) {
      requestLocation();
    }
  }, [view, settings.location, requestLocation]);

  const prayerTimesList = useMemo(() => {
    if (!settings.location) return [];
    return getPrayerTimes(settings.location, settings);
  }, [settings.location, settings, currentTime]);

  const handleFetchNewReminder = useCallback(async (isDaily: boolean = false) => {
    setIsLoading(true);
    try {
      // Logic:
      // In HOME view: Fetch ['Quran', 'Hadith', 'Reminders']
      // In NIMAZ view: Fetch ['Salah']
      let typesToFetch = settings.enabledTypes;
      if (view === AppView.FEED) {
        typesToFetch = settings.enabledTypes.filter(t => t !== 'Salah');
      } else if (view === AppView.NIMAZ) {
        typesToFetch = ['Salah'];
      }

      // If filter returns empty (user disabled everything), use a safe default
      if (typesToFetch.length === 0) {
        typesToFetch = ['Quran', 'Hadith', 'Reminders'];
      }

      const newReminder = await fetchDailyReminder(typesToFetch);
      setReminders(prev => [{ ...newReminder, isDailyHighlight: isDaily }, ...prev]);
    } catch (e) {
      console.error("App: Failed to handle new reminder", e);
    } finally {
      setIsLoading(false);
    }
  }, [settings.enabledTypes, view]);

  const toggleFavorite = (id: string) => {
    setFavorites(prev => 
      prev.includes(id) ? prev.filter(fid => fid !== id) : [...prev, id]
    );
  };

  const updateSettings = (newSettings: Partial<UserSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const filteredReminders = useMemo(() => {
    if (view === AppView.NIMAZ) {
      // Show only Salah related content
      const list = reminders.filter(r => r.type === 'Salah');
      return [...list].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }
    
    // For FEED and FAVORITES
    let list = view === AppView.FAVORITES 
      ? reminders.filter(r => favorites.includes(r.id))
      : reminders.filter(r => r.type !== 'Salah'); // Home feed excludes Salah tips, shows Motivation/Quran/Hadith
    
    return [...list].sort((a, b) => {
      if (a.isDailyHighlight && !b.isDailyHighlight) return -1;
      if (!a.isDailyHighlight && b.isDailyHighlight) return 1;
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
  }, [reminders, favorites, view]);

  return (
    <div className="min-h-screen pb-24 max-w-lg mx-auto px-4 pt-8 selection:bg-amber-900/30">
      <header className="flex flex-col items-center mb-10 text-center">
        <div className="w-14 h-14 bg-gradient-to-b from-[#1a1a1a] to-[#0a0a0a] rounded-full flex items-center justify-center border border-[#333] mb-4 shadow-[0_10px_30px_rgba(0,0,0,0.5)] relative">
          <div className="absolute inset-0 rounded-full bg-amber-500/5 blur-xl"></div>
          <svg className="w-7 h-7 text-amber-500 opacity-90 relative" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z" />
          </svg>
        </div>
        <h1 className="text-3xl font-serif-elegant tracking-tight text-[#f0e6d2]">Noor Daily</h1>
        <p className="text-[9px] text-amber-500/40 uppercase tracking-[0.4em] mt-1.5 font-bold">
          {view === AppView.NIMAZ ? 'Salah Reminders' : 'Iman & Mindfulness'}
        </p>
      </header>

      <main className="min-h-[60vh] animate-in fade-in duration-1000">
        {view === AppView.SETTINGS ? (
          <Settings settings={settings} updateSettings={updateSettings} />
        ) : (
          <div>
            {view === AppView.NIMAZ && (
              <div className="animate-in slide-in-from-bottom-2 duration-700">
                {settings.location ? (
                  <PrayerTimes times={prayerTimesList} />
                ) : (
                  <div className="p-8 bg-[#0d0d0d] border border-amber-900/20 rounded-3xl text-center mb-8">
                    <p className="text-sm text-[#888] mb-6">Nimaz times require your location to be accurate.</p>
                    <button onClick={requestLocation} className="text-[10px] text-amber-500 font-bold uppercase tracking-widest border border-amber-500/40 px-6 py-3 rounded-full hover:bg-amber-500/5 transition-colors">
                      Enable Location
                    </button>
                  </div>
                )}
                <div className="mb-6 flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-[#444]">Virtues of Nimaz</h3>
                  {isLoading && <span className="text-[10px] text-amber-500 animate-pulse">Fetching wisdom...</span>}
                  <button 
                    onClick={() => handleFetchNewReminder(false)}
                    className="p-1 text-amber-500/60 hover:text-amber-500 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  </button>
                </div>
              </div>
            )}

            {view === AppView.FEED && (
              <div className="flex gap-2 mb-10">
                <button 
                  onClick={() => handleFetchNewReminder(false)}
                  disabled={isLoading}
                  className="flex-1 py-5 border border-dashed border-[#222] bg-[#0d0d0d] rounded-2xl text-[10px] uppercase tracking-widest text-[#555] hover:border-[#444] hover:text-[#777] transition-all flex items-center justify-center gap-3 group"
                >
                  {isLoading ? (
                    <span className="animate-pulse italic">Seeking Reflection...</span>
                  ) : (
                    <>
                      <svg className="w-4 h-4 transition-transform group-hover:rotate-180 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      Seek New Wisdom
                    </>
                  )}
                </button>
              </div>
            )}

            <div className="space-y-6">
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
                <div className="flex flex-col items-center justify-center py-20 text-center opacity-40">
                  <p className="font-serif-elegant text-lg">
                    {view === AppView.FAVORITES ? 'No saved reflections.' : 'No reminders yet.'}
                  </p>
                  <p className="text-xs mt-2 italic">Tap the refresh button in Home to find more.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[94%] max-w-sm bg-[#0d0d0d]/90 backdrop-blur-xl border border-[#333] rounded-[2rem] p-1.5 flex justify-between items-center shadow-[0_20px_50px_rgba(0,0,0,0.8)] z-50">
        <button 
          onClick={() => setView(AppView.FEED)}
          className={`flex-1 flex flex-col items-center gap-1 py-3 rounded-[1.5rem] transition-all ${view === AppView.FEED ? 'bg-[#1a1a1a] text-amber-500 shadow-lg ring-1 ring-white/5' : 'text-[#555] hover:text-[#888]'}`}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          <span className="text-[9px] uppercase font-bold tracking-tighter">Home</span>
        </button>
        <button 
          onClick={() => setView(AppView.NIMAZ)}
          className={`flex-1 flex flex-col items-center gap-1 py-3 rounded-[1.5rem] transition-all ${view === AppView.NIMAZ ? 'bg-[#1a1a1a] text-amber-500 shadow-lg ring-1 ring-white/5' : 'text-[#555] hover:text-[#888]'}`}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71L12 2z" />
          </svg>
          <span className="text-[9px] uppercase font-bold tracking-tighter">Nimaz</span>
        </button>
        <button 
          onClick={() => setView(AppView.FAVORITES)}
          className={`flex-1 flex flex-col items-center gap-1 py-3 rounded-[1.5rem] transition-all ${view === AppView.FAVORITES ? 'bg-[#1a1a1a] text-amber-500 shadow-lg ring-1 ring-white/5' : 'text-[#555] hover:text-[#888]'}`}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          <span className="text-[9px] uppercase font-bold tracking-tighter">Saved</span>
        </button>
        <button 
          onClick={() => setView(AppView.SETTINGS)}
          className={`flex-1 flex flex-col items-center gap-1 py-3 rounded-[1.5rem] transition-all ${view === AppView.SETTINGS ? 'bg-[#1a1a1a] text-amber-500 shadow-lg ring-1 ring-white/5' : 'text-[#555] hover:text-[#888]'}`}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          </svg>
          <span className="text-[9px] uppercase font-bold tracking-tighter">Menu</span>
        </button>
      </nav>
    </div>
  );
};

export default App;
