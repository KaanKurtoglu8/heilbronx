// Right-side legend generated from the marker types currently eligible to render.

import { getIconUrl, FALLBACK_ICON_URL } from './icons.js';

// house1 -> "House 1", part_time_job -> "Part Time Job", döner -> "Döner"
export function typeToLabel(type) {
  return String(type)
    .replace(/[_-]+/g, ' ')
    .replace(/(\p{L})(\d)/gu, '$1 $2')
    .replace(/(\d)(\p{L})/gu, '$1 $2')
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toLocaleUpperCase() + word.slice(1))
    .join(' ');
}

export function createLegend(legendEl) {
  const rows = new Map();

  return {
    // `types` must already be deduplicated and in first-appearance order.
    render(types) {
      legendEl.replaceChildren();
      rows.clear();

      for (const type of types) {
        const row = document.createElement('div');
        row.className = 'legend__row';
        row.dataset.type = type;

        const label = document.createElement('span');
        label.className = 'legend__label';
        label.textContent = typeToLabel(type);

        const icon = document.createElement('img');
        icon.className = 'legend__icon';
        icon.alt = '';
        icon.draggable = false;
        icon.src = getIconUrl(type) ?? FALLBACK_ICON_URL;
        icon.addEventListener(
          'error',
          () => {
            icon.src = FALLBACK_ICON_URL;
          },
          { once: true },
        );

        row.append(label, icon);
        legendEl.appendChild(row);
        rows.set(type, row);
      }

      legendEl.hidden = types.length === 0;
    },

    setActiveType(type) {
      for (const [rowType, row] of rows) {
        row.classList.toggle('is-active', rowType === type);
      }
    },
  };
}
