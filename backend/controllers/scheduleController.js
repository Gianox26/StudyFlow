/**
 * STUDYFLOW BACKEND - SCHEDULE CONTROLLER
 * controllers/scheduleController.js
 */

const Schedule = require('../models/Schedule');

async function getSchedule(req, res) {
  try {
    const userId = req.session.userId;
    const { day } = req.query;

    let schedule;
    if (day !== undefined) {
      schedule = await Schedule.findByDay(userId, parseInt(day));
    } else {
      schedule = await Schedule.findByUserId(userId);
    }

    res.json({
      success: true,
      schedule
    });

  } catch (error) {
    console.error('Error en getSchedule:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener horario'
    });
  }
}

async function getScheduleById(req, res) {
  try {
    const { id } = req.params;
    const userId = req.session.userId;

    const scheduleItem = await Schedule.findById(id, userId);

    if (!scheduleItem) {
      return res.status(404).json({
        success: false,
        error: 'Entrada de horario no encontrada'
      });
    }

    res.json({
      success: true,
      schedule: scheduleItem
    });

  } catch (error) {
    console.error('Error en getScheduleById:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener entrada de horario'
    });
  }
}

async function createSchedule(req, res) {
  try {
    const userId = req.session.userId;
    const {
      course_id,
      title,
      type,
      day_of_week,
      start_time,
      end_time,
      location,
      notes,
      color
    } = req.body;

    if (!title || day_of_week === undefined || !start_time || !end_time) {
      return res.status(400).json({
        success: false,
        error: 'Campos requeridos: title, day_of_week, start_time, end_time'
      });
    }

    const scheduleId = await Schedule.create(userId, {
      course_id,
      title,
      type,
      day_of_week,
      start_time,
      end_time,
      location,
      notes,
      color
    });

    const scheduleItem = await Schedule.findById(scheduleId, userId);

    res.status(201).json({
      success: true,
      message: 'Entrada de horario creada',
      schedule: scheduleItem
    });

  } catch (error) {
    console.error('Error en createSchedule:', error);
    res.status(500).json({
      success: false,
      error: 'Error al crear entrada de horario'
    });
  }
}

async function updateSchedule(req, res) {
  try {
    const { id } = req.params;
    const userId = req.session.userId;
    const updates = req.body;

    const scheduleItem = await Schedule.findById(id, userId);
    if (!scheduleItem) {
      return res.status(404).json({
        success: false,
        error: 'Entrada de horario no encontrada'
      });
    }

    await Schedule.update(id, userId, updates);
    const updatedSchedule = await Schedule.findById(id, userId);

    res.json({
      success: true,
      message: 'Entrada de horario actualizada',
      schedule: updatedSchedule
    });

  } catch (error) {
    console.error('Error en updateSchedule:', error);
    res.status(500).json({
      success: false,
      error: 'Error al actualizar entrada de horario'
    });
  }
}

async function deleteSchedule(req, res) {
  try {
    const { id } = req.params;
    const userId = req.session.userId;

    const deleted = await Schedule.delete(id, userId);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: 'Entrada de horario no encontrada'
      });
    }

    res.json({
      success: true,
      message: 'Entrada de horario eliminada'
    });

  } catch (error) {
    console.error('Error en deleteSchedule:', error);
    res.status(500).json({
      success: false,
      error: 'Error al eliminar entrada de horario'
    });
  }
}

async function getWeekSchedule(req, res) {
  try {
    const userId = req.session.userId;
    const schedule = await Schedule.getWeekSchedule(userId);

    // Organizar por día
    const weekSchedule = {
      0: [], // Domingo
      1: [], // Lunes
      2: [], // Martes
      3: [], // Miércoles
      4: [], // Jueves
      5: [], // Viernes
      6: []  // Sábado
    };

    schedule.forEach(item => {
      weekSchedule[item.day_of_week].push(item);
    });

    res.json({
      success: true,
      schedule: weekSchedule
    });

  } catch (error) {
    console.error('Error en getWeekSchedule:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener horario semanal'
    });
  }
}

module.exports = {
  getSchedule,
  getScheduleById,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  getWeekSchedule
};