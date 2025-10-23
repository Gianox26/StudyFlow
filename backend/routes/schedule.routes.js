/**
 * STUDYFLOW BACKEND - SCHEDULE ROUTES
 * routes/schedule.routes.js
 */

const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/scheduleController');
const { requireAuth } = require('../middleware/auth.middleware');

// Todas las rutas requieren autenticación
router.use(requireAuth);

// GET /api/schedule - Obtener todo el horario (o filtrado por día)
router.get('/', scheduleController.getSchedule);

// GET /api/schedule/week - Obtener horario semanal organizado
router.get('/week', scheduleController.getWeekSchedule);

// GET /api/schedule/:id - Obtener una entrada de horario por ID
router.get('/:id', scheduleController.getScheduleById);

// POST /api/schedule - Crear nueva entrada de horario
router.post('/', scheduleController.createSchedule);

// PUT /api/schedule/:id - Actualizar entrada de horario
router.put('/:id', scheduleController.updateSchedule);

// DELETE /api/schedule/:id - Eliminar entrada de horario
router.delete('/:id', scheduleController.deleteSchedule);

module.exports = router;