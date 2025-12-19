
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { Reminder } from "../types";

const FALLBACK_SET: Reminder[] = [
  {
    id: 'f-1',
    type: 'Quran',
    arabicText: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا',
    englishText: 'For indeed, with hardship [will be] ease.',
    source: 'Surah Ash-Sharh 94:5',
    date: new Date().toISOString()
  },
  {
    id: 'f-2',
    type: 'Hadith',
    arabicText: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ',
    englishText: 'Actions are but by intentions.',
    source: 'Sahih al-Bukhari 1',
    date: new Date().toISOString()
  },
  {
    id: 'f-3',
    type: 'Reminders',
    englishText: 'Gratitude (Shukr) is a magnet for more blessings. Always start your day by saying Al-Hamdulillah.',
    source: 'Authentic Ethics',
    date: new Date().toISOString()
  }
];

export async function fetchHomeTrio(): Promise<Reminder[]> {
  // Initialize AI client right before use as per guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `Generate exactly THREE unique and authentic Islamic daily items. 
  1. The first item MUST be of type "Quran".
  2. The second item MUST be of type "Hadith".
  3. The third item MUST be of type "Reminders" (a motivational Islamic wisdom).
  
  STRICT RULES:
  - Use ONLY authentic Sunni sources.
  - Quran source format: "Surah [Name] [Chapter]:[Verse]".
  - Hadith source format: "[Collection Name] [Number]".
  - Provide Arabic text for Quran and Hadith.
  - Response must be a JSON array of 3 objects.`;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              type: { type: Type.STRING },
              arabicText: { type: Type.STRING },
              englishText: { type: Type.STRING },
              source: { type: Type.STRING },
            },
            required: ["type", "englishText", "source"],
          }
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("Empty response");

    const data = JSON.parse(text);
    return data.map((item: any) => ({
      ...item,
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString()
    }));
  } catch (error) {
    console.error("Error fetching trio:", error);
    return FALLBACK_SET.map(item => ({ ...item, id: `fallback-${Math.random()}` }));
  }
}

export async function fetchDailyReminder(enabledTypes: string[]): Promise<Reminder> {
  // Initialize AI client right before use as per guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const typePrompt = enabledTypes.join(", ");
  const prompt = `Generate ONE unique and authentic Islamic daily reminder of type: [${typePrompt}]. 
  Format as JSON object with fields: type, arabicText, englishText, source.`;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            type: { type: Type.STRING },
            arabicText: { type: Type.STRING },
            englishText: { type: Type.STRING },
            source: { type: Type.STRING },
          },
          required: ["type", "englishText", "source"],
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("Empty response");

    const data = JSON.parse(text);
    return {
      id: Math.random().toString(36).substr(2, 9),
      ...data,
      date: new Date().toISOString(),
    };
  } catch (error) {
    console.error("Error fetching single:", error);
    return { ...FALLBACK_SET[0], id: `fallback-s-${Math.random()}` };
  }
}
