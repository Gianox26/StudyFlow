/**
 * STUDYFLOW - EVENTS CORE
 * js/core/events.js
 * 
 * Sistema de eventos pub/sub para comunicación entre módulos
 */

const EventsModule = (function() {
  'use strict';

  // ====================================
  // REGISTRO DE EVENTOS
  // ====================================
  const events = {};

  /**
   * Suscribe un callback a un evento
   * @param {string} eventName - Nombre del evento
   * @param {Function} callback - Función a ejecutar
   * @returns {Function} - Función para desuscribirse
   */
  function on(eventName, callback) {
    if (!events[eventName]) {
      events[eventName] = [];
    }

    events[eventName].push(callback);

    // Retornar función para desuscribirse
    return function unsubscribe() {
      off(eventName, callback);
    };
  }

  /**
   * Suscribe un callback que se ejecuta solo una vez
   * @param {string} eventName
   * @param {Function} callback
   * @returns {Function}
   */
  function once(eventName, callback) {
    const wrapper = function(...args) {
      callback(...args);
      off(eventName, wrapper);
    };

    return on(eventName, wrapper);
  }

  /**
   * Desuscribe un callback de un evento
   * @param {string} eventName
   * @param {Function} callback
   */
  function off(eventName, callback) {
    if (!events[eventName]) return;

    events[eventName] = events[eventName].filter(cb => cb !== callback);

    // Limpiar array si está vacío
    if (events[eventName].length === 0) {
      delete events[eventName];
    }
  }

  /**
   * Emite un evento
   * @param {string} eventName
   * @param {*} data - Datos a pasar a los callbacks
   */
  function emit(eventName, data) {
    if (!events[eventName]) return;

    events[eventName].forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error(`Error en evento ${eventName}:`, error);
      }
    });
  }

  /**
   * Elimina todos los listeners de un evento
   * @param {string} eventName
   */
  function removeAll(eventName) {
    if (eventName) {
      delete events[eventName];
    } else {
      // Limpiar todos los eventos
      Object.keys(events).forEach(key => delete events[key]);
    }
  }

  /**
   * Obtiene la lista de eventos registrados
   * @returns {Array<string>}
   */
  function getEvents() {
    return Object.keys(events);
  }

  /**
   * Obtiene el número de listeners de un evento
   * @param {string} eventName
   * @returns {number}
   */
  function listenerCount(eventName) {
    return events[eventName] ? events[eventName].length : 0;
  }

  // ====================================
  // EVENTOS PREDEFINIDOS
  // ====================================

  const EVENTS = {
    // Pomodoro
    POMODORO_START: 'pomodoro:start',
    POMODORO_PAUSE: 'pomodoro:pause',
    POMODORO_RESET: 'pomodoro:reset',
    POMODORO_COMPLETE: 'pomodoro:complete',
    POMODORO_TICK: 'pomodoro:tick',
    POMODORO_MODE_CHANGE: 'pomodoro:mode_change',

    // Tasks
    TASK_CREATE: 'task:create',
    TASK_UPDATE: 'task:update',
    TASK_DELETE: 'task:delete',
    TASK_TOGGLE: 'task:toggle',
    TASK_FILTER_CHANGE: 'task:filter_change',

    // Courses
    COURSE_CREATE: 'course:create',
    COURSE_UPDATE: 'course:update',
    COURSE_DELETE: 'course:delete',

    // Stats
    STATS_UPDATE: 'stats:update',
    STREAK_UPDATE: 'streak:update',

    // App
    VIEW_CHANGE: 'app:view_change',
    DATA_EXPORT: 'app:data_export',
    DATA_IMPORT: 'app:data_import',
    SETTINGS_CHANGE: 'app:settings_change',

    // Storage
    STORAGE_SAVE: 'storage:save',
    STORAGE_LOAD: 'storage:load',
    STORAGE_CLEAR: 'storage:clear'
  };

  // ====================================
  // API PÚBLICA
  // ====================================
  return {
    on,
    once,
    off,
    emit,
    removeAll,
    getEvents,
    listenerCount,
    EVENTS
  };
})();

// Exponer globalmente
window.Events = EventsModule;