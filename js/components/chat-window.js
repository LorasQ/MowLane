import { el, formatTime, getInitials, getVolunteerColor, hoursRemaining } from '../utils.js';
import { getState, updateState } from '../state.js';

export function renderChatWindow(taskId, container) {
  const state = getState();
  const messages = state.chatMessages[taskId] || [];
  const expiry = state.chatExpiry[taskId];
  const hrsLeft = expiry ? hoursRemaining(expiry) : 24;
  const isExpired = hrsLeft <= 0;

  const chatEl = el('div', { className: `chat ${isExpired ? 'chat--expired' : ''}` });

  // Header
  const header = el('div', { className: 'chat__header' },
    el('span', {}, `Team Chat ${isExpired ? '(Expired)' : ''}`),
    el('span', { style: { fontSize: '0.75rem' } },
      isExpired ? 'Chat closed' : `${hrsLeft}h remaining`
    )
  );
  chatEl.appendChild(header);

  // Messages
  const messagesEl = el('div', { className: 'chat__messages' });
  messages.forEach(msg => {
    const isMine = msg.sender === state.currentUser;
    const volunteer = state.volunteers[msg.sender];
    const bubble = el('div', { className: `chat__bubble ${isMine ? 'chat__bubble--mine' : 'chat__bubble--other'}` });
    if (!isMine && volunteer) {
      bubble.appendChild(el('div', { className: 'chat__bubble-sender' }, volunteer.name));
    }
    bubble.appendChild(document.createTextNode(msg.text));
    bubble.appendChild(el('div', { className: 'chat__bubble-time' }, formatTime(msg.timestamp)));
    messagesEl.appendChild(bubble);
  });
  chatEl.appendChild(messagesEl);

  // Input
  const inputRow = el('div', { className: 'chat__input-row' });
  const input = el('input', {
    className: 'chat__input',
    placeholder: isExpired ? 'Chat has expired' : 'Type a message...',
    type: 'text'
  });
  const sendBtn = el('button', { className: 'chat__send' }, 'Send');

  function sendMessage() {
    const text = input.value.trim();
    if (!text || isExpired) return;
    updateState(s => {
      if (!s.chatMessages[taskId]) s.chatMessages[taskId] = [];
      s.chatMessages[taskId].push({
        id: `msg-${Date.now()}`,
        sender: s.currentUser,
        text,
        timestamp: new Date().toISOString()
      });
    });
    input.value = '';
    renderChatWindow(taskId, container);
  }

  sendBtn.addEventListener('click', sendMessage);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendMessage(); });
  inputRow.appendChild(input);
  inputRow.appendChild(sendBtn);
  chatEl.appendChild(inputRow);

  // Fast-forward demo button
  if (!isExpired) {
    const ffBtn = el('button', {
      className: 'btn btn--sm btn--secondary',
      style: { margin: '8px', alignSelf: 'center' },
      onClick: () => {
        updateState(s => {
          s.chatExpiry[taskId] = new Date(Date.now() - 1000).toISOString();
        });
        renderChatWindow(taskId, container);
      }
    }, '\u23E9 Fast-forward expiry (demo)');
    chatEl.appendChild(ffBtn);
  }

  container.innerHTML = '';
  container.appendChild(chatEl);

  // Auto-scroll to bottom
  messagesEl.scrollTop = messagesEl.scrollHeight;
}
