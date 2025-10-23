/**
 * STUDYFLOW - POMODORO MODULE (API VERSION)
 * js/modules/pomodoro.js
 * 
 * Temporizador Pomodoro completamente funcional
 * ✨ MODIFICADO: Guarda sesiones en la base de datos
 */

const PomodoroModule = (function() {
  'use strict';

  // ====================================
  // CONFIGURACIÓN
  // ====================================
  const CONFIG = {
    work: 25 * 60,           // 25 minutos
    short: 5 * 60,           // 5 minutos
    long: 15 * 60,           // 15 minutos
    workDemo: 25,            // 25 segundos (demo)
    shortDemo: 5,
    longDemo: 15
  };

  const LABELS = {
    work: 'Sesión de Trabajo',
    short: 'Descanso Corto',
    long: 'Descanso Largo'
  };

  // ====================================
  // ESTADO
  // ====================================
  let state = {
    mode: 'work',            // 'work', 'short', 'long'
    timeLeft: CONFIG.work,
    totalTime: CONFIG.work,
    isRunning: false,
    isPaused: false,
    intervalId: null,
    cyclesCompleted: 0,
    cyclesCompletedToday: 0, // ✨ NUEVO
    demoMode: false,
    settings: {
      autoStartBreaks: false,
      soundEnabled: true,
      notificationsEnabled: true
    }
  };

  // ====================================
  // ELEMENTOS DEL DOM
  // ====================================
  let DOM = {};

  // ====================================
  // CALLBACKS
  // ====================================
  const callbacks = {
    onCycleComplete: [],
    onTick: [],
    onStart: [],
    onPause: [],
    onReset: []
  };

  // ====================================
  // INICIALIZACIÓN
  // ====================================

  /**
   * Inicializa el módulo
   */
  async function init() {
    console.log('🍅 Inicializando Pomodoro Module (API)...');

    // Cachear elementos DOM
    cacheDOM();

    // Cargar datos guardados ✨ MODIFICADO
    await loadState();

    // Configurar event listeners
    setupEventListeners();

    // Actualizar UI inicial
    updateDisplay();
    updateButtons();
    updateStats();

    console.log('✓ Pomodoro Module listo');
  }

  /**
   * Cachea referencias a elementos del DOM
   */
  function cacheDOM() {
    DOM.timerDisplay = Utils.$('#timerDisplay');
    DOM.timerLabel = Utils.$('#timerLabel');
    DOM.startBtn = Utils.$('#startTimer');
    DOM.pauseBtn = Utils.$('#pauseTimer');
    DOM.resetBtn = Utils.$('#resetTimer');
    DOM.modeBtns = Utils.$$('.mode-btn');
    DOM.pomoCycles = Utils.$('#pomoCycles');
    DOM.pomoTime = Utils.$('#pomoTime');
    DOM.timerProgress = Utils.$('.timer-progress');
    
    // Checkboxes de configuración
    DOM.autoStartBreaks = Utils.$('#autoStartBreaks');
    DOM.soundEnabled = Utils.$('#soundEnabled');
    DOM.notificationsEnabled = Utils.$('#notificationsEnabled');
  }

  /**
   * Carga el estado desde la API ✨ MODIFICADO
   */
  async function loadState() {
    try {
      // Cargar estadísticas de hoy
      const statsResponse = await API.pomodoro.getDailyStats();
      if (statsResponse.success) {
        state.cyclesCompletedToday = statsResponse.stats.work_sessions || 0;
        state.cyclesCompleted = state.cyclesCompletedToday;
        console.log(`📊 Pomodoros hoy: ${state.cyclesCompletedToday}`);
      }

      // Cargar configuración
      const settings = Storage.getSettings();
      state.settings = {
        autoStartBreaks: settings.autoStartBreaks || false,
        soundEnabled: settings.soundEnabled !== false,
        notificationsEnabled: settings.notificationsEnabled !== false
      };

      // Aplicar configuración a checkboxes
      if (DOM.autoStartBreaks) {
        DOM.autoStartBreaks.checked = state.settings.autoStartBreaks;
      }
      if (DOM.soundEnabled) {
        DOM.soundEnabled.checked = state.settings.soundEnabled;
      }
      if (DOM.notificationsEnabled) {
        DOM.notificationsEnabled.checked = state.settings.notificationsEnabled;
      }
    } catch (error) {
      console.error('Error al cargar estado de pomodoro:', error);
    }
  }

  /**
   * Configura event listeners
   */
  function setupEventListeners() {
    // Botones de control
    if (DOM.startBtn) {
      DOM.startBtn.addEventListener('click', start);
    }
    if (DOM.pauseBtn) {
      DOM.pauseBtn.addEventListener('click', pause);
    }
    if (DOM.resetBtn) {
      DOM.resetBtn.addEventListener('click', reset);
    }

    // Botones de modo
    DOM.modeBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const mode = e.currentTarget.dataset.mode;
        if (mode) {
          setMode(mode);
        }
      });
    });

    // Checkboxes de configuración
    if (DOM.autoStartBreaks) {
      DOM.autoStartBreaks.addEventListener('change', (e) => {
        state.settings.autoStartBreaks = e.target.checked;
        saveSettings();
      });
    }

    if (DOM.soundEnabled) {
      DOM.soundEnabled.addEventListener('change', (e) => {
        state.settings.soundEnabled = e.target.checked;
        saveSettings();
      });
    }

    if (DOM.notificationsEnabled) {
      DOM.notificationsEnabled.addEventListener('change', (e) => {
        state.settings.notificationsEnabled = e.target.checked;
        saveSettings();
        
        // Solicitar permiso si se activa
        if (e.target.checked && 'Notification' in window) {
          Notification.requestPermission();
        }
      });
    }

    // Atajos de teclado
    document.addEventListener('keydown', handleKeyboard);
  }

  /**
   * Maneja atajos de teclado
   */
  function handleKeyboard(e) {
    // Solo si estamos en la vista de Pomodoro
    if (!DOM.timerDisplay) return;

    // Espacio: Start/Pause
    if (e.code === 'Space' && !e.target.matches('input, textarea')) {
      e.preventDefault();
      if (state.isRunning) {
        pause();
      } else {
        start();
      }
    }

    // R: Reset
    if (e.key === 'r' || e.key === 'R') {
      if (!e.target.matches('input, textarea')) {
        reset();
      }
    }
  }

  // ====================================
  // FUNCIONES DEL TEMPORIZADOR
  // ====================================

  /**
   * Inicia el temporizador
   */
  function start() {
    if (state.isRunning) return;

    state.isRunning = true;
    state.isPaused = false;

    state.intervalId = setInterval(tick, 1000);

    updateButtons();
    triggerCallbacks('onStart');

    console.log('▶ Timer iniciado');
  }

  /**
   * Pausa el temporizador
   */
  function pause() {
    if (!state.isRunning) return;

    state.isRunning = false;
    state.isPaused = true;

    clearInterval(state.intervalId);
    state.intervalId = null;

    updateButtons();
    triggerCallbacks('onPause');

    console.log('⏸ Timer pausado');
  }

  /**
   * Reinicia el temporizador
   */
  function reset() {
    stop();
    state.timeLeft = state.totalTime;
    updateDisplay();
    triggerCallbacks('onReset');

    console.log('↻ Timer reiniciado');
  }

  /**
   * Detiene completamente el temporizador
   */
  function stop() {
    state.isRunning = false;
    state.isPaused = false;

    if (state.intervalId) {
      clearInterval(state.intervalId);
      state.intervalId = null;
    }

    updateButtons();
  }

  /**
   * Tick del temporizador (cada segundo)
   */
  function tick() {
    if (state.timeLeft > 0) {
      state.timeLeft--;
      updateDisplay();
      triggerCallbacks('onTick', state.timeLeft);
    } else {
      // Ciclo completado
      completeCycle();
    }
  }

  /**
   * Maneja la finalización de un ciclo ✨ MODIFICADO
   */
  async function completeCycle() {
    stop();

    // Guardar en la base de datos ✨ NUEVO
    try {
      await API.pomodoro.createSession({
        type: state.mode,
        duration: state.totalTime,
        completed: true,
        task_id: null, // TODO: integrar con tareas
        course_id: null // TODO: integrar con cursos
      });

      console.log('✅ Sesión guardada en la base de datos');
    } catch (error) {
      console.error('Error al guardar sesión:', error);
    }

    // Incrementar contador si es trabajo
    if (state.mode === 'work') {
      state.cyclesCompleted++;
      state.cyclesCompletedToday++;
    }

    updateStats();

    // Notificación
    showNotification();

    // Reproducir sonido
    playSound();

    // Toast
    Toast.success(
      `¡${LABELS[state.mode]} completada!`,
      'Pomodoro',
      { duration: 5000 }
    );

    // Callbacks
    triggerCallbacks('onCycleComplete', {
      mode: state.mode,
      cycles: state.cyclesCompleted
    });

    // Auto-cambiar modo
    if (state.settings.autoStartBreaks) {
      setTimeout(() => {
        autoSwitchMode();
        if (state.settings.autoStartBreaks) {
          start();
        }
      }, 2000);
    } else {
      autoSwitchMode();
    }

  // Actualizar dashboard
  if (window.AppMain) {
    if (window.AppMain.updateDashboardStats) {
      window.AppMain.updateDashboardStats();
    }
    if (window.AppMain.updateStreak) {
      window.AppMain.updateStreak(); // ✨ NUEVO: Actualizar racha
    }
  }

    console.log(`✓ Ciclo completado: ${state.mode}`);
  }

  /**
   * Cambia automáticamente al siguiente modo
   */
  function autoSwitchMode() {
    if (state.mode === 'work') {
      // Después de trabajo, ir a descanso
      // Cada 4 ciclos, descanso largo
      const nextMode = (state.cyclesCompleted % 4 === 0) ? 'long' : 'short';
      setMode(nextMode);
    } else {
      // Después de descanso, volver a trabajo
      setMode('work');
    }
  }

  /**
   * Cambia el modo del temporizador
   * @param {string} mode - 'work', 'short', 'long'
   */
  function setMode(mode) {
    if (!['work', 'short', 'long'].includes(mode)) {
      console.error('Modo inválido:', mode);
      return;
    }

    stop();

    state.mode = mode;
    const suffix = state.demoMode ? 'Demo' : '';
    const configKey = mode + suffix;
    state.totalTime = CONFIG[configKey] || CONFIG[mode];
    state.timeLeft = state.totalTime;

    updateDisplay();
    updateModeButtons();

    console.log(`🔄 Modo cambiado a: ${mode}`);
  }

  // ====================================
  // ACTUALIZACIÓN DE UI
  // ====================================

  /**
   * Actualiza el display del tiempo
   */
  function updateDisplay() {
    if (!DOM.timerDisplay) return;

    const formatted = Utils.formatTime(state.timeLeft);
    DOM.timerDisplay.textContent = formatted;

    if (DOM.timerLabel) {
      DOM.timerLabel.textContent = LABELS[state.mode];
    }

    // Actualizar progreso circular (si existe)
    updateProgress();

    // Actualizar título de la página
    document.title = state.isRunning 
      ? `${formatted} - ${LABELS[state.mode]}` 
      : 'StudyFlow - Pomodoro';
  }

  /**
   * Actualiza la barra de progreso circular
   */
  function updateProgress() {
    if (!DOM.timerProgress) return;

    const percent = ((state.totalTime - state.timeLeft) / state.totalTime) * 100;
    const circumference = 2 * Math.PI * 140; // radio = 140
    const offset = circumference - (percent / 100) * circumference;

    DOM.timerProgress.style.strokeDasharray = circumference;
    DOM.timerProgress.style.strokeDashoffset = offset;
  }

  /**
   * Actualiza el estado de los botones
   */
  function updateButtons() {
    if (!DOM.startBtn || !DOM.pauseBtn) return;

    if (state.isRunning) {
      DOM.startBtn.style.display = 'none';
      DOM.pauseBtn.style.display = 'inline-flex';
    } else {
      DOM.startBtn.style.display = 'inline-flex';
      DOM.pauseBtn.style.display = 'none';
    }
  }

  /**
   * Actualiza los botones de modo
   */
  function updateModeButtons() {
    DOM.modeBtns.forEach(btn => {
      const btnMode = btn.dataset.mode;
      if (btnMode === state.mode) {
        Utils.addClass(btn, 'active');
      } else {
        Utils.removeClass(btn, 'active');
      }
    });
  }

  /**
   * Actualiza las estadísticas ✨ MEJORADO
   */
  async function updateStats() {
    try {
      // Actualizar ciclos de hoy
      if (DOM.pomoCycles) {
        DOM.pomoCycles.textContent = state.cyclesCompletedToday;
      }

      // Actualizar tiempo total
      if (DOM.pomoTime) {
        const response = await API.pomodoro.getDailyStats();
        if (response.success) {
          const minutes = response.stats.total_minutes || 0;
          const hours = Math.floor(minutes / 60);
          const mins = Math.floor(minutes % 60);
          DOM.pomoTime.textContent = `${hours}h ${mins}m`;
        }
      }

      // ✨ NUEVO: Actualizar racha en tiempo real
      if (window.AppMain && window.AppMain.updateStreak) {
        window.AppMain.updateStreak();
      }

    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
    }
  }

  // ====================================
  // NOTIFICACIONES Y SONIDO
  // ====================================

  /**
   * Muestra notificación del navegador
   */
  function showNotification() {
    if (!state.settings.notificationsEnabled) return;

    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('🍅 Pomodoro', {
        body: `¡${LABELS[state.mode]} completada!`,
        icon: '/assets/icons/logo.svg',
        badge: '/assets/icons/logo.svg'
      });
    }
  }

  /**
   * Reproduce sonido de finalización
   */
  function playSound() {
    if (!state.settings.soundEnabled) return;

    // Crear audio context para tono simple
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 800;
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (e) {
      console.warn('No se pudo reproducir sonido:', e);
    }
  }

  // ====================================
  // PERSISTENCIA
  // ====================================

  /**
   * Guarda la configuración
   */
  function saveSettings() {
    const settings = Storage.getSettings();
    Storage.saveSettings({
      ...settings,
      ...state.settings
    });
  }

  // ====================================
  // SISTEMA DE CALLBACKS
  // ====================================

  /**
   * Registra un callback
   * @param {string} event
   * @param {Function} callback
   */
  function on(event, callback) {
    if (callbacks[event]) {
      callbacks[event].push(callback);
    }
  }

  /**
   * Dispara callbacks
   * @param {string} event
   * @param {*} data
   */
  function triggerCallbacks(event, data) {
    if (callbacks[event]) {
      callbacks[event].forEach(cb => cb(data));
    }
  }

  // ====================================
  // API PÚBLICA
  // ====================================
  return {
    init,
    start,
    pause,
    reset,
    setMode,
    getState: () => ({ ...state }),
    getCycles: () => state.cyclesCompleted,
    on
  };
})();

// Exponer globalmente
window.PomodoroModule = PomodoroModule;