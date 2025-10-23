/**
 * STUDYFLOW BACKEND - TASK CONTROLLER
 * controllers/taskController.js
 */

const Task = require('../models/Task');

async function getTasks(req, res) {
  try {
    const { filter } = req.query;
    const userId = req.session.userId;

    let tasks;
    if (filter && filter !== 'all') {
      tasks = await Task.findByFilter(userId, filter);
    } else {
      tasks = await Task.findByUserId(userId);
    }

    res.json({
      success: true,
      tasks
    });

  } catch (error) {
    console.error('Error en getTasks:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener tareas'
    });
  }
}

async function getTaskById(req, res) {
  try {
    const { id } = req.params;
    const userId = req.session.userId;

    const task = await Task.findById(id, userId);

    if (!task) {
      return res.status(404).json({
        success: false,
        error: 'Tarea no encontrada'
      });
    }

    res.json({
      success: true,
      task
    });

  } catch (error) {
    console.error('Error en getTaskById:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener tarea'
    });
  }
}

async function createTask(req, res) {
  try {
    const userId = req.session.userId;
    const { title, description, course_id, priority, due_date } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        error: 'El título es requerido'
      });
    }

    const taskId = await Task.create(userId, {
      title,
      description,
      course_id,
      priority,
      due_date
    });

    const task = await Task.findById(taskId, userId);

    res.status(201).json({
      success: true,
      message: 'Tarea creada',
      task
    });

  } catch (error) {
    console.error('Error en createTask:', error);
    res.status(500).json({
      success: false,
      error: 'Error al crear tarea'
    });
  }
}

async function updateTask(req, res) {
  try {
    const { id } = req.params;
    const userId = req.session.userId;
    const updates = req.body;

    const task = await Task.findById(id, userId);
    if (!task) {
      return res.status(404).json({
        success: false,
        error: 'Tarea no encontrada'
      });
    }

    await Task.update(id, userId, updates);
    const updatedTask = await Task.findById(id, userId);

    res.json({
      success: true,
      message: 'Tarea actualizada',
      task: updatedTask
    });

  } catch (error) {
    console.error('Error en updateTask:', error);
    res.status(500).json({
      success: false,
      error: 'Error al actualizar tarea'
    });
  }
}

async function deleteTask(req, res) {
  try {
    const { id } = req.params;
    const userId = req.session.userId;

    const deleted = await Task.delete(id, userId);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: 'Tarea no encontrada'
      });
    }

    res.json({
      success: true,
      message: 'Tarea eliminada'
    });

  } catch (error) {
    console.error('Error en deleteTask:', error);
    res.status(500).json({
      success: false,
      error: 'Error al eliminar tarea'
    });
  }
}

async function toggleTask(req, res) {
  try {
    const { id } = req.params;
    const userId = req.session.userId;

    const result = await Task.toggle(id, userId);

    if (!result) {
      return res.status(404).json({
        success: false,
        error: 'Tarea no encontrada'
      });
    }

    const task = await Task.findById(id, userId);

    res.json({
      success: true,
      message: task.completed ? 'Tarea completada' : 'Tarea marcada como pendiente',
      task
    });

  } catch (error) {
    console.error('Error en toggleTask:', error);
    res.status(500).json({
      success: false,
      error: 'Error al cambiar estado de tarea'
    });
  }
}

async function getTaskStats(req, res) {
  try {
    const userId = req.session.userId;
    const stats = await Task.getStats(userId);

    res.json({
      success: true,
      stats
    });

  } catch (error) {
    console.error('Error en getTaskStats:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener estadísticas'
    });
  }
}

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  toggleTask,
  getTaskStats
};