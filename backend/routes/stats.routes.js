/**
 * STUDYFLOW BACKEND - STATS ROUTES
 * routes/stats.routes.js
 */

const express = require('express');
const router = express.Router();
const statsController = require('../controllers/statsController');
const { requireAuth } = require('../middleware/auth.middleware');

// Todas las rutas requieren autenticación
router.use(requireAuth);

// GET /api/stats/dashboard - Estadísticas del dashboard
router.get('/dashboard', statsController.getDashboardStats);

// GET /api/stats/export - Exportar todos los datos
router.get('/export', statsController.exportData);

// GET /api/stats/settings - Obtener configuración
router.get('/settings', statsController.getSettings);

// PUT /api/stats/settings - Actualizar configuración
router.put('/settings', statsController.updateSettings);

module.exports = router;