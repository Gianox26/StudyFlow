/**
 * STUDYFLOW - MODAL COMPONENT
 * js/components/modal.js
 * 
 * Sistema de modales reutilizable
 */

const ModalComponent = (function() {
  'use strict';

  let currentModal = null;

  /**
   * Crea y muestra un modal
   * @param {Object} options - Configuración del modal
   * @returns {Object} - API del modal
   */
  function show(options = {}) {
    const defaults = {
      title: 'Modal',
      content: '',
      size: 'medium', // 'small', 'medium', 'large', 'fullscreen'
      closeButton: true,
      closeOnBackdrop: true,
      closeOnEscape: true,
      actions: [],
      onOpen: null,
      onClose: null
    };

    const config = { ...defaults, ...options };

    // Cerrar modal anterior si existe
    if (currentModal) {
      hide();
    }

    // Crear estructura del modal
    const backdrop = Utils.createElement('div', { 
      class: 'modal-backdrop',
      'aria-modal': 'true',
      role: 'dialog'
    });

    const modal = Utils.createElement('div', {
      class: `modal ${config.size === 'large' ? 'modal-lg' : ''} ${config.size === 'small' ? 'modal-sm' : ''} ${config.size === 'fullscreen' ? 'modal-fullscreen' : ''}`
    });

    // Header
    const header = Utils.createElement('div', { class: 'modal-header' });
    const title = Utils.createElement('h2', { class: 'modal-title' }, config.title);
    header.appendChild(title);

    if (config.closeButton) {
      const closeBtn = Utils.createElement('button', {
        class: 'modal-close',
        'aria-label': 'Cerrar modal'
      }, '×');
      
      closeBtn.addEventListener('click', () => hide());
      header.appendChild(closeBtn);
    }

    // Body
    const body = Utils.createElement('div', { class: 'modal-body' });
    
    if (typeof config.content === 'string') {
      body.innerHTML = config.content;
    } else if (config.content instanceof HTMLElement) {
      body.appendChild(config.content);
    }

    // Footer (si hay acciones)
    let footer = null;
    if (config.actions && config.actions.length > 0) {
      footer = Utils.createElement('div', { class: 'modal-footer' });
      
      config.actions.forEach(action => {
        const btn = Utils.createElement('button', {
          class: action.className || 'btn-secondary'
        }, action.label);

        btn.addEventListener('click', () => {
          if (action.onClick) {
            action.onClick();
          }
          if (action.closeOnClick !== false) {
            hide();
          }
        });

        footer.appendChild(btn);
      });
    }

    // Ensamblar modal
    modal.appendChild(header);
    modal.appendChild(body);
    if (footer) {
      modal.appendChild(footer);
    }

    backdrop.appendChild(modal);

    // Event listeners
    if (config.closeOnBackdrop) {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) {
          hide();
        }
      });
    }

    if (config.closeOnEscape) {
      const escapeHandler = (e) => {
        if (e.key === 'Escape') {
          hide();
          document.removeEventListener('keydown', escapeHandler);
        }
      };
      document.addEventListener('keydown', escapeHandler);
    }

    // Prevenir scroll del body
    document.body.style.overflow = 'hidden';

    // Añadir al DOM
    document.body.appendChild(backdrop);

    // Guardar referencia
    currentModal = {
      backdrop,
      modal,
      config
    };

    // Callback onOpen
    if (config.onOpen) {
      config.onOpen();
    }

    // API del modal
    return {
      element: modal,
      body: body,
      close: hide,
      updateContent: (newContent) => {
        if (typeof newContent === 'string') {
          body.innerHTML = newContent;
        } else if (newContent instanceof HTMLElement) {
          body.innerHTML = '';
          body.appendChild(newContent);
        }
      }
    };
  }

  /**
   * Cierra el modal actual
   */
  function hide() {
    if (!currentModal) return;

    const { backdrop, config } = currentModal;

    // Callback onClose
    if (config.onClose) {
      config.onClose();
    }

    // Restaurar scroll
    document.body.style.overflow = '';

    // Animación de salida
    backdrop.style.opacity = '0';
    
    setTimeout(() => {
      if (backdrop.parentNode) {
        backdrop.parentNode.removeChild(backdrop);
      }
      currentModal = null;
    }, 200);
  }

  /**
   * Modal de confirmación
   * @param {Object} options
   * @returns {Promise<boolean>}
   */
  function confirm(options = {}) {
    return new Promise((resolve) => {
      const defaults = {
        title: 'Confirmar acción',
        message: '¿Estás seguro de que deseas continuar?',
        confirmText: 'Confirmar',
        cancelText: 'Cancelar',
        type: 'warning', // 'warning', 'danger', 'success', 'info'
        icon: '⚠️'
      };

      const config = { ...defaults, ...options };

      const icons = {
        warning: '⚠️',
        danger: '🗑️',
        success: '✓',
        info: 'ℹ️'
      };

      const content = `
        <div class="modal-confirm ${config.type}">
          <div class="modal-icon">${config.icon || icons[config.type]}</div>
          <div class="modal-message">${config.message}</div>
          ${config.description ? `<div class="modal-description">${config.description}</div>` : ''}
        </div>
      `;

      show({
        title: config.title,
        content: content,
        size: 'small',
        closeButton: false,
        closeOnBackdrop: false,
        closeOnEscape: true,
        actions: [
          {
            label: config.cancelText,
            className: 'btn-secondary',
            onClick: () => resolve(false)
          },
          {
            label: config.confirmText,
            className: config.type === 'danger' ? 'btn-danger' : 'btn-primary',
            onClick: () => resolve(true)
          }
        ]
      });
    });
  }

  /**
   * Modal de alerta
   * @param {Object} options
   */
  function alert(options = {}) {
    const defaults = {
      title: 'Información',
      message: '',
      buttonText: 'Aceptar',
      type: 'info',
      icon: 'ℹ️'
    };

    const config = { ...defaults, ...options };

    const icons = {
      warning: '⚠️',
      danger: '❌',
      success: '✓',
      info: 'ℹ️'
    };

    const content = `
      <div class="modal-confirm ${config.type}">
        <div class="modal-icon">${config.icon || icons[config.type]}</div>
        <div class="modal-message">${config.message}</div>
      </div>
    `;

    return show({
      title: config.title,
      content: content,
      size: 'small',
      closeButton: true,
      actions: [
        {
          label: config.buttonText,
          className: 'btn-primary',
          onClick: () => {}
        }
      ]
    });
  }

  /**
   * Modal de prompt (input)
   * @param {Object} options
   * @returns {Promise<string|null>}
   */
  function prompt(options = {}) {
    return new Promise((resolve) => {
      const defaults = {
        title: 'Ingresa un valor',
        message: '',
        placeholder: '',
        defaultValue: '',
        inputType: 'text',
        confirmText: 'Aceptar',
        cancelText: 'Cancelar'
      };

      const config = { ...defaults, ...options };

      const inputId = 'modal-prompt-input-' + Date.now();

      const content = `
        <div class="modal-confirm">
          ${config.message ? `<p style="margin-bottom: 1rem; color: var(--text-secondary);">${config.message}</p>` : ''}
          <input 
            type="${config.inputType}" 
            id="${inputId}"
            class="form-input" 
            placeholder="${config.placeholder}"
            value="${config.defaultValue}"
            autofocus
          />
        </div>
      `;

      const modalInstance = show({
        title: config.title,
        content: content,
        size: 'small',
        closeButton: true,
        closeOnBackdrop: false,
        actions: [
          {
            label: config.cancelText,
            className: 'btn-secondary',
            onClick: () => resolve(null)
          },
          {
            label: config.confirmText,
            className: 'btn-primary',
            onClick: () => {
              const input = document.getElementById(inputId);
              resolve(input ? input.value : null);
            }
          }
        ],
        onOpen: () => {
          // Auto-focus en el input
          setTimeout(() => {
            const input = document.getElementById(inputId);
            if (input) {
              input.focus();
              input.select();
            }
          }, 100);
        }
      });

      // Enter para confirmar
      setTimeout(() => {
        const input = document.getElementById(inputId);
        if (input) {
          input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
              resolve(input.value);
              hide();
            }
          });
        }
      }, 100);
    });
  }

  /**
   * Verifica si hay un modal abierto
   * @returns {boolean}
   */
  function isOpen() {
    return currentModal !== null;
  }

  /**
   * Obtiene el modal actual
   * @returns {Object|null}
   */
  function getCurrent() {
    return currentModal;
  }

  // ====================================
  // API PÚBLICA
  // ====================================
  return {
    show,
    hide,
    confirm,
    alert,
    prompt,
    isOpen,
    getCurrent
  };
})();

// Exponer globalmente
window.Modal = ModalComponent;