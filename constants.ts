
import { Reminder } from './types';

export const INITIAL_REMINDERS: Reminder[] = [
  {
    id: '1',
    type: 'Quran',
    arabicText: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا',
    englishText: 'For indeed, with hardship [will be] ease.',
    source: 'Surah Ash-Sharh 94:5',
    date: new Date().toISOString()
  },
  {
    id: '2',
    type: 'Hadith',
    arabicText: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ',
    englishText: 'Actions are but by intentions.',
    source: 'Sahih al-Bukhari 1',
    date: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: '3',
    type: 'Reminders',
    englishText: 'Gratitude (Shukr) is a magnet for more blessings. Always start your day by saying Al-Hamdulillah.',
    source: 'Authentic Ethics',
    date: new Date(Date.now() - 172800000).toISOString()
  }
];
