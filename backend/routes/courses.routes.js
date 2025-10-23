/**
 * STUDYFLOW BACKEND - COURSE ROUTES
 * routes/courses.routes.js
 */

const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const { requireAuth } = require('../middleware/auth.middleware');

// Todas las rutas requieren autenticación
router.use(requireAuth);

// GET /api/courses - Obtener todos los cursos
router.get('/', courseController.getCourses);

// GET /api/courses/:id - Obtener un curso por ID
router.get('/:id', courseController.getCourseById);

// POST /api/courses - Crear nuevo curso
router.post('/', courseController.createCourse);

// PUT /api/courses/:id - Actualizar curso
router.put('/:id', courseController.updateCourse);

// DELETE /api/courses/:id - Eliminar curso
router.delete('/:id', courseController.deleteCourse);

module.exports = router;