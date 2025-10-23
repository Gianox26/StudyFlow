/**
 * STUDYFLOW - AUTH MODULE
 * js/modules/auth.js
 * 
 * Sistema de autenticación (login/register/logout)
 */

const AuthModule = (function() {
  'use strict';

  // ====================================
  // ESTADO
  // ====================================
  let state = {
    user: null,
    isAuthenticated: false,
    isChecking: true
  };

  // ====================================
  // INICIALIZACIÓN
  // ====================================

  /**
   * Verifica si hay sesión activa
   */
  async function checkAuth() {
    try {
      state.isChecking = true;
      const response = await API.auth.checkAuth();
      
      if (response.authenticated) {
        state.user = response.user;
        state.isAuthenticated = true;
        console.log('✅ Sesión activa:', response.user.username);
        return true;
      } else {
        state.user = null;
        state.isAuthenticated = false;
        console.log('ℹ️ No hay sesión activa');
        return false;
      }
    } catch (error) {
      // Si el error es "No hay sesión activa", es normal
      if (error.message.includes('sesión')) {
        console.log('ℹ️ No hay sesión activa (esperado)');
        state.user = null;
        state.isAuthenticated = false;
        return false;
      }
      
      // Otros errores sí son problemáticos
      console.error('❌ Error al verificar autenticación:', error);
      state.user = null;
      state.isAuthenticated = false;
      return false;
    } finally {
      state.isChecking = false;
    }
  }

  // ====================================
  // LOGIN
  // ====================================

  /**
   * Inicia sesión
   * @param {string} username
   * @param {string} password
   * @returns {Promise<Object>}
   */
  async function login(username, password) {
    try {
      const response = await API.auth.login(username, password);
      
      if (response.success) {
        state.user = response.user;
        state.isAuthenticated = true;
        
        console.log('✅ Login exitoso:', response.user);
        Toast.success('Bienvenido', `Hola ${response.user.full_name}!`);
        
        return { success: true, user: response.user };
      } else {
        return { success: false, error: response.message };
      }
    } catch (error) {
      console.error('❌ Error en login:', error);
      Toast.error('Error al iniciar sesión', error.message);
      return { success: false, error: error.message };
    }
  }

  // ====================================
  // REGISTER
  // ====================================

  /**
   * Registra un nuevo usuario
   * @param {Object} userData
   * @returns {Promise<Object>}
   */
  async function register(userData) {
    try {
      const response = await API.auth.register(userData);
      
      if (response.success) {
        state.user = response.user;
        state.isAuthenticated = true;
        
        console.log('✅ Registro exitoso:', response.user);
        Toast.success('Registro exitoso', `Bienvenido ${response.user.full_name}!`);
        
        return { success: true, user: response.user };
      } else {
        return { success: false, error: response.message };
      }
    } catch (error) {
      console.error('❌ Error en register:', error);
      Toast.error('Error al registrarse', error.message);
      return { success: false, error: error.message };
    }
  }

  // ====================================
  // LOGOUT
  // ====================================

  /**
   * Cierra la sesión
   */
  async function logout() {
    try {
      await API.auth.logout();
      
      state.user = null;
      state.isAuthenticated = false;
      
      console.log('👋 Sesión cerrada');
      Toast.info('Sesión cerrada', 'Hasta pronto!');
      
      // Redirigir a login (ruta relativa)
      setTimeout(() => {
        window.location.href = 'pages/login.html';
      }, 500);
      
    } catch (error) {
      console.error('Error en logout:', error);
      Toast.error('Error al cerrar sesión', error.message);
    }
  }

  // ====================================
  // FORMULARIO DE LOGIN
  // ====================================

  /**
   * Inicializa el formulario de login
   */
  function initLoginForm() {
    const form = Utils.$('#loginForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const username = Utils.$('#username').value.trim();
      const password = Utils.$('#password').value;
      const submitBtn = Utils.$('#submitBtn');

      // Validaciones
      if (!username || !password) {
        Toast.warning('Campos requeridos', 'Completa todos los campos');
        return;
      }

      // Deshabilitar botón
      submitBtn.disabled = true;
      submitBtn.textContent = 'Iniciando sesión...';

      // Intentar login
      const result = await login(username, password);

      if (result.success) {
        console.log('🎉 Redirigiendo al dashboard...');
        
        // Redirigir al dashboard (ruta relativa desde /pages/)
        setTimeout(() => {
          window.location.href = '../index.html';
        }, 500);
      } else {
        // Mostrar error
        const errorMsg = Utils.$('#errorMessage');
        if (errorMsg) {
          errorMsg.textContent = result.error || 'Usuario o contraseña incorrectos';
          errorMsg.style.display = 'block';
        }
        
        // Rehabilitar botón
        submitBtn.disabled = false;
        submitBtn.textContent = 'Iniciar Sesión';
      }
    });
  }

  // ====================================
  // FORMULARIO DE REGISTRO
  // ====================================

  /**
   * Inicializa el formulario de registro
   */
  function initRegisterForm() {
    const form = Utils.$('#registerForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const username = Utils.$('#username').value.trim();
      const email = Utils.$('#email').value.trim();
      const password = Utils.$('#password').value;
      const confirmPassword = Utils.$('#confirmPassword').value;
      const fullName = Utils.$('#fullName').value.trim();
      const university = Utils.$('#university').value.trim();
      const semester = parseInt(Utils.$('#semester').value);
      const submitBtn = Utils.$('#submitBtn');
      const errorMsg = Utils.$('#errorMessage');

      // Limpiar error previo
      if (errorMsg) errorMsg.style.display = 'none';

      // Validaciones
      if (!username || !email || !password || !fullName) {
        Toast.warning('Campos requeridos', 'Completa todos los campos obligatorios');
        return;
      }

      if (!Utils.isValidEmail(email)) {
        Toast.warning('Email inválido', 'Ingresa un email válido');
        return;
      }

      if (password.length < 6) {
        Toast.warning('Contraseña débil', 'La contraseña debe tener al menos 6 caracteres');
        return;
      }

      if (password !== confirmPassword) {
        Toast.warning('Contraseñas no coinciden', 'Las contraseñas deben ser iguales');
        return;
      }

      // Deshabilitar botón
      submitBtn.disabled = true;
      submitBtn.textContent = 'Registrando...';

      // Intentar registro
      const result = await register({
        username,
        email,
        password,
        full_name: fullName,
        university,
        semester
      });

      if (result.success) {
        console.log('🎉 Redirigiendo al dashboard...');
        
        // Redirigir al dashboard (ruta relativa desde /pages/)
        setTimeout(() => {
          window.location.href = '../index.html';
        }, 500);
      } else {
        // Mostrar error
        if (errorMsg) {
          errorMsg.textContent = result.error || 'Error al registrar usuario';
          errorMsg.style.display = 'block';
        }
        
        // Rehabilitar botón
        submitBtn.disabled = false;
        submitBtn.textContent = 'Crear Cuenta';
      }
    });
  }

  // ====================================
  // PROTECCIÓN DE RUTAS
  // ====================================

  /**
   * Protege una página - redirige a login si no está autenticado
   */
  async function requireAuth() {
    const isAuth = await checkAuth();
    
    if (!isAuth) {
      console.log('❌ No autenticado, redirigiendo a login...');
      // Redirigir a login (ruta relativa)
      window.location.href = 'pages/login.html';
      return false;
    }
    
    console.log('✅ Usuario autenticado:', state.user.username);
    return true;
  }

  /**
   * Redirige a dashboard si ya está autenticado (para login/register)
   */
  async function redirectIfAuthenticated() {
    const isAuth = await checkAuth();
    
    if (isAuth) {
      console.log('✅ Ya está autenticado, redirigiendo a dashboard...');
      window.location.href = '../index.html';
      return true;
    }
    
    return false;
  }

  // ====================================
  // GETTERS
  // ====================================

  function getUser() {
    return state.user;
  }

  function isAuthenticated() {
    return state.isAuthenticated;
  }

  function isChecking() {
    return state.isChecking;
  }

  // ====================================
  // API PÚBLICA
  // ====================================
  return {
    checkAuth,
    login,
    register,
    logout,
    initLoginForm,
    initRegisterForm,
    requireAuth,
    redirectIfAuthenticated,
    getUser,
    isAuthenticated,
    isChecking
  };
})();

// Exponer globalmente
window.Auth = AuthModule;