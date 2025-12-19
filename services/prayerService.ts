import { 
  Coordinates as AdhanCoords, 
  CalculationMethod, 
  PrayerTimes 
} from 'adhan';
import { Coordinates, UserSettings, PrayerTimeInfo } from '../types';

export function getPrayerTimes(coords: Coordinates, settings: UserSettings): PrayerTimeInfo[] {
  const date = new Date();
  const isFriday = date.getDay() === 5;
  const adhanCoords = new AdhanCoords(coords.latitude, coords.longitude);
  
  let params;
  const methods = CalculationMethod;
  
  switch (settings.calculationMethod) {
    case 'MuslimWorldLeague': params = methods.MuslimWorldLeague(); break;
    case 'Egyptian': params = methods.Egyptian(); break;
    case 'Karachi': params = methods.Karachi(); break;
    case 'UmmAlQura': params = methods.UmmAlQura(); break;
    case 'Dubai': params = methods.Dubai(); break;
    case 'MoonsightingCommittee': params = methods.MoonsightingCommittee(); break;
    case 'NorthAmerica': params = methods.NorthAmerica(); break;
    case 'Kuwait': params = methods.Kuwait(); break;
    case 'Qatar': params = methods.Qatar(); break;
    case 'Singapore': params = methods.Singapore(); break;
    case 'Tehran': params = methods.Tehran(); break;
    case 'Turkey': params = methods.Turkey(); break;
    default: params = methods.MuslimWorldLeague();
  }

  params.madhhab = settings.madhhab === 'Hanafi' ? 'hanafi' : 'shafi';

  const prayerTimesData = new PrayerTimes(adhanCoords, date, params);
  const current = prayerTimesData.currentPrayer(); 
  const next = prayerTimesData.nextPrayer();       

  const list = [
    { name: 'Fajr', time: prayerTimesData.fajr, id: 'fajr' },
    { name: 'Sunrise', time: prayerTimesData.sunrise, id: 'sunrise' },
    { name: isFriday ? 'Juma' : 'Dhuhr', time: prayerTimesData.dhuhr, id: 'dhuhr' },
    { name: 'Asr', time: prayerTimesData.asr, id: 'asr' },
    { name: 'Maghrib', time: prayerTimesData.maghrib, id: 'maghrib' },
    { name: 'Isha', time: prayerTimesData.isha, id: 'isha' },
  ];

  return list.map(p => ({
    name: p.name,
    time: p.time,
    isActive: p.id === current,
    isNext: p.id === next
  }));
}