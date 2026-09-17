// Static custom markers from markers.json rendered through a single
// google.maps.OverlayView so we control HTML, CSS, labels, hover scaling,
// mobile selection and geographic anchoring (bottom center of the icon).

import { getIconUrl, FALLBACK_ICON_URL } from './icons.js';
import { isInsideAnyActiveArea } from './activeAreas.js';
import { hasFinePointer } from './map.js';

// Validate raw entries and skip malformed ones with a concise warning.
export function parseMarkers(rawMarkers) {
  if (!Array.isArray(rawMarkers)) {
    console.warn('markers.json must contain an array of markers.');
    return [];
  }

  const valid = [];
  rawMarkers.forEach((entry, index) => {
    const ok =
      entry &&
      typeof entry.name === 'string' &&
      entry.name.trim() !== '' &&
      typeof entry.type === 'string' &&
      entry.type.trim() !== '' &&
      Number.isFinite(entry.latitude) &&
      Number.isFinite(entry.longitude) &&
      Math.abs(entry.latitude) <= 90 &&
      Math.abs(entry.longitude) <= 180;

    if (!ok) {
      console.warn(`Skipping invalid marker at index ${index}:`, entry);
      return;
    }
    valid.push(entry);
  });
  return valid;
}

// Markers that should render: valid, not hidden, inside an enabled active area.
export function getEligibleMarkers(markers, enabledAreas) {
  return markers.filter(
    (m) => m.visible !== false && isInsideAnyActiveArea(m.latitude, m.longitude, enabledAreas),
  );
}

// Unique types in first-appearance order (drives legend ordering).
export function getUniqueTypes(markers) {
  const seen = new Set();
  const types = [];
  for (const m of markers) {
    if (!seen.has(m.type)) {
      seen.add(m.type);
      types.push(m.type);
    }
  }
  return types;
}

// Events that must never reach the map's own handlers when they start on a
// marker (otherwise a tap on a marker would also count as a map click).
const STOPPED_EVENTS = ['pointerdown', 'mousedown', 'touchstart', 'touchend', 'click', 'dblclick', 'contextmenu'];

export function createMarkers(map, markers, { onEmphasisChange }) {
  const finePointer = hasFinePointer();
  const items = [];
  let hovered = null;
  let selected = null;

  function refresh() {
    for (const item of items) {
      item.el.classList.toggle('is-active', item === hovered || item === selected);
    }
    const active = hovered ?? selected;
    onEmphasisChange(active ? active.type : null);
  }

  function buildElement(marker) {
    const el = document.createElement('div');
    el.className = 'map-marker';
    el.dataset.type = marker.type;

    const label = document.createElement('div');
    label.className = 'map-marker__label';
    label.textContent = marker.name;

    const body = document.createElement('div');
    body.className = 'map-marker__body';

    const img = document.createElement('img');
    img.className = 'map-marker__icon';
    img.alt = '';
    img.draggable = false;

    const iconUrl = getIconUrl(marker.type);
    if (!iconUrl) {
      console.warn(`No icon found for marker type "${marker.type}" (expected images/icons/${marker.type}.png). Using fallback.`);
    }
    img.src = iconUrl ?? FALLBACK_ICON_URL;
    img.addEventListener(
      'error',
      () => {
        console.warn(`Icon for marker type "${marker.type}" failed to load. Using fallback.`);
        img.src = FALLBACK_ICON_URL;
      },
      { once: true },
    );

    body.appendChild(img);
    el.append(label, body);
    return el;
  }

  function attachInteraction(item) {
    const { el } = item;

    for (const eventName of STOPPED_EVENTS) {
      el.addEventListener(eventName, (e) => e.stopPropagation(), { passive: true });
    }

    // Desktop hover.
    el.addEventListener('mouseenter', () => {
      if (!finePointer) return;
      hovered = item;
      refresh();
    });
    el.addEventListener('mouseleave', () => {
      if (hovered !== item) return;
      hovered = null;
      refresh();
    });

    // Tap / click selection (touch and other coarse pointers).
    let lastPointerType = null;
    el.addEventListener('pointerdown', (e) => {
      lastPointerType = e.pointerType;
    });
    el.addEventListener('click', () => {
      const isMouse = lastPointerType === 'mouse' || (lastPointerType === null && finePointer);
      lastPointerType = null;
      if (isMouse && finePointer) return; // hover already handles emphasis on desktop
      selected = selected === item ? null : item;
      refresh();
    });
  }

  class MarkersOverlay extends google.maps.OverlayView {
    constructor() {
      super();
      this.container = document.createElement('div');
      this.container.className = 'map-markers';
    }

    onAdd() {
      this.getPanes().overlayMouseTarget.appendChild(this.container);
    }

    onRemove() {
      this.container.remove();
    }

    draw() {
      const projection = this.getProjection();
      if (!projection) return;
      for (const item of items) {
        const point = projection.fromLatLngToDivPixel(item.latLng);
        if (!point) continue;
        item.el.style.left = `${point.x}px`;
        item.el.style.top = `${point.y}px`;
      }
    }
  }

  const overlay = new MarkersOverlay();

  markers.forEach((marker, index) => {
    const item = {
      marker,
      type: marker.type,
      latLng: new google.maps.LatLng(marker.latitude, marker.longitude),
      el: buildElement(marker),
    };
    // Stacking priority follows markers.json order: the first entry is drawn
    // on top of everything below it when icons overlap.
    item.el.style.setProperty('--marker-order', String(markers.length - index));
    attachInteraction(item);
    overlay.container.appendChild(item.el);
    items.push(item);
  });

  overlay.setMap(map);

  return {
    clearSelection() {
      if (!selected) return;
      selected = null;
      refresh();
    },
  };
}
