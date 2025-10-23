/**
 * STUDYFLOW - MAIN APP
 * js/app.js
 * 
 * Inicializador principal de la aplicación
 * ✨ MODIFICADO: Agregada verificación de autenticación
 */

(function() {
  'use strict';

  // ====================================
  // ESTADO GLOBAL DE LA APLICACIÓN
  // ====================================
  const AppState = {
    currentView: 'dashboard',
    initialized: false,
    sidebarOpen: true,
    userData: null,
    settings: null
  };

  // ====================================
  // REFERENCIAS AL DOM
  // ====================================
  const DOM = {
    viewContainer: null,
    pageTitle: null,
    pageSubtitle: null,
    navItems: null,
    menuToggle: null,
    sidebar: null,
    settingsBtn: null,
    exportBtn: null,
    streakCount: null,
    logoutBtn: null  // ✨ NUEVO
  };

  // ====================================
  // INICIALIZACIÓN
  // ====================================

  /**
   * Inicializa la aplicación
   * ✨ MODIFICADO: Agregada verificación de autenticación
   */
  async function init() {
    console.log('🚀 Iniciando StudyFlow...');

    // ============================================
    // 🔐 VERIFICAR AUTENTICACIÓN ✨ NUEVO
    // ============================================
    const isAuthenticated = await Auth.requireAuth();
    
    if (!isAuthenticated) {
      // Redirige a login (ya lo hace requireAuth)
      return;
    }

    // Usuario autenticado, continuar con la inicialización normal
    const user = Auth.getUser();
    console.log('✅ Usuario autenticado:', user.username);

    // Verificar si localStorage está disponible
    if (!Storage.isAvailable()) {
      showError('localStorage no está disponible. La aplicación no funcionará correctamente.');
      return;
    }

    // Cachear elementos del DOM
    cacheDOM();

    // Cargar configuración y datos de usuario ✨ MODIFICADO
    await loadUserData();

    // Configurar event listeners
    setupEventListeners();

    // Inicializar componentes
    initializeComponents();

    // Cargar vista inicial
    loadView('dashboard');

    // Actualizar racha
    updateStreak();

    // Marcar como inicializado
    AppState.initialized = true;

    console.log('✅ StudyFlow inicializado correctamente');
  }

  /**
   * Cachea referencias a elementos del DOM
   */
  function cacheDOM() {
    DOM.viewContainer = Utils.$('#viewContainer');
    DOM.pageTitle = Utils.$('#pageTitle');
    DOM.pageSubtitle = Utils.$('#pageSubtitle');
    DOM.navItems = Utils.$$('.nav-item');
    DOM.menuToggle = Utils.$('#menuToggle');
    DOM.sidebar = Utils.$('#sidebar');
    DOM.settingsBtn = Utils.$('#settingsBtn');
    DOM.exportBtn = Utils.$('#exportBtn');
    DOM.streakCount = Utils.$('#streakCount');
    DOM.logoutBtn = Utils.$('#logoutBtn');  // ✨ NUEVO
  }

  /**
   * Carga datos de usuario y configuración
   * ✨ MODIFICADO: Ahora usa datos del usuario autenticado
   */
  async function loadUserData() {
    // Obtener usuario autenticado
    const user = Auth.getUser();
    AppState.userData = {
      name: user.full_name,
      username: user.username,
      email: user.email,
      university: user.university,
      semester: user.semester,
      avatar: user.avatar || '👤',
      joinDate: user.created_at
    };
    
    AppState.settings = Storage.getSettings();
    
    console.log('👤 Usuario:', AppState.userData.name);
  }

  /**
   * Configura todos los event listeners
   */
  function setupEventListeners() {
    // Navegación
    DOM.navItems.forEach(navItem => {
      navItem.addEventListener('click', handleNavigation);
    });

    // Toggle del menú móvil
    if (DOM.menuToggle) {
      DOM.menuToggle.addEventListener('click', toggleSidebar);
    }

    // Botón de configuración
    if (DOM.settingsBtn) {
      DOM.settingsBtn.addEventListener('click', showSettings);
    }

    // Botón de exportar
    if (DOM.exportBtn) {
      DOM.exportBtn.addEventListener('click', exportData);
    }

    // Botón de logout ✨ NUEVO
    if (DOM.logoutBtn) {
      DOM.logoutBtn.addEventListener('click', handleLogout);
    }

    // Cerrar sidebar al hacer click fuera (móvil)
    document.addEventListener('click', (e) => {
      if (window.innerWidth <= 768 && 
          AppState.sidebarOpen && 
          !DOM.sidebar.contains(e.target) && 
          !DOM.menuToggle.contains(e.target)) {
        closeSidebar();
      }
    });

    // Manejo de teclas
    document.addEventListener('keydown', handleKeyboard);

    // Responsive
    window.addEventListener('resize', Utils.debounce(handleResize, 250));
  }

  /**
   * Inicializa componentes de la aplicación
   */
  function initializeComponents() {
    console.log('🔧 Inicializando componentes...');
  }

  // ====================================
  // NAVEGACIÓN
  // ====================================

  /**
   * Maneja la navegación entre vistas
   * @param {Event} e
   */
  function handleNavigation(e) {
    e.preventDefault();
    
    const navItem = e.currentTarget;
    const view = navItem.dataset.view;
    
    if (view && view !== AppState.currentView) {
      loadView(view);
    }

    // Cerrar sidebar en móvil
    if (window.innerWidth <= 768) {
      closeSidebar();
    }
  }

  /**
   * Carga una vista específica
   * @param {string} viewName
   */
  function loadView(viewName) {
    console.log(`📄 Cargando vista: ${viewName}`);

    // Actualizar navegación activa
    DOM.navItems.forEach(item => {
      if (item.dataset.view === viewName) {
        Utils.addClass(item, 'active');
      } else {
        Utils.removeClass(item, 'active');
      }
    });

    // Actualizar título
    updatePageTitle(viewName);

    // Limpiar contenedor
    DOM.viewContainer.innerHTML = '';

    // Cargar vista correspondiente
    switch(viewName) {
      case 'dashboard':
        loadDashboard();
        break;
      case 'pomodoro':
        loadPomodoro();
        break;
      case 'tasks':
        loadTasks();
        break;
      case 'courses':
        loadCourses();
        break;
      case 'stats':
        loadStatistics();
        break;
      default:
        loadDashboard();
    }

    // Actualizar estado
    AppState.currentView = viewName;

    // Guardar en historial del navegador
    window.history.pushState({ view: viewName }, '', `#${viewName}`);
  }

  /**
   * Actualiza el título de la página
   * @param {string} viewName
   */
  function updatePageTitle(viewName) {
    const titles = {
      dashboard: { title: 'Dashboard', subtitle: 'Tu resumen de productividad' },
      pomodoro: { title: 'Pomodoro Timer', subtitle: 'Mantén el enfoque con intervalos' },
      tasks: { title: 'Tareas', subtitle: 'Gestiona tus pendientes' },
      courses: { title: 'Materias', subtitle: 'Organiza tus cursos' },
      stats: { title: 'Estadísticas', subtitle: 'Visualiza tu progreso' }
    };

    const info = titles[viewName] || titles.dashboard;
    DOM.pageTitle.textContent = info.title;
    DOM.pageSubtitle.textContent = info.subtitle;
  }

  // ====================================
  // CARGA DE VISTAS
  // ====================================

/**
 * Carga la vista de Dashboard
 */
async function loadDashboard() {
  DOM.viewContainer.innerHTML = `
    <div class="dashboard-view">
      <div class="welcome-section">
        <h2>¡Hola, ${AppState.userData.name}! 👋</h2>
        <p>Bienvenido a tu espacio de productividad</p>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon">🍅</div>
          <div class="stat-info">
            <div class="stat-value" id="totalPomodoros">⏳</div>
            <div class="stat-label">Pomodoros hoy</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">✓</div>
          <div class="stat-info">
            <div class="stat-value" id="completedTasks">⏳</div>
            <div class="stat-label">Tareas completadas</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">⏱️</div>
          <div class="stat-info">
            <div class="stat-value" id="studyTime">⏳</div>
            <div class="stat-label">Tiempo de estudio</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">🔥</div>
          <div class="stat-info">
            <div class="stat-value" id="currentStreak">⏳</div>
            <div class="stat-label">Días de racha</div>
          </div>
        </div>
      </div>

      <div class="quick-actions">
        <h3>Acciones Rápidas</h3>
        <div class="action-buttons">
          <button class="action-btn" onclick="AppMain.loadView('pomodoro')">
            <span class="action-icon">🍅</span>
            <span>Iniciar Pomodoro</span>
          </button>
          <button class="action-btn" onclick="AppMain.loadView('tasks')">
            <span class="action-icon">➕</span>
            <span>Nueva Tarea</span>
          </button>
          <button class="action-btn" onclick="AppMain.loadView('courses')">
            <span class="action-icon">📚</span>
            <span>Ver Materias</span>
          </button>
        </div>
      </div>

      <div class="recent-activity">
        <h3>Actividad Reciente</h3>
        <div id="recentActivityList" class="activity-list">
          <p class="empty-state">Cargando actividad...</p>
        </div>
      </div>
    </div>
  `;

// Cargar datos del dashboard desde la API
await updateDashboardStats();
  
// ✨ NUEVO: Cargar actividad reciente
await loadRecentActivity();
}

  /**
   * Carga la actividad reciente
   */
  async function loadRecentActivity() {
    try {
      console.log('📝 Cargando actividad reciente...');
      
      const activityList = Utils.$('#recentActivityList');
      if (!activityList) return;

      // Obtener datos recientes
      const [sessionsResponse, tasksResponse] = await Promise.all([
        API.pomodoro.getSessions(5),
        API.tasks.getAll('all')
      ]);

      console.log('🍅 Sesiones:', sessionsResponse);
      console.log('✅ Tareas:', tasksResponse);

      const activities = [];

      // Procesar sesiones de pomodoro
      if (sessionsResponse.success && sessionsResponse.sessions) {
        sessionsResponse.sessions.forEach(session => {
          activities.push({
            type: 'pomodoro',
            timestamp: session.started_at,
            data: session
          });
        });
      }

      // Procesar tareas
      if (tasksResponse.success && tasksResponse.tasks) {
        tasksResponse.tasks.forEach(task => {
          activities.push({
            type: 'task', 
            timestamp: task.completed ? task.completed_at : task.created_at,
            data: task
          });
        });
      }

      // Ordenar por fecha (más reciente primero)
      activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      
      // Tomar solo las 5 más recientes
      const recentActivities = activities.slice(0, 5);

      console.log('📊 Actividades a mostrar:', recentActivities);

      // Renderizar actividad
      renderActivityList(activityList, recentActivities);

    } catch (error) {
      console.error('Error cargando actividad reciente:', error);
      const activityList = Utils.$('#recentActivityList');
      if (activityList) {
        activityList.innerHTML = '<p class="empty-state">Error al cargar actividad</p>';
      }
    }
  }

  /**
   * Renderiza la lista de actividad
   */
  function renderActivityList(container, activities) {
    if (activities.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <p>📝 No hay actividad reciente</p>
          <small>Completa pomodoros o tareas para ver actividad aquí</small>
        </div>
      `;
      return;
    }

    const html = activities.map(activity => {
      if (activity.type === 'pomodoro') {
        return renderPomodoroActivity(activity.data);
      } else if (activity.type === 'task') {
        return renderTaskActivity(activity.data);
      }
    }).join('');

    container.innerHTML = html;
  }

  /**
   * Renderiza actividad de pomodoro
   */
  function renderPomodoroActivity(session) {
    const timeAgo = Utils.timeAgo(session.started_at);
    const duration = Math.floor(session.duration / 60); // Convertir a minutos
    const sessionType = session.type === 'work' ? 'Trabajo' : 
                      session.type === 'short_break' ? 'Descanso Corto' : 'Descanso Largo';
    
    return `
      <div class="activity-item">
        <div class="activity-icon">🍅</div>
        <div class="activity-content">
          <div class="activity-title">Sesión de ${sessionType} completada</div>
          <div class="activity-details">
            ${duration} minutos • ${session.completed ? '✅ Completada' : '⏳ En progreso'}
          </div>
          <div class="activity-time">${timeAgo}</div>
        </div>
      </div>
    `;
  }

  /**
   * Renderiza actividad de tarea
   */
  function renderTaskActivity(task) {
    const timeAgo = Utils.timeAgo(task.completed ? task.completed_at : task.created_at);
    const action = task.completed ? 'completada' : 'creada';
    const priorityLabel = task.priority === 'high' ? '🔥 Alta prioridad' : 
                        task.priority === 'medium' ? '📌 Media prioridad' : '📋 Baja prioridad';
    
    return `
      <div class="activity-item">
        <div class="activity-icon">${task.completed ? '✅' : '📝'}</div>
        <div class="activity-content">
          <div class="activity-title">Tarea "${task.title}" ${action}</div>
          <div class="activity-details">
            ${priorityLabel} ${task.course_name ? `• ${task.course_name}` : ''}
          </div>
          <div class="activity-time">${timeAgo}</div>
        </div>
      </div>
    `;
  }

/**
 * Renderiza la lista de actividad
 */
function renderActivityList(container, activities) {
  if (activities.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p>📝 No hay actividad reciente</p>
        <small>Completa pomodoros o tareas para ver actividad aquí</small>
      </div>
    `;
    return;
  }

  const html = activities.map(activity => {
    if (activity.type === 'pomodoro') {
      return renderPomodoroActivity(activity.data);
    } else if (activity.type === 'task') {
      return renderTaskActivity(activity.data);
    }
  }).join('');

  container.innerHTML = html;
}

/**
 * Renderiza actividad de pomodoro
 */
function renderPomodoroActivity(session) {
  const timeAgo = Utils.timeAgo(session.started_at);
  const duration = Math.floor(session.duration / 60); // Convertir a minutos
  const sessionType = session.type === 'work' ? 'Trabajo' : 
                      session.type === 'short_break' ? 'Descanso Corto' : 'Descanso Largo';
  
  return `
    <div class="activity-item">
      <div class="activity-icon">🍅</div>
      <div class="activity-content">
        <div class="activity-title">Sesión de ${sessionType} completada</div>
        <div class="activity-details">
          ${duration} minutos • ${session.completed ? '✅ Completada' : '⏳ En progreso'}
        </div>
        <div class="activity-time">${timeAgo}</div>
      </div>
    </div>
  `;
}

/**
 * Renderiza actividad de tarea
 */
function renderTaskActivity(task) {
  const timeAgo = Utils.timeAgo(task.completed ? task.completed_at : task.created_at);
  const action = task.completed ? 'completada' : 'creada';
  const priorityLabel = task.priority === 'high' ? '🔥 Alta prioridad' : 
                        task.priority === 'medium' ? '📌 Media prioridad' : '📋 Baja prioridad';
  
  return `
    <div class="activity-item">
      <div class="activity-icon">${task.completed ? '✅' : '📝'}</div>
      <div class="activity-content">
        <div class="activity-title">Tarea "${task.title}" ${action}</div>
        <div class="activity-details">
          ${priorityLabel} ${task.course_name ? `• ${task.course_name}` : ''}
        </div>
        <div class="activity-time">${timeAgo}</div>
      </div>
    </div>
  `;
}

  /**
   * Carga la vista de Pomodoro
   */
  function loadPomodoro() {
    DOM.viewContainer.innerHTML = `
      <div class="pomodoro-view">
        <div class="pomodoro-card">
          <div class="mode-selector">
            <button class="mode-btn active" data-mode="work">Trabajo</button>
            <button class="mode-btn" data-mode="short">Descanso Corto</button>
            <button class="mode-btn" data-mode="long">Descanso Largo</button>
          </div>

          <div class="timer-display">
            <div class="timer-circle">
              <svg class="timer-svg" width="300" height="300">
                <circle class="timer-bg" cx="150" cy="150" r="140"></circle>
                <circle class="timer-progress" cx="150" cy="150" r="140"></circle>
              </svg>
              <div class="timer-content">
                <div class="timer-time" id="timerDisplay">25:00</div>
                <div class="timer-label" id="timerLabel">Sesión de Trabajo</div>
              </div>
            </div>
          </div>

          <div class="timer-controls">
            <button class="btn-control btn-start" id="startTimer">
              <span>▶</span> Iniciar
            </button>
            <button class="btn-control btn-pause" id="pauseTimer" style="display: none;">
              <span>⏸</span> Pausar
            </button>
            <button class="btn-control btn-reset" id="resetTimer">
              <span>↻</span> Reiniciar
            </button>
          </div>

          <div class="pomodoro-stats">
            <div class="pomo-stat">
              <span class="pomo-stat-label">Ciclos hoy:</span>
              <span class="pomo-stat-value" id="pomoCycles">0</span>
            </div>
            <div class="pomo-stat">
              <span class="pomo-stat-label">Tiempo total:</span>
              <span class="pomo-stat-value" id="pomoTime">0h 0m</span>
            </div>
          </div>
        </div>

        <div class="pomodoro-settings-card">
          <h3>Configuración Rápida</h3>
          <label class="checkbox-label">
            <input type="checkbox" id="autoStartBreaks">
            <span>Iniciar descansos automáticamente</span>
          </label>
          <label class="checkbox-label">
            <input type="checkbox" id="soundEnabled" checked>
            <span>Habilitar sonidos</span>
          </label>
          <label class="checkbox-label">
            <input type="checkbox" id="notificationsEnabled" checked>
            <span>Habilitar notificaciones</span>
          </label>
        </div>
      </div>
    `;

    // Inicializar módulo Pomodoro si existe
    if (window.PomodoroModule && typeof window.PomodoroModule.init === 'function') {
      window.PomodoroModule.init();
    }
  }

  /**
   * Carga la vista de Tareas
   */
  function loadTasks() {
    DOM.viewContainer.innerHTML = `
      <div class="tasks-view">
        <div class="tasks-header">
          <div class="tasks-filters">
            <button class="filter-btn active" data-filter="all">Todas</button>
            <button class="filter-btn" data-filter="active">Activas</button>
            <button class="filter-btn" data-filter="completed">Completadas</button>
          </div>
          <button class="btn-primary" id="addTaskBtn">
            <span>➕</span> Nueva Tarea
          </button>
        </div>

        <div class="tasks-container">
          <div id="tasksList" class="tasks-list">
            <p class="empty-state">No hay tareas. ¡Crea una para empezar!</p>
          </div>
        </div>
      </div>
    `;

    // Inicializar módulo de Tareas si existe
    if (window.TasksModule && typeof window.TasksModule.init === 'function') {
      window.TasksModule.init();
    } else {
      // Temporal: cargar tareas básicas
      loadTasksTemporary();
    }
  }

  /**
   * Carga la vista de Materias
   */
  function loadCourses() {
    DOM.viewContainer.innerHTML = `
      <div class="courses-view">
        <div class="courses-header">
          <h2>Mis Materias</h2>
          <button class="btn-primary" id="addCourseBtn">
            <span>➕</span> Nueva Materia
          </button>
        </div>

        <div class="courses-grid" id="coursesList">
          <p class="empty-state">No hay materias registradas</p>
        </div>
      </div>
    `;

    // Inicializar módulo de Cursos si existe
    if (window.CoursesModule && typeof window.CoursesModule.init === 'function') {
      window.CoursesModule.init();
    } else {
      loadCoursesTemporary();
    }
  }

  /**
 * Carga la vista de Estadísticas
 */
    function loadStatistics() {
    DOM.viewContainer.innerHTML = `
      <div class="stats-view">
        <h2>Estadísticas de Productividad</h2>

        <div class="charts-container">
          <div class="chart-card">
            <h3>Pomodoros por Día</h3>
            <canvas id="pomodorosChart" width="400" height="200"></canvas>
          </div>

          <div class="chart-card">
            <h3>Tareas Completadas</h3>
            <canvas id="tasksChart" width="400" height="200"></canvas>
          </div>

          <div class="chart-card full-width">
            <h3>Tiempo de Estudio por Materia</h3>
            <canvas id="coursesChart" width="600" height="200"></canvas>
          </div>
        </div>

        <div class="stats-summary">
          <h3>Resumen General</h3>
          <div class="summary-grid">
            <div class="summary-item">
              <span class="summary-label">Total Pomodoros:</span>
              <span class="summary-value" id="totalPomodoros">Cargando...</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Horas de Estudio:</span>
              <span class="summary-value" id="totalHours">Cargando...</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Tareas Completadas:</span>
              <span class="summary-value" id="totalTasksCompleted">Cargando...</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Racha Máxima:</span>
              <span class="summary-value" id="maxStreak">Cargando...</span>
            </div>
          </div>
        </div>
      </div>
    `;

    // Esperar a que el DOM se actualice
    setTimeout(() => {
      loadStatsData();
      
      // Forzar la inicialización de gráficos
      initChartsManually();
    }, 100);
  }

  // Función para inicializar gráficos manualmente
  function initChartsManually() {
    console.log('🎨 Inicializando gráficos manualmente...');
    
    // Verificar que todos los canvas existan
    const canvases = {
      pomodoros: document.getElementById('pomodorosChart'),
      tasks: document.getElementById('tasksChart'), 
      courses: document.getElementById('coursesChart')
    };
    
    console.log('Canvas disponibles:', canvases);
    
    // Si el módulo existe, usarlo
    if (window.StatsModule && typeof window.StatsModule.init === 'function') {
      console.log('✅ Usando StatsModule para gráficos');
      window.StatsModule.init();
    } else {
      console.log('⚠️ StatsModule no disponible, creando gráficos básicos');
      createBasicCharts();
    }
  }

  // Crear gráficos básicos como fallback
  function createBasicCharts() {
    // Gráfico de pomodoros básico
    const pomodoroCtx = document.getElementById('pomodorosChart')?.getContext('2d');
    if (pomodoroCtx) {
      new Chart(pomodoroCtx, {
        type: 'bar',
        data: {
          labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
          datasets: [{
            label: 'Pomodoros',
            data: [3, 5, 2, 8, 4, 1, 0],
            backgroundColor: '#4f46e5'
          }]
        }
      });
    }
    
    // Gráfico de tareas básico
    const tasksCtx = document.getElementById('tasksChart')?.getContext('2d');
    if (tasksCtx) {
      new Chart(tasksCtx, {
        type: 'doughnut',
        data: {
          labels: ['Completadas', 'Pendientes'],
          datasets: [{
            data: [12, 8],
            backgroundColor: ['#10b981', '#6b7280']
          }]
        }
      });
    }
  }

    /**
   * Carga datos para las estadísticas
   */
  async function loadStatsData() {
    try {
      console.log('📊 Cargando datos de estadísticas...');
      const response = await API.stats.getDashboard();
      
      if (response.success) {
        console.log('✅ Datos recibidos:', response.stats);
        updateStatsUI(response.stats);
      }
    } catch (error) {
      console.error('❌ Error cargando estadísticas:', error);
      // Fallback a datos locales
      loadStatsFromLocalStorage();
    }
  }

  /**
   * Actualiza la UI con los datos de estadísticas
   */
  function updateStatsUI(stats) {
    const elements = {
      'totalPomodoros': stats.pomodoro?.today || 0,
      'totalTasksCompleted': stats.tasks?.completed || 0,
      'totalHours': stats.pomodoro?.today_minutes ? `${Math.floor(stats.pomodoro.today_minutes / 60)}h` : '0h',
      'maxStreak': `${stats.streak || 0} días`
    };
    
    Object.entries(elements).forEach(([id, value]) => {
      const element = document.getElementById(id);
      if (element) {
        element.textContent = value;
      }
    });
  }

  /**
   * Carga datos desde localStorage como fallback
   */
  function loadStatsFromLocalStorage() {
    const pomodoros = Storage.getPomodoroCycles();
    const tasks = Storage.getTasks();
    const completedTasks = tasks.filter(t => t.completed).length;
    
    updateStatsUI({
      pomodoro: { today: pomodoros.cycles || 0 },
      tasks: { completed: completedTasks },
      streak: 0
    });
  }

  // ====================================
  // FUNCIONES AUXILIARES
  // ====================================

  /**
 * Actualiza las estadísticas del dashboard
 */
/**
 * Actualiza las estadísticas del dashboard
 */
async function updateDashboardStats() {
  try {
    // Intentar cargar desde la API
    const response = await API.stats.getDashboard();
    
    if (response.success) {
      const stats = response.stats;
      
      // Actualizar elementos
      const totalPomodorosEl = Utils.$('#totalPomodoros');
      if (totalPomodorosEl) totalPomodorosEl.textContent = stats.pomodoro.today || 0;

      const completedTasksEl = Utils.$('#completedTasks');
      if (completedTasksEl) completedTasksEl.textContent = stats.tasks.completed || 0;

      const studyMinutes = stats.pomodoro.today_minutes || 0;
      const studyHours = Math.floor(studyMinutes / 60);
      const studyTimeEl = Utils.$('#studyTime');
      if (studyTimeEl) studyTimeEl.textContent = studyHours > 0 ? `${studyHours}h` : `${studyMinutes}m`;

      const currentStreakEl = Utils.$('#currentStreak');
      if (currentStreakEl) currentStreakEl.textContent = stats.streak || 0;

      console.log('✅ Estadísticas actualizadas desde API');
    }
  } catch (error) {
    console.error('⚠️ Error al cargar estadísticas desde API, usando fallback local');
    
    // FALLBACK: Usar localStorage temporalmente
    try {
      const pomoCycles = Storage.getPomodoroCycles();
      const totalPomodorosEl = Utils.$('#totalPomodoros');
      if (totalPomodorosEl) totalPomodorosEl.textContent = pomoCycles.cycles || 0;
      
      const tasks = Storage.getTasks();
      const completedTasks = tasks.filter(t => t.completed).length;
      const completedTasksEl = Utils.$('#completedTasks');
      if (completedTasksEl) completedTasksEl.textContent = completedTasks;
      
      const history = Storage.getPomodoroHistory();
      const today = new Date().toISOString().split('T')[0];
      const todayHistory = history.find(h => h.date === today);
      const studyMinutes = todayHistory ? todayHistory.totalMinutes : 0;
      const studyHours = Math.floor(studyMinutes / 60);
      const studyTimeEl = Utils.$('#studyTime');
      if (studyTimeEl) studyTimeEl.textContent = studyHours > 0 ? `${studyHours}h` : `${studyMinutes}m`;
      
      const streak = Storage.calculateStreak();
      const currentStreakEl = Utils.$('#currentStreak');
      if (currentStreakEl) currentStreakEl.textContent = streak;
      
      console.log('✅ Estadísticas cargadas desde localStorage (fallback)');
    } catch (fallbackError) {
      console.error('❌ Error en fallback:', fallbackError);
      
      // Último recurso: mostrar 0
      if (Utils.$('#totalPomodoros')) Utils.$('#totalPomodoros').textContent = '0';
      if (Utils.$('#completedTasks')) Utils.$('#completedTasks').textContent = '0';
      if (Utils.$('#studyTime')) Utils.$('#studyTime').textContent = '0m';
      if (Utils.$('#currentStreak')) Utils.$('#currentStreak').textContent = '0';
    }
  }
}

  /**
   * Carga tareas temporalmente (hasta crear el módulo)
   */
  function loadTasksTemporary() {
    const tasks = Storage.getTasks();
    const tasksList = Utils.$('#tasksList');

    if (tasks.length === 0) {
      tasksList.innerHTML = '<p class="empty-state">No hay tareas. ¡Crea una para empezar!</p>';
      return;
    }

    tasksList.innerHTML = tasks.map(task => `
      <div class="task-item ${task.completed ? 'completed' : ''}">
        <input type="checkbox" ${task.completed ? 'checked' : ''}>
        <div class="task-content">
          <div class="task-title">${task.title}</div>
          ${task.description ? `<div class="task-desc">${task.description}</div>` : ''}
        </div>
        <div class="task-actions">
          <button class="btn-icon-sm">🗑️</button>
        </div>
      </div>
    `).join('');
  }

  /**
   * Carga materias temporalmente
   */
  function loadCoursesTemporary() {
    const courses = Storage.getCourses();
    const coursesList = Utils.$('#coursesList');

    if (courses.length === 0) {
      coursesList.innerHTML = '<p class="empty-state">No hay materias registradas</p>';
      return;
    }

    coursesList.innerHTML = courses.map(course => `
      <div class="course-card" style="border-left: 4px solid ${course.color}">
        <div class="course-header">
          <h3>${course.name}</h3>
          <span class="course-code">${course.code}</span>
        </div>
        <div class="course-info">
          <p>👨‍🏫 ${course.professor}</p>
          <p>📅 ${course.schedule}</p>
          <p>📊 ${course.credits} créditos</p>
        </div>
      </div>
    `).join('');
  }

  /**
   * Actualiza el contador de racha
   */
  async function updateStreak() {
    try {
      // ✅ USAR DATOS REALES DEL BACKEND
      const response = await API.stats.getDashboard();
      
      if (response.success) {
        const streak = response.stats.streak || 0;
        if (DOM.streakCount) {
          DOM.streakCount.textContent = streak;
        }
        console.log('🔥 Racha actualizada:', streak, 'días');
      }
    } catch (error) {
      console.error('Error actualizando racha:', error);
      // Fallback a localStorage
      const streak = Storage.calculateStreak();
      if (DOM.streakCount) {
        DOM.streakCount.textContent = streak;
      }
    }
  }

  // ====================================
  // SIDEBAR Y UI
  // ====================================

  /**
   * Toggle del sidebar
   */
  function toggleSidebar() {
    AppState.sidebarOpen = !AppState.sidebarOpen;
    Utils.toggleClass(DOM.sidebar, 'open');
  }

  /**
   * Cierra el sidebar
   */
  function closeSidebar() {
    AppState.sidebarOpen = false;
    Utils.removeClass(DOM.sidebar, 'open');
  }

  /**
   * Muestra configuración
   */
  function showSettings() {
    alert('Módulo de configuración en desarrollo');
    // TODO: Implementar modal de configuración
  }

  /**
   * Exporta datos
   */
  function exportData() {
    const data = Storage.exportData();
    Utils.downloadJSON(data, `studyflow-backup-${Date.now()}.json`);
    
    // Mostrar notificación (temporal)
    alert('¡Datos exportados correctamente!');
  }

  /**
   * Maneja el logout ✨ NUEVO
   */
  async function handleLogout() {
    const confirmed = await Modal.confirm({
      title: 'Cerrar Sesión',
      message: '¿Estás seguro de que deseas cerrar sesión?',
      confirmText: 'Cerrar Sesión',
      cancelText: 'Cancelar',
      type: 'warning'
    });

    if (confirmed) {
      await Auth.logout();
    }
  }

  // ====================================
  // MANEJO DE EVENTOS
  // ====================================

  /**
   * Manejo del teclado
   * @param {KeyboardEvent} e
   */
  function handleKeyboard(e) {
    // Ctrl/Cmd + K: Búsqueda rápida (futuro)
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      // TODO: Abrir búsqueda rápida
    }

    // ESC: Cerrar modales
    if (e.key === 'Escape') {
      closeSidebar();
      // TODO: Cerrar modales abiertos
    }
  }

  /**
   * Manejo de resize
   */
  function handleResize() {
    if (window.innerWidth > 768) {
      AppState.sidebarOpen = true;
      Utils.removeClass(DOM.sidebar, 'open');
    }
  }

  /**
   * Muestra un error
   * @param {string} message
   */
  function showError(message) {
    console.error(message);
    alert(message);
  }

  // ====================================
  // MANEJO DEL HISTORIAL DEL NAVEGADOR
  // ====================================

  window.addEventListener('popstate', (e) => {
    if (e.state && e.state.view) {
      loadView(e.state.view);
    }
  });

  // ====================================
  // INICIALIZACIÓN AUTOMÁTICA
  // ====================================

  // Esperar a que el DOM esté listo
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // ====================================
  // API PÚBLICA
  // ====================================

  window.AppMain = {
    init,
    loadView,
    updateDashboardStats,
    updateStreak,
    exportData,
    getState: () => AppState,
    // ✨ NUEVO: Hacer públicas las funciones de actividad
    loadRecentActivity,
    renderActivityList
  };

})();