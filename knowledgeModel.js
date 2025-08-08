import mongoose from 'mongoose';

const KnowledgeSchema = new mongoose.Schema({
  topic: { 
    type: String, 
    required: true, 
    index: 'text' 
  },
  content: { 
    type: String, 
    required: true 
  },
  source: { 
    type: String, 
    required: true,
    enum: ['DGII', 'Google', 'Manual', 'User', 'Google Generative AI'] 
  },
  credibility: { 
    type: Number, 
    default: 0.8,
    min: 0,
    max: 1 
  },
  lastVerified: { 
    type: Date, 
    default: Date.now 
  },
  tags: [{ 
    type: String,
    enum: ['ITBIS', 'ISR', 'RENTA', 'FACTURACIÓN', 'REGULATORIO'] 
  }],
  feedback: [{
    userId: mongoose.Schema.Types.ObjectId,
    rating: { type: Number, min: 1, max: 5 },
    comment: String,
    createdAt: { type: Date, default: Date.now }
  }]
}, { 
  timestamps: true,
  statics: {
    async findByTopic(topic) {
      return this.findOne({ topic }).sort({ credibility: -1 });
    },
    async verifyWithSources(content) {
      // Implementar lógica de verificación con APIs externas
      return 0.9; // Valor temporal
    }
  }
});

export default mongoose.model('Knowledge', KnowledgeSchema);