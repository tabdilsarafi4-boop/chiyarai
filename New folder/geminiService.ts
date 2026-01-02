
import { GoogleGenAI } from "@google/genai";
import { CategoryType } from "./types";
import { supabase } from "./supabase";

let cachedKeys: string[] = [];
let lastFetch = 0;

async function fetchActiveKeys(): Promise<string[]> {
  const now = Date.now();
  if (cachedKeys.length > 0 && now - lastFetch < 60000) {
    return cachedKeys;
  }

  try {
    const { data, error } = await supabase
      .from('api_keys')
      .select('key')
      .eq('is_active', true);
    
    if (error) throw error;
    cachedKeys = data?.map(k => k.key) || [];
    lastFetch = now;
    return cachedKeys;
  } catch (err) {
    console.error("Error fetching keys:", err);
    return cachedKeys;
  }
}

async function tryWithKey(keyString: string, category: CategoryType, text: string, image?: string) {
  const ai = new GoogleGenAI({ apiKey: keyString });
  const model = 'gemini-3-flash-preview'; 
  
  let systemInstruction = "You are 'Chi Yar', a professional Persian AI assistant. Always answer accurately in Persian (Farsi). Be as fast as possible.";

  switch(category) {
    case CategoryType.MATH:
      systemInstruction += " Solve math problems with clear Persian steps.";
      break;
    case CategoryType.SCIENCE:
      systemInstruction += " Explain science concepts simply in Persian.";
      break;
    case CategoryType.TECH:
      systemInstruction += " Technical IT/Digital support in Persian.";
      break;
  }

  const parts: any[] = [{ text }];
  if (image) {
    const base64Data = image.split(",")[1];
    const mimeType = image.split(";")[0].split(":")[1];
    parts.push({ inlineData: { data: base64Data, mimeType } });
  }

  const response = await ai.models.generateContent({
    model,
    contents: { parts },
    config: {
      systemInstruction,
      temperature: 0.5,
      thinkingConfig: { thinkingBudget: 0 } 
    }
  });

  return response.text;
}

export async function askQuestion(category: CategoryType, text: string, image?: string): Promise<string> {
  const keysToUse = await fetchActiveKeys();
  
  if (keysToUse.length === 0) {
    return "سیستم در حال حاضر شلوغ است، لطفاً چند لحظه بعد امتحان کنید.";
  }

  const shuffledKeys = [...keysToUse].sort(() => Math.random() - 0.5);

  for (const key of shuffledKeys) {
    try {
      const result = await tryWithKey(key, category, text, image);
      if (result) return result;
    } catch (error: any) {
      console.warn("Key fail, retrying...");
      continue;
    }
  }

  return "سیستم در حال حاضر شلوغ است، لطفاً چند لحظه بعد امتحان کنید.";
}
