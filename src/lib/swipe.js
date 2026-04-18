export function swipe(node, callbacks = {}) {
  let startX = 0;
  let startY = 0;
  let tracking = false;

  function handlePointerDown(e) {
    startX = e.clientX;
    startY = e.clientY;
    tracking = true;
  }

  function handlePointerUp(e) {
    if (!tracking) return;
    tracking = false;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx > 0 && callbacks.onRight) callbacks.onRight();
      if (dx < 0 && callbacks.onLeft) callbacks.onLeft();
    }
  }

  function handlePointerCancel() {
    tracking = false;
  }

  node.style.touchAction = 'pan-y';
  node.addEventListener('pointerdown', handlePointerDown);
  node.addEventListener('pointerup', handlePointerUp);
  node.addEventListener('pointercancel', handlePointerCancel);

  return {
    update(newCallbacks) {
      callbacks = newCallbacks;
    },
    destroy() {
      node.removeEventListener('pointerdown', handlePointerDown);
      node.removeEventListener('pointerup', handlePointerUp);
      node.removeEventListener('pointercancel', handlePointerCancel);
    }
  };
}
