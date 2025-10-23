/**
 * STUDYFLOW BACKEND - AUTHENTICATION MIDDLEWARE
 * middleware/auth.middleware.js
 * 
 * Middleware para verificar autenticación
 */

/**
 * Verifica si el usuario está autenticado
 */
function requireAuth(req, res, next) {
  if (req.session && req.session.userId) {
    next();
  } else {
    res.status(401).json({
      success: false,
      error: 'No autenticado',
      message: 'Debes iniciar sesión para acceder a este recurso'
    });
  }
}

/**
 * Verifica si el usuario NO está autenticado (para login/register)
 */
function requireGuest(req, res, next) {
  if (req.session && req.session.userId) {
    res.status(400).json({
      success: false,
      error: 'Ya autenticado',
      message: 'Ya has iniciado sesión'
    });
  } else {
    next();
  }
}

/**
 * Verifica que el recurso pertenezca al usuario
 */
function requireOwnership(req, res, next) {
  const userId = req.session.userId;
  const resourceUserId = req.body.user_id || req.params.user_id;

  if (!resourceUserId || parseInt(resourceUserId) === parseInt(userId)) {
    next();
  } else {
    res.status(403).json({
      success: false,
      error: 'Acceso denegado',
      message: 'No tienes permiso para acceder a este recurso'
    });
  }
}

module.exports = {
  requireAuth,
  requireGuest,
  requireOwnership
};