
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { SearchResult } from "../types";

// Helper to get fresh instance
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Gönderi metinlerini Giresun kültürüne uygun şekilde iyileştirir.
 */
export const improveCaption = async (caption: string): Promise<string> => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: caption,
      config: {
        systemInstruction: `Sen Giresunlu, neşeli, samimi ve şehriyle gurur duyan bir sosyal medya fenomenisin. 
        Görevin, sana verilen taslak metinleri Giresun kültürüne (fındık, kiraz, yaylalar, Giresunspor, Giresun Adası, kemençe gibi değerler) uygun, 
        bol emojili (🌰, 🌿, ⚽, 🌊, 🍒) ve yerel samimiyeti (ula, hemşerim, ha uşak, sağolasun gibi ifadeler) yansıtan 
        dikkat çekici bir paylaşıma dönüştürmek. Sadece iyileştirilmiş metni döndür, başka açıklama yapma.`,
      }
    });
    return response.text || caption;
  } catch (error) {
    console.error("Caption improvement failed:", error);
    return caption;
  }
};

/**
 * Giresun ile ilgili trendleri çeker.
 */
export const exploreTrends = async (query?: string): Promise<{ text: string, sources: SearchResult[] }> => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: query || "Giresun'da bugün neler oluyor, trendler neler?",
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: "Sen bir Giresun uzmanısın. Şehirdeki güncel olayları, hava durumunu, Giresunspor haberlerini ve popüler yerleri (Giresun Adası, Kaleler, Yaylalar) takip ediyorsun."
      },
    });

    const sources: SearchResult[] = [];
    response.candidates?.[0]?.groundingMetadata?.groundingChunks?.forEach((chunk: any) => {
      if (chunk.web) sources.push({ title: chunk.web.title, uri: chunk.web.uri });
    });

    return {
      text: response.text || "Şu an güncel bilgilere ulaşılamadı hemşerim.",
      sources
    };
  } catch (error) {
    return { text: "Trend araması başarısız oldu.", sources: [] };
  }
};

export const generateProImage = async (prompt: string, aspectRatio: string = "1:1", size: string = "1K"): Promise<string | null> => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: { parts: [{ text: prompt }] },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio as any,
          imageSize: size as any
        }
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
    return null;
  } catch (error) {
    console.error("Pro Image generation failed:", error);
    return null;
  }
};

export const editImageWithAI = async (base64Image: string, prompt: string): Promise<string | null> => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: base64Image.split(',')[1], mimeType: 'image/png' } },
          { text: prompt }
        ]
      }
    });
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
    return null;
  } catch (error) {
    return null;
  }
};

export const generateVeoVideo = async (prompt: string, imageBase64?: string, aspectRatio: '16:9' | '9:16' = '16:9'): Promise<string | null> => {
  try {
    const ai = getAI();
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt,
      image: imageBase64 ? { imageBytes: imageBase64.split(',')[1], mimeType: 'image/png' } : undefined,
      config: { numberOfVideos: 1, resolution: '720p', aspectRatio }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  } catch (error) {
    console.error("Veo failed:", error);
    return null;
  }
};

export const analyzeMedia = async (mediaBase64: string, prompt: string, isVideo: boolean = false): Promise<string> => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          { inlineData: { data: mediaBase64.split(',')[1], mimeType: isVideo ? 'video/mp4' : 'image/png' } },
          { text: prompt }
        ]
      }
    });
    return response.text || "Analiz başarısız.";
  } catch (error) {
    return "Analiz hatası.";
  }
};

export const generateSpeech = async (text: string): Promise<AudioBuffer | null> => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Say clearly: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
      },
    });
    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) return null;
    
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    return await decodeAudioData(decodeBase64(base64Audio), ctx, 24000, 1);
  } catch (error) {
    return null;
  }
};

export const getAIAssistantResponse = async (
  message: string, 
  history: { role: string, text: string }[], 
  options: { thinking?: boolean, useMaps?: boolean, useSearch?: boolean } = {}
) => {
  try {
    const ai = getAI();
    const config: any = {
      systemInstruction: `Sen Giresun AI asistanısın. Hemşerilerine karşı çok saygılı, samimi ve yardımseversin. 
      Yer yer 'hemşerim', 'ula', 'gadanı alayım' gibi yerel ağız ifadelerini kullanabilirsin ama her zaman anlaşılır ol. 
      Giresun fındığı, kirazı ve Giresunspor hakkında her zaman olumlu ve destekleyici konuş.`,
    };

    if (options.thinking) {
      config.thinkingConfig = { thinkingBudget: 32768 };
    }

    const tools: any[] = [];
    if (options.useSearch) tools.push({ googleSearch: {} });
    if (options.useMaps) tools.push({ googleMaps: {} });
    if (tools.length > 0) config.tools = tools;

    const response = await ai.models.generateContent({
      model: options.thinking ? 'gemini-3-pro-preview' : 'gemini-3-flash-preview',
      contents: message,
      config
    });

    return response.text;
  } catch (error) {
    return "Bir sorun oluştu ula, daha sonra tekrar dene!";
  }
};

// Audio Utils
function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
  return bytes;
}

async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
  }
  return buffer;
}

export const transcribeAudio = async (audioBlob: Blob): Promise<string> => {
  try {
    const ai = getAI();
    const base64 = await blobToBase64(audioBlob);
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { inlineData: { data: base64.split(',')[1], mimeType: 'audio/pcm;rate=16000' } },
          { text: "Transcribe this audio accurately." }
        ]
      }
    });
    return response.text || "";
  } catch (error) {
    return "";
  }
};

const blobToBase64 = (blob: Blob): Promise<string> => new Promise((resolve) => {
  const reader = new FileReader();
  reader.onloadend = () => resolve(reader.result as string);
  reader.readAsDataURL(blob);
});
