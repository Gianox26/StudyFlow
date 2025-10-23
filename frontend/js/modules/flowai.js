/**
 * STUDYFLOW FRONTEND - FLOWAI CHAT
 * js/modules/flowai.js
 * 
 * Interfaz de chat para FlowAI
 */

class FlowAIChat {
    constructor() {
        this.isOpen = false;
        this.isLoading = false;
        this.init();
    }

    init() {
        this.createChatWidget();
        this.loadInitialSuggestion();
    }

    createChatWidget() {
        // Crear elemento del chat
        const chatHTML = `
            <div id="flowai-chat" class="flowai-chat">
                <div class="flowai-header" onclick="flowAI.toggleChat()">
                    <div class="flowai-avatar">🤖</div>
                    <div class="flowai-info">
                        <div class="flowai-name">FlowAI</div>
                        <div class="flowai-status">En línea</div>
                    </div>
                    <div class="flowai-toggle">−</div>
                </div>
                
                <div class="flowai-messages" id="flowai-messages">
                    <div class="flowai-welcome">
                        <p>¡Hola! Soy FlowAI, tu asistente de estudio. ¿En qué puedo ayudarte?</p>
                    </div>
                </div>
                
                <div class="flowai-input-container">
                    <div class="flowai-input-wrapper">
                        <input type="text" 
                               id="flowai-input" 
                               placeholder="Escribe tu pregunta..."
                               maxlength="500">
                        <button id="flowai-send" onclick="flowAI.sendMessage()">
                            <span>Enviar</span>
                        </button>
                    </div>
                </div>
            </div>
        `;

        // Agregar al body
        document.body.insertAdjacentHTML('beforeend', chatHTML);

        // Event listeners
        this.setupEventListeners();
    }

    setupEventListeners() {
        const input = document.getElementById('flowai-input');
        const sendBtn = document.getElementById('flowai-send');

        // Enter para enviar
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !this.isLoading) {
                this.sendMessage();
            }
        });

        // Input validation
        input.addEventListener('input', (e) => {
            sendBtn.disabled = !e.target.value.trim() || this.isLoading;
        });
    }

    async sendMessage() {
        const input = document.getElementById('flowai-input');
        const message = input.value.trim();

        if (!message || this.isLoading) return;

        // Limpiar input
        input.value = '';
        this.setLoading(true);

        // Agregar mensaje del usuario
        this.addMessage(message, 'user');

        try {
            // Llamar a la API
            const data = await API.post('/ai/chat', { message });

            if (data.success) {
                this.addMessage(data.response, 'ai');
            } else {
                throw new Error(data.error || 'Error en la respuesta');
            }

        } catch (error) {
            console.error('Error enviando mensaje:', error);
            this.addMessage('Lo siento, estoy teniendo problemas técnicos. Por favor, intenta de nuevo. 🤖', 'ai error');
        } finally {
            this.setLoading(false);
        }
    }

    addMessage(text, type = 'ai') {
        const messagesContainer = document.getElementById('flowai-messages');
        
        const messageDiv = document.createElement('div');
        messageDiv.className = `flowai-message flowai-message-${type}`;
        
        const timestamp = new Date().toLocaleTimeString('es-ES', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });

        messageDiv.innerHTML = `
            <div class="flowai-message-content">
                <div class="flowai-message-text">${this.formatMessage(text)}</div>
                <div class="flowai-message-time">${timestamp}</div>
            </div>
        `;

        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    formatMessage(text) {
        // Convertir saltos de línea en <br>
        return text.replace(/\n/g, '<br>');
    }

    setLoading(loading) {
        this.isLoading = loading;
        const input = document.getElementById('flowai-input');
        const sendBtn = document.getElementById('flowai-send');

        input.disabled = loading;
        sendBtn.disabled = loading;

        if (loading) {
            sendBtn.innerHTML = '<div class="flowai-loading"></div>';
            this.addMessage('Escribiendo...', 'ai loading');
        } else {
            sendBtn.innerHTML = '<span>Enviar</span>';
            // Remover mensaje de "Escribiendo..."
            const messages = document.querySelectorAll('.flowai-message-loading');
            messages.forEach(msg => msg.remove());
        }
    }

    toggleChat() {
        const chat = document.getElementById('flowai-chat');
        const toggle = document.querySelector('.flowai-toggle');
        
        this.isOpen = !this.isOpen;
        
        if (this.isOpen) {
            chat.classList.add('flowai-open');
            toggle.textContent = '−';
        } else {
            chat.classList.remove('flowai-open');
            toggle.textContent = '+';
        }
    }

    async loadInitialSuggestion() {
        // Cargar sugerencia proactiva después de 3 segundos
        setTimeout(async () => {
            try {
                const data = await API.get('/ai/suggestions');
                
                if (data.success && this.isOpen) {
                    this.addMessage(data.suggestion, 'ai');
                }
            } catch (error) {
                console.log('No se pudo cargar sugerencia inicial:', error);
            }
        }, 3000);
    }
}

// Inicializar FlowAI cuando se carga la página
let flowAI;
document.addEventListener('DOMContentLoaded', () => {
    flowAI = new FlowAIChat();
});