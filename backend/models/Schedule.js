/**
 * STUDYFLOW BACKEND - SCHEDULE MODEL
 * models/Schedule.js
 */

const { query } = require('../config/database');

class Schedule {
  /**
   * Crear una nueva entrada en el horario
   */
  static async create(userId, scheduleData) {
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
    } = scheduleData;

    const sql = `
      INSERT INTO schedule (
        user_id, course_id, title, type, day_of_week,
        start_time, end_time, location, notes, color
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const result = await query(sql, [
      userId,
      course_id || null,
      title,
      type || 'class',
      day_of_week,
      start_time,
      end_time,
      location || null,
      notes || null,
      color || null
    ]);

    return result.insertId;
  }

  /**
   * Obtener todo el horario de un usuario
   */
  static async findByUserId(userId) {
    const sql = `
      SELECT 
        s.*,
        c.name as course_name,
        c.color as course_color
      FROM schedule s
      LEFT JOIN courses c ON s.course_id = c.id
      WHERE s.user_id = ?
      ORDER BY s.day_of_week, s.start_time
    `;

    return await query(sql, [userId]);
  }

  /**
   * Obtener horario por día de la semana
   */
  static async findByDay(userId, dayOfWeek) {
    const sql = `
      SELECT 
        s.*,
        c.name as course_name,
        c.color as course_color
      FROM schedule s
      LEFT JOIN courses c ON s.course_id = c.id
      WHERE s.user_id = ? AND s.day_of_week = ?
      ORDER BY s.start_time
    `;

    return await query(sql, [userId, dayOfWeek]);
  }

  /**
   * Obtener una entrada por ID
   */
  static async findById(scheduleId, userId) {
    const sql = `
      SELECT * FROM schedule
      WHERE id = ? AND user_id = ?
    `;

    const results = await query(sql, [scheduleId, userId]);
    return results[0] || null;
  }

  /**
   * Actualizar una entrada del horario
   */
  static async update(scheduleId, userId, updates) {
    const allowedFields = [
      'course_id', 'title', 'type', 'day_of_week',
      'start_time', 'end_time', 'location', 'notes', 'color'
    ];
    
    const fields = [];
    const values = [];

    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key)) {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    }

    if (fields.length === 0) return false;

    values.push(scheduleId, userId);
    const sql = `
      UPDATE schedule 
      SET ${fields.join(', ')}
      WHERE id = ? AND user_id = ?
    `;

    await query(sql, values);
    return true;
  }

  /**
   * Eliminar una entrada del horario
   */
  static async delete(scheduleId, userId) {
    const sql = 'DELETE FROM schedule WHERE id = ? AND user_id = ?';
    const result = await query(sql, [scheduleId, userId]);
    return result.affectedRows > 0;
  }

  /**
   * Obtener horario de la semana actual
   */
  static async getWeekSchedule(userId) {
    const sql = `
      SELECT 
        s.*,
        c.name as course_name,
        c.color as course_color
      FROM schedule s
      LEFT JOIN courses c ON s.course_id = c.id
      WHERE s.user_id = ?
      ORDER BY s.day_of_week, s.start_time
    `;

    return await query(sql, [userId]);
  }
}

module.exports = Schedule;