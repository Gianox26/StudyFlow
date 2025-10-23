/**
 * STUDYFLOW BACKEND - STATS CONTROLLER
 * controllers/statsController.js
 */

const Task = require('../models/Task');
const Course = require('../models/Course');
const PomodoroSession = require('../models/PomodoroSession');
const { query } = require('../config/database');

async function getDashboardStats(req, res) {
  try {
    const userId = req.session.userId;

    // Estadísticas de tareas
    const taskStats = await Task.getStats(userId);

    // Estadísticas de pomodoro
    const pomodoroStats = await PomodoroSession.getDailyStats(userId);
    const overallPomodoro = await PomodoroSession.getOverallStats(userId);
    const streak = await PomodoroSession.calculateStreak(userId);

    // ✨ NUEVO: Datos históricos para gráficos
    const weeklyPomodoroData = await getWeeklyPomodoroData(userId);
    const weeklyTaskData = await getWeeklyTaskData(userId);
    const coursesTimeData = await getCoursesTimeData(userId);

    // Total de cursos
    const courses = await Course.findByUserId(userId);

    res.json({
      success: true,
      stats: {
        tasks: {
          total: taskStats.total || 0,
          completed: taskStats.completed || 0,
          active: taskStats.active || 0,
          high_priority: taskStats.high_priority || 0,
          // ✨ NUEVO: Datos para gráfico semanal
          weekly_completed: weeklyTaskData.weekly_completed || []
        },
        pomodoro: {
          today: pomodoroStats.work_sessions || 0,
          today_minutes: pomodoroStats.total_minutes || 0,
          total: overallPomodoro.total_pomodoros || 0,
          total_hours: Math.floor((overallPomodoro.total_minutes || 0) / 60),
          // ✨ NUEVO: Datos para gráfico semanal
          weekly: weeklyPomodoroData.work_sessions || []
        },
        streak: streak || 0,
        courses: courses.length,
        // ✨ NUEVO: Datos para gráfico de cursos
        courses_time: coursesTimeData
      }
    });

  } catch (error) {
    console.error('Error en getDashboardStats:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener estadísticas'
    });
  }
}

// ✨ NUEVA FUNCIÓN: Obtener datos de pomodoros de los últimos 7 días
async function getWeeklyPomodoroData(userId) {
  const sql = `
    SELECT 
      DATE(started_at) as date,
      SUM(CASE WHEN type = 'work' THEN 1 ELSE 0 END) as work_sessions
    FROM pomodoro_sessions
    WHERE user_id = ? 
      AND started_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
      AND completed = TRUE
    GROUP BY DATE(started_at)
    ORDER BY date ASC
  `;

  const results = await query(sql, [userId]);
  
  // Crear array de 7 días con datos
  const last7Days = getLast7Days();
  const workSessions = last7Days.map(date => {
    const dayData = results.find(r => r.date.toISOString().split('T')[0] === date);
    return dayData ? dayData.work_sessions : 0;
  });

  return {
    work_sessions: workSessions
  };
}

// ✨ NUEVA FUNCIÓN: Obtener datos de tareas completadas por día (últimos 7 días)
async function getWeeklyTaskData(userId) {
  const sql = `
    SELECT 
      DATE(completed_at) as date,
      COUNT(*) as completed_count
    FROM tasks
    WHERE user_id = ? 
      AND completed = TRUE
      AND completed_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
    GROUP BY DATE(completed_at)
    ORDER BY date ASC
  `;

  const results = await query(sql, [userId]);
  
  // Crear array de 7 días con datos
  const last7Days = getLast7Days();
  const weeklyCompleted = last7Days.map(date => {
    const dayData = results.find(r => r.date && r.date.toISOString().split('T')[0] === date);
    return dayData ? dayData.completed_count : 0;
  });

  return {
    weekly_completed: weeklyCompleted
  };
}

// ✨ NUEVA FUNCIÓN: Obtener tiempo de estudio por curso
async function getCoursesTimeData(userId) {
  const sql = `
    SELECT 
      c.name as course_name,
      c.color as course_color,
      COUNT(ps.id) as pomodoro_count,
      SUM(ps.duration) / 60 as total_minutes
    FROM courses c
    LEFT JOIN pomodoro_sessions ps ON c.id = ps.course_id AND ps.user_id = ? AND ps.completed = TRUE
    WHERE c.user_id = ?
    GROUP BY c.id, c.name, c.color
    ORDER BY total_minutes DESC
  `;

  const results = await query(sql, [userId, userId]);
  
  return results.map(row => ({
    name: row.course_name,
    color: row.course_color,
    pomodoros: row.pomodoro_count || 0,
    minutes: row.total_minutes || 0
  }));
}

// ✨ NUEVA FUNCIÓN: Obtener las últimas 7 fechas
function getLast7Days() {
  const dates = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    dates.push(date.toISOString().split('T')[0]);
  }
  return dates;
}

async function exportData(req, res) {
  try {
    const userId = req.session.userId;

    // Obtener todos los datos del usuario
    const tasks = await Task.findByUserId(userId);
    const courses = await Course.findByUserId(userId);
    const sessions = await PomodoroSession.findByUserId(userId, 1000);
    
    const settingsSql = 'SELECT * FROM user_settings WHERE user_id = ?';
    const settings = await query(settingsSql, [userId]);

    const scheduleSql = 'SELECT * FROM schedule WHERE user_id = ?';
    const schedule = await query(scheduleSql, [userId]);

    const exportData = {
      exportDate: new Date().toISOString(),
      version: '1.0',
      data: {
        tasks,
        courses,
        pomodoro_sessions: sessions,
        settings: settings[0] || {},
        schedule
      }
    };

    res.json({
      success: true,
      data: exportData
    });

  } catch (error) {
    console.error('Error en exportData:', error);
    res.status(500).json({
      success: false,
      error: 'Error al exportar datos'
    });
  }
}

async function getSettings(req, res) {
  try {
    const userId = req.session.userId;
    
    const sql = 'SELECT * FROM user_settings WHERE user_id = ?';
    const results = await query(sql, [userId]);

    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Configuración no encontrada'
      });
    }

    res.json({
      success: true,
      settings: results[0]
    });

  } catch (error) {
    console.error('Error en getSettings:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener configuración'
    });
  }
}

async function updateSettings(req, res) {
  try {
    const userId = req.session.userId;
    const updates = req.body;

    const allowedFields = [
      'pomodoro_work',
      'pomodoro_short_break',
      'pomodoro_long_break',
      'cycles_before_long_break',
      'auto_start_breaks',
      'auto_start_pomodoros',
      'sound_enabled',
      'notifications_enabled',
      'theme',
      'language'
    ];

    const fields = [];
    const values = [];

    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key)) {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    }

    if (fields.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No hay campos válidos para actualizar'
      });
    }

    values.push(userId);
    const sql = `UPDATE user_settings SET ${fields.join(', ')} WHERE user_id = ?`;
    await query(sql, values);

    const settingsSql = 'SELECT * FROM user_settings WHERE user_id = ?';
    const results = await query(settingsSql, [userId]);

    res.json({
      success: true,
      message: 'Configuración actualizada',
      settings: results[0]
    });

  } catch (error) {
    console.error('Error en updateSettings:', error);
    res.status(500).json({
      success: false,
      error: 'Error al actualizar configuración'
    });
  }
}

module.exports = {
  getDashboardStats,
  exportData,
  getSettings,
  updateSettings
};