
import { GoogleGenAI } from "@google/genai";

// Fix: Always use direct process.env.API_KEY initialization as per guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getLotAdvice = async (lotTitle: string, lotDescription: string, technicalReport: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Eres un asistente experto de la DICREP (Chile). Un usuario está interesado en el siguiente bien fiscal:
      Título: ${lotTitle}
      Descripción: ${lotDescription}
      Informe Técnico: ${technicalReport}
      
      Resume los puntos clave del bien y dale un consejo sobre qué considerar antes de pujar (ej. logística de retiro, estado técnico). Sé breve y profesional.`,
    });
    // Property access is correct as per guidelines (.text is a getter)
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Lo siento, no pude generar una recomendación en este momento.";
  }
};
