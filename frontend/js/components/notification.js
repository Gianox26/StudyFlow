/**
 * STUDYFLOW - NOTIFICATION COMPONENT
 * js/components/notification.js
 * 
 * Sistema de notificaciones del navegador con fallback
 */

const NotificationComponent = (function() {
  'use strict';

  // ====================================
  // ESTADO
  // ====================================
  let state = {
    permission: 'default', // 'default', 'granted', 'denied'
    supported: false,
    enabled: true
  };

  // ====================================
  // INICIALIZACIÓN
  // ====================================

  /**
   * Inicializa el sistema de notificaciones
   */
  function init() {
    // Verificar soporte
    state.supported = 'Notification' in window;

    if (state.supported) {
      state.permission = Notification.permission;
      console.log('🔔 Notificaciones:', state.permission);
    } else {
      console.warn('⚠️ Notificaciones no soportadas en este navegador');
    }

    // Cargar preferencia del usuario
    const settings = Storage.getSettings();
    state.enabled = settings.notificationsEnabled !== false;
  }

  // ====================================
  // PERMISOS
  // ====================================

  /**
   * Solicita permiso para mostrar notificaciones
   * @returns {Promise<string>} - 'granted', 'denied', 'default'
   */
  async function requestPermission() {
    if (!state.supported) {
      console.warn('Notificaciones no soportadas');
      return 'denied';
    }

    if (state.permission === 'granted') {
      return 'granted';
    }

    try {
      const permission = await Notification.requestPermission();
      state.permission = permission;
      
      if (permission === 'granted') {
        Toast.success('Notificaciones habilitadas', 'Recibirás alertas al completar Pomodoros');
      } else {
        Toast.info('Notificaciones deshabilitadas', 'Puedes habilitarlas en configuración');
      }
      
      return permission;
    } catch (error) {
      console.error('Error al solicitar permiso:', error);
      return 'denied';
    }
  }

  /**
   * Verifica si se puede mostrar notificaciones
   * @returns {boolean}
   */
  function canShow() {
    return state.supported && state.permission === 'granted' && state.enabled;
  }

  // ====================================
  // MOSTRAR NOTIFICACIONES
  // ====================================

  /**
   * Muestra una notificación
   * @param {string} title
   * @param {Object} options
   * @returns {Notification|null}
   */
  function show(title, options = {}) {
    // Verificar si se puede mostrar
    if (!canShow()) {
      // Fallback a modal
      showFallback(title, options.body || '');
      return null;
    }

    const defaults = {
      body: '',
      icon: '/assets/icons/logo.svg',
      badge: '/assets/icons/logo.svg',
      tag: 'studyflow',
      requireInteraction: false,
      silent: false
    };

    const config = { ...defaults, ...options };

    try {
      const notification = new Notification(title, config);

      // Event listeners
      notification.onclick = function() {
        window.focus();
        if (options.onClick) {
          options.onClick();
        }
        notification.close();
      };

      notification.onclose = function() {
        if (options.onClose) {
          options.onClose();
        }
      };

      notification.onerror = function(error) {
        console.error('Error en notificación:', error);
        if (options.onError) {
          options.onError(error);
        }
      };

      return notification;
    } catch (error) {
      console.error('Error al crear notificación:', error);
      showFallback(title, config.body);
      return null;
    }
  }

  /**
   * Notificación de Pomodoro completado
   * @param {string} type - 'work', 'shortBreak', 'longBreak'
   * @param {number} cycles
   */
  function pomodoroComplete(type, cycles) {
    const labels = {
      work: 'Sesión de Trabajo',
      shortBreak: 'Descanso Corto',
      longBreak: 'Descanso Largo'
    };

    const icons = {
      work: '🍅',
      shortBreak: '☕',
      longBreak: '🌟'
    };

    const title = `${icons[type]} ${labels[type]} Completada`;
    const body = type === 'work' 
      ? `¡Excelente trabajo! Llevas ${cycles} ciclos hoy.`
      : '¡Tómate un descanso merecido!';

    show(title, {
      body: body,
      tag: 'pomodoro-complete',
      requireInteraction: false
    });
  }

  /**
   * Notificación de tarea completada
   * @param {string} taskTitle
   */
  function taskComplete(taskTitle) {
    show('✓ Tarea Completada', {
      body: `Has completado: ${taskTitle}`,
      tag: 'task-complete'
    });
  }

  /**
   * Notificación de recordatorio
   * @param {string} title
   * @param {string} message
   */
  function reminder(title, message) {
    show(`📌 Recordatorio: ${title}`, {
      body: message,
      tag: 'reminder',
      requireInteraction: true
    });
  }

  /**
   * Notificación de logro/achievement
   * @param {string} achievementTitle
   * @param {string} description
   */
  function achievement(achievementTitle, description) {
    show(`🏆 ¡Logro Desbloqueado!`, {
      body: `${achievementTitle}: ${description}`,
      tag: 'achievement',
      requireInteraction: true
    });
  }

  // ====================================
  // FALLBACK (MODAL)
  // ====================================

  /**
   * Muestra un modal como fallback cuando no hay soporte de notificaciones
   * @param {string} title
   * @param {string} body
   */
  function showFallback(title, body) {
    // Crear modal simple
    const modalContent = `
      <div style="text-align: center; padding: 1rem;">
        <div style="font-size: 4rem; margin-bottom: 1rem;">🔔</div>
        <h3 style="margin-bottom: 1rem; color: var(--text-primary);">${title}</h3>
        <p style="color: var(--text-secondary);">${body}</p>
      </div>
    `;

    if (window.Modal) {
      Modal.show({
        title: 'Notificación',
        content: modalContent,
        size: 'small',
        actions: [
          {
            label: 'Aceptar',
            className: 'btn-primary'
          }
        ]
      });
    } else {
      // Fallback final: alert
      alert(`${title}\n\n${body}`);
    }
  }

  // ====================================
  // CONFIGURACIÓN
  // ====================================

  /**
   * Habilita las notificaciones
   */
  function enable() {
    state.enabled = true;
    
    // Guardar en settings
    const settings = Storage.getSettings();
    settings.notificationsEnabled = true;
    Storage.saveSettings(settings);

    // Solicitar permiso si es necesario
    if (state.supported && state.permission !== 'granted') {
      requestPermission();
    }
  }

  /**
   * Deshabilita las notificaciones
   */
  function disable() {
    state.enabled = false;
    
    // Guardar en settings
    const settings = Storage.getSettings();
    settings.notificationsEnabled = false;
    Storage.saveSettings(settings);
  }

  /**
   * Toggle de notificaciones
   * @returns {boolean} - Nuevo estado
   */
  function toggle() {
    if (state.enabled) {
      disable();
    } else {
      enable();
    }
    return state.enabled;
  }

  // ====================================
  // INFORMACIÓN
  // ====================================

  /**
   * Verifica si las notificaciones están soportadas
   * @returns {boolean}
   */
  function isSupported() {
    return state.supported;
  }

  /**
   * Obtiene el estado del permiso
   * @returns {string}
   */
  function getPermission() {
    return state.permission;
  }

  /**
   * Verifica si las notificaciones están habilitadas
   * @returns {boolean}
   */
  function isEnabled() {
    return state.enabled;
  }

  /**
   * Obtiene el estado completo
   * @returns {Object}
   */
  function getState() {
    return { ...state };
  }

  // ====================================
  // NOTIFICACIONES PROGRAMADAS
  // ====================================

  /**
   * Programa una notificación para el futuro
   * @param {string} title
   * @param {string} body
   * @param {number} delay - Milisegundos
   * @returns {number} - ID del timeout
   */
  function schedule(title, body, delay) {
    return setTimeout(() => {
      show(title, { body });
    }, delay);
  }

  /**
   * Cancela una notificación programada
   * @param {number} timeoutId
   */
  function cancel(timeoutId) {
    clearTimeout(timeoutId);
  }

  // ====================================
  // API PÚBLICA
  // ====================================
  return {
    init,
    requestPermission,
    show,
    pomodoroComplete,
    taskComplete,
    reminder,
    achievement,
    enable,
    disable,
    toggle,
    isSupported,
    getPermission,
    isEnabled,
    canShow,
    getState,
    schedule,
    cancel
  };
})();

// Exponer globalmente
window.Notification = NotificationComponent;