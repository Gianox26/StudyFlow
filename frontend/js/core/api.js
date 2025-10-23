/**
 * STUDYFLOW - API CLIENT
 * js/core/api.js
 * 
 * Cliente HTTP para comunicación con el backend
 */

const APIClient = (function() {
  'use strict';

  // URL base de la API (del backend)
  const API_BASE_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:3000/api'
    : 'http://localhost:3000/api'; // Cambiar en producción

  /**
   * Realiza una petición HTTP
   * @param {string} endpoint
   * @param {Object} options
   * @returns {Promise<Object>}
   */
  async function request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const config = {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      credentials: 'include' // IMPORTANTE: Incluir cookies de sesión
    };

    if (options.body) {
      config.body = JSON.stringify(options.body);
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      // ✨ MODIFICADO: No lanzar error en 401 para /auth/check
      if (!response.ok) {
        // Para verificación de auth, devolver la respuesta sin error
        if (endpoint === '/auth/check' && response.status === 401) {
          return data;
        }
        
        throw new Error(data.message || data.error || 'Error en la petición');
      }

      return data;

    } catch (error) {
      console.error('Error en API request:', error);
      throw error;
    }
  }

  // ====================================
  // MÉTODOS HTTP
  // ====================================

  async function get(endpoint) {
    return request(endpoint, { method: 'GET' });
  }

  async function post(endpoint, body) {
    return request(endpoint, { method: 'POST', body });
  }

  async function put(endpoint, body) {
    return request(endpoint, { method: 'PUT', body });
  }

  async function patch(endpoint, body) {
    return request(endpoint, { method: 'PATCH', body });
  }

  async function del(endpoint) {
    return request(endpoint, { method: 'DELETE' });
  }

  // ====================================
  // API DE AUTENTICACIÓN
  // ====================================

  const auth = {
    async login(username, password) {
      return post('/auth/login', { username, password });
    },

    async register(userData) {
      return post('/auth/register', userData);
    },

    async logout() {
      return post('/auth/logout');
    },

    async checkAuth() {
      return get('/auth/check');
    },

    async getProfile() {
      return get('/auth/profile');
    },

    async updateProfile(updates) {
      return put('/auth/profile', updates);
    }
  };

  // ====================================
  // API DE TAREAS
  // ====================================

  const tasks = {
    async getAll(filter = 'all') {
      return get(`/tasks?filter=${filter}`);
    },

    async getById(id) {
      return get(`/tasks/${id}`);
    },

    async create(taskData) {
      return post('/tasks', taskData);
    },

    async update(id, updates) {
      return put(`/tasks/${id}`, updates);
    },

    async delete(id) {
      return del(`/tasks/${id}`);
    },

    async toggle(id) {
      return patch(`/tasks/${id}/toggle`);
    },

    async getStats() {
      return get('/tasks/stats');
    }
  };

  // ====================================
  // API DE CURSOS
  // ====================================

  const courses = {
    async getAll() {
      return get('/courses');
    },

    async getById(id) {
      return get(`/courses/${id}`);
    },

    async create(courseData) {
      return post('/courses', courseData);
    },

    async update(id, updates) {
      return put(`/courses/${id}`, updates);
    },

    async delete(id) {
      return del(`/courses/${id}`);
    }
  };

  // ====================================
  // API DE HORARIO
  // ====================================

  const schedule = {
    async getAll(day = null) {
      const query = day !== null ? `?day=${day}` : '';
      return get(`/schedule${query}`);
    },

    async getWeek() {
      return get('/schedule/week');
    },

    async getById(id) {
      return get(`/schedule/${id}`);
    },

    async create(scheduleData) {
      return post('/schedule', scheduleData);
    },

    async update(id, updates) {
      return put(`/schedule/${id}`, updates);
    },

    async delete(id) {
      return del(`/schedule/${id}`);
    }
  };

  // ====================================
  // API DE POMODORO
  // ====================================

  const pomodoro = {
    async getSessions(limit = 100) {
      return get(`/pomodoro?limit=${limit}`);
    },

    async getTodaySessions() {
      return get('/pomodoro/today');
    },

    async createSession(sessionData) {
      return post('/pomodoro', sessionData);
    },

    async getDailyStats(date = null) {
      const query = date ? `?date=${date}` : '';
      return get(`/pomodoro/daily${query}`);
    },

    async getHistory(days = 7) {
      return get(`/pomodoro/history?days=${days}`);
    },

    async getOverallStats() {
      return get('/pomodoro/stats');
    },

    async getStreak() {
      return get('/pomodoro/streak');
    }
  };

  // ====================================
  // API DE ESTADÍSTICAS
  // ====================================

  const stats = {
    async getDashboard() {
      return get('/stats/dashboard');
    },

    async exportData() {
      return get('/stats/export');
    },

    async getSettings() {
      return get('/stats/settings');
    },

    async updateSettings(updates) {
      return put('/stats/settings', updates);
    }
  };

  // ====================================
  // API PÚBLICA
  // ====================================
  return {
    // Métodos base
    get,
    post,
    put,
    patch,
    delete: del,
    
    // APIs específicas
    auth,
    tasks,
    courses,
    schedule,
    pomodoro,
    stats,
    
    // URL base (por si se necesita)
    API_BASE_URL
  };
})();

// Exponer globalmente
window.API = APIClient;