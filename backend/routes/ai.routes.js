/**
 * STUDYFLOW BACKEND - AI ROUTES
 * routes/ai.routes.js
 */

const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const { requireAuth } = require('../middleware/auth.middleware');

// Todas las rutas requieren autenticación
router.use(requireAuth);

// POST /api/ai/chat - Enviar mensaje a FlowAI
router.post('/chat', aiController.chat);

// GET /api/ai/suggestions - Obtener sugerencias proactivas
router.get('/suggestions', aiController.getSuggestions);

module.exports = router;