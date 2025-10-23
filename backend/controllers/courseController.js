/**
 * STUDYFLOW BACKEND - COURSE CONTROLLER
 * controllers/courseController.js
 */

const Course = require('../models/Course');

async function getCourses(req, res) {
  try {
    const userId = req.session.userId;
    const courses = await Course.findByUserId(userId);

    res.json({
      success: true,
      courses
    });

  } catch (error) {
    console.error('Error en getCourses:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener cursos'
    });
  }
}

async function getCourseById(req, res) {
  try {
    const { id } = req.params;
    const userId = req.session.userId;

    const course = await Course.findById(id, userId);

    if (!course) {
      return res.status(404).json({
        success: false,
        error: 'Curso no encontrado'
      });
    }

    const stats = await Course.getStats(id, userId);

    res.json({
      success: true,
      course: {
        ...course,
        stats
      }
    });

  } catch (error) {
    console.error('Error en getCourseById:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener curso'
    });
  }
}

async function createCourse(req, res) {
  try {
    const userId = req.session.userId;
    const { name, code, color, description, credits, professor, schedule, semester } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        error: 'El nombre es requerido'
      });
    }

    const courseId = await Course.create(userId, {
      name,
      code,
      color,
      description,
      credits,
      professor,
      schedule,
      semester
    });

    const course = await Course.findById(courseId, userId);

    res.status(201).json({
      success: true,
      message: 'Curso creado',
      course
    });

  } catch (error) {
    console.error('Error en createCourse:', error);
    res.status(500).json({
      success: false,
      error: 'Error al crear curso'
    });
  }
}

async function updateCourse(req, res) {
  try {
    const { id } = req.params;
    const userId = req.session.userId;
    const updates = req.body;

    const course = await Course.findById(id, userId);
    if (!course) {
      return res.status(404).json({
        success: false,
        error: 'Curso no encontrado'
      });
    }

    await Course.update(id, userId, updates);
    const updatedCourse = await Course.findById(id, userId);

    res.json({
      success: true,
      message: 'Curso actualizado',
      course: updatedCourse
    });

  } catch (error) {
    console.error('Error en updateCourse:', error);
    res.status(500).json({
      success: false,
      error: 'Error al actualizar curso'
    });
  }
}

async function deleteCourse(req, res) {
  try {
    const { id } = req.params;
    const userId = req.session.userId;

    const deleted = await Course.delete(id, userId);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: 'Curso no encontrado'
      });
    }

    res.json({
      success: true,
      message: 'Curso eliminado'
    });

  } catch (error) {
    console.error('Error en deleteCourse:', error);
    res.status(500).json({
      success: false,
      error: 'Error al eliminar curso'
    });
  }
}

module.exports = {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse
};