
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const luminaTransform = async (input: string, context: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Você é o motor do Lumina Kumbu Office, uma suíte de produtividade focada no mercado de Angola. 
      Contexto Cultural: Angola (Moeda: Kwanza AOA, Imposto: IVA 14%, Localização: Luanda e províncias).
      Use termos como 'Ficheiro', 'Folha de Cálculo', 'Txilo' (projeto/estilo) quando apropriado.
      Transforme o input conforme o pedido: ${context}. 
      Retorne apenas o conteúdo final formatado em Markdown ou JSON conforme apropriado.
      Input: ${input}`,
    });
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
          { text: "Extraia o conteúdo desta imagem para o contexto angolano. Se for fatura, identifique NIF e IVA. Retorne JSON ou Markdown." }
        ]
      }
    });
    return response.text || "";
  } catch {
    return "";
  }
};
