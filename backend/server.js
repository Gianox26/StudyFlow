/**
 * STUDYFLOW BACKEND - SERVER
 * server.js
 * 
 * Servidor principal de la aplicación
 */

const express = require('express');
const session = require('express-session');
const cors = require('cors');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const { testConnection } = require('./config/database');

// Crear aplicación Express
const app = express();
const PORT = process.env.PORT || 3000;

// ====================================
// MIDDLEWARES GLOBALES
// ====================================

// Parsear JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cookies
app.use(cookieParser());

// CORS - Permitir peticiones desde el frontend
app.use(cors({
  origin: function(origin, callback) {
    // Permitir peticiones sin origen (Postman, curl, etc)
    if (!origin) return callback(null, true);
    
    // Lista de orígenes permitidos
    const allowedOrigins = [
      'http://localhost:5500',
      'http://127.0.0.1:5500',
      'http://localhost:5501',
      'http://127.0.0.1:5501',
      'http://localhost:5502',
      'http://127.0.0.1:5502',
      'http://localhost:3000',
      'http://127.0.0.1:3000' 
    ];
    
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.warn('⚠️ Origen no permitido:', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['Set-Cookie']
}));

// Sesiones
app.use(session({
  secret: process.env.SESSION_SECRET || 'studyflow-secret-key-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: parseInt(process.env.SESSION_MAX_AGE) || 86400000 // 24 horas
  }
}));

// Logger de peticiones (desarrollo)
if (process.env.NODE_ENV !== 'production') {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
  });
}

// ====================================
// RUTAS
// ====================================

// Ruta de salud (health check)
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'StudyFlow API v1.0',
    status: 'running',
    timestamp: new Date().toISOString()
  });
});

// Importar rutas
const authRoutes = require('./routes/auth.routes');
const taskRoutes = require('./routes/tasks.routes');
const courseRoutes = require('./routes/courses.routes');
const scheduleRoutes = require('./routes/schedule.routes');
const pomodoroRoutes = require('./routes/pomodoro.routes');
const statsRoutes = require('./routes/stats.routes');
const aiRoutes = require('./routes/ai.routes');

// Registrar rutas
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/schedule', scheduleRoutes);
app.use('/api/pomodoro', pomodoroRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/ai', aiRoutes);

// ====================================
// MANEJO DE ERRORES
// ====================================

// Ruta no encontrada
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Ruta no encontrada',
    message: `La ruta ${req.method} ${req.path} no existe`
  });
});

// Error handler global
app.use((err, req, res, next) => {
  console.error('Error no manejado:', err);
  
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Error interno del servidor',
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
  });
});

// ====================================
// INICIAR SERVIDOR
// ====================================

async function startServer() {
  try {
    // Verificar conexión a la base de datos
    console.log('🔌 Conectando a MySQL...');
    const connected = await testConnection();
    
    if (!connected) {
      console.error('❌ No se pudo conectar a MySQL');
      console.error('Verifica tu archivo .env y que MySQL esté corriendo');
      process.exit(1);
    }

    // Iniciar servidor
    app.listen(PORT, () => {
      console.log('');
      console.log('╔═══════════════════════════════════════╗');
      console.log('║   🎓 STUDYFLOW API - SERVIDOR       ║');
      console.log('╚═══════════════════════════════════════╝');
      console.log('');
      console.log(`✅ Servidor corriendo en: http://localhost:${PORT}`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`📊 Base de datos: ${process.env.DB_NAME}`);
      console.log(`🔐 CORS habilitado para: ${process.env.CORS_ORIGIN}`);
      console.log('');
      console.log('Rutas disponibles:');
      console.log('  POST   /api/auth/register');
      console.log('  POST   /api/auth/login');
      console.log('  POST   /api/auth/logout');
      console.log('  GET    /api/auth/check');
      console.log('  GET    /api/tasks');
      console.log('  POST   /api/tasks');
      console.log('  GET    /api/courses');
      console.log('  POST   /api/courses');
      console.log('  GET    /api/schedule');
      console.log('  POST   /api/schedule');
      console.log('  GET    /api/pomodoro');
      console.log('  POST   /api/pomodoro');
      console.log('  GET    /api/stats/dashboard');
      console.log('  POST   /api/ai/chat');        // ← AGREGAR
      console.log('  GET    /api/ai/suggestions'); // ← AGREGAR
      console.log('');
      console.log('Presiona Ctrl+C para detener el servidor');
      console.log('');
    });

  } catch (error) {
    console.error('❌ Error al iniciar servidor:', error);
    process.exit(1);
  }
}

// Manejo de cierre graceful
process.on('SIGINT', async () => {
  console.log('\n👋 Cerrando servidor...');
  const { closeConnection } = require('./config/database');
  await closeConnection();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n👋 Cerrando servidor...');
  const { closeConnection } = require('./config/database');
  await closeConnection();
  process.exit(0);
});

// Iniciar servidor
startServer();

module.exports = app;
