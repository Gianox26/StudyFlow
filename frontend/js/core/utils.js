/**
 * STUDYFLOW - UTILS MODULE
 * js/core/utils.js
 * 
 * Funciones auxiliares y utilidades generales
 */

const UtilsModule = (function() {
  'use strict';

  // ====================================
  // FUNCIONES DE FECHA Y TIEMPO
  // ====================================

  /**
   * Formatea segundos a MM:SS
   * @param {number} seconds
   * @returns {string}
   */
  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  /**
   * Formatea una fecha a formato legible
   * @param {Date|string|number} date
   * @param {string} format - 'short' | 'long' | 'relative'
   * @returns {string}
   */
  function formatDate(date, format = 'short') {
    const d = new Date(date);
    
    if (format === 'short') {
      return d.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    }
    
    if (format === 'long') {
      return d.toLocaleDateString('es-ES', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    }
    
    if (format === 'relative') {
      return getRelativeTime(d);
    }
    
    return d.toLocaleDateString('es-ES');
  }

  /**
   * Obtiene tiempo relativo (hace 2 días, en 3 horas, etc.)
   * @param {Date} date
   * @returns {string}
   */
  function getRelativeTime(date) {
    const now = new Date();
    const diffMs = date - now;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);

    if (Math.abs(diffDay) > 7) {
      return formatDate(date, 'short');
    }

    if (diffDay > 1) return `en ${diffDay} días`;
    if (diffDay === 1) return 'mañana';
    if (diffDay === 0) {
      if (diffHour > 0) return `en ${diffHour} horas`;
      if (diffMin > 0) return `en ${diffMin} minutos`;
      return 'ahora';
    }
    if (diffDay === -1) return 'ayer';
    if (diffDay < -1) return `hace ${Math.abs(diffDay)} días`;

    return formatDate(date, 'short');
  }

  /**
 * Convierte una fecha a formato "hace X tiempo"
 * @param {string} dateString
 * @returns {string}
 */
function timeAgo(dateString) {
  if (!dateString) return 'Reciente';
  
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Ahora mismo';
  if (diffMins < 60) return `Hace ${diffMins} min`;
  if (diffHours < 24) return `Hace ${diffHours} h`;
  if (diffDays === 1) return 'Ayer';
  if (diffDays < 7) return `Hace ${diffDays} días`;
  
  return date.toLocaleDateString('es-ES');
}

  /**
   * Obtiene el inicio del día
   * @param {Date} date
   * @returns {Date}
   */
  function getStartOfDay(date = new Date()) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  /**
   * Obtiene el final del día
   * @param {Date} date
   * @returns {Date}
   */
  function getEndOfDay(date = new Date()) {
    const d = new Date(date);
    d.setHours(23, 59, 59, 999);
    return d;
  }

  /**
   * Verifica si una fecha es hoy
   * @param {Date|string} date
   * @returns {boolean}
   */
  function isToday(date) {
    const d = new Date(date);
    const today = new Date();
    return d.toDateString() === today.toDateString();
  }

  /**
   * Obtiene el día de la semana
   * @param {Date|string} date
   * @returns {string}
   */
  function getDayOfWeek(date) {
    const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const d = new Date(date);
    return days[d.getDay()];
  }

  // ====================================
  // FUNCIONES DE VALIDACIÓN
  // ====================================

  /**
   * Valida un email
   * @param {string} email
   * @returns {boolean}
   */
  function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  /**
   * Valida que un string no esté vacío
   * @param {string} str
   * @returns {boolean}
   */
  function isNotEmpty(str) {
    return str && str.trim().length > 0;
  }

  /**
   * Valida un número en un rango
   * @param {number} num
   * @param {number} min
   * @param {number} max
   * @returns {boolean}
   */
  function isInRange(num, min, max) {
    return num >= min && num <= max;
  }

  // ====================================
  // FUNCIONES DE MANIPULACIÓN DE STRINGS
  // ====================================

  /**
   * Trunca un texto a un número máximo de caracteres
   * @param {string} text
   * @param {number} maxLength
   * @returns {string}
   */
  function truncate(text, maxLength = 50) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  }

  /**
   * Capitaliza la primera letra
   * @param {string} str
   * @returns {string}
   */
  function capitalize(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  }

  /**
   * Genera un slug a partir de un string
   * @param {string} str
   * @returns {string}
   */
  function slugify(str) {
    return str
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  // ====================================
  // FUNCIONES DE GENERACIÓN
  // ====================================

  /**
   * Genera un ID único basado en timestamp
   * @returns {number}
   */
  function generateId() {
    return Date.now() + Math.floor(Math.random() * 1000);
  }

  /**
   * Genera un color aleatorio en formato hex
   * @returns {string}
   */
  function generateRandomColor() {
    const colors = [
      '#6366f1', '#ec4899', '#10b981', '#f59e0b', 
      '#ef4444', '#06b6d4', '#8b5cf6', '#14b8a6'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  /**
   * Genera iniciales de un nombre
   * @param {string} name
   * @returns {string}
   */
  function getInitials(name) {
    if (!name) return '??';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  // ====================================
  // FUNCIONES DE MANIPULACIÓN DE ARRAYS
  // ====================================

  /**
   * Ordena un array de objetos por una propiedad
   * @param {Array} array
   * @param {string} key
   * @param {string} order - 'asc' | 'desc'
   * @returns {Array}
   */
  function sortBy(array, key, order = 'asc') {
    return [...array].sort((a, b) => {
      if (a[key] < b[key]) return order === 'asc' ? -1 : 1;
      if (a[key] > b[key]) return order === 'asc' ? 1 : -1;
      return 0;
    });
  }

  /**
   * Agrupa un array de objetos por una propiedad
   * @param {Array} array
   * @param {string} key
   * @returns {Object}
   */
  function groupBy(array, key) {
    return array.reduce((result, item) => {
      const group = item[key];
      if (!result[group]) result[group] = [];
      result[group].push(item);
      return result;
    }, {});
  }

  /**
   * Filtra elementos únicos de un array
   * @param {Array} array
   * @returns {Array}
   */
  function unique(array) {
    return [...new Set(array)];
  }

  // ====================================
  // FUNCIONES DE MANIPULACIÓN DEL DOM
  // ====================================

  /**
   * Crea un elemento HTML con atributos
   * @param {string} tag
   * @param {Object} attrs
   * @param {string|Node} content
   * @returns {HTMLElement}
   */
  function createElement(tag, attrs = {}, content = '') {
    const el = document.createElement(tag);
    
    Object.entries(attrs).forEach(([key, value]) => {
      if (key === 'class') {
        el.className = value;
      } else if (key === 'dataset') {
        Object.entries(value).forEach(([dataKey, dataValue]) => {
          el.dataset[dataKey] = dataValue;
        });
      } else if (key.startsWith('on')) {
        const event = key.substring(2).toLowerCase();
        el.addEventListener(event, value);
      } else {
        el.setAttribute(key, value);
      }
    });
    
    if (content) {
      if (typeof content === 'string') {
        el.innerHTML = content;
      } else {
        el.appendChild(content);
      }
    }
    
    return el;
  }

  /**
   * Selecciona un elemento del DOM
   * @param {string} selector
   * @param {HTMLElement} parent
   * @returns {HTMLElement|null}
   */
  function $(selector, parent = document) {
    return parent.querySelector(selector);
  }

  /**
   * Selecciona múltiples elementos del DOM
   * @param {string} selector
   * @param {HTMLElement} parent
   * @returns {NodeList}
   */
  function $$(selector, parent = document) {
    return parent.querySelectorAll(selector);
  }

  /**
   * Añade clases a un elemento
   * @param {HTMLElement} el
   * @param {string|Array} classes
   */
  function addClass(el, classes) {
    if (Array.isArray(classes)) {
      el.classList.add(...classes);
    } else {
      el.classList.add(classes);
    }
  }

  /**
   * Elimina clases de un elemento
   * @param {HTMLElement} el
   * @param {string|Array} classes
   */
  function removeClass(el, classes) {
    if (Array.isArray(classes)) {
      el.classList.remove(...classes);
    } else {
      el.classList.remove(classes);
    }
  }

  /**
   * Toggle de clases en un elemento
   * @param {HTMLElement} el
   * @param {string} className
   */
  function toggleClass(el, className) {
    el.classList.toggle(className);
  }

  // ====================================
  // FUNCIONES DE UTILIDAD GENERAL
  // ====================================

  /**
   * Debounce - retrasa la ejecución de una función
   * @param {Function} func
   * @param {number} wait
   * @returns {Function}
   */
  function debounce(func, wait = 300) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  /**
   * Throttle - limita la frecuencia de ejecución
   * @param {Function} func
   * @param {number} limit
   * @returns {Function}
   */
  function throttle(func, limit = 300) {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }

  /**
   * Copia texto al portapapeles
   * @param {string} text
   * @returns {Promise<boolean>}
   */
  async function copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      console.error('Error al copiar:', err);
      return false;
    }
  }

  /**
   * Descarga un archivo JSON
   * @param {Object} data
   * @param {string} filename
   */
  function downloadJSON(data, filename = 'data.json') {
    const blob = new Blob([JSON.stringify(data, null, 2)], 
                          { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = createElement('a', { href: url, download: filename });
    a.click();
    URL.revokeObjectURL(url);
  }

  /**
   * Lee un archivo como texto
   * @param {File} file
   * @returns {Promise<string>}
   */
  function readFileAsText(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = reject;
      reader.readAsText(file);
    });
  }

  /**
   * Espera un tiempo determinado
   * @param {number} ms
   * @returns {Promise}
   */
  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // ====================================
  // API PÚBLICA
  // ====================================
  return {
    // Fecha y tiempo
    formatTime,
    formatDate,
    getRelativeTime,
    timeAgo,
    getStartOfDay,
    getEndOfDay,
    isToday,
    getDayOfWeek,
    
    // Validación
    isValidEmail,
    isNotEmpty,
    isInRange,
    
    // Strings
    truncate,
    capitalize,
    slugify,
    
    // Generación
    generateId,
    generateRandomColor,
    getInitials,
    
    // Arrays
    sortBy,
    groupBy,
    unique,
    
    // DOM
    createElement,
    $,
    $$,
    addClass,
    removeClass,
    toggleClass,
    
    // Utilidades
    debounce,
    throttle,
    copyToClipboard,
    downloadJSON,
    readFileAsText,
    sleep
  };
})();

// Exponer globalmente
window.Utils = UtilsModule;