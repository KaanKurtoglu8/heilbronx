// Creates the single Google Map instance.

const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';

export function hasFinePointer() {
  return window.matchMedia(FINE_POINTER_QUERY).matches;
}

// The map background shows through hairline gaps between tiles whenever a tile
// edge lands on a fractional device pixel (odd container sizes, Windows display
// scaling, some zoom levels). Using the landscape color from the style makes
// those seams invisible instead of drawing a dark grid.
function landscapeColor(mapStyle) {
  const rule = (mapStyle || []).find(
    (r) => r.featureType === 'landscape' && r.elementType === 'geometry',
  );
  const colorStyler = rule && rule.stylers && rule.stylers.find((s) => s.color);
  return colorStyler ? colorStyler.color : '#38692d';
}

export function createMap(mapEl, { mapStyle, initialBounds, cameraBounds }) {
  const finePointer = hasFinePointer();

  const map = new google.maps.Map(mapEl, {
    styles: mapStyle,
    disableDefaultUI: true,
    keyboardShortcuts: true,
    clickableIcons: false,
    gestureHandling: 'greedy',
    backgroundColor: landscapeColor(mapStyle),
    restriction: {
      latLngBounds: cameraBounds,
      strictBounds: true,
    },
    // The custom crosshair replaces the native cursor on desktop.
    draggableCursor: finePointer ? 'none' : undefined,
    draggingCursor: finePointer ? 'none' : undefined,
  });

  // Startup camera comes only from initialBounds. Zero padding so the values
  // in bounds.json map predictably onto the screen.
  map.fitBounds(initialBounds, 0);

  // Refit on resize until the user has interacted with the map.
  let userInteracted = false;
  const markInteracted = () => {
    userInteracted = true;
  };
  map.addListener('dragstart', markInteracted);
  mapEl.addEventListener('wheel', markInteracted, { passive: true });
  mapEl.addEventListener('pointerdown', markInteracted, { passive: true });
  mapEl.addEventListener('touchstart', markInteracted, { passive: true });
  mapEl.addEventListener('keydown', markInteracted);

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    if (userInteracted) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (!userInteracted) map.fitBounds(initialBounds, 0);
    }, 150);
  });

  return map;
}
