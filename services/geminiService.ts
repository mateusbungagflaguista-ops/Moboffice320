
import { GoogleGenAI, Type } from "@google/genai";

// Always use { apiKey: process.env.API_KEY }
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const luminaTransform = async (input: string, context: string) => {
  try {
    // Use gemini-3-flash-preview for basic/intermediate text tasks
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Você é o motor do Lumina Office. Transforme o input abaixo conforme o contexto: ${context}. 
      Retorne apenas o conteúdo final formatado em Markdown ou JSON conforme apropriado.
      Input: ${input}`,
    });
    // Access .text property directly, do not call as a function
    return response.text || input;
  } catch (error) {
    console.error(error);
    return input;
  }
};

export const classifyAndExtract = async (fileData: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          { inlineData: { mimeType: "image/jpeg", data: fileData.split(',')[1] } },
          { text: "Extraia o conteúdo desta imagem. Se for uma tabela, retorne como JSON de matriz. Se for texto, Markdown. Se for música, notação simplificada." }
        ]
      }
    });
    // Access .text property directly
    return response.text || "";
  } catch {
    return "";
  }
};