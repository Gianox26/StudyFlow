/**
 * STUDYFLOW - TOAST COMPONENT
 * js/components/toast.js
 * 
 * Sistema de notificaciones toast (estilo Snackbar)
 */

const ToastComponent = (function() {
  'use strict';

  const toasts = [];
  let container = null;

  /**
   * Inicializa el contenedor de toasts
   */
  function initContainer() {
    if (!container) {
      container = document.getElementById('toastContainer');
      if (!container) {
        container = Utils.createElement('div', {
          id: 'toastContainer',
          class: 'toast-container'
        });
        document.body.appendChild(container);
      }
    }
  }

  /**
   * Muestra un toast
   * @param {Object} options
   * @returns {Object} - API del toast
   */
  function show(options = {}) {
    initContainer();

    const defaults = {
      type: 'info', // 'success', 'error', 'warning', 'info'
      title: '',
      message: '',
      duration: 3000, // 0 = no auto-close
      closeable: true,
      position: 'top-right', // 'top-right', 'top-left', 'bottom-right', 'bottom-left'
      onClick: null,
      onClose: null
    };

    const config = { ...defaults, ...options };

    // Iconos según tipo
    const icons = {
      success: '✓',
      error: '✕',
      warning: '⚠',
      info: 'ℹ'
    };

    // Crear toast
    const toast = Utils.createElement('div', {
      class: `toast ${config.type}`
    });

    // Icono
    const iconEl = Utils.createElement('div', {
      class: 'toast-icon'
    }, icons[config.type]);

    // Contenido
    const content = Utils.createElement('div', { class: 'toast-content' });
    
    if (config.title) {
      const title = Utils.createElement('div', {
        class: 'toast-title'
      }, config.title);
      content.appendChild(title);
    }

    if (config.message) {
      const message = Utils.createElement('div', {
        class: 'toast-message'
      }, config.message);
      content.appendChild(message);
    }

    toast.appendChild(iconEl);
    toast.appendChild(content);

    // Botón de cerrar
    if (config.closeable) {
      const closeBtn = Utils.createElement('button', {
        class: 'toast-close',
        'aria-label': 'Cerrar notificación'
      }, '×');

      closeBtn.addEventListener('click', () => remove(toast));
      toast.appendChild(closeBtn);
    }

    // Barra de progreso si tiene duración
    if (config.duration > 0) {
      const progress = Utils.createElement('div', { class: 'toast-progress' });
      const progressBar = Utils.createElement('div', { class: 'toast-progress-bar' });
      progressBar.style.animationDuration = `${config.duration}ms`;
      progress.appendChild(progressBar);
      toast.appendChild(progress);
    }

    // Click en el toast
    if (config.onClick) {
      toast.style.cursor = 'pointer';
      toast.addEventListener('click', (e) => {
        if (!e.target.classList.contains('toast-close')) {
          config.onClick();
        }
      });
    }

    // Añadir al contenedor
    container.appendChild(toast);

    // Animación de entrada
    setTimeout(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateX(0)';
    }, 10);

    // Auto-cerrar
    let autoCloseTimeout = null;
    if (config.duration > 0) {
      autoCloseTimeout = setTimeout(() => {
        remove(toast);
      }, config.duration);
    }

    // Guardar referencia
    const toastObj = {
      element: toast,
      config,
      timeout: autoCloseTimeout
    };
    toasts.push(toastObj);

    // API del toast
    return {
      element: toast,
      close: () => remove(toast),
      update: (newOptions) => {
        if (newOptions.title) {
          const titleEl = toast.querySelector('.toast-title');
          if (titleEl) titleEl.textContent = newOptions.title;
        }
        if (newOptions.message) {
          const messageEl = toast.querySelector('.toast-message');
          if (messageEl) messageEl.textContent = newOptions.message;
        }
      }
    };
  }

  /**
   * Remueve un toast
   * @param {HTMLElement} toast
   */
  function remove(toast) {
    if (!toast || !toast.parentNode) return;

    // Buscar en array
    const index = toasts.findIndex(t => t.element === toast);
    if (index > -1) {
      const toastObj = toasts[index];
      
      // Limpiar timeout
      if (toastObj.timeout) {
        clearTimeout(toastObj.timeout);
      }

      // Callback onClose
      if (toastObj.config.onClose) {
        toastObj.config.onClose();
      }

      // Eliminar del array
      toasts.splice(index, 1);
    }

    // Animación de salida
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';

    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 300);
  }

  /**
   * Toast de éxito
   * @param {string} message
   * @param {string} title
   * @param {Object} options
   */
  function success(message, title = 'Éxito', options = {}) {
    return show({
      type: 'success',
      title: title,
      message: message,
      ...options
    });
  }

  /**
   * Toast de error
   * @param {string} message
   * @param {string} title
   * @param {Object} options
   */
  function error(message, title = 'Error', options = {}) {
    return show({
      type: 'error',
      title: title,
      message: message,
      duration: 5000, // Errores duran más
      ...options
    });
  }

  /**
   * Toast de advertencia
   * @param {string} message
   * @param {string} title
   * @param {Object} options
   */
  function warning(message, title = 'Advertencia', options = {}) {
    return show({
      type: 'warning',
      title: title,
      message: message,
      duration: 4000,
      ...options
    });
  }

  /**
   * Toast de información
   * @param {string} message
   * @param {string} title
   * @param {Object} options
   */
  function info(message, title = '', options = {}) {
    return show({
      type: 'info',
      title: title,
      message: message,
      ...options
    });
  }

  /**
   * Cierra todos los toasts
   */
  function clearAll() {
    [...toasts].forEach(toastObj => {
      remove(toastObj.element);
    });
  }

  /**
   * Obtiene todos los toasts activos
   * @returns {Array}
   */
  function getAll() {
    return toasts;
  }

  // ====================================
  // API PÚBLICA
  // ====================================
  return {
    show,
    success,
    error,
    warning,
    info,
    clearAll,
    getAll
  };
})();

// Exponer globalmente
window.Toast = ToastComponent;