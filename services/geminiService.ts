
import { GoogleGenAI, Type } from "@google/genai";
import { BingoItem } from "../types";

// Fix: Removed global API_KEY variable to use process.env.API_KEY directly as required by guidelines
export async function generateMovieBingoItems(count: number = 30): Promise<BingoItem[]> {
  // Fix: Initializing GoogleGenAI with process.env.API_KEY directly as per guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `Generate a list of ${count} unique and funny movie tropes, cliches, or common events for a Movie Night BINGO card. For each item, provide a short definition or description of what to look for in the movie. Examples: 'Wilhelm Scream', 'Product Placement', 'Jump Scare'.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              word: { type: Type.STRING },
              definition: { type: Type.STRING },
            },
            required: ["word", "definition"],
          },
        },
      },
    });

    // Fix: Accessing .text property directly as per @google/genai guidelines (not a method)
    const text = response.text || "[]";
    const items = JSON.parse(text);
    return items.map((it: any, index: number) => ({
      id: `gemini-${index}-${Date.now()}`,
      word: it.word,
      definition: it.definition,
    }));
  } catch (error) {
    console.error("Error generating bingo items:", error);
    // Return fallback items if API fails
    return Array.from({ length: count }).map((_, i) => ({
      id: `fallback-${i}`,
      word: `Trope ${i + 1}`,
      definition: `Something happens in the movie related to trope ${i + 1}.`,
    }));
  }
}

export async function getDefinitionForWord(word: string): Promise<string> {
  // Fix: Initializing GoogleGenAI with process.env.API_KEY directly inside the function
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `Write a short, funny, 1-sentence definition for the movie trope: "${word}". Keep it concise for a BINGO card.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    // Fix: Accessing .text property directly and using optional chaining for safety
    return response.text?.trim() || "A classic cinematic occurrence.";
  } catch (error) {
    return "A classic cinematic occurrence.";
  }
}
