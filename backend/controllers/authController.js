/**
 * STUDYFLOW BACKEND - AUTH CONTROLLER
 * controllers/authController.js
 */

const User = require('../models/User');
const { comparePassword, validatePassword } = require('../utils/password');

/**
 * Registro de nuevo usuario
 */
async function register(req, res) {
  try {
    const { username, email, password, full_name, university, semester } = req.body;

    // Validaciones
    if (!username || !email || !password || !full_name) {
      return res.status(400).json({
        success: false,
        error: 'Campos requeridos',
        message: 'Username, email, password y nombre completo son requeridos'
      });
    }

    // Validar formato de contraseña
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      return res.status(400).json({
        success: false,
        error: 'Contraseña inválida',
        message: passwordValidation.error
      });
    }

    // Verificar si el usuario ya existe
    const existingUser = await User.findByUsername(username);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: 'Usuario ya existe',
        message: 'El nombre de usuario ya está registrado'
      });
    }

    // Verificar si el email ya existe
    const existingEmail = await User.findByEmail(email);
    if (existingEmail) {
      return res.status(409).json({
        success: false,
        error: 'Email ya existe',
        message: 'El email ya está registrado'
      });
    }

    // Crear usuario
    const userId = await User.create({
      username,
      email,
      password,
      full_name,
      university,
      semester
    });

    // Crear configuración por defecto
    const { query } = require('../config/database');
    await query('INSERT INTO user_settings (user_id) VALUES (?)', [userId]);

    // Iniciar sesión automáticamente
    req.session.userId = userId;
    req.session.username = username;

    // Obtener datos del usuario
    const user = await User.findById(userId);

    res.status(201).json({
      success: true,
      message: 'Usuario registrado exitosamente',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        university: user.university,
        semester: user.semester,
        avatar: user.avatar
      }
    });

  } catch (error) {
    console.error('Error en register:', error);
    res.status(500).json({
      success: false,
      error: 'Error del servidor',
      message: 'Error al registrar usuario'
    });
  }
}

/**
 * Login de usuario
 */
async function login(req, res) {
  try {
    const { username, password } = req.body;

    // Validaciones
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        error: 'Campos requeridos',
        message: 'Username y password son requeridos'
      });
    }

    // Buscar usuario
    const user = await User.findByUsername(username);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Credenciales inválidas',
        message: 'Usuario o contraseña incorrectos'
      });
    }

    // Verificar contraseña
    const isValid = await comparePassword(password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({
        success: false,
        error: 'Credenciales inválidas',
        message: 'Usuario o contraseña incorrectos'
      });
    }

    // Actualizar último login
    await User.updateLastLogin(user.id);

    // Crear sesión
    req.session.userId = user.id;
    req.session.username = user.username;

    res.json({
      success: true,
      message: 'Login exitoso',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        university: user.university,
        semester: user.semester,
        avatar: user.avatar,
        last_login: user.last_login
      }
    });

  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({
      success: false,
      error: 'Error del servidor',
      message: 'Error al iniciar sesión'
    });
  }
}

/**
 * Logout de usuario
 */
async function logout(req, res) {
  try {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({
          success: false,
          error: 'Error al cerrar sesión',
          message: err.message
        });
      }

      res.clearCookie('connect.sid');
      res.json({
        success: true,
        message: 'Sesión cerrada exitosamente'
      });
    });

  } catch (error) {
    console.error('Error en logout:', error);
    res.status(500).json({
      success: false,
      error: 'Error del servidor',
      message: 'Error al cerrar sesión'
    });
  }
}

/**
 * Verificar si hay sesión activa
 */
async function checkAuth(req, res) {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        success: false,
        authenticated: false,
        message: 'No hay sesión activa'
      });
    }

    const user = await User.findById(req.session.userId);
    if (!user) {
      return res.status(401).json({
        success: false,
        authenticated: false,
        message: 'Usuario no encontrado'
      });
    }

    res.json({
      success: true,
      authenticated: true,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        university: user.university,
        semester: user.semester,
        avatar: user.avatar
      }
    });

  } catch (error) {
    console.error('Error en checkAuth:', error);
    res.status(500).json({
      success: false,
      error: 'Error del servidor',
      message: 'Error al verificar autenticación'
    });
  }
}

/**
 * Obtener perfil del usuario actual
 */
async function getProfile(req, res) {
  try {
    const user = await User.findById(req.session.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'Usuario no encontrado'
      });
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        university: user.university,
        semester: user.semester,
        avatar: user.avatar,
        created_at: user.created_at,
        last_login: user.last_login
      }
    });

  } catch (error) {
    console.error('Error en getProfile:', error);
    res.status(500).json({
      success: false,
      error: 'Error del servidor',
      message: 'Error al obtener perfil'
    });
  }
}

/**
 * Actualizar perfil
 */
async function updateProfile(req, res) {
  try {
    const { full_name, university, semester, avatar } = req.body;
    
    const updates = {};
    if (full_name !== undefined) updates.full_name = full_name;
    if (university !== undefined) updates.university = university;
    if (semester !== undefined) updates.semester = semester;
    if (avatar !== undefined) updates.avatar = avatar;

    await User.update(req.session.userId, updates);

    const user = await User.findById(req.session.userId);

    res.json({
      success: true,
      message: 'Perfil actualizado',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        university: user.university,
        semester: user.semester,
        avatar: user.avatar
      }
    });

  } catch (error) {
    console.error('Error en updateProfile:', error);
    res.status(500).json({
      success: false,
      error: 'Error del servidor',
      message: 'Error al actualizar perfil'
    });
  }
}

module.exports = {
  register,
  login,
  logout,
  checkAuth,
  getProfile,
  updateProfile
};