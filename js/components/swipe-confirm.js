import { el } from '../utils.js';

export function renderSwipeConfirm(container, { label = 'Swipe to confirm', disabled = false, onConfirm }) {
  const wrapper = el('div', { className: `swipe-confirm ${disabled ? 'swipe-confirm--disabled' : ''}` });
  const fill = el('div', { className: 'swipe-confirm__fill' });
  const track = el('div', { className: 'swipe-confirm__track' }, label);
  const thumb = el('div', { className: 'swipe-confirm__thumb' }, '\u2192');

  wrapper.appendChild(fill);
  wrapper.appendChild(track);
  wrapper.appendChild(thumb);

  let isDragging = false;
  let startX = 0;
  let currentX = 0;
  const THRESHOLD = 0.9;

  function getMaxX() {
    return wrapper.offsetWidth - thumb.offsetWidth - 8;
  }

  function updatePosition(x) {
    const maxX = getMaxX();
    const clamped = Math.max(0, Math.min(x, maxX));
    thumb.style.left = `${clamped + 4}px`;
    fill.style.width = `${clamped + thumb.offsetWidth / 2}px`;
    const progress = clamped / maxX;
    thumb.style.transition = 'none';
    fill.style.transition = 'none';
    return progress;
  }

  function resetPosition() {
    thumb.style.transition = 'left 0.3s ease';
    fill.style.transition = 'width 0.3s ease';
    thumb.style.left = '4px';
    fill.style.width = '0';
  }

  function handleStart(clientX) {
    if (disabled) return;
    isDragging = true;
    startX = clientX - (parseFloat(thumb.style.left) || 4) + 4;
  }

  function handleMove(clientX) {
    if (!isDragging || disabled) return;
    currentX = clientX - startX;
    updatePosition(currentX);
  }

  function handleEnd() {
    if (!isDragging) return;
    isDragging = false;
    const maxX = getMaxX();
    const progress = Math.max(0, Math.min(currentX, maxX)) / maxX;
    if (progress >= THRESHOLD) {
      // Confirmed!
      wrapper.classList.add('swipe-confirm--confirmed');
      track.textContent = '\u2713 Confirmed!';
      if (onConfirm) onConfirm();
    } else {
      resetPosition();
    }
  }

  // Mouse events
  thumb.addEventListener('mousedown', (e) => { e.preventDefault(); handleStart(e.clientX); });
  window.addEventListener('mousemove', (e) => handleMove(e.clientX));
  window.addEventListener('mouseup', handleEnd);

  // Touch events
  thumb.addEventListener('touchstart', (e) => { handleStart(e.touches[0].clientX); }, { passive: true });
  window.addEventListener('touchmove', (e) => { handleMove(e.touches[0].clientX); });
  window.addEventListener('touchend', handleEnd);

  container.innerHTML = '';
  container.appendChild(wrapper);

  return {
    setDisabled(d) {
      disabled = d;
      wrapper.classList.toggle('swipe-confirm--disabled', d);
    }
  };
}
