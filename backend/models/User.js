/**
 * STUDYFLOW BACKEND - USER MODEL
 * models/User.js
 */

const { query } = require('../config/database');
const { hashPassword } = require('../utils/password');

class User {
  /**
   * Crear un nuevo usuario
   */
  static async create(userData) {
    const { username, email, password, full_name, university, semester } = userData;
    
    const passwordHash = await hashPassword(password);
    
    const sql = `
      INSERT INTO users (username, email, password_hash, full_name, university, semester)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    
    const result = await query(sql, [
      username,
      email,
      passwordHash,
      full_name,
      university || null,
      semester || 1
    ]);
    
    return result.insertId;
  }

  /**
   * Buscar usuario por ID
   */
  static async findById(id) {
    const sql = 'SELECT id, username, email, full_name, university, semester, avatar, created_at, last_login FROM users WHERE id = ?';
    const results = await query(sql, [id]);
    return results[0] || null;
  }

  /**
   * Buscar usuario por username
   */
  static async findByUsername(username) {
    const sql = 'SELECT * FROM users WHERE username = ?';
    const results = await query(sql, [username]);
    return results[0] || null;
  }

  /**
   * Buscar usuario por email
   */
  static async findByEmail(email) {
    const sql = 'SELECT * FROM users WHERE email = ?';
    const results = await query(sql, [email]);
    return results[0] || null;
  }

  /**
   * Actualizar último login
   */
  static async updateLastLogin(userId) {
    const sql = 'UPDATE users SET last_login = NOW() WHERE id = ?';
    await query(sql, [userId]);
  }

  /**
   * Actualizar información del usuario
   */
  static async update(userId, updates) {
    const allowedFields = ['full_name', 'university', 'semester', 'avatar'];
    const fields = [];
    const values = [];

    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key)) {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    }

    if (fields.length === 0) return false;

    values.push(userId);
    const sql = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
    
    await query(sql, values);
    return true;
  }
}

module.exports = User;