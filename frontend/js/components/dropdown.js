/**
 * STUDYFLOW - DROPDOWN COMPONENT
 * js/components/dropdown.js
 * 
 * Sistema de menús desplegables
 */

const DropdownComponent = (function() {
  'use strict';

  // ====================================
  // ESTADO
  // ====================================
  let activeDropdown = null;

  // ====================================
  // INICIALIZACIÓN
  // ====================================

  /**
   * Inicializa todos los dropdowns en la página
   */
  function init() {
    document.addEventListener('click', handleDocumentClick);
    
    // Cerrar con ESC
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && activeDropdown) {
        close(activeDropdown);
      }
    });

    console.log('📋 Dropdown Component inicializado');
  }

  // ====================================
  // CREAR DROPDOWN
  // ====================================

  /**
   * Crea un dropdown
   * @param {Object} options
   * @returns {HTMLElement}
   */
  function create(options = {}) {
    const defaults = {
      trigger: null,        // Elemento que abre el dropdown
      items: [],           // Array de items del menú
      position: 'bottom',  // 'bottom', 'top', 'left', 'right'
      align: 'right',      // 'left', 'right', 'center'
      closeOnClick: true
    };

    const config = { ...defaults, ...options };

    if (!config.trigger) {
      console.error('Dropdown requiere un trigger element');
      return null;
    }

    // Crear contenedor del dropdown
    const dropdown = Utils.createElement('div', { class: 'dropdown' });
    
    // Crear menú
    const menu = Utils.createElement('div', { 
      class: `dropdown-menu ${config.position} ${config.align}`
    });

    // Añadir items
    config.items.forEach(item => {
      if (item.divider) {
        menu.appendChild(Utils.createElement('div', { class: 'dropdown-divider' }));
      } else {
        const itemEl = Utils.createElement('button', {
          class: `dropdown-item ${item.className || ''} ${item.danger ? 'danger' : ''}`
        });

        if (item.icon) {
          itemEl.innerHTML = `<span>${item.icon}</span> ${item.label}`;
        } else {
          itemEl.textContent = item.label;
        }

        if (item.onClick) {
          itemEl.addEventListener('click', (e) => {
            e.stopPropagation();
            item.onClick(e);
            if (config.closeOnClick) {
              close(dropdown);
            }
          });
        }

        menu.appendChild(itemEl);
      }
    });

    dropdown.appendChild(menu);

    // Event listener del trigger
    config.trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      toggle(dropdown, config.trigger);
    });

    // Insertar después del trigger
    config.trigger.parentNode.insertBefore(dropdown, config.trigger.nextSibling);

    return dropdown;
  }

  // ====================================
  // CONTROL DE DROPDOWN
  // ====================================

  /**
   * Abre un dropdown
   * @param {HTMLElement} dropdown
   * @param {HTMLElement} trigger
   */
  function open(dropdown, trigger) {
    // Cerrar dropdown activo si hay uno
    if (activeDropdown && activeDropdown !== dropdown) {
      close(activeDropdown);
    }

    const menu = dropdown.querySelector('.dropdown-menu');
    if (!menu) return;

    // Posicionar el menú
    positionMenu(menu, trigger);

    // Mostrar menú
    Utils.addClass(menu, 'show');
    activeDropdown = dropdown;
  }

  /**
   * Cierra un dropdown
   * @param {HTMLElement} dropdown
   */
  function close(dropdown) {
    const menu = dropdown.querySelector('.dropdown-menu');
    if (menu) {
      Utils.removeClass(menu, 'show');
    }
    activeDropdown = null;
  }

  /**
   * Toggle de dropdown
   * @param {HTMLElement} dropdown
   * @param {HTMLElement} trigger
   */
  function toggle(dropdown, trigger) {
    const menu = dropdown.querySelector('.dropdown-menu');
    if (!menu) return;

    if (menu.classList.contains('show')) {
      close(dropdown);
    } else {
      open(dropdown, trigger);
    }
  }

  // ====================================
  // POSICIONAMIENTO
  // ====================================

  /**
   * Posiciona el menú relativo al trigger
   * @param {HTMLElement} menu
   * @param {HTMLElement} trigger
   */
  function positionMenu(menu, trigger) {
    const triggerRect = trigger.getBoundingClientRect();
    const menuRect = menu.getBoundingClientRect();
    const viewport = {
      width: window.innerWidth,
      height: window.innerHeight
    };

    // Reset position
    menu.style.top = '';
    menu.style.bottom = '';
    menu.style.left = '';
    menu.style.right = '';

    // Calcular posición vertical
    const spaceBelow = viewport.height - triggerRect.bottom;
    const spaceAbove = triggerRect.top;

    if (spaceBelow >= menuRect.height || spaceBelow >= spaceAbove) {
      // Abrir hacia abajo
      menu.style.top = '100%';
    } else {
      // Abrir hacia arriba
      menu.style.bottom = '100%';
    }

    // Calcular posición horizontal
    const spaceRight = viewport.width - triggerRect.right;
    const spaceLeft = triggerRect.left;

    if (spaceRight >= menuRect.width || spaceRight >= spaceLeft) {
      // Alinear a la derecha
      menu.style.right = '0';
    } else {
      // Alinear a la izquierda
      menu.style.left = '0';
    }
  }

  // ====================================
  // EVENT HANDLERS
  // ====================================

  /**
   * Maneja clicks en el document para cerrar dropdowns
   * @param {Event} e
   */
  function handleDocumentClick(e) {
    if (activeDropdown && !activeDropdown.contains(e.target)) {
      close(activeDropdown);
    }
  }

  // ====================================
  // UTILIDADES
  // ====================================

  /**
   * Cierra todos los dropdowns
   */
  function closeAll() {
    document.querySelectorAll('.dropdown-menu.show').forEach(menu => {
      Utils.removeClass(menu, 'show');
    });
    activeDropdown = null;
  }

  /**
   * Verifica si un dropdown está abierto
   * @param {HTMLElement} dropdown
   * @returns {boolean}
   */
  function isOpen(dropdown) {
    const menu = dropdown.querySelector('.dropdown-menu');
    return menu ? menu.classList.contains('show') : false;
  }

  // ====================================
  // API PÚBLICA
  // ====================================
  return {
    init,
    create,
    open,
    close,
    toggle,
    closeAll,
    isOpen
  };
})();

// Exponer globalmente
window.Dropdown = DropdownComponent;

// Auto-inicializar
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', DropdownComponent.init);
} else {
  DropdownComponent.init();
}