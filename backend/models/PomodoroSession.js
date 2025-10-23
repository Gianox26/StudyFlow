/**
 * STUDYFLOW BACKEND - POMODORO SESSION MODEL
 * models/PomodoroSession.js
 */

const { query } = require('../config/database');

class PomodoroSession {
  /**
   * Crear una nueva sesión pomodoro
   */
  static async create(userId, sessionData) {
    const {
      task_id,
      course_id,
      type,
      duration,
      completed
    } = sessionData;

    const sql = `
      INSERT INTO pomodoro_sessions (
        user_id, task_id, course_id, type, duration, completed, completed_at
      )
      VALUES (?, ?, ?, ?, ?, ?, NOW())
    `;

    const result = await query(sql, [
      userId,
      task_id || null,
      course_id || null,
      type || 'work',
      duration,
      completed !== false
    ]);

    return result.insertId;
  }

  /**
   * Obtener sesiones de un usuario
   */
  static async findByUserId(userId, limit = 100) {
    const sql = `
      SELECT 
        ps.*,
        t.title as task_title,
        c.name as course_name
      FROM pomodoro_sessions ps
      LEFT JOIN tasks t ON ps.task_id = t.id
      LEFT JOIN courses c ON ps.course_id = c.id
      WHERE ps.user_id = ?
      ORDER BY ps.started_at DESC
      LIMIT ?
    `;

    return await query(sql, [userId, limit]);
  }

  /**
   * Obtener sesiones del día actual
   */
  static async getTodaySessions(userId) {
    const sql = `
      SELECT * FROM pomodoro_sessions
      WHERE user_id = ? 
        AND DATE(started_at) = CURDATE()
      ORDER BY started_at DESC
    `;

    return await query(sql, [userId]);
  }

  /**
   * Obtener estadísticas diarias
   */
  static async getDailyStats(userId, date = null) {
    const dateCondition = date 
      ? 'DATE(started_at) = ?' 
      : 'DATE(started_at) = CURDATE()';

    const sql = `
      SELECT 
        DATE(started_at) as date,
        COUNT(*) as total_sessions,
        SUM(CASE WHEN type = 'work' THEN 1 ELSE 0 END) as work_sessions,
        SUM(duration) / 60 as total_minutes
      FROM pomodoro_sessions
      WHERE user_id = ? AND ${dateCondition} AND completed = TRUE
      GROUP BY DATE(started_at)
    `;

    const params = date ? [userId, date] : [userId];
    const results = await query(sql, params);
    return results[0] || {
      date: date || new Date().toISOString().split('T')[0],
      total_sessions: 0,
      work_sessions: 0,
      total_minutes: 0
    };
  }

  /**
   * Obtener historial de pomodoros (últimos N días)
   */
  static async getHistory(userId, days = 7) {
    const sql = `
      SELECT 
        DATE(started_at) as date,
        COUNT(*) as total_sessions,
        SUM(CASE WHEN type = 'work' THEN 1 ELSE 0 END) as work_sessions,
        SUM(duration) / 60 as total_minutes
      FROM pomodoro_sessions
      WHERE user_id = ? 
        AND started_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
        AND completed = TRUE
      GROUP BY DATE(started_at)
      ORDER BY date DESC
    `;

    return await query(sql, [userId, days]);
  }

  /**
   * Obtener estadísticas generales
   */
  static async getOverallStats(userId) {
    const sql = `
      SELECT 
        COUNT(*) as total_sessions,
        SUM(CASE WHEN type = 'work' THEN 1 ELSE 0 END) as total_pomodoros,
        SUM(duration) / 60 as total_minutes,
        SUM(duration) / 3600 as total_hours
      FROM pomodoro_sessions
      WHERE user_id = ? AND completed = TRUE
    `;

    const results = await query(sql, [userId]);
    return results[0];
  }

  /**
   * Calcular racha de días consecutivos
   */
  static async calculateStreak(userId) {
    const sql = `
      SELECT DISTINCT DATE(started_at) as date
      FROM pomodoro_sessions
      WHERE user_id = ? AND type = 'work' AND completed = TRUE
      ORDER BY date DESC
      LIMIT 365
    `;

    const results = await query(sql, [userId]);
    
    if (results.length === 0) return 0;

    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    for (let row of results) {
      const sessionDate = new Date(row.date);
      sessionDate.setHours(0, 0, 0, 0);

      const diffDays = Math.floor((currentDate - sessionDate) / (1000 * 60 * 60 * 24));

      if (diffDays === streak) {
        streak++;
        currentDate = sessionDate;
      } else if (diffDays > streak) {
        break;
      }
    }

    return streak;
  }
}

module.exports = PomodoroSession;