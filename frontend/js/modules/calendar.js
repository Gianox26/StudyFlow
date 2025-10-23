/**
 * STUDYFLOW - CALENDAR MODULE
 * js/modules/calendar.js
 * 
 * Sistema de calendario para visualizar tareas y sesiones
 */

const CalendarModule = (function() {
  'use strict';

  // ====================================
  // ESTADO
  // ====================================
  let state = {
    currentDate: new Date(),
    selectedDate: null,
    viewMode: 'month', // 'month', 'week', 'day'
    events: []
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
    console.log('📅 Inicializando Calendar Module...');

    // Cachear elementos DOM
    cacheDOM();

    // Cargar eventos
    loadEvents();

    // Renderizar calendario
    render();

    console.log('✓ Calendar Module listo');
  }

  /**
   * Cachea referencias a elementos del DOM
   */
  function cacheDOM() {
    DOM.calendarContainer = Utils.$('#calendarContainer');
    DOM.currentMonth = Utils.$('#currentMonth');
    DOM.prevBtn = Utils.$('#calendarPrevBtn');
    DOM.nextBtn = Utils.$('#calendarNextBtn');
    DOM.todayBtn = Utils.$('#calendarTodayBtn');
  }

  /**
   * Carga eventos desde tareas y sesiones
   */
  function loadEvents() {
    state.events = [];

    // Cargar tareas con fecha límite
    const tasks = Storage.getTasks();
    tasks.forEach(task => {
      if (task.dueDate) {
        state.events.push({
          id: `task-${task.id}`,
          type: 'task',
          title: task.title,
          date: new Date(task.dueDate),
          completed: task.completed,
          priority: task.priority,
          data: task
        });
      }
    });

    // Cargar sesiones de Pomodoro
    const history = Storage.getPomodoroHistory();
    history.forEach(entry => {
      state.events.push({
        id: `pomodoro-${entry.date}`,
        type: 'pomodoro',
        title: `${entry.cycles} Pomodoros`,
        date: new Date(entry.date),
        cycles: entry.cycles,
        minutes: entry.totalMinutes,
        data: entry
      });
    });
  }

  // ====================================
  // RENDERIZADO
  // ====================================

  /**
   * Renderiza el calendario
   */
  function render() {
    if (!DOM.calendarContainer) return;

    if (state.viewMode === 'month') {
      renderMonthView();
    } else if (state.viewMode === 'week') {
      renderWeekView();
    } else if (state.viewMode === 'day') {
      renderDayView();
    }
  }

  /**
   * Renderiza vista mensual
   */
  function renderMonthView() {
    const year = state.currentDate.getFullYear();
    const month = state.currentDate.getMonth();

    // Actualizar header
    if (DOM.currentMonth) {
      DOM.currentMonth.textContent = new Date(year, month).toLocaleDateString('es-ES', {
        month: 'long',
        year: 'numeric'
      });
    }

    // Obtener primer y último día del mes
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    // Obtener día de la semana del primer día (0 = domingo)
    const startDay = firstDay.getDay();

    // Calcular días a mostrar
    const daysInMonth = lastDay.getDate();
    const prevMonthDays = startDay;

    // Crear estructura del calendario
    let html = '<div class="calendar-month">';
    
    // Header con días de la semana
    html += '<div class="calendar-header">';
    const weekDays = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    weekDays.forEach(day => {
      html += `<div class="calendar-weekday">${day}</div>`;
    });
    html += '</div>';

    // Grid de días
    html += '<div class="calendar-grid">';

    // Días del mes anterior
    const prevMonth = new Date(year, month, 0);
    const prevMonthLastDay = prevMonth.getDate();
    for (let i = prevMonthDays - 1; i >= 0; i--) {
      const day = prevMonthLastDay - i;
      html += `<div class="calendar-day other-month">${day}</div>`;
    }

    // Días del mes actual
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const isToday = isToday(date);
      const events = getEventsForDate(date);
      
      let classes = 'calendar-day';
      if (isToday) classes += ' today';
      if (events.length > 0) classes += ' has-events';

      html += `<div class="${classes}" data-date="${date.toISOString()}">`;
      html += `<span class="day-number">${day}</span>`;
      
      if (events.length > 0) {
        html += '<div class="day-events">';
        events.slice(0, 3).forEach(event => {
          const icon = event.type === 'task' ? '✓' : '🍅';
          html += `<div class="day-event ${event.type}">${icon}</div>`;
        });
        if (events.length > 3) {
          html += `<div class="day-event-more">+${events.length - 3}</div>`;
        }
        html += '</div>';
      }
      
      html += '</div>';
    }

    // Completar grid con días del siguiente mes
    const totalCells = Math.ceil((prevMonthDays + daysInMonth) / 7) * 7;
    const nextMonthDays = totalCells - (prevMonthDays + daysInMonth);
    for (let day = 1; day <= nextMonthDays; day++) {
      html += `<div class="calendar-day other-month">${day}</div>`;
    }

    html += '</div>'; // calendar-grid
    html += '</div>'; // calendar-month

    DOM.calendarContainer.innerHTML = html;

    // Event listeners
    setupCalendarListeners();
  }

  /**
   * Renderiza vista semanal
   */
  function renderWeekView() {
    // TODO: Implementar vista semanal
    DOM.calendarContainer.innerHTML = '<p class="empty-state">Vista semanal en desarrollo</p>';
  }

  /**
   * Renderiza vista diaria
   */
  function renderDayView() {
    // TODO: Implementar vista diaria
    DOM.calendarContainer.innerHTML = '<p class="empty-state">Vista diaria en desarrollo</p>';
  }

  /**
   * Configura event listeners del calendario
   */
  function setupCalendarListeners() {
    // Click en días
    DOM.calendarContainer.querySelectorAll('.calendar-day').forEach(dayEl => {
      dayEl.addEventListener('click', (e) => {
        const dateStr = e.currentTarget.dataset.date;
        if (dateStr) {
          showDayDetails(new Date(dateStr));
        }
      });
    });

    // Botones de navegación
    if (DOM.prevBtn) {
      DOM.prevBtn.addEventListener('click', previousMonth);
    }
    if (DOM.nextBtn) {
      DOM.nextBtn.addEventListener('click', nextMonth);
    }
    if (DOM.todayBtn) {
      DOM.todayBtn.addEventListener('click', goToToday);
    }
  }

  // ====================================
  // NAVEGACIÓN
  // ====================================

  /**
   * Va al mes anterior
   */
  function previousMonth() {
    state.currentDate.setMonth(state.currentDate.getMonth() - 1);
    render();
  }

  /**
   * Va al siguiente mes
   */
  function nextMonth() {
    state.currentDate.setMonth(state.currentDate.getMonth() + 1);
    render();
  }

  /**
   * Va a hoy
   */
  function goToToday() {
    state.currentDate = new Date();
    render();
  }

  /**
   * Va a una fecha específica
   * @param {Date} date
   */
  function goToDate(date) {
    state.currentDate = new Date(date);
    render();
  }

  // ====================================
  // EVENTOS
  // ====================================

  /**
   * Obtiene eventos para una fecha
   * @param {Date} date
   * @returns {Array}
   */
  function getEventsForDate(date) {
    return state.events.filter(event => {
      const eventDate = new Date(event.date);
      return eventDate.toDateString() === date.toDateString();
    });
  }

  /**
   * Muestra detalles de un día
   * @param {Date} date
   */
  function showDayDetails(date) {
    const events = getEventsForDate(date);
    
    if (events.length === 0) {
      Toast.info('Sin eventos', 'No hay eventos para este día');
      return;
    }

    const content = Utils.createElement('div', { class: 'day-details' });
    
    let html = `<h3>${date.toLocaleDateString('es-ES', { 
      weekday: 'long', 
      day: 'numeric', 
      month: 'long' 
    })}</h3>`;
    
    html += '<div class="events-list">';
    
    events.forEach(event => {
      if (event.type === 'task') {
        html += `
          <div class="event-item task ${event.completed ? 'completed' : ''}">
            <div class="event-icon">✓</div>
            <div class="event-content">
              <div class="event-title">${event.title}</div>
              <div class="event-meta">Tarea - Prioridad ${event.priority}</div>
            </div>
          </div>
        `;
      } else if (event.type === 'pomodoro') {
        html += `
          <div class="event-item pomodoro">
            <div class="event-icon">🍅</div>
            <div class="event-content">
              <div class="event-title">${event.cycles} Ciclos Pomodoro</div>
              <div class="event-meta">${Math.floor(event.minutes / 60)}h ${event.minutes % 60}m de estudio</div>
            </div>
          </div>
        `;
      }
    });
    
    html += '</div>';
    content.innerHTML = html;

    Modal.show({
      title: 'Eventos del día',
      content: content,
      size: 'medium',
      actions: [
        {
          label: 'Cerrar',
          className: 'btn-secondary'
        }
      ]
    });
  }

  // ====================================
  // UTILIDADES
  // ====================================

  /**
   * Verifica si una fecha es hoy
   * @param {Date} date
   * @returns {boolean}
   */
  function isToday(date) {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  }

  /**
   * Obtiene el número de días en un mes
   * @param {number} year
   * @param {number} month
   * @returns {number}
   */
  function getDaysInMonth(year, month) {
    return new Date(year, month + 1, 0).getDate();
  }

  /**
   * Cambia el modo de vista
   * @param {string} mode - 'month', 'week', 'day'
   */
  function setViewMode(mode) {
    if (['month', 'week', 'day'].includes(mode)) {
      state.viewMode = mode;
      render();
    }
  }

  // ====================================
  // ACTUALIZACIÓN
  // ====================================

  /**
   * Recarga eventos y re-renderiza
   */
  function refresh() {
    loadEvents();
    render();
  }

  // ====================================
  // API PÚBLICA
  // ====================================
  return {
    init,
    render,
    refresh,
    previousMonth,
    nextMonth,
    goToToday,
    goToDate,
    setViewMode,
    getEventsForDate
  };
})();

// Exponer globalmente
window.CalendarModule = CalendarModule;