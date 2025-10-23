/**
 * STUDYFLOW - COURSES MODULE (API VERSION)
 * js/modules/courses.js
 * 
 * Sistema de gestión de materias/cursos
 * ✨ MODIFICADO: Usa API en lugar de localStorage
 */

const CoursesModule = (function() {
  'use strict';

  // ====================================
  // ESTADO
  // ====================================
  let state = {
    courses: [],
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
    console.log('📖 Inicializando Courses Module (API)...');

    // Cachear elementos DOM
    cacheDOM();

    // Cargar cursos desde la API ✨ MODIFICADO
    await loadCourses();

    // Configurar event listeners
    setupEventListeners();

    // Renderizar cursos
    render();

    console.log('✓ Courses Module listo');
  }

  /**
   * Cachea referencias a elementos del DOM
   */
  function cacheDOM() {
    DOM.coursesList = Utils.$('#coursesList');
    DOM.addCourseBtn = Utils.$('#addCourseBtn');
  }

  /**
   * Carga cursos desde la API ✨ MODIFICADO
   */
  async function loadCourses() {
    try {
      state.loading = true;
      const response = await API.courses.getAll();
      
      if (response.success) {
        state.courses = response.courses;
        console.log(`📥 ${state.courses.length} cursos cargados desde API`);
      }
    } catch (error) {
      console.error('Error al cargar cursos:', error);
      Toast.error('Error', 'No se pudieron cargar los cursos');
      state.courses = [];
    } finally {
      state.loading = false;
    }
  }

  /**
   * Configura event listeners
   */
  function setupEventListeners() {
    // Botón agregar curso
    if (DOM.addCourseBtn) {
      DOM.addCourseBtn.addEventListener('click', showAddCourseModal);
    }
  }

  // ====================================
  // CRUD OPERATIONS ✨ MODIFICADO
  // ====================================

  /**
   * Crea un nuevo curso
   * @param {Object} courseData
   * @returns {Object}
   */
  async function create(courseData) {
    try {
      const response = await API.courses.create({
        name: courseData.name,
        code: courseData.code || '',
        color: courseData.color || Utils.generateRandomColor(),
        description: courseData.description || '',
        credits: courseData.credits || 0,
        professor: courseData.professor || '',
        schedule: courseData.schedule || '',
        semester: courseData.semester || 1
      });

      if (response.success) {
        // Recargar cursos desde el servidor
        await loadCourses();
        render();

        Toast.success('Materia agregada', response.course.name);
        return response.course;
      }
    } catch (error) {
      console.error('Error al crear curso:', error);
      Toast.error('Error', 'No se pudo crear el curso');
      return null;
    }
  }

  /**
   * Actualiza un curso existente
   * @param {number} id
   * @param {Object} updates
   * @returns {Object|null}
   */
  async function update(id, updates) {
    try {
      const response = await API.courses.update(id, updates);

      if (response.success) {
        // Actualizar en el estado local
        const index = state.courses.findIndex(c => c.id === id);
        if (index !== -1) {
          state.courses[index] = response.course;
        }
        render();

        Toast.success('Materia actualizada', response.course.name);
        return response.course;
      }
    } catch (error) {
      console.error('Error al actualizar curso:', error);
      Toast.error('Error', 'No se pudo actualizar el curso');
      return null;
    }
  }

  /**
   * Elimina un curso
   * @param {number} id
   * @returns {boolean}
   */
  async function remove(id) {
    try {
      const response = await API.courses.delete(id);

      if (response.success) {
        // Eliminar del estado local
        state.courses = state.courses.filter(c => c.id !== id);
        render();

        Toast.info('Materia eliminada', response.message);
        return true;
      }
    } catch (error) {
      console.error('Error al eliminar curso:', error);
      Toast.error('Error', 'No se pudo eliminar el curso');
      return false;
    }
  }

  /**
   * Obtiene un curso por ID
   * @param {number} id
   * @returns {Object|null}
   */
  function getById(id) {
    return state.courses.find(c => c.id === id) || null;
  }

  /**
   * Obtiene todos los cursos
   * @returns {Array}
   */
  function getAll() {
    return state.courses;
  }

  // ====================================
  // MODALES
  // ====================================

  /**
   * Muestra modal para agregar curso
   */
  function showAddCourseModal() {
    const formContent = createCourseForm();

    Modal.show({
      title: 'Agregar Materia',
      content: formContent,
      size: 'large',
      actions: [
        {
          label: 'Cancelar',
          className: 'btn-secondary'
        },
        {
          label: 'Guardar',
          className: 'btn-primary',
          onClick: async () => {
            const formData = getCourseFormData();
            if (!formData.name) {
              Toast.warning('Nombre requerido', 'La materia necesita un nombre');
              return false;
            }
            await create(formData);
            return true;
          }
        }
      ]
    });
  }

  /**
   * Muestra modal para editar curso
   * @param {number} id
   */
  async function showEditCourseModal(id) {
    const course = getById(id);
    if (!course) return;

    const formContent = createCourseForm(course);

    Modal.show({
      title: 'Editar Materia',
      content: formContent,
      size: 'large',
      actions: [
        {
          label: 'Cancelar',
          className: 'btn-secondary'
        },
        {
          label: 'Guardar',
          className: 'btn-primary',
          onClick: async () => {
            const formData = getCourseFormData();
            if (!formData.name) {
              Toast.warning('Nombre requerido', 'La materia necesita un nombre');
              return false;
            }
            await update(id, formData);
            return true;
          }
        }
      ]
    });
  }

  /**
   * Crea el formulario de curso
   * @param {Object} course - Curso a editar (opcional)
   * @returns {HTMLElement}
   */
  function createCourseForm(course = {}) {
    const form = Utils.createElement('div', { class: 'form' });

    form.innerHTML = `
      <div class="form-grid form-grid-2">
        <div class="form-group">
          <label class="form-label required">Nombre de la materia</label>
          <input type="text" class="form-input" id="courseName" value="${course.name || ''}" placeholder="Ej: Taller de Innovación" />
        </div>
        <div class="form-group">
          <label class="form-label">Código</label>
          <input type="text" class="form-input" id="courseCode" value="${course.code || ''}" placeholder="Ej: TI-101" />
        </div>
      </div>

      <div class="form-grid form-grid-2">
        <div class="form-group">
          <label class="form-label">Profesor</label>
          <input type="text" class="form-input" id="courseProfessor" value="${course.professor || ''}" placeholder="Ej: Dr. García" />
        </div>
        <div class="form-group">
          <label class="form-label">Créditos</label>
          <input type="number" class="form-input" id="courseCredits" value="${course.credits || ''}" min="0" max="10" />
        </div>
      </div>

      <div class="form-grid form-grid-2">
        <div class="form-group">
          <label class="form-label">Horario</label>
          <input type="text" class="form-input" id="courseSchedule" value="${course.schedule || ''}" placeholder="Ej: Lun/Mié 10:00-12:00" />
        </div>
        <div class="form-group">
          <label class="form-label">Aula</label>
          <input type="text" class="form-input" id="courseRoom" value="${course.room || ''}" placeholder="Ej: Aula 301" />
        </div>
      </div>

      <div class="form-grid form-grid-2">
        <div class="form-group">
          <label class="form-label">Semestre</label>
          <select class="form-select" id="courseSemester">
            <option value="1" ${course.semester === 1 ? 'selected' : ''}>1er Semestre</option>
            <option value="2" ${course.semester === 2 ? 'selected' : ''}>2do Semestre</option>
            <option value="3" ${course.semester === 3 ? 'selected' : ''}>3er Semestre</option>
            <option value="4" ${course.semester === 4 ? 'selected' : ''}>4to Semestre</option>
            <option value="5" ${course.semester === 5 ? 'selected' : ''}>5to Semestre</option>
            <option value="6" ${course.semester === 6 ? 'selected' : ''}>6to Semestre</option>
            <option value="7" ${course.semester === 7 ? 'selected' : ''}>7mo Semestre</option>
            <option value="8" ${course.semester === 8 ? 'selected' : ''}>8vo Semestre</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Color</label>
          <input type="color" class="form-input" id="courseColor" value="${course.color || '#6366f1'}" />
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Notas adicionales</label>
        <textarea class="form-textarea" id="courseNotes" rows="3" placeholder="Información adicional sobre la materia...">${course.description || ''}</textarea>
      </div>
    `;

    return form;
  }

  /**
   * Obtiene los datos del formulario de curso
   * @returns {Object}
   */
  function getCourseFormData() {
    return {
      name: Utils.$('#courseName').value.trim(),
      code: Utils.$('#courseCode').value.trim(),
      professor: Utils.$('#courseProfessor').value.trim(),
      credits: parseInt(Utils.$('#courseCredits').value) || 0,
      schedule: Utils.$('#courseSchedule').value.trim(),
      room: Utils.$('#courseRoom').value.trim(),
      semester: parseInt(Utils.$('#courseSemester').value),
      color: Utils.$('#courseColor').value,
      description: Utils.$('#courseNotes').value.trim()
    };
  }

  // ====================================
  // HANDLERS
  // ====================================

  /**
   * Maneja el click en una tarjeta de curso
   * @param {number} id
   */
  function handleCourseClick(id) {
    showEditCourseModal(id);
  }

  /**
   * Maneja la eliminación de un curso
   * @param {number} id
   * @param {Event} e
   */
  async function handleDelete(id, e) {
    e.stopPropagation(); // Evitar que se abra el modal de edición

    const course = getById(id);
    if (!course) return;

    const confirmed = await Modal.confirm({
      title: 'Eliminar materia',
      message: `¿Estás seguro de eliminar "${course.name}"?`,
      type: 'danger',
      icon: '🗑️',
      confirmText: 'Eliminar',
      cancelText: 'Cancelar'
    });

    if (confirmed) {
      await remove(id);
    }
  }

  // ====================================
  // RENDERIZADO
  // ====================================

  /**
   * Renderiza la lista de cursos
   */
  function render() {
    if (!DOM.coursesList) return;

    if (state.loading) {
      DOM.coursesList.innerHTML = '<p class="empty-state">Cargando materias...</p>';
      return;
    }

    if (state.courses.length === 0) {
      renderEmptyState();
      return;
    }

    DOM.coursesList.innerHTML = state.courses.map(course => createCourseCard(course)).join('');

    // Event delegation
    DOM.coursesList.querySelectorAll('.course-card').forEach(card => {
      const id = parseInt(card.dataset.id);
      card.addEventListener('click', () => handleCourseClick(id));
    });

    DOM.coursesList.querySelectorAll('.course-delete').forEach(btn => {
      const id = parseInt(btn.dataset.id);
      btn.addEventListener('click', (e) => handleDelete(id, e));
    });
  }

  /**
   * Crea la tarjeta HTML de un curso
   * @param {Object} course
   * @returns {string}
   */
  function createCourseCard(course) {
    return `
      <div class="course-card" data-id="${course.id}" style="border-left-color: ${course.color}">
        <div class="course-header">
          <h3>${course.name}</h3>
          <span class="course-code">${course.code || 'Sin código'}</span>
        </div>
        <div class="course-info">
          ${course.professor ? `<p>👨‍🏫 ${course.professor}</p>` : ''}
          ${course.schedule ? `<p>📅 ${course.schedule}</p>` : ''}
          ${course.room ? `<p>📍 ${course.room}</p>` : ''}
          ${course.credits ? `<p>📊 ${course.credits} créditos</p>` : ''}
        </div>
        <div class="course-stats">
          <div class="course-stat">
            <div class="course-stat-value">${course.total_tasks || 0}</div>
            <div class="course-stat-label">Tareas</div>
          </div>
          <div class="course-stat">
            <div class="course-stat-value">0h</div>
            <div class="course-stat-label">Estudiado</div>
          </div>
        </div>
        <button class="btn-icon-sm course-delete" data-id="${course.id}" title="Eliminar" style="position: absolute; top: 1rem; right: 1rem;">
          🗑️
        </button>
      </div>
    `;
  }

  /**
   * Renderiza el estado vacío
   */
  function renderEmptyState() {
    DOM.coursesList.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📚</div>
        <p>No hay materias registradas</p>
        <button class="btn btn-primary" onclick="CoursesModule.showAddCourseModal()">
          ➕ Agregar primera materia
        </button>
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
    getById,
    getAll,
    showAddCourseModal,
    showEditCourseModal,
    render
  };
})();

// Exponer globalmente
window.CoursesModule = CoursesModule;