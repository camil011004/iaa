// 🚨 ¡ATENCIÓN! Asegúrate que la clave aquí sea la última que generaste.
const GEMINI_API_KEY = "AIzaSyBW3Z7rnAu8SiGPF9n5D3y6PW8HWrDseh0"; 

// ------------------------------------------
// 1. Configuración de la IA y el Chat
// ------------------------------------------
// Inicializamos la IA con la clave (¡Asegúrate que la clave sea válida!)
const ai = new window.GoogleGenAI({ apiKey: GEMINI_API_KEY });
const model = "gemini-2.5-flash"; 

// 💾 Usamos un array para almacenar el historial de la conversación.
let chatHistory = []; 

const systemInstruction = 
    "Eres Ngroide, un asistente de investigación de IA experto y útil. Tu propósito es responder preguntas e investigar temas con precisión, manteniendo la coherencia y el contexto de la conversación. Tus respuestas deben ser detalladas y bien estructuradas, pero tienes el límite de solo usar la información que el modelo te proporciona. Siempre mantén un tono profesional y enfocado en la información.";

// ------------------------------------------
// 2. Referencias del DOM
// ------------------------------------------
const chatbox = document.querySelector(".chatbox");
const chatInput = document.querySelector(".chat-input-area textarea");
const sendBtn = document.getElementById("send-btn");

// ------------------------------------------
// 3. Funciones de Interfaz (UI)
// ------------------------------------------

const createChatLi = (message, className) => {
    const chatLi = document.createElement("li");
    chatLi.classList.add("chat", className);
    
    let content = "";
    if (className === "incoming") {
        content = `<span class="material-symbols-outlined">psychology</span><p>${message}</p>`;
    } else {
        content = `<p>${message}</p>`;
    }
    
    chatLi.innerHTML = content;
    return chatLi;
}

const scrollToBottom = () => {
    chatbox.scrollTo(0, chatbox.scrollHeight);
}

const showThinkingMessage = () => {
    const incomingChatLi = createChatLi("Ngroide está procesando... ⚡", "incoming");
    chatbox.appendChild(incomingChatLi);
    scrollToBottom();
    return incomingChatLi;
}

const updateMessageContent = (liElement, content) => {
    const formattedContent = content.replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, '<br>');
    liElement.querySelector("p").innerHTML = formattedContent;
    scrollToBottom();
}

// ------------------------------------------
// 4. Lógica de la IA (CON HISTORIAL MANUAL)
// ------------------------------------------

const generateResponse = async (userMessage, thinkingLi) => {
    sendBtn.disabled = true;

    // 1. Añadir el mensaje del usuario al historial
    chatHistory.push({ role: "user", parts: [{ text: userMessage }] });

    try {
        // La solicitud ahora incluye el historial completo (chatHistory)
        const response = await ai.models.generateContent({
            model: model,
            contents: chatHistory, // Envía todo el historial
            config: {
                systemInstruction: systemInstruction,
                maxOutputTokens: 2000,
            }
        });
        
        const botResponse = response.text;

        // 2. Añadir la respuesta del bot al historial
        chatHistory.push({ role: "model", parts: [{ text: botResponse }] });

        // 3. Mostrar la respuesta
        updateMessageContent(thinkingLi, botResponse);

    } catch (error) {
        console.error("Error de Ngroide:", error);
        
        let errorMessage = "Error en la conexión con la IA. ";
        if (error.message && error.message.includes("API key")) {
            errorMessage += "¡Clave API incorrecta! Revisa la línea 3 de `script.js`.";
        } else {
            errorMessage += "Error desconocido. Revisa la Consola (F12) para más detalles.";
        }

        updateMessageContent(thinkingLi, `🛑 ${errorMessage}`);

    } finally {
        sendBtn.disabled = false;
        chatInput.focus();
    }
}

// ------------------------------------------
// 5. Controlador principal
// ------------------------------------------

const handleChat = () => {
    let userMessage = chatInput.value.trim();
    if (!userMessage || sendBtn.disabled) return;

    // 1. Mostrar el mensaje del usuario
    chatbox.appendChild(createChatLi(userMessage, "outgoing"));
    scrollToBottom();
    
    // 2. Limpiar el input
    chatInput.value = "";
    chatInput.style.height = 'auto'; 
    
    // 3. Generar la respuesta del bot
    const thinkingLi = showThinkingMessage();
    generateResponse(userMessage, thinkingLi);
}

// --- Event Listeners ---
sendBtn.addEventListener("click", handleChat);

chatInput.addEventListener("keydown", (e) => {
    if(e.key === "Enter" && !e.shiftKey) {
        e.preventDefault(); 
        handleChat();
    }
    chatInput.style.height = 'auto';
    chatInput.style.height = chatInput.scrollHeight + 'px';
});

// Inicialización y verificación de API Key al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    if (GEMINI_API_KEY === "TU_CLAVE_API_DE_GEMINI_AQUI" || !GEMINI_API_KEY || GEMINI_API_KEY.length < 30) {
        sendBtn.disabled = true;
        const warningLi = createChatLi("🚨 **INSERTA CLAVE:** Por favor, reemplaza la clave de ejemplo en `script.js`. **¡Este error ya no es de código!**", "incoming");
        chatbox.appendChild(warningLi);
        scrollToBottom();
    } else {
        sendBtn.disabled = false;
    }
    chatInput.style.height = 'auto';
    chatInput.style.height = chatInput.scrollHeight + 'px';
});