// GTA-style long crosshair that replaces the native cursor over the map on
// devices with a fine pointer (mouse / trackpad). Disabled on touch-only devices.

import { hasFinePointer } from './map.js';

export function initCrosshair(mapEl, crosshairEl) {
  if (!hasFinePointer()) return;

  document.documentElement.classList.add('has-fine-pointer');

  let x = 0;
  let y = 0;
  let rafId = 0;
  let visible = false;

  function apply() {
    rafId = 0;
    crosshairEl.style.transform = `translate(${x}px, ${y}px)`;
  }

  function show() {
    if (visible) return;
    visible = true;
    crosshairEl.classList.add('is-visible');
  }

  function hide() {
    if (!visible) return;
    visible = false;
    crosshairEl.classList.remove('is-visible');
  }

  mapEl.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch') return;
      x = e.clientX;
      y = e.clientY;
      show();
      if (!rafId) rafId = requestAnimationFrame(apply);
    },
    { passive: true },
  );

  mapEl.addEventListener('pointerleave', hide);
  window.addEventListener('blur', hide);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) hide();
  });
}
