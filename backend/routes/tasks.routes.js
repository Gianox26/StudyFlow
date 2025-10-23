/**
 * STUDYFLOW BACKEND - TASK ROUTES
 * routes/tasks.routes.js
 */

const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const { requireAuth } = require('../middleware/auth.middleware');

// Todas las rutas requieren autenticación
router.use(requireAuth);

// GET /api/tasks - Obtener todas las tareas (con filtro opcional)
router.get('/', taskController.getTasks);

// GET /api/tasks/stats - Estadísticas de tareas
router.get('/stats', taskController.getTaskStats);

// GET /api/tasks/:id - Obtener una tarea por ID
router.get('/:id', taskController.getTaskById);

// POST /api/tasks - Crear nueva tarea
router.post('/', taskController.createTask);

// PUT /api/tasks/:id - Actualizar tarea
router.put('/:id', taskController.updateTask);

// PATCH /api/tasks/:id/toggle - Marcar/desmarcar como completada
router.patch('/:id/toggle', taskController.toggleTask);

// DELETE /api/tasks/:id - Eliminar tarea
router.delete('/:id', taskController.deleteTask);

module.exports = router;