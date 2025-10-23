/**
 * STUDYFLOW BACKEND - GEMINI API CLIENT
 * utils/gemini.js
 * 
 * Cliente para interactuar con Google Gemini AI
 */

const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
require('dotenv').config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';
/**
 * Genera una respuesta de FlowAI usando Gemini
 * @param {string} prompt - Pregunta del usuario
 * @param {Object} context - Contexto del usuario (tareas, materias, etc.)
 * @returns {Promise<string>}
 */
async function generateResponse(prompt, context = {}) {
  if (!GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY no está configurada en .env');
  }

  try {
    // Construir contexto para la IA
    const systemContext = buildSystemContext(context);
    
    // Prompt completo con contexto
    const fullPrompt = `${systemContext}\n\nUsuario: ${prompt}\n\nFlowAI:`;

    // Petición a Gemini
    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: fullPrompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        }
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Gemini API error: ${error.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    
    // Extraer respuesta
    const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Lo siento, no pude generar una respuesta.';
    
    return aiResponse;

  } catch (error) {
    console.error('Error en Gemini API:', error);
    throw error;
  }
}

/**
 * Construye el contexto del sistema para la IA
 * @param {Object} context
 * @returns {string}
 */
function buildSystemContext(context) {
  const {
    userName = 'Estudiante',
    tasks = [],
    courses = [],
    pomodoroStats = {},
    streak = 0
  } = context;

  // Analizar tareas
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const pendingTasks = tasks.filter(t => !t.completed);
  const highPriorityTasks = pendingTasks.filter(t => t.priority === 'high');
  const overdueTasks = pendingTasks.filter(t => {
    if (!t.due_date) return false;
    return new Date(t.due_date) < new Date();
  });

  // Analizar materias
  const totalCourses = courses.length;

  // Construir contexto
  let contextText = `Eres FlowAI, un asistente de productividad amigable y motivador para estudiantes universitarios.

INFORMACIÓN DEL USUARIO:
- Nombre: ${userName}
- Total de tareas: ${totalTasks}
- Tareas completadas: ${completedTasks}
- Tareas pendientes: ${pendingTasks.length}
- Tareas de alta prioridad: ${highPriorityTasks.length}
- Tareas vencidas: ${overdueTasks.length}
- Materias registradas: ${totalCourses}
- Pomodoros hoy: ${pomodoroStats.today || 0}
- Racha de días: ${streak}

TU ROL:
- Ayudar a organizar el estudio
- Sugerir horarios óptimos
- Detectar sobrecarga de trabajo
- Motivar y dar consejos de productividad
- Recomendar técnica Pomodoro (25 min trabajo, 5 min descanso)

ESTILO DE RESPUESTA:
- Sé breve y directo (máximo 3-4 líneas)
- Usa emojis ocasionalmente 📚 🎯 ✅
- Sé motivador pero realista
- Da consejos accionables
`;

  // Agregar detalles de tareas pendientes si hay
  if (pendingTasks.length > 0 && pendingTasks.length <= 5) {
    contextText += '\nTAREAS PENDIENTES:\n';
    pendingTasks.slice(0, 5).forEach((task, i) => {
      const dueDate = task.due_date ? ` (Vence: ${new Date(task.due_date).toLocaleDateString('es-ES')})` : '';
      contextText += `${i + 1}. ${task.title} - Prioridad: ${task.priority}${dueDate}\n`;
    });
  }

  // Agregar materias si hay
  if (courses.length > 0 && courses.length <= 8) {
    contextText += '\nMATERIAS:\n';
    courses.forEach(course => {
      contextText += `- ${course.name}`;
      if (course.schedule) contextText += ` (${course.schedule})`;
      contextText += '\n';
    });
  }

  return contextText;
}

/**
 * Genera sugerencias proactivas basadas en el contexto
 * @param {Object} context
 * @returns {Promise<string>}
 */
async function generateProactiveSuggestion(context) {
  const prompts = [
    '¿Qué debería hacer primero hoy?',
    'Dame un plan de estudio para hoy',
    'Tengo muchas tareas, ¿cuál es prioritaria?',
    'Recomiéndame un horario de estudio'
  ];

  // Seleccionar prompt según contexto
  let selectedPrompt = prompts[0];
  
  if (context.tasks && context.tasks.filter(t => !t.completed).length > 5) {
    selectedPrompt = prompts[2];
  } else if (context.courses && context.courses.length > 0) {
    selectedPrompt = prompts[3];
  }

  return await generateResponse(selectedPrompt, context);
}

module.exports = {
  generateResponse,
  generateProactiveSuggestion
};