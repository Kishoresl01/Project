import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateTasksFromGoal = async (goal: string): Promise<string[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Break down the following goal into 3-5 concise, actionable single-sentence to-do list items: "${goal}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    
    const tasks = JSON.parse(text);
    return Array.isArray(tasks) ? tasks : [];
  } catch (error) {
    console.error("Failed to generate tasks:", error);
    return [];
  }
};