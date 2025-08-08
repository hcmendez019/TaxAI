const LearningService = require('./learningService');
const Knowledge = require('./knowledgeModel');

class AIController {
  async handleQuery(req, res) {
    const { query } = req.body;
    
    try {
      // 1. Buscar en base de datos primero
      let knowledge = await Knowledge.findOne({ topic: query });
      
      // 2. Si no existe o es antiguo, aprender
      if (!knowledge || knowledge.lastUpdated < new Date(Date.now() - 7*24*60*60*1000)) {
        await LearningService.learnNewTopic(query);
        knowledge = await Knowledge.findOne({ topic: query });
      }
      
      // 3. Si aún no existe, buscar en tiempo real
      if (!knowledge) {
        const realTimeResults = await LearningService.searchRealTime(query);
        return res.json(realTimeResults);
      }
      
      res.json({
        response: knowledge.content,
        sources: [knowledge.source],
        credibility: knowledge.credibility
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new AIController();
