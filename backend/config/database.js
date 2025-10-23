/**
 * STUDYFLOW BACKEND - DATABASE CONFIGURATION
 * config/database.js
 * 
 * Configuración y conexión a MySQL usando mysql2
 */

const mysql = require('mysql2');
require('dotenv').config();

// Crear pool de conexiones
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'studyflow_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

// Promisify para usar async/await
const promisePool = pool.promise();

/**
 * Verifica la conexión a la base de datos
 */
async function testConnection() {
  try {
    const [rows] = await promisePool.query('SELECT 1 + 1 AS result');
    console.log('✅ Conexión a MySQL exitosa');
    return true;
  } catch (error) {
    console.error('❌ Error al conectar a MySQL:', error.message);
    return false;
  }
}

/**
 * Cierra el pool de conexiones
 */
async function closeConnection() {
  try {
    await pool.end();
    console.log('📴 Pool de conexiones cerrado');
  } catch (error) {
    console.error('Error al cerrar conexiones:', error);
  }
}

/**
 * Ejecuta una query con manejo de errores
 * @param {string} sql - Query SQL
 * @param {Array} params - Parámetros de la query
 * @returns {Promise}
 */
async function query(sql, params = []) {
  try {
    const [results] = await promisePool.query(sql, params);
    return results;
  } catch (error) {
    console.error('Error en query:', error);
    throw error;
  }
}

/**
 * Ejecuta una transacción
 * @param {Function} callback - Función con las queries
 */
async function transaction(callback) {
  const connection = await promisePool.getConnection();
  
  try {
    await connection.beginTransaction();
    
    const result = await callback(connection);
    
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

module.exports = {
  pool,
  promisePool,
  query,
  transaction,
  testConnection,
  closeConnection
};