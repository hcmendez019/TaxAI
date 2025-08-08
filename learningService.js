const Knowledge = require('./knowledgeModel');
const GoogleService = require('./googleService');
const { OpenAIEmbeddings } = require('langchain/embeddings/openai');

class LearningService {
  constructor() {
    this.embeddings = new OpenAIEmbeddings({ 
      openAIApiKey: process.env.OPENAI_API_KEY 
    });
  }

  async learnNewTopic(topic) {
    try {
      // Paso 1: Buscar en Google
      const searchResults = await GoogleService.search(topic);
      
      // Paso 2: Procesar cada resultado
      for (const result of searchResults) {
        const content = await GoogleService.extractContent(result.link);
        if (!content) continue;
        
        // Paso 3: Verificar información
        const verification = await GoogleService.verifyInformation(content);
        
        // Paso 4: Crear embeddings
        const embedding = await this.embeddings.embedQuery(content);
        
        // Paso 5: Guardar en base de datos
        await Knowledge.findOneAndUpdate(
          { topic },
          {
            content,
            source: result.link,
            credibility: verification.veracity,
            embeddings: embedding,
            $push: {
              versionHistory: {
                content,
                updatedAt: new Date()
              }
            }
          },
          { upsert: true, new: true }
        );
      }
      
      return { success: true, message: `Aprendido sobre ${topic}` };
    } catch (error) {
      console.error('Error en aprendizaje:', error);
      return { success: false, error: error.message };
    }
  }

  async autoUpdateKnowledge() {
    // Sistema de actualización automática
    const outdatedTopics = await Knowledge.find({
      lastUpdated: { $lt: new Date(Date.now() - 30*24*60*60*1000) }
    }).limit(5);
    
    for (const topicDoc of outdatedTopics) {
      await this.learnNewTopic(topicDoc.topic);
    }
  }
}

module.exports = new LearningService();