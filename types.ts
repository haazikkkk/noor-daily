
export type ContentType = 'Quran' | 'Hadith' | 'Reminders' | 'Salah';

export interface Reminder {
  id: string;
  type: ContentType;
  arabicText?: string;
  englishText: string;
  source: string;
  date: string;
  isDailyHighlight?: boolean;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface UserSettings {
  notificationTime: string; // HH:mm
  enabledTypes: ContentType[];
  isDarkMode: boolean;
  location: Coordinates | null;
  calculationMethod: string;
  madhhab: 'Standard' | 'Hanafi';
  enabledPrayers: string[]; // ['Fajr', 'Dhuhr', ...]
  lastHighlightDate?: string; // YYYY-MM-DD
}

export enum AppView {
  FEED = 'FEED',
  NIMAZ = 'NIMAZ',
  FAVORITES = 'FAVORITES',
  SETTINGS = 'SETTINGS'
}

export interface PrayerTimeInfo {
  name: string;
  time: Date;
  isActive: boolean;
  isNext: boolean;
}
