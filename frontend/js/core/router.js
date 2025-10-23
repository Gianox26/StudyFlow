/**
 * STUDYFLOW - ROUTER CORE
 * js/core/router.js
 * 
 * Sistema de enrutamiento simple para navegación SPA
 */

const RouterModule = (function() {
  'use strict';

  // ====================================
  // ESTADO
  // ====================================
  let currentRoute = null;
  const routes = {};
  const middlewares = [];

  // ====================================
  // CONFIGURACIÓN DE RUTAS
  // ====================================

  /**
   * Registra una nueva ruta
   * @param {string} path - Ruta (ej: '/dashboard', '/tasks')
   * @param {Function} handler - Función a ejecutar
   */
  function register(path, handler) {
    routes[path] = handler;
  }

  /**
   * Registra múltiples rutas
   * @param {Object} routesConfig - Objeto con rutas
   */
  function registerRoutes(routesConfig) {
    Object.entries(routesConfig).forEach(([path, handler]) => {
      register(path, handler);
    });
  }

  /**
   * Añade un middleware
   * @param {Function} middleware - Función middleware
   */
  function use(middleware) {
    middlewares.push(middleware);
  }

  // ====================================
  // NAVEGACIÓN
  // ====================================

  /**
   * Navega a una ruta
   * @param {string} path - Ruta de destino
   * @param {Object} params - Parámetros opcionales
   */
  function navigate(path, params = {}) {
    // Ejecutar middlewares
    for (let middleware of middlewares) {
      const result = middleware(path, params);
      if (result === false) {
        // Middleware canceló la navegación
        return;
      }
    }

    // Normalizar path
    path = path.startsWith('/') ? path : '/' + path;

    // Buscar handler
    const handler = routes[path];

    if (!handler) {
      console.warn(`Ruta no encontrada: ${path}`);
      notFound(path);
      return;
    }

    // Actualizar ruta actual
    currentRoute = { path, params };

    // Ejecutar handler
    try {
      handler(params);
    } catch (error) {
      console.error(`Error en ruta ${path}:`, error);
    }

    // Actualizar URL (sin recargar)
    updateURL(path);

    // Emitir evento
    if (window.Events) {
      Events.emit(Events.EVENTS.VIEW_CHANGE, { path, params });
    }
  }

  /**
   * Navega hacia atrás
   */
  function back() {
    window.history.back();
  }

  /**
   * Navega hacia adelante
   */
  function forward() {
    window.history.forward();
  }

  /**
   * Recarga la ruta actual
   */
  function reload() {
    if (currentRoute) {
      navigate(currentRoute.path, currentRoute.params);
    }
  }

  // ====================================
  // GESTIÓN DE URL
  // ====================================

  /**
   * Actualiza la URL sin recargar
   * @param {string} path
   */
  function updateURL(path) {
    const url = window.location.origin + window.location.pathname + '#' + path;
    window.history.pushState({ path }, '', url);
  }

  /**
   * Obtiene la ruta desde la URL
   * @returns {string}
   */
  function getPathFromURL() {
    const hash = window.location.hash;
    return hash ? hash.substring(1) : '/';
  }

  /**
   * Parsea parámetros de query string
   * @param {string} search
   * @returns {Object}
   */
  function parseQueryString(search) {
    const params = {};
    if (!search) return params;

    const pairs = search.substring(1).split('&');
    pairs.forEach(pair => {
      const [key, value] = pair.split('=');
      params[decodeURIComponent(key)] = decodeURIComponent(value || '');
    });

    return params;
  }

  // ====================================
  // HANDLERS
  // ====================================

  /**
   * Maneja rutas no encontradas
   * @param {string} path
   */
  function notFound(path) {
    console.warn('404 - Ruta no encontrada:', path);
    
    // Redirigir a dashboard por defecto
    navigate('/dashboard');
  }

  /**
   * Maneja el evento popstate (botón atrás/adelante)
   * @param {PopStateEvent} event
   */
  function handlePopState(event) {
    const path = getPathFromURL();
    const handler = routes[path];

    if (handler) {
      currentRoute = { path, params: event.state || {} };
      handler(event.state || {});
    } else {
      notFound(path);
    }
  }

  /**
   * Maneja clicks en enlaces
   * @param {Event} event
   */
  function handleLinkClick(event) {
    const link = event.target.closest('a[data-route]');
    if (!link) return;

    event.preventDefault();
    const path = link.getAttribute('data-route');
    navigate(path);
  }

  // ====================================
  // INICIALIZACIÓN
  // ====================================

  /**
   * Inicializa el router
   * @param {Object} options - Opciones de configuración
   */
  function init(options = {}) {
    const defaults = {
      defaultRoute: '/dashboard',
      enableLinkInterception: true
    };

    const config = { ...defaults, ...options };

    // Escuchar cambios de historial
    window.addEventListener('popstate', handlePopState);

    // Interceptar clicks en enlaces
    if (config.enableLinkInterception) {
      document.addEventListener('click', handleLinkClick);
    }

    // Cargar ruta inicial
    const initialPath = getPathFromURL();
    if (initialPath === '/' || !routes[initialPath]) {
      navigate(config.defaultRoute);
    } else {
      navigate(initialPath);
    }

    console.log('🚦 Router inicializado');
  }

  /**
   * Destruye el router
   */
  function destroy() {
    window.removeEventListener('popstate', handlePopState);
    document.removeEventListener('click', handleLinkClick);
    
    // Limpiar rutas y middlewares
    Object.keys(routes).forEach(key => delete routes[key]);
    middlewares.length = 0;
    currentRoute = null;
  }

  // ====================================
  // UTILIDADES
  // ====================================

  /**
   * Obtiene la ruta actual
   * @returns {Object|null}
   */
  function getCurrentRoute() {
    return currentRoute;
  }

  /**
   * Verifica si una ruta está activa
   * @param {string} path
   * @returns {boolean}
   */
  function isActive(path) {
    return currentRoute && currentRoute.path === path;
  }

  /**
   * Obtiene todas las rutas registradas
   * @returns {Array<string>}
   */
  function getRoutes() {
    return Object.keys(routes);
  }

  // ====================================
  // API PÚBLICA
  // ====================================
  return {
    init,
    destroy,
    register,
    registerRoutes,
    use,
    navigate,
    back,
    forward,
    reload,
    getCurrentRoute,
    isActive,
    getRoutes,
    parseQueryString
  };
})();

// Exponer globalmente
window.Router = RouterModule;