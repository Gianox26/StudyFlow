/**
 * STUDYFLOW BACKEND - POMODORO ROUTES
 * routes/pomodoro.routes.js
 */

const express = require('express');
const router = express.Router();
const pomodoroController = require('../controllers/pomodoroController');
const { requireAuth } = require('../middleware/auth.middleware');

// Todas las rutas requieren autenticación
router.use(requireAuth);

// GET /api/pomodoro - Obtener sesiones
router.get('/', pomodoroController.getSessions);

// GET /api/pomodoro/today - Obtener sesiones de hoy
router.get('/today', pomodoroController.getTodaySessions);

// GET /api/pomodoro/stats - Estadísticas generales
router.get('/stats', pomodoroController.getOverallStats);

// GET /api/pomodoro/daily - Estadísticas diarias
router.get('/daily', pomodoroController.getDailyStats);

// GET /api/pomodoro/history - Historial de días
router.get('/history', pomodoroController.getHistory);

// GET /api/pomodoro/streak - Racha de días consecutivos
router.get('/streak', pomodoroController.getStreak);

// POST /api/pomodoro - Registrar nueva sesión
router.post('/', pomodoroController.createSession);

module.exports = router;
