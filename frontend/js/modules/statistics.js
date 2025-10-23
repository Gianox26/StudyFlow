/**
 * STUDYFLOW - STATISTICS MODULE
 * js/modules/statistics.js
 * 
 * Sistema de estadísticas y gráficos con Chart.js
 */

const StatsModule = (function() {
  'use strict';

  // ====================================
  // ESTADO
  // ====================================
  let charts = {
    pomodoros: null,
    tasks: null,
    courses: null
  };

  // ====================================
  // INICIALIZACIÓN
  // ====================================

  /**
   * Inicializa el módulo
   */
  async function init() {
    console.log('📊 Inicializando Statistics Module...');

    if (typeof Chart === 'undefined') {
      console.error('Chart.js no está cargado');
      return;
    }

    // ✅ Ahora es async
    await renderCharts();
    await renderSummary();

    console.log('✓ Statistics Module listo');
  }

  // ====================================
  // OBTENCIÓN DE DATOS
  // ====================================

  /**
   * Obtiene datos de Pomodoros de los últimos 7 días
   * @returns {Object}
   */
  async function getPomodoroData() {
    try {
      const response = await API.stats.getDashboard();
      
      if (response.success && response.stats.pomodoro.weekly) {
        // ✅ USAR DATOS REALES DE LA API
        return {
          labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
          data: response.stats.pomodoro.weekly
        };
      }
    } catch (error) {
      console.error('Error obteniendo datos de pomodoros:', error);
    }

    // Fallback a datos de ejemplo
    return {
      labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
      data: [5, 8, 3, 12, 6, 2, 9]
    };
  }

  /**
   * Obtiene datos de tareas
   * @returns {Object}
   */
  async function getTasksData() {
    try {
      // ✅ USAR DATOS REALES DE LA API
      const response = await API.stats.getDashboard();
      
      if (response.success && response.stats.tasks) {
        const tasksData = response.stats.tasks;
        return {
          labels: ['Completadas', 'Pendientes'],
          data: [tasksData.completed || 0, tasksData.active || 0],
          colors: ['#10b981', '#f59e0b']
        };
      }
    } catch (error) {
      console.error('Error obteniendo datos de tareas:', error);
    }

    // Fallback a localStorage si la API falla
    const tasks = Storage.getTasks();
    const completed = tasks.filter(t => t.completed).length;
    const active = tasks.filter(t => !t.completed).length;

    return {
      labels: ['Completadas', 'Pendientes'],
      data: [completed, active],
      colors: ['#10b981', '#f59e0b']
    };
  }

  /**
   * Obtiene datos de tiempo por curso
   * @returns {Object}
   */
  async function getCoursesData() {
    try {
      const response = await API.stats.getDashboard();
      
      if (response.success && response.stats.courses_time) {
        const coursesData = response.stats.courses_time;
        
        // ✅ USAR DATOS REALES DE LA API
        return {
          labels: coursesData.map(c => c.name),
          data: coursesData.map(c => c.pomodoros || 0),
          colors: coursesData.map(c => c.color || '#6366f1')
        };
      }
    } catch (error) {
      console.error('Error obteniendo datos de cursos:', error);
    }

    // Fallback a datos de ejemplo
    return {
      labels: ['Matemáticas', 'Programación', 'Inglés', 'Historia', 'Ciencias'],
      data: [15, 25, 10, 8, 12],
      colors: ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6']
    };
  }

  /**
   * Obtiene las últimas 7 fechas (YYYY-MM-DD)
   * @returns {Array<string>}
   */
  function getLast7Days() {
    const dates = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      dates.push(date.toISOString().split('T')[0]);
    }

    return dates;
  }

  // ====================================
  // RENDERIZADO DE GRÁFICOS
  // ====================================

  /**
   * Renderiza todos los gráficos
   */
  async function renderCharts() {
    await renderPomodorosChart();
    await renderTasksChart();
    await renderCoursesChart();
  }

  /**
   * Renderiza gráfico de Pomodoros
   */
  async function renderPomodorosChart() {
    const canvas = document.getElementById('pomodorosChart');
    if (!canvas) return;

    const data = await getPomodoroData(); // ✅ Ahora es async

    // Destruir gráfico anterior si existe
    if (charts.pomodoros) {
      charts.pomodoros.destroy();
    }

    const ctx = canvas.getContext('2d');
    charts.pomodoros = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: data.labels,
        datasets: [{
          label: 'Pomodoros completados',
          data: data.data,
          backgroundColor: 'rgba(99, 102, 241, 0.8)',
          borderColor: 'rgba(99, 102, 241, 1)',
          borderWidth: 2,
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            titleColor: '#f8fafc',
            bodyColor: '#cbd5e1',
            borderColor: '#334155',
            borderWidth: 1,
            padding: 12,
            displayColors: false,
            callbacks: {
              label: function(context) {
                return context.parsed.y + ' ciclos';
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              stepSize: 1,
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
    });
  }

  /**
   * Renderiza gráfico de Tareas
   */
  async function renderTasksChart() {
    const canvas = document.getElementById('tasksChart');
    if (!canvas) return;

    const data = await getTasksData(); // ✅ Ahora es async

    // Destruir gráfico anterior si existe
    if (charts.tasks) {
      charts.tasks.destroy();
    }

    const ctx = canvas.getContext('2d');
    charts.tasks = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: data.labels,
        datasets: [{
          data: data.data,
          backgroundColor: data.colors,
          borderWidth: 3,
          borderColor: '#1e293b'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#cbd5e1',
              padding: 15,
              font: {
                size: 12
              }
            }
          },
          tooltip: {
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            titleColor: '#f8fafc',
            bodyColor: '#cbd5e1',
            borderColor: '#334155',
            borderWidth: 1,
            padding: 12,
            callbacks: {
              label: function(context) {
                const label = context.label || '';
                const value = context.parsed || 0;
                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
                return label + ': ' + value + ' (' + percentage + '%)';
              }
            }
          }
        }
      }
    });
  }

/**
 * Renderiza gráfico de tiempo por curso
 */
async function renderCoursesChart() {
  const canvas = document.getElementById('coursesChart');
  if (!canvas) return;

  const data = await getCoursesData(); // ✅ Ahora es async

  // Destruir gráfico anterior si existe
  if (charts.courses) {
    charts.courses.destroy();
  }

  if (data.labels.length === 0) {
    // ✅ CORREGIDO: Ocultar canvas y mostrar mensaje SIN eliminar el canvas
    canvas.style.display = 'none';
    
    // Verificar si ya existe el mensaje
    let message = canvas.parentElement.querySelector('.empty-state');
    if (!message) {
      message = document.createElement('p');
      message.className = 'empty-state';
      message.textContent = 'No hay materias registradas';
      canvas.parentElement.appendChild(message);
    }
    return;
  } else {
    // ✅ Mostrar canvas y ocultar mensaje si existe
    canvas.style.display = 'block';
    const message = canvas.parentElement.querySelector('.empty-state');
    if (message) {
      message.remove();
    }
  }

  const ctx = canvas.getContext('2d');
  charts.courses = new Chart(ctx, {
    type: 'bar', // Cambié a 'bar' normal
    data: {
      labels: data.labels,
      datasets: [{
        label: 'Pomodoros por materia',
        data: data.data,
        backgroundColor: data.colors,
        borderWidth: 0
      }]
    },
    options: {
      indexAxis: 'y', // Esto hace que sea horizontal
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.9)',
          titleColor: '#f8fafc',
          bodyColor: '#cbd5e1',
          borderColor: '#334155',
          borderWidth: 1,
          padding: 12,
          displayColors: false,
          callbacks: {
            label: function(context) {
              return context.parsed.x + ' pomodoros';
            }
          }
        }
      },
      scales: {
        x: {
          beginAtZero: true,
          ticks: {
            stepSize: 1,
            color: '#64748b'
          },
          grid: {
            color: 'rgba(51, 65, 85, 0.3)'
          }
        },
        y: {
          ticks: {
            color: '#64748b'
          },
          grid: {
            display: false
          }
        }
      }
    }
  });
  }

  // ====================================
  // RESUMEN DE ESTADÍSTICAS
  // ====================================

  /**
   * Renderiza el resumen de estadísticas
   */
  async function renderSummary() {
    try {
      // ✅ USAR DATOS REALES DEL BACKEND
      const response = await API.stats.getDashboard();
      
      if (response.success) {
        const stats = response.stats;
        
        // Actualizar elementos
        updateSummaryElement('totalPomodoros', stats.pomodoro.total || 0);
        updateSummaryElement('totalHours', stats.pomodoro.total_hours + 'h' || '0h');
        updateSummaryElement('completedTasks', stats.tasks.completed || 0);
        updateSummaryElement('longestStreak', stats.streak + ' días' || '0 días');
        
        console.log('📊 Resumen actualizado con datos reales');
        return;
      }
    } catch (error) {
      console.error('Error cargando resumen:', error);
    }

    // Fallback a datos locales
    const history = Storage.getPomodoroHistory();
    const tasks = Storage.getTasks();

    const totalPomodoros = history.reduce((sum, h) => sum + (h.totalCycles || 0), 0);
    const totalMinutes = history.reduce((sum, h) => sum + (h.totalMinutes || 0), 0);
    const totalHours = Math.floor(totalMinutes / 60);
    const completedTasks = tasks.filter(t => t.completed).length;
    const streak = Storage.calculateStreak();

    updateSummaryElement('totalPomodoros', totalPomodoros);
    updateSummaryElement('totalHours', totalHours + 'h');
    updateSummaryElement('completedTasks', completedTasks);
    updateSummaryElement('longestStreak', streak + ' días');
  }

  /**
   * Actualiza un elemento del resumen
   * @param {string} className
   * @param {string|number} value
   */
  function updateSummaryElement(className, value) {
    const elements = document.querySelectorAll(`.summary-value.${className}`);
    elements.forEach(el => {
      el.textContent = value;
    });
  }

  // ====================================
  // EXPORTAR REPORTE
  // ====================================

  /**
   * Genera un reporte de estadísticas
   * @returns {Object}
   */
  function generateReport() {
    const history = Storage.getPomodoroHistory();
    const tasks = Storage.getTasks();
    const courses = Storage.getCourses();

    const totalPomodoros = history.reduce((sum, h) => sum + (h.totalCycles || 0), 0);
    const totalMinutes = history.reduce((sum, h) => sum + (h.totalMinutes || 0), 0);
    const completedTasks = tasks.filter(t => t.completed).length;
    const streak = Storage.calculateStreak();

    return {
      generatedAt: new Date().toISOString(),
      pomodoros: {
        total: totalPomodoros,
        totalMinutes: totalMinutes,
        totalHours: Math.floor(totalMinutes / 60),
        history: history
      },
      tasks: {
        total: tasks.length,
        completed: completedTasks,
        active: tasks.length - completedTasks,
        completionRate: tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0
      },
      courses: {
        total: courses.length,
        list: courses.map(c => ({ name: c.name, code: c.code }))
      },
      productivity: {
        currentStreak: streak,
        averagePomodorosPerDay: history.length > 0 ? Math.round(totalPomodoros / history.length) : 0
      }
    };
  }

  /**
   * Exporta el reporte como JSON
   */
  function exportReport() {
    const report = generateReport();
    Utils.downloadJSON(report, `studyflow-report-${Date.now()}.json`);
    Toast.success('Reporte exportado', 'Archivo descargado correctamente');
  }

  // ====================================
  // ACTUALIZACIÓN
  // ====================================

  /**
   * Actualiza todos los gráficos y estadísticas
   */
  function update() {
    renderCharts();
    renderSummary();
  }

  // ====================================
  // API PÚBLICA
  // ====================================
  return {
    init,
    update,
    generateReport,
    exportReport,
    // ✨ AGREGAR ESTAS FUNCIONES PÚBLICAS:
    renderCharts,
    getPomodoroData,
    getTasksData, 
    getCoursesData
  };
})();

// Exponer globalmente
window.StatsModule = StatsModule;