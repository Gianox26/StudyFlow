/**
 * STUDYFLOW - DASHBOARD MODULE (API VERSION)
 * js/modules/dashboard.js
 * 
 * Vista principal con estadísticas y acciones rápidas
 * ✨ MODIFICADO: Carga datos desde la API
 */

const DashboardModule = (function() {
  'use strict';

  // ====================================
  // ESTADO
  // ====================================
  let state = {
    stats: {
      pomodoros: 0,
      tasks: 0,
      time: 0,
      streak: 0
    },
    quote: null,
    loading: false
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
  async function init() {
    console.log('🏠 Inicializando Dashboard Module (API)...');

    // Cachear elementos DOM
    cacheDOM();

    // Cargar datos desde la API ✨ MODIFICADO
    await loadData();

    // Renderizar
    render();

    console.log('✓ Dashboard Module listo');
  }

  /**
   * Cachea referencias a elementos del DOM
   */
  function cacheDOM() {
    DOM.dashPomodoros = Utils.$('#dashPomodoros') || Utils.$('#totalPomodoros');
    DOM.dashTasks = Utils.$('#dashTasks') || Utils.$('#completedTasks');
    DOM.dashTime = Utils.$('#dashTime') || Utils.$('#studyTime');
    DOM.dashStreak = Utils.$('#dashStreak') || Utils.$('#currentStreak');
    DOM.recentActivityList = Utils.$('#recentActivityList');
    DOM.welcomeUser = Utils.$('#welcomeUser');
  }

  /**
   * Carga datos desde la API ✨ MODIFICADO
   */
  async function loadData() {
    try {
      state.loading = true;

      // Cargar estadísticas del dashboard desde la API
      const response = await API.stats.getDashboard();
      
      if (response.success) {
        const stats = response.stats;
        
        state.stats.pomodoros = stats.pomodoro.today || 0;
        state.stats.tasks = stats.tasks.completed || 0;
        state.stats.time = stats.pomodoro.today_minutes || 0;
        state.stats.streak = stats.streak || 0;

        console.log('📊 Estadísticas cargadas desde API:', state.stats);
      }

      // Frase motivacional (local)
      if (window.SampleData) {
        state.quote = SampleData.getRandomQuote();
      }

    } catch (error) {
      console.error('Error al cargar datos del dashboard:', error);
      
      // Fallback: cargar desde localStorage
      console.log('⚠️ Usando datos locales como fallback');
      const pomoCycles = Storage.getPomodoroCycles();
      state.stats.pomodoros = pomoCycles.cycles || 0;
      
      const tasks = Storage.getTasks();
      state.stats.tasks = tasks.filter(t => t.completed).length;
      
      const history = Storage.getPomodoroHistory();
      const today = new Date().toISOString().split('T')[0];
      const todayHistory = history.find(h => h.date === today);
      state.stats.time = todayHistory ? todayHistory.totalMinutes : 0;
      
      state.stats.streak = Storage.calculateStreak();
    } finally {
      state.loading = false;
    }
  }

  // ====================================
  // RENDERIZADO
  // ====================================

  /**
   * Renderiza el dashboard
   */
  function render() {
    if (state.loading) {
      console.log('⏳ Cargando datos del dashboard...');
      return;
    }

    updateStats();
    renderWelcome();
    renderRecentActivity();
    renderQuote();
  }

  /**
   * Actualiza las estadísticas
   */
  function updateStats() {
    if (DOM.dashPomodoros) {
      DOM.dashPomodoros.textContent = state.stats.pomodoros;
    }

    if (DOM.dashTasks) {
      DOM.dashTasks.textContent = state.stats.tasks;
    }

    if (DOM.dashTime) {
      const hours = Math.floor(state.stats.time / 60);
      const minutes = Math.round(state.stats.time % 60);
      DOM.dashTime.textContent = hours > 0 ? `${hours}h` : `${minutes}m`;
    }

    if (DOM.dashStreak) {
      DOM.dashStreak.textContent = state.stats.streak;
    }
  }

  /**
   * Renderiza mensaje de bienvenida
   */
  function renderWelcome() {
    if (!DOM.welcomeUser) return;

    // Obtener usuario autenticado
    const user = Auth.getUser();
    const userName = user ? user.full_name : 'Estudiante';
    
    const hour = new Date().getHours();
    
    let greeting = 'Buenos días';
    if (hour >= 12 && hour < 19) greeting = 'Buenas tardes';
    if (hour >= 19) greeting = 'Buenas noches';

    DOM.welcomeUser.textContent = `${greeting}, ${userName}`;
  }

  /**
   * Renderiza actividad reciente
   */
  async function renderRecentActivity() {
    if (!DOM.recentActivityList) return;

    const activities = await getRecentActivities();

    if (activities.length === 0) {
      DOM.recentActivityList.innerHTML = '<p class="empty-state">No hay actividad reciente</p>';
      return;
    }

    DOM.recentActivityList.innerHTML = activities.map(activity => `
      <div class="activity-item">
        <div class="activity-icon">${activity.icon}</div>
        <div class="activity-content">
          <div class="activity-title">${activity.title}</div>
          <div class="activity-time">${activity.time}</div>
        </div>
      </div>
    `).join('');
  }

  /**
   * Renderiza frase motivacional
   */
  function renderQuote() {
    const quoteSection = Utils.$('.quote-section');
    if (!quoteSection || !state.quote) return;

    quoteSection.innerHTML = `
      <div class="quote-text">"${state.quote.text}"</div>
      <div class="quote-author">— ${state.quote.author}</div>
    `;
  }

  /**
   * Obtiene actividades recientes ✨ MODIFICADO
   * @returns {Array}
   */
  async function getRecentActivities() {
    const activities = [];

    try {
      // Obtener últimas tareas completadas desde la API
      const tasksResponse = await API.tasks.getAll('completed');
      if (tasksResponse.success) {
        const completedTasks = tasksResponse.tasks
          .filter(t => t.completed)
          .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
          .slice(0, 3);

        completedTasks.forEach(task => {
          activities.push({
            icon: '✓',
            title: `Completaste: ${task.title}`,
            time: Utils.getRelativeTime(new Date(task.updated_at))
          });
        });
      }

      // Obtener últimas sesiones de pomodoro desde la API
      const pomodoroResponse = await API.pomodoro.getTodaySessions();
      if (pomodoroResponse.success) {
        pomodoroResponse.sessions
          .filter(s => s.type === 'work')
          .slice(-2)
          .forEach(session => {
            activities.push({
              icon: '🍅',
              title: 'Completaste un Pomodoro',
              time: Utils.getRelativeTime(new Date(session.started_at))
            });
          });
      }

    } catch (error) {
      console.error('Error al cargar actividad reciente:', error);
    }

    // Ordenar por tiempo (más reciente primero)
    return activities.slice(0, 5);
  }

  // ====================================
  // ACTUALIZACIÓN
  // ====================================

  /**
   * Actualiza el dashboard
   */
  async function refresh() {
    await loadData();
    render();
  }

  /**
   * Actualiza solo las estadísticas
   */
  async function updateStatsOnly() {
    await loadData();
    updateStats();
  }

  // ====================================
  // API PÚBLICA
  // ====================================
  return {
    init,
    render,
    refresh,
    updateStatsOnly
  };
})();

// Exponer globalmente
window.DashboardModule = DashboardModule;