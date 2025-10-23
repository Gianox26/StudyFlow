/**
 * STUDYFLOW BACKEND - POMODORO CONTROLLER
 * controllers/pomodoroController.js
 */

const PomodoroSession = require('../models/PomodoroSession');

async function getSessions(req, res) {
  try {
    const userId = req.session.userId;
    const { limit } = req.query;

    const sessions = await PomodoroSession.findByUserId(
      userId, 
      limit ? parseInt(limit) : 100
    );

    res.json({
      success: true,
      sessions
    });

  } catch (error) {
    console.error('Error en getSessions:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener sesiones'
    });
  }
}

async function getTodaySessions(req, res) {
  try {
    const userId = req.session.userId;
    const sessions = await PomodoroSession.getTodaySessions(userId);

    res.json({
      success: true,
      sessions
    });

  } catch (error) {
    console.error('Error en getTodaySessions:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener sesiones de hoy'
    });
  }
}

async function createSession(req, res) {
  try {
    const userId = req.session.userId;
    const { task_id, course_id, type, duration, completed } = req.body;

    if (!duration) {
      return res.status(400).json({
        success: false,
        error: 'La duración es requerida'
      });
    }

    const sessionId = await PomodoroSession.create(userId, {
      task_id,
      course_id,
      type: type || 'work',
      duration,
      completed: completed !== false
    });

    res.status(201).json({
      success: true,
      message: 'Sesión registrada',
      sessionId
    });

  } catch (error) {
    console.error('Error en createSession:', error);
    res.status(500).json({
      success: false,
      error: 'Error al crear sesión'
    });
  }
}

async function getDailyStats(req, res) {
  try {
    const userId = req.session.userId;
    const { date } = req.query;

    const stats = await PomodoroSession.getDailyStats(userId, date);

    res.json({
      success: true,
      stats
    });

  } catch (error) {
    console.error('Error en getDailyStats:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener estadísticas diarias'
    });
  }
}

async function getHistory(req, res) {
  try {
    const userId = req.session.userId;
    const { days } = req.query;

    const history = await PomodoroSession.getHistory(
      userId, 
      days ? parseInt(days) : 7
    );

    res.json({
      success: true,
      history
    });

  } catch (error) {
    console.error('Error en getHistory:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener historial'
    });
  }
}

async function getOverallStats(req, res) {
  try {
    const userId = req.session.userId;
    const stats = await PomodoroSession.getOverallStats(userId);

    res.json({
      success: true,
      stats
    });

  } catch (error) {
    console.error('Error en getOverallStats:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener estadísticas generales'
    });
  }
}

async function getStreak(req, res) {
  try {
    const userId = req.session.userId;
    const streak = await PomodoroSession.calculateStreak(userId);

    res.json({
      success: true,
      streak
    });

  } catch (error) {
    console.error('Error en getStreak:', error);
    res.status(500).json({
      success: false,
      error: 'Error al calcular racha'
    });
  }
}

module.exports = {
  getSessions,
  getTodaySessions,
  createSession,
  getDailyStats,
  getHistory,
  getOverallStats,
  getStreak
};