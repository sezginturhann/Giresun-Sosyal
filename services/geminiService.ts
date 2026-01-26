
import { GoogleGenAI, Type } from "@google/genai";
import { SearchResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generatePostImage = async (prompt: string): Promise<string | null> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: `Create a high-quality social media post image for: ${prompt}` }]
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1"
        }
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Image generation failed:", error);
    return null;
  }
};

export const improveCaption = async (draft: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Improve this social media caption to make it more engaging and add relevant emojis. Keep the language same as input. Original: "${draft}"`,
    });
    return response.text || draft;
  } catch (error) {
    return draft;
  }
};

export const exploreTrends = async (query: string): Promise<{ text: string, sources: SearchResult[] }> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: query,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const sources: SearchResult[] = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.map((chunk: any) => ({
        title: chunk.web?.title || 'Source',
        uri: chunk.web?.uri || '#'
      })).filter((s: SearchResult) => s.uri !== '#') || [];

    return {
      text: response.text || "No information found.",
      sources
    };
  } catch (error) {
    return { text: "Error fetching trends.", sources: [] };
  }
};

export const getAIAssistantResponse = async (message: string, history: { role: string, text: string }[]) => {
  try {
    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: 'You are Giresun AI, a helpful social media assistant for the Giresun Sosyal platform. You help users with social media strategy, caption writing, and finding information. Keep responses concise and friendly.',
      },
    });

    const response = await chat.sendMessage({ message });
    return response.text;
  } catch (error) {
    return "I'm sorry, I'm having trouble connecting right now.";
  }
};
