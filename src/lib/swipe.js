function getScrollParent(el) {
  while (el && el !== document.body) {
    const { overflowY } = window.getComputedStyle(el);
    if ((overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight) {
      return el;
    }
    el = el.parentElement;
  }
  return document.scrollingElement || document.documentElement;
}

export function swipe(node, callbacks = {}) {
  let startX = 0;
  let startY = 0;
  let lastY = 0;
  let tracking = false;
  let direction = null; // 'horizontal' | 'vertical' | null
  let scrollTarget = null;

  function handlePointerDown(e) {
    startX = e.clientX;
    startY = e.clientY;
    lastY = e.clientY;
    tracking = true;
    direction = null;
    scrollTarget = getScrollParent(node);
    node.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e) {
    if (!tracking) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    if (!direction && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
      direction = Math.abs(dx) > Math.abs(dy) ? 'horizontal' : 'vertical';
    }

    if (direction === 'vertical' && scrollTarget) {
      scrollTarget.scrollTop -= e.clientY - lastY;
    }

    lastY = e.clientY;
  }

  function handlePointerUp(e) {
    if (!tracking) return;
    tracking = false;

    if (direction === 'horizontal') {
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        if (dx > 0 && callbacks.onRight) callbacks.onRight();
        if (dx < 0 && callbacks.onLeft) callbacks.onLeft();
      }
    }

    direction = null;
    scrollTarget = null;
  }

  function handlePointerCancel() {
    tracking = false;
    direction = null;
    scrollTarget = null;
  }

  node.style.touchAction = 'none';
  node.addEventListener('pointerdown', handlePointerDown);
  node.addEventListener('pointermove', handlePointerMove);
  node.addEventListener('pointerup', handlePointerUp);
  node.addEventListener('pointercancel', handlePointerCancel);

  return {
    update(newCallbacks) {
      callbacks = newCallbacks;
    },
    destroy() {
      node.removeEventListener('pointerdown', handlePointerDown);
      node.removeEventListener('pointermove', handlePointerMove);
      node.removeEventListener('pointerup', handlePointerUp);
      node.removeEventListener('pointercancel', handlePointerCancel);
    }
  };
}
