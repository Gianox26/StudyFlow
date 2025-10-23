/**
 * STUDYFLOW BACKEND - COURSE MODEL
 * models/Course.js
 */

const { query } = require('../config/database');

class Course {
  /**
   * Crear un nuevo curso
   */
  static async create(userId, courseData) {
    const {
      name,
      code,
      color,
      description,
      credits,
      professor,
      schedule,
      semester
    } = courseData;

    const sql = `
      INSERT INTO courses (
        user_id, name, code, color, description, 
        credits, professor, schedule, semester
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const result = await query(sql, [
      userId,
      name,
      code || null,
      color || '#6366f1',
      description || null,
      credits || 3,
      professor || null,
      schedule || null,
      semester || 1
    ]);

    return result.insertId;
  }

  /**
   * Obtener todos los cursos de un usuario
   */
  static async findByUserId(userId) {
    const sql = `
      SELECT 
        c.*,
        COUNT(DISTINCT t.id) as total_tasks,
        COUNT(DISTINCT CASE WHEN t.completed = TRUE THEN t.id END) as completed_tasks
      FROM courses c
      LEFT JOIN tasks t ON c.id = t.course_id
      WHERE c.user_id = ?
      GROUP BY c.id
      ORDER BY c.created_at DESC
    `;

    return await query(sql, [userId]);
  }

  /**
   * Obtener un curso por ID
   */
  static async findById(courseId, userId) {
    const sql = `
      SELECT * FROM courses
      WHERE id = ? AND user_id = ?
    `;

    const results = await query(sql, [courseId, userId]);
    return results[0] || null;
  }

  /**
   * Actualizar un curso
   */
  static async update(courseId, userId, updates) {
    const allowedFields = [
      'name', 'code', 'color', 'description', 
      'credits', 'professor', 'schedule', 'semester'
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

    values.push(courseId, userId);
    const sql = `
      UPDATE courses 
      SET ${fields.join(', ')}
      WHERE id = ? AND user_id = ?
    `;

    await query(sql, values);
    return true;
  }

  /**
   * Eliminar un curso
   */
  static async delete(courseId, userId) {
    const sql = 'DELETE FROM courses WHERE id = ? AND user_id = ?';
    const result = await query(sql, [courseId, userId]);
    return result.affectedRows > 0;
  }

  /**
   * Obtener estadísticas de un curso
   */
  static async getStats(courseId, userId) {
    const sql = `
      SELECT 
        COUNT(ps.id) as total_pomodoros,
        SUM(ps.duration) / 60 as total_minutes
      FROM pomodoro_sessions ps
      WHERE ps.course_id = ? AND ps.user_id = ? AND ps.completed = TRUE
    `;

    const results = await query(sql, [courseId, userId]);
    return results[0];
  }
}

module.exports = Course;