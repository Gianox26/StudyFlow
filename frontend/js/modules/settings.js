/**
 * STUDYFLOW - SETTINGS MODULE
 * js/modules/settings.js
 * 
 * Sistema de configuración y preferencias
 */

const SettingsModule = (function() {
  'use strict';

  // ====================================
  // ESTADO
  // ====================================
  let state = {
    settings: {},
    unsavedChanges: false
  };

  // ====================================
  // ELEMENTOS DEL DOM
  // ====================================
  let DOM = {};

  // ====================================
  // INICIALIZACIÓN
  // ====================================

  /**
   * Inicializa el módulo
   */
  function init() {
    console.log('⚙️ Inicializando Settings Module...');

    // Cargar configuración
    loadSettings();

    // Cachear elementos DOM si la vista está cargada
    cacheDOM();

    // Configurar event listeners
    setupEventListeners();

    console.log('✓ Settings Module listo');
  }

  /**
   * Cachea referencias a elementos del DOM
   */
  function cacheDOM() {
    // Estas referencias pueden no existir si no estamos en la vista de settings
    DOM.pomodoroWork = Utils.$('#settingPomodoroWork');
    DOM.pomodoroShortBreak = Utils.$('#settingPomodoroShortBreak');
    DOM.pomodoroLongBreak = Utils.$('#settingPomodoroLongBreak');
    DOM.autoStartBreaks = Utils.$('#settingAutoStartBreaks');
    DOM.autoStartPomodoros = Utils.$('#settingAutoStartPomodoros');
    DOM.soundEnabled = Utils.$('#settingSoundEnabled');
    DOM.notificationsEnabled = Utils.$('#settingNotificationsEnabled');
    DOM.theme = Utils.$('#settingTheme');
    DOM.saveBtn = Utils.$('#saveSettingsBtn');
    DOM.resetBtn = Utils.$('#resetSettingsBtn');
    DOM.exportBtn = Utils.$('#exportDataBtn');
    DOM.importBtn = Utils.$('#importDataBtn');
    DOM.importFile = Utils.$('#importFileInput');
    DOM.clearDataBtn = Utils.$('#clearDataBtn');
  }

  /**
   * Carga la configuración desde localStorage
   */
  function loadSettings() {
    state.settings = Storage.getSettings();
  }

  /**
   * Configura event listeners
   */
  function setupEventListeners() {
    // Botón guardar
    if (DOM.saveBtn) {
      DOM.saveBtn.addEventListener('click', saveSettings);
    }

    // Botón reset
    if (DOM.resetBtn) {
      DOM.resetBtn.addEventListener('click', resetToDefaults);
    }

    // Exportar datos
    if (DOM.exportBtn) {
      DOM.exportBtn.addEventListener('click', exportData);
    }

    // Importar datos
    if (DOM.importBtn) {
      DOM.importBtn.addEventListener('click', () => {
        if (DOM.importFile) {
          DOM.importFile.click();
        }
      });
    }

    if (DOM.importFile) {
      DOM.importFile.addEventListener('change', handleImport);
    }

    // Limpiar datos
    if (DOM.clearDataBtn) {
      DOM.clearDataBtn.addEventListener('click', clearAllData);
    }

    // Detectar cambios
    const inputs = [
      DOM.pomodoroWork, DOM.pomodoroShortBreak, DOM.pomodoroLongBreak,
      DOM.autoStartBreaks, DOM.autoStartPomodoros,
      DOM.soundEnabled, DOM.notificationsEnabled, DOM.theme
    ];

    inputs.forEach(input => {
      if (input) {
        input.addEventListener('change', () => {
          state.unsavedChanges = true;
          updateSaveButton();
        });
      }
    });
  }

  // ====================================
  // RENDERIZADO
  // ====================================

  /**
   * Renderiza la vista de configuración
   */
  function render() {
    // Aplicar valores actuales a los inputs
    if (DOM.pomodoroWork) {
      DOM.pomodoroWork.value = state.settings.pomodoroWork || 25;
    }
    if (DOM.pomodoroShortBreak) {
      DOM.pomodoroShortBreak.value = state.settings.pomodoroShortBreak || 5;
    }
    if (DOM.pomodoroLongBreak) {
      DOM.pomodoroLongBreak.value = state.settings.pomodoroLongBreak || 15;
    }
    if (DOM.autoStartBreaks) {
      DOM.autoStartBreaks.checked = state.settings.autoStartBreaks || false;
    }
    if (DOM.autoStartPomodoros) {
      DOM.autoStartPomodoros.checked = state.settings.autoStartPomodoros || false;
    }
    if (DOM.soundEnabled) {
      DOM.soundEnabled.checked = state.settings.soundEnabled !== false;
    }
    if (DOM.notificationsEnabled) {
      DOM.notificationsEnabled.checked = state.settings.notificationsEnabled !== false;
    }
    if (DOM.theme) {
      DOM.theme.value = state.settings.theme || 'dark';
    }

    state.unsavedChanges = false;
    updateSaveButton();
  }

  /**
   * Actualiza el botón de guardar
   */
  function updateSaveButton() {
    if (DOM.saveBtn) {
      if (state.unsavedChanges) {
        DOM.saveBtn.disabled = false;
        DOM.saveBtn.textContent = '💾 Guardar Cambios';
      } else {
        DOM.saveBtn.disabled = true;
        DOM.saveBtn.textContent = '✓ Guardado';
      }
    }
  }

  // ====================================
  // GESTIÓN DE CONFIGURACIÓN
  // ====================================

  /**
   * Guarda la configuración
   */
  function saveSettings() {
    // Recopilar valores de los inputs
    const newSettings = {
      pomodoroWork: parseInt(DOM.pomodoroWork?.value) || 25,
      pomodoroShortBreak: parseInt(DOM.pomodoroShortBreak?.value) || 5,
      pomodoroLongBreak: parseInt(DOM.pomodoroLongBreak?.value) || 15,
      autoStartBreaks: DOM.autoStartBreaks?.checked || false,
      autoStartPomodoros: DOM.autoStartPomodoros?.checked || false,
      soundEnabled: DOM.soundEnabled?.checked !== false,
      notificationsEnabled: DOM.notificationsEnabled?.checked !== false,
      theme: DOM.theme?.value || 'dark'
    };

    // Validar valores
    if (newSettings.pomodoroWork < 1 || newSettings.pomodoroWork > 60) {
      Toast.warning('Valor inválido', 'El tiempo de trabajo debe estar entre 1 y 60 minutos');
      return;
    }

    // Guardar en localStorage
    Storage.saveSettings(newSettings);
    state.settings = newSettings;
    state.unsavedChanges = false;

    // Actualizar UI
    updateSaveButton();

    // Notificar
    Toast.success('Configuración guardada', 'Los cambios se aplicarán en la próxima sesión');

    // Emitir evento
    if (window.Events) {
      Events.emit(Events.EVENTS.SETTINGS_CHANGE, newSettings);
    }

    // Aplicar cambios inmediatos
    applySettings();
  }

  /**
   * Aplica la configuración actual
   */
  function applySettings() {
    // Aplicar tema
    if (state.settings.theme) {
      document.body.classList.remove('theme-light', 'theme-dark');
      document.body.classList.add(`theme-${state.settings.theme}`);
    }

    // Notificar a otros módulos
    if (window.PomodoroModule) {
      // El módulo Pomodoro leerá la nueva configuración
    }
  }

  /**
   * Resetea a valores por defecto
   */
  function resetToDefaults() {
    Modal.confirm({
      title: 'Restaurar valores por defecto',
      message: '¿Estás seguro? Se perderán tus configuraciones personalizadas.',
      type: 'warning',
      confirmText: 'Restaurar',
      cancelText: 'Cancelar'
    }).then(confirmed => {
      if (confirmed) {
        const defaults = {
          pomodoroWork: 25,
          pomodoroShortBreak: 5,
          pomodoroLongBreak: 15,
          autoStartBreaks: false,
          autoStartPomodoros: false,
          soundEnabled: true,
          notificationsEnabled: true,
          theme: 'dark'
        };

        Storage.saveSettings(defaults);
        state.settings = defaults;
        
        render();
        applySettings();

        Toast.success('Configuración restaurada', 'Se aplicaron los valores por defecto');
      }
    });
  }

  // ====================================
  // IMPORTAR/EXPORTAR
  // ====================================

  /**
   * Exporta todos los datos
   */
  function exportData() {
    const data = Storage.exportData();
    Utils.downloadJSON(data, `studyflow-backup-${Date.now()}.json`);
    Toast.success('Datos exportados', 'Archivo descargado correctamente');

    // Emitir evento
    if (window.Events) {
      Events.emit(Events.EVENTS.DATA_EXPORT, data);
    }
  }

  /**
   * Maneja la importación de datos
   * @param {Event} event
   */
  function handleImport(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Verificar tipo de archivo
    if (file.type !== 'application/json') {
      Toast.error('Archivo inválido', 'Por favor selecciona un archivo JSON');
      return;
    }

    Utils.readFileAsText(file).then(content => {
      try {
        const data = JSON.parse(content);

        // Validar estructura básica
        if (!data.data || typeof data.data !== 'object') {
          throw new Error('Estructura de datos inválida');
        }

        // Confirmar importación
        Modal.confirm({
          title: 'Importar datos',
          message: '¿Estás seguro? Esto reemplazará todos tus datos actuales.',
          type: 'warning',
          confirmText: 'Importar',
          cancelText: 'Cancelar'
        }).then(confirmed => {
          if (confirmed) {
            // Importar datos
            const success = Storage.importData(data);

            if (success) {
              Toast.success('Datos importados', 'Recargando aplicación...');
              
              // Emitir evento
              if (window.Events) {
                Events.emit(Events.EVENTS.DATA_IMPORT, data);
              }

              // Recargar después de 1 segundo
              setTimeout(() => {
                window.location.reload();
              }, 1000);
            } else {
              Toast.error('Error al importar', 'No se pudieron importar los datos');
            }
          }
        });

      } catch (error) {
        console.error('Error al parsear JSON:', error);
        Toast.error('Archivo corrupto', 'El archivo no tiene un formato JSON válido');
      }
    }).catch(error => {
      console.error('Error al leer archivo:', error);
      Toast.error('Error al leer archivo', 'No se pudo leer el archivo seleccionado');
    });

    // Resetear input
    event.target.value = '';
  }

  /**
   * Limpia todos los datos de la aplicación
   */
  function clearAllData() {
    Modal.confirm({
      title: 'Eliminar todos los datos',
      message: '¿Estás COMPLETAMENTE seguro? Esta acción NO se puede deshacer. Se eliminarán todas tus tareas, materias, estadísticas y configuración.',
      type: 'danger',
      icon: '⚠️',
      confirmText: 'Sí, eliminar todo',
      cancelText: 'Cancelar'
    }).then(confirmed => {
      if (confirmed) {
        // Segunda confirmación
        Modal.prompt({
          title: 'Confirmación final',
          message: 'Escribe "ELIMINAR" para confirmar:',
          placeholder: 'ELIMINAR',
          confirmText: 'Eliminar',
          cancelText: 'Cancelar'
        }).then(input => {
          if (input === 'ELIMINAR') {
            Storage.clear();
            Toast.success('Datos eliminados', 'Recargando aplicación...');
            
            // Emitir evento
            if (window.Events) {
              Events.emit(Events.EVENTS.STORAGE_CLEAR);
            }

            setTimeout(() => {
              window.location.reload();
            }, 1000);
          } else {
            Toast.info('Cancelado', 'No se eliminaron los datos');
          }
        });
      }
    });
  }

  // ====================================
  // GETTERS/SETTERS
  // ====================================

  /**
   * Obtiene un valor de configuración
   * @param {string} key
   * @returns {*}
   */
  function get(key) {
    return state.settings[key];
  }

  /**
   * Establece un valor de configuración
   * @param {string} key
   * @param {*} value
   */
  function set(key, value) {
    state.settings[key] = value;
    state.unsavedChanges = true;
  }

  /**
   * Obtiene toda la configuración
   * @returns {Object}
   */
  function getAll() {
    return { ...state.settings };
  }

  // ====================================
  // API PÚBLICA
  // ====================================
  return {
    init,
    render,
    saveSettings,
    resetToDefaults,
    exportData,
    clearAllData,
    get,
    set,
    getAll,
    applySettings
  };
})();

// Exponer globalmente
window.SettingsModule = SettingsModule;