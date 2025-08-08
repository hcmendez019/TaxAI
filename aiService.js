import { GoogleGenerativeAI } from '@google/generative-ai';
import Knowledge from '../models/knowledgeModel.js';

class AIService {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
    this.model = this.genAI.getGenerativeModel({ model: "gemini-pro" });
  }

  async processQuery(question) {
    try {
      // 1. Buscar en base de datos primero
      const knowledge = await Knowledge.findOne({
        $text: { $search: question }
      }).sort({ credibility: -1 });

      if (knowledge) {
        return {
          answer: knowledge.content,
          source: knowledge.source,
          confidence: knowledge.credibility
        };
      }

      // 2. Si no se encuentra, usar la API de Google
      const prompt = `Eres TaxRD AI, un asistente fiscal especializado en las leyes de República Dominicana. 
      Responde esta pregunta de manera precisa y profesional: "${question}". 
      Si necesitas más detalles para dar una respuesta exacta, pide clarificación.`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      // 3. Guardar el nuevo conocimiento
      await Knowledge.create({
        topic: question,
        content: text,
        source: 'Google Generative AI',
        credibility: 0.85 // Confianza inicial
      });

      return {
        answer: text,
        source: 'Google Generative AI',
        confidence: 0.85
      };

    } catch (error) {
      console.error('Error en AI Service:', error);
      throw new Error('Error procesando tu consulta');
    }
  }
}

export default new AIService();