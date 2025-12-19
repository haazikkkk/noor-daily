
import { GoogleGenAI, Type } from "@google/genai";
import { Reminder } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const FALLBACK_REMINDERS: Reminder[] = [
  {
    id: 'fallback-1',
    type: 'Quran',
    arabicText: 'إِنَّ اللَّهَ مَعَ الصَّابِرِينَ',
    englishText: 'Indeed, Allah is with the patient.',
    source: 'Surah Al-Baqarah 2:153',
    date: new Date().toISOString()
  },
  {
    id: 'fallback-2',
    type: 'Hadith',
    arabicText: 'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ',
    englishText: 'The best among you are those who learn the Quran and teach it.',
    source: 'Sahih al-Bukhari 5027',
    date: new Date().toISOString()
  },
  {
    id: 'fallback-3',
    type: 'Reminders',
    englishText: 'Make it a habit to say SubhanAllah, Alhamdulillah, and Allahu Akbar throughout your day.',
    source: 'Daily Dhikr Guidance',
    date: new Date().toISOString()
  }
];

export async function fetchDailyReminder(enabledTypes: string[]): Promise<Reminder> {
  const typePrompt = enabledTypes.join(", ");
  const prompt = `Generate ONE unique and authentic Islamic daily reminder. 
  The type should be one of: [${typePrompt}]. 
  
  STRICT RULES:
  1. Use ONLY authentic Sunni sources (Quran, Sahih al-Bukhari, Sahih Muslim).
  2. For Quran verses, the source MUST be the full Surah name followed by the chapter and verse number (e.g., "Surah Ash-Sharh 94:5").
  3. If it is a Hadith, include the collection name and number (e.g., "Sahih al-Bukhari 1").
  4. Provide the Arabic text (if applicable) and clear English translation.
  5. AIM FOR VARIETY: Do not always pick the most common verses or hadith. Explore different themes like character (akhlaq), patience (sabr), gratitude (shukr), and kindness.
  6. The tone must be calm, respectful, and non-preachy.
  7. Format the response as JSON.
  8. Avoid any political or sectarian content.
  
  Example format:
  {
    "type": "Quran",
    "arabicText": "...",
    "englishText": "...",
    "source": "Surah Al-Baqarah 2:255"
  }`;

  try {
    const response = await ai.models.generateContent({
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
    if (!text) throw new Error("Empty response from AI");

    const data = JSON.parse(text);
    return {
      id: Math.random().toString(36).substr(2, 9),
      type: data.type || "Reminders",
      arabicText: data.arabicText,
      englishText: data.englishText,
      source: data.source,
      date: new Date().toISOString(),
    };
  } catch (error) {
    console.error("Error fetching daily reminder from Gemini:", error);
    
    const filteredFallbacks = FALLBACK_REMINDERS.filter(r => enabledTypes.includes(r.type));
    const selectionSource = filteredFallbacks.length > 0 ? filteredFallbacks : FALLBACK_REMINDERS;
    const fallback = selectionSource[Math.floor(Math.random() * selectionSource.length)];
    
    return {
      ...fallback,
      id: `fallback-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      date: new Date().toISOString()
    };
  }
}
