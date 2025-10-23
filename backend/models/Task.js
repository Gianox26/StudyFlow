/**
 * STUDYFLOW BACKEND - TASK MODEL
 * models/Task.js
 */

const { query } = require('../config/database');

class Task {
  /**
   * Crear una nueva tarea
   */
  static async create(userId, taskData) {
    const {
      title,
      description,
      course_id,
      priority,
      due_date
    } = taskData;

    const sql = `
      INSERT INTO tasks (user_id, title, description, course_id, priority, due_date)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    const result = await query(sql, [
      userId,
      title,
      description || null,
      course_id || null,
      priority || 'medium',
      due_date || null
    ]);

    return result.insertId;
  }

  /**
   * Obtener todas las tareas de un usuario
   */
  static async findByUserId(userId) {
    const sql = `
      SELECT 
        t.*,
        c.name as course_name,
        c.color as course_color
      FROM tasks t
      LEFT JOIN courses c ON t.course_id = c.id
      WHERE t.user_id = ?
      ORDER BY t.created_at DESC
    `;

    return await query(sql, [userId]);
  }

  /**
   * Obtener una tarea por ID
   */
  static async findById(taskId, userId) {
    const sql = `
      SELECT 
        t.*,
        c.name as course_name
      FROM tasks t
      LEFT JOIN courses c ON t.course_id = c.id
      WHERE t.id = ? AND t.user_id = ?
    `;

    const results = await query(sql, [taskId, userId]);
    return results[0] || null;
  }

  /**
   * Actualizar una tarea
   */
  static async update(taskId, userId, updates) {
    const allowedFields = ['title', 'description', 'course_id', 'priority', 'due_date', 'status', 'completed'];
    const fields = [];
    const values = [];

    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key)) {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    }

    if (fields.length === 0) return false;

    // Si se completa, actualizar completed_at
    if (updates.completed === true) {
      fields.push('completed_at = NOW()');
    } else if (updates.completed === false) {
      fields.push('completed_at = NULL');
    }

    values.push(taskId, userId);
    const sql = `
      UPDATE tasks 
      SET ${fields.join(', ')}
      WHERE id = ? AND user_id = ?
    `;

    await query(sql, values);
    return true;
  }

  /**
   * Eliminar una tarea
   */
  static async delete(taskId, userId) {
    const sql = 'DELETE FROM tasks WHERE id = ? AND user_id = ?';
    const result = await query(sql, [taskId, userId]);
    return result.affectedRows > 0;
  }

  /**
   * Marcar/desmarcar tarea como completada
   */
  static async toggle(taskId, userId) {
    const task = await this.findById(taskId, userId);
    if (!task) return null;

    const newStatus = !task.completed;
    await this.update(taskId, userId, { completed: newStatus });
    
    return { completed: newStatus };
  }

  /**
   * Obtener tareas por filtro
   */
  static async findByFilter(userId, filter) {
    let sql = `
      SELECT 
        t.*,
        c.name as course_name,
        c.color as course_color
      FROM tasks t
      LEFT JOIN courses c ON t.course_id = c.id
      WHERE t.user_id = ?
    `;

    if (filter === 'active') {
      sql += ' AND t.completed = FALSE';
    } else if (filter === 'completed') {
      sql += ' AND t.completed = TRUE';
    }

    sql += ' ORDER BY t.created_at DESC';

    return await query(sql, [userId]);
  }

/**
 * Obtener estadísticas de tareas
 */
static async getStats(userId) {
  const sql = `
    SELECT 
      COUNT(*) AS total,
      SUM(CASE WHEN completed = 1 THEN 1 ELSE 0 END) AS completed,
      SUM(CASE WHEN completed = 0 THEN 1 ELSE 0 END) AS active,
      SUM(CASE WHEN completed = 0 AND priority = 'high' THEN 1 ELSE 0 END) AS \`high_priority\`
    FROM tasks
    WHERE user_id = ?
  `;

  const results = await query(sql, [userId]);
  return results[0];
  }
}

module.exports = Task;