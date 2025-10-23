/**
 * STUDYFLOW BACKEND - AUTH ROUTES
 * routes/auth.routes.js
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { requireAuth, requireGuest } = require('../middleware/auth.middleware');

// Registro (solo para invitados)
router.post('/register', requireGuest, authController.register);

// Login (solo para invitados)
router.post('/login', requireGuest, authController.login);

// Logout (requiere autenticación)
router.post('/logout', requireAuth, authController.logout);

// Verificar autenticación
router.get('/check', authController.checkAuth);

// Obtener perfil (requiere autenticación)
router.get('/profile', requireAuth, authController.getProfile);

// Actualizar perfil (requiere autenticación)
router.put('/profile', requireAuth, authController.updateProfile);

module.exports = router;
