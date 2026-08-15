// Elements
const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const sendButton = document.getElementById('send-button');
const clearChatBtn = document.getElementById('clear-chat-btn');
const soundToggleBtn = document.getElementById('sound-toggle-btn');
const soundIcon = document.getElementById('sound-icon');
const quickPrompts = document.getElementById('quick-prompts');

// Floating Widget Elements
const chatLauncherBtn = document.getElementById('chat-launcher-btn');
const chatWidgetWindow = document.getElementById('chat-widget-window');
const closeWidgetBtn = document.getElementById('close-widget-btn');
const heroOpenChatBtn = document.getElementById('hero-open-chat-btn');

// 3D Carousel Elements
const carouselRotor = document.getElementById('carousel-rotor');
const carouselPrev = document.getElementById('carousel-prev');
const carouselNext = document.getElementById('carousel-next');
const carouselDots = document.getElementById('carousel-dots');
const carouselAutoToggle = document.getElementById('carousel-auto-toggle');
const autoPlayIcon = document.getElementById('auto-play-icon');

// State
let conversation = [];
let isSoundEnabled = true;
let isWidgetOpen = false;

// 3D Carousel State
let carouselAngle = 0;
const cardCount = 6;
const angleStep = 360 / cardCount; // 60 deg
let autoPlayTimer = null;
let isAutoPlaying = true;

document.addEventListener('DOMContentLoaded', () => {
  setupChatbot();
  setupFloatingWidget();
  setup3DCarousel();
});

/* ==========================================================================
   FLOATING WIDGET TOGGLE LOGIC
   ========================================================================== */
function setupFloatingWidget() {
  if (chatLauncherBtn) {
    chatLauncherBtn.addEventListener('click', toggleChatWidget);
  }

  if (closeWidgetBtn) {
    closeWidgetBtn.addEventListener('click', () => {
      closeChatWidget();
    });
  }

  if (heroOpenChatBtn) {
    heroOpenChatBtn.addEventListener('click', () => {
      openChatWidget();
    });
  }
}

function toggleChatWidget() {
  if (isWidgetOpen) {
    closeChatWidget();
  } else {
    openChatWidget();
  }
}

function openChatWidget(initialPrompt = '') {
  isWidgetOpen = true;
  chatWidgetWindow.classList.add('open');
  chatLauncherBtn.classList.add('active');

  if (initialPrompt) {
    userInput.value = initialPrompt;
    setTimeout(() => {
      handleUserMessage(initialPrompt);
    }, 300);
  } else {
    setTimeout(() => {
      userInput.focus();
    }, 200);
  }
}

function closeChatWidget() {
  isWidgetOpen = false;
  chatWidgetWindow.classList.remove('open');
  chatLauncherBtn.classList.remove('active');
}

/* ==========================================================================
   3D CAROUSEL (KOMEDI PUTAR) CONTROLLER
   ========================================================================== */
function setup3DCarousel() {
  if (!carouselRotor) return;

  // Next / Prev controls
  if (carouselNext) {
    carouselNext.addEventListener('click', () => {
      rotateCarousel(-1);
    });
  }

  if (carouselPrev) {
    carouselPrev.addEventListener('click', () => {
      rotateCarousel(1);
    });
  }

  // Dots click
  if (carouselDots) {
    carouselDots.addEventListener('click', (e) => {
      const dot = e.target.closest('.dot');
      if (!dot) return;
      const targetIndex = parseInt(dot.dataset.index, 10);
      rotateToIndex(targetIndex);
    });
  }

  // Card Clicks -> Open floating chat with that topic
  const serviceCards = document.querySelectorAll('.service-3d-card');
  serviceCards.forEach((card) => {
    card.addEventListener('click', (e) => {
      const cardIndex = parseInt(card.dataset.index, 10);
      const currentIndex = getCurrentIndex();

      if (cardIndex !== currentIndex) {
        // Rotate this card to front
        rotateToIndex(cardIndex);
      } else {
        // Card is in front: ask topic in chat
        const topic = card.dataset.topic;
        if (topic) {
          openChatWidget(topic);
        }
      }
    });
  });

  // Auto-play Toggle
  if (carouselAutoToggle) {
    carouselAutoToggle.addEventListener('click', () => {
      isAutoPlaying = !isAutoPlaying;
      autoPlayIcon.textContent = isAutoPlaying ? '⏸️' : '▶️';
      if (isAutoPlaying) {
        startAutoPlay();
      } else {
        stopAutoPlay();
      }
    });
  }

  // Start auto play
  startAutoPlay();

  // Pause on hover
  const scene = document.querySelector('.carousel-3d-scene');
  if (scene) {
    scene.addEventListener('mouseenter', stopAutoPlay);
    scene.addEventListener('mouseleave', () => {
      if (isAutoPlaying) startAutoPlay();
    });
  }
}

function rotateCarousel(direction) {
  carouselAngle += direction * angleStep;
  updateCarouselTransform();
}

function rotateToIndex(targetIndex) {
  const currentIndex = getCurrentIndex();
  let diff = targetIndex - currentIndex;
  
  if (diff > 3) diff -= 6;
  if (diff < -3) diff += 6;

  carouselAngle -= diff * angleStep;
  updateCarouselTransform();
}

function updateCarouselTransform() {
  carouselRotor.style.transform = `rotateY(${carouselAngle}deg)`;
  updateActiveDot();
}

function getCurrentIndex() {
  const normalized = Math.round(-carouselAngle / angleStep) % cardCount;
  return (normalized + cardCount) % cardCount;
}

function updateActiveDot() {
  const activeIdx = getCurrentIndex();
  const dots = document.querySelectorAll('.carousel-dots-indicator .dot');
  dots.forEach((dot, idx) => {
    dot.classList.toggle('active', idx === activeIdx);
  });
}

function startAutoPlay() {
  stopAutoPlay();
  autoPlayTimer = setInterval(() => {
    rotateCarousel(-1);
  }, 4000);
}

function stopAutoPlay() {
  if (autoPlayTimer) {
    clearInterval(autoPlayTimer);
    autoPlayTimer = null;
  }
}

/* ==========================================================================
   CHAT ENGINE & GEMINI API INTEGRATION
   ========================================================================== */
function setupChatbot() {
  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = userInput.value.trim();
    if (!text) return;
    await handleUserMessage(text);
  });

  if (quickPrompts) {
    quickPrompts.addEventListener('click', async (e) => {
      const pill = e.target.closest('.widget-prompt-pill');
      if (!pill) return;
      const promptText = pill.dataset.prompt;
      if (promptText) {
        userInput.value = '';
        await handleUserMessage(promptText);
      }
    });
  }

  if (clearChatBtn) {
    clearChatBtn.addEventListener('click', resetChat);
  }

  if (soundToggleBtn) {
    soundToggleBtn.addEventListener('click', () => {
      isSoundEnabled = !isSoundEnabled;
      soundIcon.textContent = isSoundEnabled ? '🔊' : '🔇';
      soundToggleBtn.title = isSoundEnabled ? 'Suara Aktif' : 'Suara Dimatikan';
    });
  }
}

async function handleUserMessage(messageText) {
  appendMessageUI('user', messageText);
  conversation.push({ role: 'user', text: messageText });

  userInput.value = '';
  toggleInputState(false);
  playChimeSound(600, 0.08);

  const typingIndicator = showTypingIndicator();

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ conversation }),
    });

    if (!response.ok) {
      throw new Error(`Server responded with status ${response.status}`);
    }

    const data = await response.json();
    const botReply = data.result || 'Maaf, tidak ada tanggapan yang diterima dari server.';

    removeTypingIndicator(typingIndicator);
    appendMessageUI('bot', botReply);
    conversation.push({ role: 'model', text: botReply });
    playChimeSound(880, 0.12);

  } catch (error) {
    console.error('Chat Error:', error);
    removeTypingIndicator(typingIndicator);
    const errorMsg = '⚠️ Maaf, terjadi kendala saat menghubungkan ke server. Silakan hubungi kami via WhatsApp.';
    appendMessageUI('bot', errorMsg);
  } finally {
    toggleInputState(true);
    chatBox.scrollTop = chatBox.scrollHeight;
  }
}

function appendMessageUI(sender, text) {
  const timeStr = getCurrentTime();
  const frame = document.createElement('div');
  frame.classList.add('msg-frame', sender === 'user' ? 'user-frame' : 'bot-frame');

  const authorIcon = document.createElement('div');
  authorIcon.classList.add('msg-author-icon');
  authorIcon.innerHTML = sender === 'user' ? '<span>👤</span>' : '<span>✨</span>';

  const bodyDiv = document.createElement('div');
  bodyDiv.classList.add('msg-body');

  const bubble = document.createElement('div');
  bubble.classList.add('msg-bubble', sender === 'user' ? 'user-bubble' : 'bot-bubble');

  if (sender === 'bot') {
    bubble.innerHTML = formatMarkdown(text);
  } else {
    bubble.textContent = text;
  }

  const timeSpan = document.createElement('span');
  timeSpan.classList.add('msg-timestamp');
  timeSpan.textContent = timeStr;

  bodyDiv.appendChild(bubble);
  bodyDiv.appendChild(timeSpan);

  frame.appendChild(authorIcon);
  frame.appendChild(bodyDiv);

  chatBox.appendChild(frame);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function showTypingIndicator() {
  const frame = document.createElement('div');
  frame.classList.add('msg-frame', 'bot-frame', 'typing-frame');

  const authorIcon = document.createElement('div');
  authorIcon.classList.add('msg-author-icon');
  authorIcon.innerHTML = '<span>✨</span>';

  const bodyDiv = document.createElement('div');
  bodyDiv.classList.add('msg-body');

  const bubble = document.createElement('div');
  bubble.classList.add('msg-bubble', 'bot-bubble', 'framer-typing-indicator');
  bubble.innerHTML = `
    <span class="typing-dot"></span>
    <span class="typing-dot"></span>
    <span class="typing-dot"></span>
  `;

  bodyDiv.appendChild(bubble);
  frame.appendChild(authorIcon);
  frame.appendChild(bodyDiv);

  chatBox.appendChild(frame);
  chatBox.scrollTop = chatBox.scrollHeight;
  return frame;
}

function removeTypingIndicator(indicatorElement) {
  if (indicatorElement && indicatorElement.parentNode) {
    indicatorElement.parentNode.removeChild(indicatorElement);
  }
}

function formatMarkdown(text) {
  if (!text) return '';

  let html = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code style="background: rgba(255,255,255,0.08); padding: 2px 5px; border-radius: 4px; font-family: monospace;">$1</code>');

  const lines = html.split('\n');
  let inList = false;
  let result = [];

  for (let line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
      if (!inList) {
        result.push('<ul>');
        inList = true;
      }
      result.push(`<li>${trimmed.substring(2)}</li>`);
    } else if (/^\d+\.\s/.test(trimmed)) {
      if (!inList) {
        result.push('<ol>');
        inList = true;
      }
      const itemText = trimmed.replace(/^\d+\.\s/, '');
      result.push(`<li>${itemText}</li>`);
    } else {
      if (inList) {
        result.push('</ul>');
        inList = false;
      }
      if (trimmed.length > 0) {
        result.push(`<p>${trimmed}</p>`);
      }
    }
  }

  if (inList) result.push('</ul>');
  return result.join('');
}

function resetChat() {
  conversation = [];
  chatBox.innerHTML = `
    <div class="msg-frame bot-frame">
      <div class="msg-author-icon">
        <span>✨</span>
      </div>
      <div class="msg-body">
        <div class="msg-bubble bot-bubble">
          <p>👋 <strong>Percakapan telah dibersihkan.</strong></p>
          <p>Ada yang bisa saya bantu terkait perencanaan alokasi gaji, dana darurat, investasi, atau proteksi finansial?</p>
          <div class="bot-card-cta">
            <span class="cta-label">Butuh bantuan CS langsung?</span>
            <a href="https://wa.me/6281564603383" target="_blank" class="cta-link-wa">
              <span>📱 Chat WhatsApp CS (+62 815-6460-3383)</span>
              <span>↗</span>
            </a>
          </div>
        </div>
        <span class="msg-timestamp">${getCurrentTime()}</span>
      </div>
    </div>
  `;
}

function playChimeSound(frequency = 800, duration = 0.1) {
  if (!isSoundEnabled) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(frequency * 1.5, ctx.currentTime + duration);

    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (e) {}
}

function getCurrentTime() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

function toggleInputState(isEnabled) {
  userInput.disabled = !isEnabled;
  if (sendButton) sendButton.disabled = !isEnabled;
  if (isEnabled) userInput.focus();
}
