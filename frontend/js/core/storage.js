/**
 * STUDYFLOW - STORAGE MODULE
 * js/core/storage.js
 * 
 * Sistema centralizado para gestionar localStorage
 * Proporciona métodos seguros para guardar y recuperar datos
 */

const StorageModule = (function() {
  'use strict';

  // Prefijo para todas las claves de localStorage
  const PREFIX = 'studyflow_';

  // Claves de almacenamiento
  const KEYS = {
    TASKS: PREFIX + 'tasks',
    COURSES: PREFIX + 'courses',
    POMODORO_CYCLES: PREFIX + 'pomodoro_cycles',
    POMODORO_HISTORY: PREFIX + 'pomodoro_history',
    STATS: PREFIX + 'statistics',
    SETTINGS: PREFIX + 'settings',
    USER_DATA: PREFIX + 'user_data',
    LAST_SYNC: PREFIX + 'last_sync'
  };

  /**
   * Verifica si localStorage está disponible
   * @returns {boolean}
   */
  function isAvailable() {
    try {
      const test = '__storage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (e) {
      console.warn('localStorage no está disponible:', e);
      return false;
    }
  }

  /**
   * Guarda un valor en localStorage
   * @param {string} key - Clave
   * @param {*} value - Valor (se convierte a JSON automáticamente)
   * @returns {boolean} - true si se guardó correctamente
   */
  function set(key, value) {
    if (!isAvailable()) return false;

    try {
      const serialized = JSON.stringify(value);
      localStorage.setItem(key, serialized);
      return true;
    } catch (e) {
      console.error('Error al guardar en localStorage:', e);
      return false;
    }
  }

  /**
   * Recupera un valor de localStorage
   * @param {string} key - Clave
   * @param {*} defaultValue - Valor por defecto si no existe
   * @returns {*} - Valor deserializado
   */
  function get(key, defaultValue = null) {
    if (!isAvailable()) return defaultValue;

    try {
      const item = localStorage.getItem(key);
      if (item === null) return defaultValue;
      return JSON.parse(item);
    } catch (e) {
      console.error('Error al leer de localStorage:', e);
      return defaultValue;
    }
  }

  /**
   * Elimina una clave de localStorage
   * @param {string} key - Clave a eliminar
   * @returns {boolean}
   */
  function remove(key) {
    if (!isAvailable()) return false;

    try {
      localStorage.removeItem(key);
      return true;
    } catch (e) {
      console.error('Error al eliminar de localStorage:', e);
      return false;
    }
  }

  /**
   * Limpia todo el localStorage de StudyFlow
   * @returns {boolean}
   */
  function clear() {
    if (!isAvailable()) return false;

    try {
      Object.values(KEYS).forEach(key => {
        localStorage.removeItem(key);
      });
      return true;
    } catch (e) {
      console.error('Error al limpiar localStorage:', e);
      return false;
    }
  }

  /**
   * Obtiene todas las claves de StudyFlow
   * @returns {Array<string>}
   */
  function getAllKeys() {
    if (!isAvailable()) return [];

    return Object.keys(localStorage)
      .filter(key => key.startsWith(PREFIX));
  }

  /**
   * Obtiene el tamaño aproximado del almacenamiento usado (en KB)
   * @returns {number}
   */
  function getStorageSize() {
    if (!isAvailable()) return 0;

    let total = 0;
    for (let key in localStorage) {
      if (key.startsWith(PREFIX)) {
        total += localStorage[key].length + key.length;
      }
    }
    return (total / 1024).toFixed(2);
  }

  /**
   * Exporta todos los datos de StudyFlow como JSON
   * @returns {object}
   */
  function exportData() {
    if (!isAvailable()) return {};

    const data = {
      exportDate: new Date().toISOString(),
      version: '1.0',
      data: {}
    };

    Object.entries(KEYS).forEach(([name, key]) => {
      const value = get(key);
      if (value !== null) {
        data.data[name.toLowerCase()] = value;
      }
    });

    return data;
  }

  /**
   * Importa datos desde un objeto JSON
   * @param {object} data - Datos a importar
   * @returns {boolean}
   */
  function importData(data) {
    if (!isAvailable() || !data || !data.data) {
      return false;
    }

    try {
      Object.entries(data.data).forEach(([name, value]) => {
        const key = KEYS[name.toUpperCase()];
        if (key) {
          set(key, value);
        }
      });

      set(KEYS.LAST_SYNC, new Date().toISOString());
      return true;
    } catch (e) {
      console.error('Error al importar datos:', e);
      return false;
    }
  }

  /**
   * Guarda tareas
   * @param {Array} tasks
   */
  function saveTasks(tasks) {
    return set(KEYS.TASKS, tasks);
  }

  /**
   * Obtiene tareas
   * @returns {Array}
   */
  function getTasks() {
    return get(KEYS.TASKS, []);
  }

  /**
   * Guarda cursos/materias
   * @param {Array} courses
   */
  function saveCourses(courses) {
    return set(KEYS.COURSES, courses);
  }

  /**
   * Obtiene cursos
   * @returns {Array}
   */
  function getCourses() {
    return get(KEYS.COURSES, []);
  }

  /**
   * Guarda ciclos Pomodoro del día actual
   * @param {number} cycles
   * @param {string} date - Fecha en formato YYYY-MM-DD
   */
  function savePomodoroCycles(cycles, date = null) {
    const today = date || new Date().toISOString().split('T')[0];
    const data = {
      date: today,
      cycles: cycles,
      timestamp: Date.now()
    };
    return set(KEYS.POMODORO_CYCLES, data);
  }

  /**
   * Obtiene ciclos Pomodoro del día actual
   * @returns {object}
   */
  function getPomodoroCycles() {
    const data = get(KEYS.POMODORO_CYCLES, { date: null, cycles: 0 });
    const today = new Date().toISOString().split('T')[0];
    
    if (data.date !== today) {
      return { date: today, cycles: 0, timestamp: Date.now() };
    }
    
    return data;
  }

  /**
   * Guarda historial de Pomodoros
   * @param {Array} history
   */
  function savePomodoroHistory(history) {
    return set(KEYS.POMODORO_HISTORY, history);
  }

  /**
   * Obtiene historial de Pomodoros
   * @returns {Array}
   */
  function getPomodoroHistory() {
    return get(KEYS.POMODORO_HISTORY, []);
  }

  /**
   * Añade una sesión Pomodoro al historial
   * @param {object} session - { type, duration, completedAt, courseId }
   */
  function addPomodoroSession(session) {
    const history = getPomodoroHistory();
    const today = new Date().toISOString().split('T')[0];
    
    let todayEntry = history.find(entry => entry.date === today);
    
    if (!todayEntry) {
      todayEntry = {
        date: today,
        sessions: [],
        totalMinutes: 0,
        totalCycles: 0
      };
      history.push(todayEntry);
    }
    
    todayEntry.sessions.push(session);
    todayEntry.totalMinutes += session.duration / 60;
    if (session.type === 'work') {
      todayEntry.totalCycles++;
    }
    
    return savePomodoroHistory(history);
  }

  /**
   * Guarda estadísticas generales
   * @param {object} stats
   */
  function saveStats(stats) {
    return set(KEYS.STATS, stats);
  }

  /**
   * Obtiene estadísticas
   * @returns {object}
   */
  function getStats() {
    return get(KEYS.STATS, {
      totalTasksCompleted: 0,
      totalPomodoros: 0,
      totalMinutesStudied: 0,
      currentStreak: 0,
      longestStreak: 0,
      lastStudyDate: null
    });
  }

  /**
   * Guarda configuración de usuario
   * @param {object} settings
   */
  function saveSettings(settings) {
    return set(KEYS.SETTINGS, settings);
  }

  /**
   * Obtiene configuración
   * @returns {object}
   */
  function getSettings() {
    return get(KEYS.SETTINGS, {
      pomodoroWork: 25,
      pomodoroShortBreak: 5,
      pomodoroLongBreak: 15,
      autoStartBreaks: false,
      autoStartPomodoros: false,
      soundEnabled: true,
      notificationsEnabled: true,
      theme: 'dark',
      language: 'es'
    });
  }

  /**
   * Guarda datos de usuario
   * @param {object} userData
   */
  function saveUserData(userData) {
    return set(KEYS.USER_DATA, userData);
  }

  /**
   * Obtiene datos de usuario
   * @returns {object}
   */
  function getUserData() {
    return get(KEYS.USER_DATA, {
      name: 'Estudiante',
      university: '',
      semester: 1,
      avatar: '👤',
      joinDate: new Date().toISOString()
    });
  }

  /**
   * Calcula la racha de días consecutivos estudiando
   * @returns {number}
   */
  function calculateStreak() {
    const history = getPomodoroHistory();
    if (history.length === 0) return 0;

    const sorted = history.sort((a, b) => 
      new Date(b.date) - new Date(a.date)
    );

    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    for (let entry of sorted) {
      const entryDate = new Date(entry.date);
      entryDate.setHours(0, 0, 0, 0);

      const diffDays = Math.floor(
        (currentDate - entryDate) / (1000 * 60 * 60 * 24)
      );

      if (diffDays === streak) {
        streak++;
        currentDate = entryDate;
      } else if (diffDays > streak) {
        break;
      }
    }

    return streak;
  }

  /**
   * Inicializa datos de muestra (solo si no hay datos)
   */
  function initializeSampleData() {
    if (getTasks().length === 0) {
      saveTasks([
        {
          id: Date.now(),
          title: 'Completar proyecto de Taller de Innovación',
          description: 'Desarrollar prototipo de app de productividad',
          completed: false,
          priority: 'high',
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          createdAt: Date.now()
        }
      ]);
    }

    if (getCourses().length === 0) {
      saveCourses([
        {
          id: Date.now(),
          name: 'Taller de Innovación',
          code: 'TI-101',
          color: '#6366f1',
          professor: 'Dr. García',
          credits: 4,
          schedule: 'Lun/Mié 10:00-12:00',
          semester: 1,
          createdAt: Date.now()
        }
      ]);
    }
  }

  return {
    isAvailable,
    set,
    get,
    remove,
    clear,
    getAllKeys,
    getStorageSize,
    exportData,
    importData,
    
    KEYS,
    
    saveTasks,
    getTasks,
    
    saveCourses,
    getCourses,
    
    savePomodoroCycles,
    getPomodoroCycles,
    savePomodoroHistory,
    getPomodoroHistory,
    addPomodoroSession,
    
    saveStats,
    getStats,
    calculateStreak,
    
    saveSettings,
    getSettings,
    
    saveUserData,
    getUserData,
    
    initializeSampleData
  };
})();

window.Storage = StorageModule;