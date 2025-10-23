/**
 * STUDYFLOW BACKEND - AI CONTROLLER
 * controllers/aiController.js
 */

const { generateResponse, generateProactiveSuggestion } = require('../utils/gemini');
const Task = require('../models/Task');
const Course = require('../models/Course');
const PomodoroSession = require('../models/PomodoroSession');
const User = require('../models/User');

/**
 * Endpoint para chat con FlowAI
 */
async function chat(req, res) {
  try {
    const userId = req.session.userId;
    const { message } = req.body;

    if (!message || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'El mensaje no puede estar vacío'
      });
    }

    console.log(`💬 FlowAI - Usuario ${userId}: "${message}"`);

    // Obtener contexto del usuario
    const context = await getUserContext(userId);

    // Generar respuesta con Gemini
    const aiResponse = await generateResponse(message, context);

    console.log(`🤖 FlowAI responde: "${aiResponse.substring(0, 100)}..."`);

    res.json({
      success: true,
      response: aiResponse,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Error en chat FlowAI:', error);
    
    // Respuesta de fallback si Gemini falla
    res.json({
      success: true,
      response: 'Lo siento, estoy teniendo problemas técnicos. Por favor, intenta de nuevo en un momento. 🤖',
      error: error.message
    });
  }
}

/**
 * Endpoint para sugerencias proactivas
 */
async function getSuggestions(req, res) {
  try {
    const userId = req.session.userId;

    console.log(`💡 FlowAI - Generando sugerencias para usuario ${userId}`);

    // Obtener contexto del usuario
    const context = await getUserContext(userId);

    // Generar sugerencia
    const suggestion = await generateProactiveSuggestion(context);

    res.json({
      success: true,
      suggestion,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Error generando sugerencias:', error);
    res.status(500).json({
      success: false,
      error: 'Error al generar sugerencias'
    });
  }
}

/**
 * Obtiene el contexto completo del usuario
 */
async function getUserContext(userId) {
  try {
    // Usuario
    const user = await User.findById(userId);

    // Tareas
    const tasks = await Task.findByUserId(userId);

    // Materias
    const courses = await Course.findByUserId(userId);

    // Estadísticas de pomodoro
    const pomodoroStats = await PomodoroSession.getDailyStats(userId);

    // Racha
    const streak = await PomodoroSession.calculateStreak(userId);

    return {
      userName: user?.full_name || 'Estudiante',
      tasks,
      courses,
      pomodoroStats,
      streak
    };

  } catch (error) {
    console.error('Error obteniendo contexto:', error);
    return {
      userName: 'Estudiante',
      tasks: [],
      courses: [],
      pomodoroStats: {},
      streak: 0
    };
  }
}

module.exports = {
  chat,
  getSuggestions
};