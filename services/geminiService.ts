
import { GoogleGenAI, Type } from "@google/genai";
import { Suggestion, SuggestionCategory, WritingStats } from "../types";

// Always use const ai = new GoogleGenAI({apiKey: process.env.API_KEY}); as per guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SUGGESTION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    suggestions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          original: { type: Type.STRING },
          replacement: { type: Type.STRING },
          reason: { type: Type.STRING },
          category: { 
            type: Type.STRING,
            description: "One of: Correctness, Clarity, Engagement, Delivery"
          },
          offset: { type: Type.INTEGER, description: "Start index of the original text in the provided input" },
          length: { type: Type.INTEGER, description: "Length of the original text string" }
        },
        required: ["original", "replacement", "reason", "category", "offset", "length"]
      }
    },
    stats: {
      type: Type.OBJECT,
      properties: {
        score: { type: Type.INTEGER, description: "Writing score from 0-100" },
        tone: { type: Type.STRING, description: "Detected tone (e.g., Formal, Friendly, Urgent)" },
        readability: { type: Type.STRING, description: "Readability level (e.g., Easy, Moderate, Advanced)" }
      },
      required: ["score", "tone", "readability"]
    }
  },
  required: ["suggestions", "stats"]
};

export const analyzeText = async (text: string): Promise<{ suggestions: Suggestion[], stats: Partial<WritingStats> }> => {
  if (!text || text.length < 5) return { suggestions: [], stats: {} };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the following text for grammar, spelling, punctuation, style, and tone. 
      Identify specific errors and improvements. 
      For each suggestion, provide the exact original substring, the suggested replacement, a short reason, and its category.
      Also provide overall writing stats.
      
      TEXT: "${text}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: SUGGESTION_SCHEMA,
      },
    });

    const result = JSON.parse(response.text);
    
    // Add unique IDs to suggestions
    const suggestionsWithIds = result.suggestions.map((s: any, index: number) => ({
      ...s,
      id: `sug-${Date.now()}-${index}`
    }));

    return {
      suggestions: suggestionsWithIds,
      stats: result.stats
    };
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return { suggestions: [], stats: {} };
  }
};
