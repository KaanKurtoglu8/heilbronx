import './styles.css';

import mapStyle from '../map_template.json';
import boundsConfig from '../bounds.json';
import rawMarkers from '../markers.json';

import { loadGoogleMaps } from './googleLoader.js';
import { createMap } from './map.js';
import { getEnabledAreas, createActiveAreas } from './activeAreas.js';
import { parseMarkers, getEligibleMarkers, getUniqueTypes, createMarkers } from './markers.js';
import { createLegend } from './legend.js';
import { createPlayer } from './player.js';
import { initCrosshair } from './crosshair.js';

function showMapError(message) {
  const errorEl = document.getElementById('map-error');
  errorEl.textContent = message;
  errorEl.hidden = false;
}

async function init() {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    showMapError('Map cannot load: the Google Maps API key is not configured.');
    return;
  }

  // Google calls this when the key is rejected (referrer/API restrictions etc.).
  window.gm_authFailure = () => {
    showMapError('Map cannot load: Google Maps rejected the API key configuration.');
  };

  try {
    await loadGoogleMaps(apiKey);
  } catch (err) {
    console.error(err);
    showMapError('Map cannot load: the Google Maps script failed to load.');
    return;
  }

  const mapEl = document.getElementById('map');
  const legendEl = document.getElementById('legend');
  const playerEl = document.getElementById('player');
  const playerIconEl = document.getElementById('player-icon');
  const compassButton = document.getElementById('compass-button');
  const crosshairEl = document.getElementById('crosshair');

  // 1. The single map instance, framed by initialBounds and limited by cameraBounds.
  const map = createMap(mapEl, {
    mapStyle,
    initialBounds: boundsConfig.initialBounds,
    cameraBounds: boundsConfig.cameraBounds,
  });

  // 2. Active areas: borders + blur/dim mask for everything else.
  const enabledAreas = getEnabledAreas(boundsConfig.activeAreas);
  createActiveAreas(map, enabledAreas);

  // 3. Static markers from markers.json (only inside enabled active areas).
  const eligibleMarkers = getEligibleMarkers(parseMarkers(rawMarkers), enabledAreas);
  const legend = createLegend(legendEl);
  legend.render(getUniqueTypes(eligibleMarkers));

  const markers = createMarkers(map, eligibleMarkers, {
    onEmphasisChange: (type) => legend.setActiveType(type),
  });

  // Tapping / clicking empty map space clears the mobile selection.
  map.addListener('click', () => markers.clearSelection());

  // 4. Live player and desktop crosshair.
  createPlayer(map, { playerEl, iconEl: playerIconEl, compassButton });
  initCrosshair(mapEl, crosshairEl);
}

init();
