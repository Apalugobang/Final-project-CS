const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const submitBtn = chatForm.querySelector('button[type="submit"]');

// Stores conversation history in Gemini format: [{ role: 'user' | 'model', text: '...' }]
const conversation = [];

chatForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const message = userInput.value.trim();
  if (!message) return;

  // 1. Add the user's message to the chat UI and conversation history
  appendMessage('user', message);
  conversation.push({ role: 'user', text: message });

  // Clear and disable input during processing
  userInput.value = '';
  toggleInputState(false);

  // 2. Show temporary "Thinking..." bot message
  const thinkingMessageElement = appendMessage('bot', 'Thinking...');

  try {
    // 3. Send conversation history to backend POST /api/chat
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ conversation }),
    });

    if (!response.ok) {
      throw new Error(`Server responded with status: ${response.status}`);
    }

    const data = await response.json();

    // 4. Replace "Thinking..." with AI response or fallback message
    if (data && data.result) {
      thinkingMessageElement.textContent = data.result;
      conversation.push({ role: 'model', text: data.result });
    } else {
      thinkingMessageElement.textContent = 'Sorry, no response received.';
    }
  } catch (error) {
    console.error('Chat API Error:', error);
    // 5. Handle network or server errors
    thinkingMessageElement.textContent = 'Failed to get response from server.';
  } finally {
    // Re-enable form input and scroll to bottom
    toggleInputState(true);
    chatBox.scrollTop = chatBox.scrollHeight;
  }
});

/**
 * Appends a message element to the chat box
 * @param {'user' | 'bot'} sender - The sender type (matches CSS classes)
 * @param {string} text - Message text
 * @returns {HTMLElement} The created message DOM element
 */
function appendMessage(sender, text) {
  const msgElement = document.createElement('div');
  msgElement.classList.add('message', sender);
  msgElement.textContent = text;
  chatBox.appendChild(msgElement);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msgElement;
}

/**
 * Enables or disables inputs during request lifecycle
 * @param {boolean} isEnabled
 */
function toggleInputState(isEnabled) {
  userInput.disabled = !isEnabled;
  if (submitBtn) submitBtn.disabled = !isEnabled;
  if (isEnabled) userInput.focus();
}
