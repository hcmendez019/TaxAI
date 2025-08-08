import express from 'express';
import AIService from '../services/aiService.js';

const router = express.Router();

router.post('/chat', async (req, res) => {
  try {
    const { question } = req.body;
    if (!question || typeof question !== 'string') {
      return res.status(400).json({ error: 'Pregunta inválida' });
    }

    const response = await AIService.processQuery(question);
    res.json(response);
  } catch (error) {
    console.error('Error en chat API:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

export default router;