const LearningService = require('./learningService');
const Knowledge = require('./knowledgeModel');

async function dailyLearning() {
  // 1. Aprender de temas pendientes
  const pendingTopics = await Knowledge.find({ 
    credibility: { $lt: 0.7 } 
  }).limit(3);
  
  // 2. Actualizar conocimientos existentes
  await LearningService.autoUpdateKnowledge();
  
  // 3. Aprender de nuevas tendencias (opcional)
  const trendingTaxTopics = [
    'ITBIS 2024',
    'ISR personas físicas',
    'Ley de reforma fiscal RD'
  ];
  
  for (const topic of trendingTaxTopics) {
    await LearningService.learnNewTopic(topic);
  }
}

// Ejecutar diariamente
dailyLearning();
setInterval(dailyLearning, 24 * 60 * 60 * 1000);