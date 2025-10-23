/**
 * STUDYFLOW - CONFIGURATION
 * js/data/config.js
 * 
 * Configuración global de la aplicación
 */

const AppConfig = (function() {
  'use strict';

  // ====================================
  // INFORMACIÓN DE LA APLICACIÓN
  // ====================================
  const APP_INFO = {
    name: 'StudyFlow',
    version: '2.0.0',
    author: 'Tu Nombre',
    description: 'Aplicación de productividad para universitarios',
    repository: 'https://github.com/tu-usuario/studyflow',
    license: 'MIT'
  };

  // ====================================
  // CONFIGURACIÓN DE API ✨ NUEVO
  // ====================================
  const API_CONFIG = {
    BASE_URL: 'http://localhost:3000/api',
    TIMEOUT: 30000,
    RETRY_ATTEMPTS: 3,
    USE_BACKEND: true // true = usar backend, false = usar localStorage
  };

  // ====================================
  // CONFIGURACIÓN DE POMODORO
  // ====================================
  const POMODORO_CONFIG = {
    // Tiempos en segundos (producción)
    work: 25 * 60,           // 25 minutos
    shortBreak: 5 * 60,      // 5 minutos
    longBreak: 15 * 60,      // 15 minutos
    
    // Tiempos en segundos (demo)
    workDemo: 25,            // 25 segundos
    shortBreakDemo: 5,       // 5 segundos
    longBreakDemo: 15,       // 15 segundos
    
    // Configuración de ciclos
    cyclesBeforeLongBreak: 4,
    
    // Etiquetas
    labels: {
      work: 'Sesión de Trabajo',
      shortBreak: 'Descanso Corto',
      longBreak: 'Descanso Largo'
    },
    
    // Configuración por defecto
    defaults: {
      autoStartBreaks: false,
      autoStartPomodoros: false,
      soundEnabled: true,
      notificationsEnabled: true,
      demoMode: false
    }
  };

  // ====================================
  // CONFIGURACIÓN DE TAREAS
  // ====================================
  const TASKS_CONFIG = {
    // Prioridades
    priorities: {
      low: { label: 'Baja', color: '#10b981', icon: '🟢' },
      medium: { label: 'Media', color: '#f59e0b', icon: '🟡' },
      high: { label: 'Alta', color: '#ef4444', icon: '🔴' }
    },
    
    // Filtros
    filters: ['all', 'active', 'completed'],
    
    // Configuración por defecto
    defaults: {
      priority: 'medium',
      showCompleted: true,
      sortBy: 'createdAt', // 'createdAt', 'dueDate', 'priority'
      sortOrder: 'desc'    // 'asc', 'desc'
    }
  };

  // ====================================
  // CONFIGURACIÓN DE CURSOS
  // ====================================
  const COURSES_CONFIG = {
    // Colores predeterminados
    colors: [
      '#6366f1', // Indigo
      '#ec4899', // Pink
      '#10b981', // Green
      '#f59e0b', // Amber
      '#ef4444', // Red
      '#06b6d4', // Cyan
      '#8b5cf6', // Purple
      '#14b8a6'  // Teal
    ],
    
    // Número de semestres
    maxSemesters: 10,
    
    // Créditos
    maxCredits: 20,
    minCredits: 0
  };

  // ====================================
  // CONFIGURACIÓN DE ESTADÍSTICAS
  // ====================================
  const STATS_CONFIG = {
    // Días a mostrar en gráficos
    daysToShow: 7,
    
    // Colores de gráficos
    chartColors: {
      primary: 'rgba(99, 102, 241, 0.8)',
      secondary: 'rgba(236, 72, 153, 0.8)',
      success: 'rgba(16, 185, 129, 0.8)',
      warning: 'rgba(245, 158, 11, 0.8)',
      danger: 'rgba(239, 68, 68, 0.8)'
    },
    
    // Configuración de Chart.js
    chartDefaults: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          labels: {
            color: '#cbd5e1'
          }
        }
      },
      scales: {
        y: {
          ticks: {
            color: '#64748b'
          },
          grid: {
            color: 'rgba(51, 65, 85, 0.3)'
          }
        },
        x: {
          ticks: {
            color: '#64748b'
          },
          grid: {
            display: false
          }
        }
      }
    }
  };

  // ====================================
  // CONFIGURACIÓN DE UI
  // ====================================
  const UI_CONFIG = {
    // Animaciones
    animations: {
      enabled: true,
      duration: 300
    },
    
    // Sidebar
    sidebar: {
      width: 260,
      collapsible: true
    },
    
    // Toast/Notificaciones
    toast: {
      duration: 3000,
      position: 'top-right'
    },
    
    // Modal
    modal: {
      closeOnBackdrop: true,
      closeOnEscape: true
    },
    
    // Tema
    theme: {
      default: 'dark',
      available: ['dark', 'light']
    }
  };

  // ====================================
  // CONFIGURACIÓN DE STORAGE
  // ====================================
  const STORAGE_CONFIG = {
    prefix: 'studyflow_',
    
    keys: {
      tasks: 'tasks',
      courses: 'courses',
      pomodoroCycles: 'pomodoro_cycles',
      pomodoroHistory: 'pomodoro_history',
      statistics: 'statistics',
      settings: 'settings',
      userData: 'user_data',
      lastSync: 'last_sync'
    },
    
    // Auto-save
    autoSave: true,
    autoSaveDelay: 500, // ms
    
    // Límites
    maxStorageSize: 5 * 1024 * 1024, // 5MB
    maxTasks: 1000,
    maxCourses: 50,
    maxHistory: 365 // días
  };

  // ====================================
  // MENSAJES Y TEXTOS
  // ====================================
  const MESSAGES = {
    // Errores
    errors: {
      storageNotAvailable: 'localStorage no está disponible. Los datos no se guardarán.',
      taskTitleRequired: 'El título de la tarea es requerido.',
      courseNameRequired: 'El nombre de la materia es requerido.',
      invalidData: 'Los datos son inválidos.',
      exportFailed: 'Error al exportar datos.',
      importFailed: 'Error al importar datos.',
      apiError: 'Error al conectar con el servidor.',
      unauthorized: 'Debes iniciar sesión para continuar.'
    },
    
    // Confirmaciones
    confirmations: {
      deleteTask: '¿Eliminar esta tarea?',
      deleteCourse: '¿Eliminar esta materia?',
      clearAllData: '¿Eliminar todos los datos? Esta acción no se puede deshacer.',
      clearCompleted: '¿Eliminar todas las tareas completadas?',
      logout: '¿Cerrar sesión?'
    },
    
    // Éxito
    success: {
      taskCreated: 'Tarea creada correctamente',
      taskUpdated: 'Tarea actualizada',
      taskDeleted: 'Tarea eliminada',
      courseCreated: 'Materia agregada',
      courseUpdated: 'Materia actualizada',
      courseDeleted: 'Materia eliminada',
      dataExported: 'Datos exportados correctamente',
      dataImported: 'Datos importados correctamente',
      pomodoroComplete: '¡Pomodoro completado!',
      loginSuccess: 'Inicio de sesión exitoso',
      registerSuccess: 'Registro exitoso',
      logoutSuccess: 'Sesión cerrada'
    },
    
    // Estados vacíos
    emptyStates: {
      noTasks: 'No hay tareas. ¡Agrega una para empezar!',
      noCourses: 'No hay materias registradas',
      noStats: 'No hay datos para mostrar',
      noHistory: 'Aún no has completado ningún Pomodoro'
    }
  };

  // ====================================
  // CONFIGURACIÓN DE DESARROLLO
  // ====================================
  const DEV_CONFIG = {
    debug: false,
    logLevel: 'info', // 'none', 'error', 'warn', 'info', 'debug'
    showPerformance: false,
    mockData: false
  };

  // ====================================
  // RUTAS DE LA APLICACIÓN
  // ====================================
  const ROUTES = {
    dashboard: '/dashboard',
    pomodoro: '/pomodoro',
    tasks: '/tasks',
    courses: '/courses',
    stats: '/stats',
    settings: '/settings',
    about: '/about',
    login: '/pages/login.html',
    register: '/pages/register.html'
  };

  // ====================================
  // ATAJOS DE TECLADO
  // ====================================
  const KEYBOARD_SHORTCUTS = {
    startPauseTimer: 'Space',
    resetTimer: 'r',
    addTask: 'n',
    search: 'ctrl+k',
    settings: 'ctrl+,',
    help: '?'
  };

  // ====================================
  // LOGROS/ACHIEVEMENTS
  // ====================================
  const ACHIEVEMENTS = {
    firstPomodoro: {
      id: 'first_pomodoro',
      title: 'Primer Pomodoro',
      description: 'Completa tu primer ciclo Pomodoro',
      icon: '🍅',
      condition: (stats) => stats.totalPomodoros >= 1
    },
    streak7: {
      id: 'streak_7',
      title: 'Racha de 7 días',
      description: 'Estudia 7 días consecutivos',
      icon: '🔥',
      condition: (stats) => stats.currentStreak >= 7
    },
    tasks50: {
      id: 'tasks_50',
      title: 'Productivo',
      description: 'Completa 50 tareas',
      icon: '✓',
      condition: (stats) => stats.totalTasksCompleted >= 50
    },
    pomodoro100: {
      id: 'pomodoro_100',
      title: 'Centenario',
      description: 'Completa 100 Pomodoros',
      icon: '💯',
      condition: (stats) => stats.totalPomodoros >= 100
    },
    allCourses: {
      id: 'all_courses',
      title: 'Organizado',
      description: 'Registra todas tus materias',
      icon: '📚',
      condition: (stats) => stats.totalCourses >= 5
    }
  };

  // ====================================
  // FUNCIONES DE CONFIGURACIÓN
  // ====================================

  /**
   * Obtiene un valor de configuración
   * @param {string} path - Ruta del valor (ej: 'pomodoro.work')
   * @returns {*}
   */
  function get(path) {
    const parts = path.split('.');
    let current = CONFIG;
    
    for (let part of parts) {
      if (current[part] === undefined) {
        console.warn(`Configuración no encontrada: ${path}`);
        return null;
      }
      current = current[part];
    }
    
    return current;
  }

  /**
   * Establece un valor de configuración
   * @param {string} path
   * @param {*} value
   */
  function set(path, value) {
    const parts = path.split('.');
    const last = parts.pop();
    let current = CONFIG;
    
    for (let part of parts) {
      if (!current[part]) {
        current[part] = {};
      }
      current = current[part];
    }
    
    current[last] = value;
  }

  /**
   * Exporta toda la configuración
   * @returns {Object}
   */
  function exportConfig() {
    return JSON.parse(JSON.stringify(CONFIG));
  }

  // ====================================
  // CONFIGURACIÓN CONSOLIDADA
  // ====================================
  const CONFIG = {
    app: APP_INFO,
    api: API_CONFIG,        // ✨ NUEVO
    pomodoro: POMODORO_CONFIG,
    tasks: TASKS_CONFIG,
    courses: COURSES_CONFIG,
    stats: STATS_CONFIG,
    ui: UI_CONFIG,
    storage: STORAGE_CONFIG,
    messages: MESSAGES,
    dev: DEV_CONFIG,
    routes: ROUTES,
    keyboard: KEYBOARD_SHORTCUTS,
    achievements: ACHIEVEMENTS
  };

  // ====================================
  // API PÚBLICA
  // ====================================
  return {
    ...CONFIG,
    get,
    set,
    exportConfig
  };
})();

// Exponer globalmente
window.AppConfig = AppConfig;