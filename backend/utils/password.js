/**
 * STUDYFLOW BACKEND - PASSWORD UTILITIES
 * utils/password.js
 * 
 * Funciones para encriptar y verificar contraseñas
 */

const bcrypt = require('bcryptjs');

/**
 * Encripta una contraseña
 * @param {string} password - Contraseña en texto plano
 * @returns {Promise<string>} - Hash de la contraseña
 */
async function hashPassword(password) {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
}

/**
 * Compara una contraseña con su hash
 * @param {string} password - Contraseña en texto plano
 * @param {string} hash - Hash almacenado
 * @returns {Promise<boolean>}
 */
async function comparePassword(password, hash) {
  return await bcrypt.compare(password, hash);
}

/**
 * Valida formato de contraseña
 * @param {string} password
 * @returns {Object} { valid: boolean, error: string }
 */
function validatePassword(password) {
  if (!password || password.length < 6) {
    return {
      valid: false,
      error: 'La contraseña debe tener al menos 6 caracteres'
    };
  }

  if (password.length > 100) {
    return {
      valid: false,
      error: 'La contraseña es demasiado larga'
    };
  }

  return { valid: true, error: null };
}

module.exports = {
  hashPassword,
  comparePassword,
  validatePassword
};