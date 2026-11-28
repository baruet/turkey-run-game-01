// input.js: keyboard and mouse for desktop Chrome. Space / Up / W jumps,
// Down / S hides in a haystack, Shift / Right dashes, Enter starts and
// restarts, M mutes. A mouse click jumps too, and clicks on the title and
// end screens' buttons start the run. Every press is edge-triggered once.
export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  let clickX = -1;
  let clickY = -1;
  let clicked = false;

  function keyName(event) {
    if (event.code === 'Space') return 'jump';
    if (event.code === 'ArrowUp' || event.code === 'KeyW') return 'jump';
    if (event.code === 'ArrowDown' || event.code === 'KeyS') return 'hide';
    if (event.code === 'ShiftLeft' || event.code === 'ShiftRight' || event.code === 'ArrowRight' || event.code === 'KeyD') return 'dash';
    if (event.code === 'Enter') return 'confirm';
    if (event.code === 'KeyM') return 'mute';
    return null;
  }

  window.addEventListener('keydown', (event) => {
    const name = keyName(event);
    if (!name) return;
    if (['jump', 'hide', 'dash'].includes(name)) event.preventDefault();
    if (!event.repeat) pressed.add(name);
    keys.add(name);
  });
  window.addEventListener('keyup', (event) => {
    const name = keyName(event);
    if (name) keys.delete(name);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    clickX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    clickY = ((event.clientY - rect.top) / rect.height) * canvas.height;
    clicked = true;
    pressed.add('jump');
  });
  window.addEventListener('blur', () => keys.clear());

  return {
    /** True only on the frame the action was first pressed. */
    consume(action) {
      if (pressed.has(action)) {
        pressed.delete(action);
        return true;
      }
      return false;
    },
    held(action) {
      return keys.has(action);
    },
    /** The last click position (canvas coords), if any, since the last read. */
    takeClick() {
      if (!clicked) return null;
      clicked = false;
      return { x: clickX, y: clickY };
    },
    clearQueue() {
      pressed.clear();
      clicked = false;
    },
  };
}
