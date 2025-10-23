/**
 * STUDYFLOW - SAMPLE DATA
 * js/data/sample-data.js
 * 
 * Datos de ejemplo para demostración y testing
 */

const SampleData = (function() {
  'use strict';

  // ====================================
  // TAREAS DE EJEMPLO
  // ====================================
  const SAMPLE_TASKS = [
    {
      id: 1696348800000,
      title: 'Completar proyecto de Taller de Innovación',
      description: 'Desarrollar prototipo funcional de aplicación web',
      completed: false,
      priority: 'high',
      courseId: 1,
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      tags: ['proyecto', 'programación'],
      createdAt: Date.now() - 5 * 24 * 60 * 60 * 1000,
      updatedAt: Date.now() - 5 * 24 * 60 * 60 * 1000
    },
    {
      id: 1696348801000,
      title: 'Estudiar para examen de Cálculo',
      description: 'Repasar capítulos 5-8: derivadas e integrales',
      completed: false,
      priority: 'high',
      courseId: 2,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      tags: ['examen', 'matemáticas'],
      createdAt: Date.now() - 4 * 24 * 60 * 60 * 1000,
      updatedAt: Date.now() - 4 * 24 * 60 * 60 * 1000
    },
    {
      id: 1696348802000,
      title: 'Leer capítulo 3 de Física',
      description: 'Mecánica cuántica - fundamentos',
      completed: true,
      priority: 'medium',
      courseId: 3,
      dueDate: null,
      tags: ['lectura'],
      createdAt: Date.now() - 3 * 24 * 60 * 60 * 1000,
      updatedAt: Date.now() - 1 * 24 * 60 * 60 * 1000
    },
    {
      id: 1696348803000,
      title: 'Hacer ejercicios de programación',
      description: 'Resolver problemas de algoritmos del libro',
      completed: true,
      priority: 'medium',
      courseId: 1,
      dueDate: null,
      tags: ['práctica'],
      createdAt: Date.now() - 2 * 24 * 60 * 60 * 1000,
      updatedAt: Date.now() - 2 * 24 * 60 * 60 * 1000
    },
    {
      id: 1696348804000,
      title: 'Preparar presentación de Historia',
      description: 'Tema: Revolución Industrial',
      completed: false,
      priority: 'low',
      courseId: 4,
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      tags: ['presentación'],
      createdAt: Date.now() - 1 * 24 * 60 * 60 * 1000,
      updatedAt: Date.now() - 1 * 24 * 60 * 60 * 1000
    }
  ];

  // ====================================
  // MATERIAS DE EJEMPLO
  // ====================================
  const SAMPLE_COURSES = [
    {
      id: 1,
      name: 'Taller de Innovación',
      code: 'TI-101',
      color: '#6366f1',
      professor: 'Dr. García',
      credits: 4,
      schedule: 'Lun/Mié 10:00-12:00',
      semester: 5,
      room: 'Aula 301',
      notes: 'Proyecto final: aplicación web de productividad',
      createdAt: Date.now() - 60 * 24 * 60 * 60 * 1000
    },
    {
      id: 2,
      name: 'Cálculo II',
      code: 'MAT-201',
      color: '#10b981',
      professor: 'Dra. Martínez',
      credits: 5,
      schedule: 'Mar/Jue 08:00-10:00',
      semester: 5,
      room: 'Aula 205',
      notes: 'Traer calculadora científica',
      createdAt: Date.now() - 60 * 24 * 60 * 60 * 1000
    },
    {
      id: 3,
      name: 'Física Moderna',
      code: 'FIS-301',
      color: '#f59e0b',
      professor: 'Dr. López',
      credits: 4,
      schedule: 'Lun/Mié 14:00-16:00',
      semester: 5,
      room: 'Lab 102',
      notes: 'Incluye sesiones de laboratorio',
      createdAt: Date.now() - 60 * 24 * 60 * 60 * 1000
    },
    {
      id: 4,
      name: 'Historia Contemporánea',
      code: 'HIS-102',
      color: '#ec4899',
      professor: 'Dra. Fernández',
      credits: 3,
      schedule: 'Vie 10:00-13:00',
      semester: 5,
      room: 'Aula 401',
      notes: 'Lecturas semanales obligatorias',
      createdAt: Date.now() - 60 * 24 * 60 * 60 * 1000
    }
  ];

  // ====================================
  // HISTORIAL DE POMODOROS
  // ====================================
  const SAMPLE_POMODORO_HISTORY = [
    {
      date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      cycles: 4,
      totalMinutes: 100,
      sessions: [
        { type: 'work', duration: 1500, completedAt: Date.now() - 6 * 24 * 60 * 60 * 1000, courseId: 1 },
        { type: 'shortBreak', duration: 300, completedAt: Date.now() - 6 * 24 * 60 * 60 * 1000 + 1600000 },
        { type: 'work', duration: 1500, completedAt: Date.now() - 6 * 24 * 60 * 60 * 1000 + 3200000, courseId: 2 },
        { type: 'shortBreak', duration: 300, completedAt: Date.now() - 6 * 24 * 60 * 60 * 1000 + 4800000 }
      ]
    },
    {
      date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      cycles: 6,
      totalMinutes: 150,
      sessions: []
    },
    {
      date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      cycles: 8,
      totalMinutes: 200,
      sessions: []
    },
    {
      date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      cycles: 5,
      totalMinutes: 125,
      sessions: []
    },
    {
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      cycles: 7,
      totalMinutes: 175,
      sessions: []
    },
    {
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      cycles: 9,
      totalMinutes: 225,
      sessions: []
    },
    {
      date: new Date().toISOString().split('T')[0],
      cycles: 3,
      totalMinutes: 75,
      sessions: []
    }
  ];

  // ====================================
  // CICLOS DEL DÍA ACTUAL
  // ====================================
  const SAMPLE_CURRENT_CYCLES = {
    date: new Date().toISOString().split('T')[0],
    cycles: 3,
    timestamp: Date.now()
  };

  // ====================================
  // ESTADÍSTICAS GENERALES
  // ====================================
  const SAMPLE_STATISTICS = {
    totalTasksCompleted: 25,
    totalPomodoros: 42,
    totalMinutesStudied: 1050,
    currentStreak: 7,
    longestStreak: 12,
    lastStudyDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    taskCompletionRate: 68,
    averagePomodorosPerDay: 6,
    mostProductiveHour: 10,
    totalDaysActive: 21
  };

  // ====================================
  // CONFIGURACIÓN DE USUARIO
  // ====================================
  const SAMPLE_SETTINGS = {
    pomodoroWork: 25,
    pomodoroShortBreak: 5,
    pomodoroLongBreak: 15,
    autoStartBreaks: false,
    autoStartPomodoros: false,
    soundEnabled: true,
    notificationsEnabled: true,
    theme: 'dark',
    language: 'es',
    showCompletedTasks: true,
    tasksSortBy: 'createdAt',
    tasksSortOrder: 'desc'
  };

  // ====================================
  // DATOS DE USUARIO
  // ====================================
  const SAMPLE_USER_DATA = {
    name: 'Estudiante Demo',
    university: 'Universidad Nacional',
    semester: 5,
    career: 'Ingeniería de Sistemas',
    avatar: '👨‍🎓',
    joinDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
    email: 'estudiante@universidad.edu'
  };

  // ====================================
  // DATOS COMPLETOS DE EXPORTACIÓN
  // ====================================
  const COMPLETE_EXPORT = {
    exportDate: new Date().toISOString(),
    version: '1.0.0',
    data: {
      tasks: SAMPLE_TASKS,
      courses: SAMPLE_COURSES,
      pomodoro_history: SAMPLE_POMODORO_HISTORY,
      pomodoro_cycles: SAMPLE_CURRENT_CYCLES,
      statistics: SAMPLE_STATISTICS,
      settings: SAMPLE_SETTINGS,
      user_data: SAMPLE_USER_DATA
    }
  };

  // ====================================
  // FRASES MOTIVACIONALES
  // ====================================
  const MOTIVATIONAL_QUOTES = [
    {
      text: "El éxito es la suma de pequeños esfuerzos repetidos día tras día.",
      author: "Robert Collier"
    },
    {
      text: "La educación es el arma más poderosa que puedes usar para cambiar el mundo.",
      author: "Nelson Mandela"
    },
    {
      text: "El aprendizaje es un tesoro que seguirá a su dueño a todas partes.",
      author: "Proverbio chino"
    },
    {
      text: "No dejes que lo que no puedes hacer interfiera con lo que puedes hacer.",
      author: "John Wooden"
    },
    {
      text: "La disciplina es el puente entre metas y logros.",
      author: "Jim Rohn"
    }
  ];

  // ====================================
  // FUNCIONES DE UTILIDAD
  // ====================================

  /**
   * Carga datos de ejemplo en localStorage
   */
  function loadSampleData() {
    if (typeof Storage === 'undefined') {
      console.error('Storage module no disponible');
      return false;
    }

    try {
      Storage.saveTasks(SAMPLE_TASKS);
      Storage.saveCourses(SAMPLE_COURSES);
      Storage.savePomodoroHistory(SAMPLE_POMODORO_HISTORY);
      Storage.savePomodoroCycles(SAMPLE_CURRENT_CYCLES.cycles, SAMPLE_CURRENT_CYCLES.date);
      Storage.saveStats(SAMPLE_STATISTICS);
      Storage.saveSettings(SAMPLE_SETTINGS);
      Storage.saveUserData(SAMPLE_USER_DATA);

      console.log('✓ Datos de ejemplo cargados correctamente');
      return true;
    } catch (error) {
      console.error('Error al cargar datos de ejemplo:', error);
      return false;
    }
  }

  /**
   * Verifica si ya hay datos en localStorage
   * @returns {boolean}
   */
  function hasExistingData() {
    if (typeof Storage === 'undefined') return false;

    const tasks = Storage.getTasks();
    const courses = Storage.getCourses();

    return tasks.length > 0 || courses.length > 0;
  }

  /**
   * Carga datos de ejemplo solo si no hay datos previos
   */
  function loadIfEmpty() {
    if (!hasExistingData()) {
      return loadSampleData();
    }
    return false;
  }

  /**
   * Obtiene una frase motivacional aleatoria
   * @returns {Object}
   */
  function getRandomQuote() {
    const index = Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length);
    return MOTIVATIONAL_QUOTES[index];
  }

  /**
   * Genera datos aleatorios para testing
   * @param {number} numTasks
   * @param {number} numCourses
   * @returns {Object}
   */
  function generateRandomData(numTasks = 10, numCourses = 5) {
    const tasks = [];
    const courses = [];

    // Generar cursos
    const courseNames = [
      'Matemáticas', 'Física', 'Química', 'Programación', 
      'Historia', 'Literatura', 'Inglés', 'Filosofía'
    ];

    for (let i = 0; i < numCourses; i++) {
      courses.push({
        id: Date.now() + i,
        name: courseNames[i] || `Materia ${i + 1}`,
        code: `MAT-${100 + i}`,
        color: AppConfig.courses.colors[i % AppConfig.courses.colors.length],
        professor: `Profesor ${i + 1}`,
        credits: Math.floor(Math.random() * 5) + 1,
        schedule: 'Lun/Mié 10:00-12:00',
        semester: Math.floor(Math.random() * 8) + 1,
        room: `Aula ${200 + i}`,
        notes: '',
        createdAt: Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000
      });
    }

    // Generar tareas
    const taskTitles = [
      'Estudiar para examen', 'Hacer ejercicios', 'Leer capítulo',
      'Preparar presentación', 'Entregar tarea', 'Proyecto final',
      'Investigar tema', 'Resolver problemas', 'Practicar laboratorio'
    ];

    for (let i = 0; i < numTasks; i++) {
      const courseId = courses[Math.floor(Math.random() * courses.length)]?.id || null;
      const priorities = ['low', 'medium', 'high'];
      const priority = priorities[Math.floor(Math.random() * priorities.length)];
      const completed = Math.random() > 0.6;

      tasks.push({
        id: Date.now() + i + 1000,
        title: taskTitles[i % taskTitles.length] + ` ${i + 1}`,
        description: `Descripción de la tarea ${i + 1}`,
        completed: completed,
        priority: priority,
        courseId: courseId,
        dueDate: completed ? null : new Date(Date.now() + Math.random() * 14 * 24 * 60 * 60 * 1000).toISOString(),
        tags: [],
        createdAt: Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000,
        updatedAt: Date.now() - Math.random() * 3 * 24 * 60 * 60 * 1000
      });
    }

    return { tasks, courses };
  }

  /**
   * Limpia todos los datos de ejemplo
   */
  function clearAllData() {
    if (typeof Storage === 'undefined') return false;

    try {
      Storage.clear();
      console.log('✓ Todos los datos eliminados');
      return true;
    } catch (error) {
      console.error('Error al limpiar datos:', error);
      return false;
    }
  }

  // ====================================
  // API PÚBLICA
  // ====================================
  return {
    // Datos individuales
    tasks: SAMPLE_TASKS,
    courses: SAMPLE_COURSES,
    pomodoroHistory: SAMPLE_POMODORO_HISTORY,
    currentCycles: SAMPLE_CURRENT_CYCLES,
    statistics: SAMPLE_STATISTICS,
    settings: SAMPLE_SETTINGS,
    userData: SAMPLE_USER_DATA,
    quotes: MOTIVATIONAL_QUOTES,
    
    // Exportación completa
    export: COMPLETE_EXPORT,
    
    // Funciones
    loadSampleData,
    hasExistingData,
    loadIfEmpty,
    getRandomQuote,
    generateRandomData,
    clearAllData
  };
})();

// Exponer globalmente
window.SampleData = SampleData;