/**
 * STUDYFLOW - TASKS MODULE (API VERSION)
 * js/modules/tasks.js
 * 
 * Sistema completo de gestión de tareas
 * ✨ MODIFICADO: Usa API en lugar de localStorage
 */

const TasksModule = (function() {
  'use strict';

  // ====================================
  // ESTADO
  // ====================================
  let state = {
    tasks: [],
    currentFilter: 'all', // 'all', 'active', 'completed'
    searchQuery: '',
    selectedTasks: new Set(),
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
    console.log('✓ Inicializando Tasks Module (API)...');

    // Cachear elementos DOM
    cacheDOM();

    // Cargar tareas desde la API ✨ MODIFICADO
    await loadTasks();

    // Configurar event listeners
    setupEventListeners();

    // Renderizar tareas
    render();

    console.log('✓ Tasks Module listo');
  }

  /**
   * Cachea referencias a elementos del DOM
   */
  function cacheDOM() {
    DOM.tasksList = Utils.$('#tasksList');
    DOM.addTaskBtn = Utils.$('#addTaskBtn');
    DOM.taskInput = Utils.$('#taskInput');
    DOM.filterBtns = Utils.$$('.filter-btn');
    DOM.searchInput = Utils.$('#taskSearch');
  }

  /**
   * Carga tareas desde la API ✨ MODIFICADO
   */
  async function loadTasks() {
    try {
      state.loading = true;
      const response = await API.tasks.getAll(state.currentFilter);
      
      if (response.success) {
        state.tasks = response.tasks;
        console.log(`📥 ${state.tasks.length} tareas cargadas desde API`);
      }
    } catch (error) {
      console.error('Error al cargar tareas:', error);
      Toast.error('Error', 'No se pudieron cargar las tareas');
      state.tasks = [];
    } finally {
      state.loading = false;
    }
  }

  /**
   * Configura event listeners
   */
  function setupEventListeners() {
    // Botón agregar tarea
    if (DOM.addTaskBtn) {
      DOM.addTaskBtn.addEventListener('click', handleAddTask);
    }

    // Input de tarea (Enter para agregar)
    if (DOM.taskInput) {
      DOM.taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          handleAddTask();
        }
      });
    }

    // Filtros
    DOM.filterBtns.forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const filter = e.currentTarget.dataset.filter;
        await setFilter(filter);
      });
    });

    // Búsqueda
    if (DOM.searchInput) {
      DOM.searchInput.addEventListener('input', Utils.debounce((e) => {
        state.searchQuery = e.target.value.toLowerCase();
        render();
      }, 300));
    }
  }

  // ====================================
  // CRUD OPERATIONS ✨ MODIFICADO
  // ====================================

  /**
   * Crea una nueva tarea
   * @param {Object} taskData
   * @returns {Object} - Tarea creada
   */
  async function create(taskData) {
    try {
      const response = await API.tasks.create({
        title: taskData.title,
        description: taskData.description || '',
        course_id: taskData.courseId || null,
        priority: taskData.priority || 'medium',
        due_date: taskData.dueDate || null
      });

      if (response.success) {
        // Recargar tareas desde el servidor
        await loadTasks();
        render();

        Toast.success('Tarea creada', response.task.title);
        return response.task;
      }
    } catch (error) {
      console.error('Error al crear tarea:', error);
      Toast.error('Error', 'No se pudo crear la tarea');
      return null;
    }
  }

  /**
   * Actualiza una tarea existente
   * @param {number} id
   * @param {Object} updates
   * @returns {Object|null}
   */
  async function update(id, updates) {
    try {
      const response = await API.tasks.update(id, updates);

      if (response.success) {
        // Actualizar en el estado local
        const index = state.tasks.findIndex(t => t.id === id);
        if (index !== -1) {
          state.tasks[index] = response.task;
        }
        render();
        return response.task;
      }
    } catch (error) {
      console.error('Error al actualizar tarea:', error);
      Toast.error('Error', 'No se pudo actualizar la tarea');
      return null;
    }
  }

  /**
   * Elimina una tarea
   * @param {number} id
   * @returns {boolean}
   */
  async function remove(id) {
    try {
      const response = await API.tasks.delete(id);

      if (response.success) {
        // Eliminar del estado local
        state.tasks = state.tasks.filter(t => t.id !== id);
        render();

        Toast.info('Tarea eliminada', response.message);
        return true;
      }
    } catch (error) {
      console.error('Error al eliminar tarea:', error);
      Toast.error('Error', 'No se pudo eliminar la tarea');
      return false;
    }
  }

  /**
   * Marca/desmarca una tarea como completada
   * @param {number} id
   * @returns {boolean}
   */
  async function toggle(id) {
    try {
      const response = await API.tasks.toggle(id);

      if (response.success) {
        // Actualizar en el estado local
        const index = state.tasks.findIndex(t => t.id === id);
        if (index !== -1) {
          state.tasks[index] = response.task;
        }
        render();

        if (response.task.completed) {
          Toast.success('¡Tarea completada!', response.task.title);
        }

        // Actualizar estadísticas del dashboard
        if (window.AppMain && window.AppMain.updateDashboardStats) {
          window.AppMain.updateDashboardStats();
        }

        return true;
      }
    } catch (error) {
      console.error('Error al cambiar estado de tarea:', error);
      Toast.error('Error', 'No se pudo actualizar la tarea');
      return false;
    }
  }

  /**
   * Obtiene una tarea por ID
   * @param {number} id
   * @returns {Object|null}
   */
  function getById(id) {
    return state.tasks.find(t => t.id === id) || null;
  }

  /**
   * Obtiene todas las tareas
   * @returns {Array}
   */
  function getAll() {
    return state.tasks;
  }

  /**
   * Obtiene tareas filtradas
   * @returns {Array}
   */
  function getFiltered() {
    let filtered = [...state.tasks];

    // Filtrar por búsqueda
    if (state.searchQuery) {
      filtered = filtered.filter(t => 
        t.title.toLowerCase().includes(state.searchQuery) ||
        (t.description && t.description.toLowerCase().includes(state.searchQuery))
      );
    }

    return filtered;
  }

  // ====================================
  // HANDLERS
  // ====================================

  /**
   * Maneja la adición de una tarea
   */
  async function handleAddTask() {
    // Mostrar modal para crear tarea
    showAddTaskModal();
  }

  /**
   * Muestra modal para agregar tarea
   */
  function showAddTaskModal() {
    const formContent = Utils.createElement('div', { class: 'form' });
    
    formContent.innerHTML = `
      <div class="form-group">
        <label class="form-label required">Título</label>
        <input type="text" class="form-input" id="newTaskTitle" placeholder="Ej: Estudiar para el examen" />
      </div>
      <div class="form-group">
        <label class="form-label">Descripción</label>
        <textarea class="form-textarea" id="newTaskDesc" rows="3" placeholder="Detalles adicionales..."></textarea>
      </div>
      <div class="form-group">
        <label class="form-label">Prioridad</label>
        <select class="form-select" id="newTaskPriority">
          <option value="low">Baja 🟢</option>
          <option value="medium" selected>Media 🟡</option>
          <option value="high">Alta 🔴</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Fecha límite</label>
        <input type="date" class="form-input" id="newTaskDueDate" />
      </div>
    `;

    Modal.show({
      title: 'Nueva Tarea',
      content: formContent,
      size: 'medium',
      actions: [
        {
          label: 'Cancelar',
          className: 'btn-secondary'
        },
        {
          label: 'Crear',
          className: 'btn-primary',
          onClick: async () => {
            const title = Utils.$('#newTaskTitle').value.trim();
            if (!title) {
              Toast.warning('Título requerido', 'La tarea necesita un título');
              return false;
            }

            await create({
              title: title,
              description: Utils.$('#newTaskDesc').value.trim(),
              priority: Utils.$('#newTaskPriority').value,
              dueDate: Utils.$('#newTaskDueDate').value || null
            });

            return true;
          }
        }
      ]
    });

    // Auto-focus
    setTimeout(() => {
      const input = Utils.$('#newTaskTitle');
      if (input) input.focus();
    }, 100);
  }

  /**
   * Maneja el toggle de una tarea
   * @param {number} id
   */
  async function handleToggle(id) {
    await toggle(id);
  }

  /**
   * Maneja la eliminación de una tarea
   * @param {number} id
   */
  async function handleDelete(id) {
    const task = getById(id);
    if (!task) return;

    const confirmed = await Modal.confirm({
      title: 'Eliminar tarea',
      message: `¿Estás seguro de eliminar "${task.title}"?`,
      type: 'danger',
      icon: '🗑️',
      confirmText: 'Eliminar',
      cancelText: 'Cancelar'
    });

    if (confirmed) {
      await remove(id);
    }
  }

  /**
   * Maneja la edición de una tarea
   * @param {number} id
   */
  async function handleEdit(id) {
    const task = getById(id);
    if (!task) return;

    const formContent = Utils.createElement('div', { class: 'form' });
    
    formContent.innerHTML = `
      <div class="form-group">
        <label class="form-label required">Título</label>
        <input type="text" class="form-input" id="editTaskTitle" value="${task.title}" />
      </div>
      <div class="form-group">
        <label class="form-label">Descripción</label>
        <textarea class="form-textarea" id="editTaskDesc" rows="3">${task.description || ''}</textarea>
      </div>
      <div class="form-group">
        <label class="form-label">Prioridad</label>
        <select class="form-select" id="editTaskPriority">
          <option value="low" ${task.priority === 'low' ? 'selected' : ''}>Baja 🟢</option>
          <option value="medium" ${task.priority === 'medium' ? 'selected' : ''}>Media 🟡</option>
          <option value="high" ${task.priority === 'high' ? 'selected' : ''}>Alta 🔴</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Fecha límite</label>
        <input type="date" class="form-input" id="editTaskDueDate" value="${task.due_date ? new Date(task.due_date).toISOString().split('T')[0] : ''}" />
      </div>
    `;

    Modal.show({
      title: 'Editar tarea',
      content: formContent,
      size: 'medium',
      actions: [
        {
          label: 'Cancelar',
          className: 'btn-secondary'
        },
        {
          label: 'Guardar',
          className: 'btn-primary',
          onClick: async () => {
            const newTitle = Utils.$('#editTaskTitle').value.trim();
            if (!newTitle) {
              Toast.warning('Título requerido', 'La tarea necesita un título');
              return false;
            }

            await update(id, {
              title: newTitle,
              description: Utils.$('#editTaskDesc').value.trim(),
              priority: Utils.$('#editTaskPriority').value,
              due_date: Utils.$('#editTaskDueDate').value || null
            });

            Toast.success('Tarea actualizada', newTitle);
            return true;
          }
        }
      ]
    });
  }

  // ====================================
  // FILTROS
  // ====================================

  /**
   * Establece el filtro actual
   * @param {string} filter
   */
  async function setFilter(filter) {
    state.currentFilter = filter;

    // Actualizar botones
    DOM.filterBtns.forEach(btn => {
      if (btn.dataset.filter === filter) {
        Utils.addClass(btn, 'active');
      } else {
        Utils.removeClass(btn, 'active');
      }
    });

    // Recargar tareas con el nuevo filtro
    await loadTasks();
    render();
  }

  // ====================================
  // RENDERIZADO
  // ====================================

  /**
   * Renderiza la lista de tareas
   */
  function render() {
    if (!DOM.tasksList) return;

    if (state.loading) {
      DOM.tasksList.innerHTML = '<p class="empty-state">Cargando tareas...</p>';
      return;
    }

    const tasks = getFiltered();

    if (tasks.length === 0) {
      renderEmptyState();
      return;
    }

    DOM.tasksList.innerHTML = tasks.map(task => createTaskElement(task)).join('');

    // Event delegation para acciones de tareas
    DOM.tasksList.querySelectorAll('.task-checkbox').forEach(checkbox => {
      checkbox.addEventListener('change', (e) => {
        const id = parseInt(e.target.dataset.id);
        handleToggle(id);
      });
    });

    DOM.tasksList.querySelectorAll('.task-delete').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = parseInt(e.target.dataset.id);
        handleDelete(id);
      });
    });

    DOM.tasksList.querySelectorAll('.task-edit').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = parseInt(e.target.dataset.id);
        handleEdit(id);
      });
    });
  }

  /**
   * Crea el HTML de un elemento de tarea
   * @param {Object} task
   * @returns {string}
   */
  function createTaskElement(task) {
    const priorityClass = `priority-${task.priority}`;
    const completedClass = task.completed ? 'completed' : '';
    
    // Escapar HTML para prevenir XSS
    const safeTitle = task.title.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const safeDesc = task.description ? task.description.replace(/</g, '&lt;').replace(/>/g, '&gt;') : '';
    
    let dueDateHtml = '';
    if (task.due_date) {
      const dueDate = new Date(task.due_date);
      const now = new Date();
      const isOverdue = dueDate < now && !task.completed;
      const isToday = Utils.isToday(dueDate);
      
      dueDateHtml = `
        <div class="task-due-date ${isOverdue ? 'overdue' : ''} ${isToday ? 'today' : ''}">
          📅 ${Utils.formatDate(dueDate, 'short')}
          ${isOverdue ? '(Vencida)' : ''}
          ${isToday ? '(Hoy)' : ''}
        </div>
      `;
    }

    const priorityBadge = `
      <span class="task-badge ${priorityClass}">
        ${task.priority === 'high' ? '🔴' : task.priority === 'medium' ? '🟡' : '🟢'}
        ${task.priority === 'high' ? 'Alta' : task.priority === 'medium' ? 'Media' : 'Baja'}
      </span>
    `;

    return `
      <div class="task-item ${completedClass} ${priorityClass}" data-task-id="${task.id}">
        <input 
          type="checkbox" 
          class="task-checkbox" 
          data-id="${task.id}"
          ${task.completed ? 'checked' : ''}
        />
        <div class="task-content">
          <div class="task-title">${safeTitle}</div>
          ${safeDesc ? `<div class="task-desc">${safeDesc}</div>` : ''}
          <div class="task-meta">
            ${priorityBadge}
            ${dueDateHtml}
          </div>
        </div>
        <div class="task-actions">
          <button class="btn-icon-sm task-edit" data-id="${task.id}" title="Editar">✏️</button>
          <button class="btn-icon-sm task-delete" data-id="${task.id}" title="Eliminar">🗑️</button>
        </div>
      </div>
    `;
  }

  /**
   * Renderiza el estado vacío
   */
  function renderEmptyState() {
    let message = 'No hay tareas';
    let icon = '📝';

    if (state.searchQuery) {
      message = 'No se encontraron tareas';
      icon = '🔍';
    } else if (state.currentFilter === 'active') {
      message = '¡No hay tareas pendientes! 🎉';
      icon = '✓';
    } else if (state.currentFilter === 'completed') {
      message = 'No hay tareas completadas';
      icon = '⏳';
    }

    DOM.tasksList.innerHTML = `
      <div class="tasks-empty-state">
        <div class="tasks-empty-icon">${icon}</div>
        <div class="tasks-empty-title">${message}</div>
        <div class="tasks-empty-description">
          ${state.currentFilter === 'all' && !state.searchQuery ? '¡Agrega una tarea para empezar!' : ''}
        </div>
      </div>
    `;
  }

  // ====================================
  // API PÚBLICA
  // ====================================
  return {
    init,
    create,
    update,
    remove,
    toggle,
    getById,
    getAll,
    getFiltered,
    setFilter,
    render
  };
})();

// Exponer globalmente
window.TasksModule = TasksModule;