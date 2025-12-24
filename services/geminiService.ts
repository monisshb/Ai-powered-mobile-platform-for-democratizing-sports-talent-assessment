
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { AssessmentResult } from "../types";

const API_KEY = process.env.API_KEY || "";

export const analyzeAthleteImage = async (
  base64Image: string,
  athleteName: string,
  sport: string
): Promise<AssessmentResult> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const systemInstruction = `You are a world-class sports scout and biomechanics expert. 
  Your task is to analyze an athlete's posture, action, or form from an image and provide a professional scouting report.
  The report must be objective, encouraging, and highly technical.`;

  const prompt = `Analyze this athlete, ${athleteName}, participating in ${sport}. 
  Evaluate their technique, implied power, agility, balance, and long-term potential based on the image provided. 
  Identify specific strengths and areas for improvement. Provide a professional athlete comparison.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType: "image/jpeg" } },
        { text: prompt }
      ]
    },
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          athleteName: { type: Type.STRING },
          sport: { type: Type.STRING },
          scores: {
            type: Type.OBJECT,
            properties: {
              technique: { type: Type.NUMBER },
              power: { type: Type.NUMBER },
              agility: { type: Type.NUMBER },
              balance: { type: Type.NUMBER },
              potential: { type: Type.NUMBER },
            },
            required: ["technique", "power", "agility", "balance", "potential"],
          },
          summary: { type: Type.STRING },
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          areasForImprovement: { type: Type.ARRAY, items: { type: Type.STRING } },
          proComparison: { type: Type.STRING },
        },
        required: ["athleteName", "sport", "scores", "summary", "strengths", "areasForImprovement", "proComparison"],
      }
    }
  });

  const result = JSON.parse(response.text || "{}");
  return result as AssessmentResult;
};
