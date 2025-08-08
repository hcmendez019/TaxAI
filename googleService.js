const axios = require('axios');
const { JSDOM } = require('jsdom');
const { GoogleGenerativeAI } = require('@google/generative-ai');

class GoogleService {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
    this.searchUrl = 'https://www.googleapis.com/customsearch/v1';
  }

  async search(query) {
    const response = await axios.get(this.searchUrl, {
      params: {
        q: query + ' site:dgii.gov.do OR site:presidencia.gob.do',
        key: process.env.GOOGLE_API_KEY,
        cx: process.env.CUSTOM_SEARCH_ENGINE_ID,
        num: 5
      }
    });
    return response.data.items || [];
  }

  async extractContent(url) {
    try {
      const response = await axios.get(url);
      const dom = new JSDOM(response.data);
      const document = dom.window.document;
      
      // Extracción inteligente de contenido principal
      const mainContent = document.querySelector('article') || 
                          document.querySelector('.main-content') ||
                          document.body;
      
      return mainContent.textContent.replace(/\s+/g, ' ').trim();
    } catch (error) {
      console.error('Error extracting content:', error);
      return null;
    }
  }

  async verifyInformation(content) {
    const model = this.genAI.getGenerativeModel({ model: "gemini-pro" });
    const prompt = `Verifica la veracidad de esta información fiscal dominicana:
    "${content}"
    
    Responde SOLO con un JSON: {veracity: number(0-1), sources: string[], potentialErrors: string[]}`;
    
    const result = await model.generateContent(prompt);
    return JSON.parse(result.response.text());
  }
}

module.exports = new GoogleService();