document.addEventListener('DOMContentLoaded', () => {
  // Mobile menu toggle
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.createElement('div');
  mobileMenu.className = 'md:hidden hidden absolute top-16 left-0 right-0 bg-white shadow-lg z-50';
  mobileMenu.innerHTML = `
    <div class="p-4 space-y-4">
      <a href="#features" class="block hover:text-blue-600">Funcionalidades</a>
      <a href="#about" class="block hover:text-blue-600">Nosotros</a>
      <a href="#contact" class="block hover:text-blue-600">Contacto</a>
    </div>
  `;
  document.body.appendChild(mobileMenu);

  menuToggle.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
  });

  // Chat functionality
  const chatForm = document.getElementById('chat-form');
  const userInput = document.getElementById('user-input');
  const chatContainer = document.getElementById('chat-container');

  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const question = userInput.value.trim();
    if (!question) return;

    // Add user message to chat
    addMessageToChat(question, 'user');
    userInput.value = '';

    // Show loading indicator
    const loadingId = addLoadingIndicator();

    try {
      // Send question to backend
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question }),
      });

      const data = await response.json();

      // Remove loading indicator
      document.getElementById(loadingId).remove();

      // Add AI response to chat
      addMessageToChat(data.answer, 'ai');
    } catch (error) {
      console.error('Error:', error);
      document.getElementById(loadingId).remove();
      addMessageToChat('Lo siento, hubo un error procesando tu solicitud.', 'ai');
    }
  });

  function addMessageToChat(message, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `flex mb-4 ${sender === 'user' ? 'justify-end' : ''}`;

    const contentDiv = document.createElement('div');
    contentDiv.className = sender === 'user' 
      ? 'bg-blue-600 text-white rounded-lg p-3 max-w-xs' 
      : 'bg-blue-100 rounded-lg p-3 max-w-xs';
    
    contentDiv.textContent = message;
    messageDiv.appendChild(contentDiv);
    chatContainer.appendChild(messageDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
  }

  function addLoadingIndicator() {
    const id = 'loading-' + Date.now();
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'flex mb-4';
    loadingDiv.id = id;

    const contentDiv = document.createElement('div');
    contentDiv.className = 'bg-blue-100 rounded-lg p-3 max-w-xs flex space-x-2';

    // Add loading dots
    for (let i = 0; i < 3; i++) {
      const dot = document.createElement('div');
      dot.className = 'w-2 h-2 bg-blue-400 rounded-full animate-bounce';
      dot.style.animationDelay = `${i * 0.2}s`;
      contentDiv.appendChild(dot);
    }

    loadingDiv.appendChild(contentDiv);
    chatContainer.appendChild(loadingDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
    return id;
  }
});