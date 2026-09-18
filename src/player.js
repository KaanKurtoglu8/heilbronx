// Live player location (navigator.geolocation.watchPosition) rendered as a
// rotatable DOM element inside the map's top-most pane (floatPane), so it
// moves in lockstep with the tiles and stays visible above the inactive-area
// blur even outside the active areas.
//
// Heading priority: compass / device orientation -> GPS movement heading -> none.

import { getIconUrl, FALLBACK_ICON_URL } from './icons.js';

const GEO_OPTIONS = {
  enableHighAccuracy: true,
  maximumAge: 5000,
  timeout: 10000,
};

// Ignore GPS heading once the compass has reported within this window.
const COMPASS_FRESH_MS = 3000;
// GPS heading is meaningless when standing still.
const MIN_GPS_SPEED_MPS = 0.5;

// Standard compass heading from absolute device orientation (W3C sample).
function compassHeadingFromEuler(alpha, beta, gamma) {
  const toRad = Math.PI / 180;
  const x = (beta ?? 0) * toRad;
  const y = (gamma ?? 0) * toRad;
  const z = (alpha ?? 0) * toRad;

  const cY = Math.cos(y);
  const cZ = Math.cos(z);
  const sX = Math.sin(x);
  const sY = Math.sin(y);
  const sZ = Math.sin(z);

  const vx = -cZ * sY - sZ * sX * cY;
  const vy = -sZ * sY + cZ * sX * cY;

  let heading = Math.atan(vx / vy);
  if (vy < 0) heading += Math.PI;
  else if (vx < 0) heading += 2 * Math.PI;

  return heading * (180 / Math.PI);
}

function screenAngle() {
  return (window.screen && window.screen.orientation && window.screen.orientation.angle) || 0;
}

export function createPlayer(map, { playerEl, iconEl }) {
  if (!('geolocation' in navigator)) {
    console.info('Geolocation is not supported; no player marker.');
    return;
  }

  iconEl.src = getIconUrl('player') ?? FALLBACK_ICON_URL;
  iconEl.addEventListener(
    'error',
    () => {
      console.warn('images/icons/player.png failed to load. Using fallback icon.');
      iconEl.src = FALLBACK_ICON_URL;
    },
    { once: true },
  );

  let position = null;
  let displayedAngle = 0; // unwrapped, so CSS transitions always take the short way
  let compassUpdatedAt = 0;

  class PlayerOverlay extends google.maps.OverlayView {
    onAdd() {
      this.getPanes().floatPane.appendChild(playerEl);
    }

    onRemove() {
      playerEl.remove();
    }

    draw() {
      const projection = this.getProjection();
      if (!projection || !position) return;
      const point = projection.fromLatLngToDivPixel(position);
      if (!point) return;
      playerEl.style.left = `${point.x}px`;
      playerEl.style.top = `${point.y}px`;
    }
  }

  const overlay = new PlayerOverlay();
  overlay.setMap(map);

  function compassIsFresh() {
    return Date.now() - compassUpdatedAt < COMPASS_FRESH_MS;
  }

  function setHeading(heading) {
    const target = ((heading % 360) + 360) % 360;
    const current = ((displayedAngle % 360) + 360) % 360;
    let delta = target - current;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    if (Math.abs(delta) < 0.5) return;
    displayedAngle += delta;
    iconEl.style.transform = `rotate(${displayedAngle}deg)`;
  }

  // --- Compass / device orientation ---------------------------------------

  function handleOrientation(event) {
    let heading = null;

    if (typeof event.webkitCompassHeading === 'number' && !Number.isNaN(event.webkitCompassHeading)) {
      heading = event.webkitCompassHeading; // iOS / WebKit
    } else if (event.absolute === true && event.alpha !== null && event.alpha !== undefined) {
      heading = compassHeadingFromEuler(event.alpha, event.beta, event.gamma);
    }

    if (heading === null || !Number.isFinite(heading)) return;

    compassUpdatedAt = Date.now();
    setHeading(heading + screenAngle());
  }

  function startOrientationListener() {
    if ('ondeviceorientationabsolute' in window) {
      window.addEventListener('deviceorientationabsolute', handleOrientation);
    } else {
      window.addEventListener('deviceorientation', handleOrientation);
    }
  }

  // iOS only allows DeviceOrientationEvent.requestPermission() from inside a
  // user gesture, so we request it silently on the first tap/click after the
  // player location is known. No UI; denied or unsupported simply means no
  // compass rotation.
  const needsOrientationPermission =
    typeof DeviceOrientationEvent !== 'undefined' &&
    typeof DeviceOrientationEvent.requestPermission === 'function';

  const MAX_PERMISSION_ATTEMPTS = 3;
  let permissionAttempts = 0;
  let permissionResolved = false;
  let gestureListenerArmed = false;

  function requestCompassPermission() {
    if (permissionResolved || permissionAttempts >= MAX_PERMISSION_ATTEMPTS) {
      disarmGestureListener();
      return;
    }
    permissionAttempts += 1;
    DeviceOrientationEvent.requestPermission()
      .then((state) => {
        permissionResolved = true;
        disarmGestureListener();
        if (state === 'granted') {
          window.addEventListener('deviceorientation', handleOrientation);
        } else {
          console.info('Compass permission not granted; player stays unrotated or uses GPS heading.');
        }
      })
      .catch((err) => {
        // Typically "not from a user gesture"; the next tap retries.
        console.info('Compass permission request failed:', err && err.message);
      });
  }

  const GESTURE_EVENTS = ['click', 'touchend'];

  function armGestureListener() {
    if (!needsOrientationPermission || gestureListenerArmed || permissionResolved) return;
    gestureListenerArmed = true;
    // Capture phase so marker taps (which stop propagation) still count.
    for (const type of GESTURE_EVENTS) {
      window.addEventListener(type, requestCompassPermission, { capture: true, passive: true });
    }
  }

  function disarmGestureListener() {
    if (!gestureListenerArmed) return;
    gestureListenerArmed = false;
    for (const type of GESTURE_EVENTS) {
      window.removeEventListener(type, requestCompassPermission, { capture: true });
    }
  }

  if (!needsOrientationPermission) {
    startOrientationListener();
  }

  // --- Geolocation ----------------------------------------------------------

  navigator.geolocation.watchPosition(
    (pos) => {
      const { latitude, longitude, heading, speed } = pos.coords;
      position = new google.maps.LatLng(latitude, longitude);
      playerEl.hidden = false;
      overlay.draw();
      armGestureListener();

      const gpsHeadingUsable =
        Number.isFinite(heading) && (speed === null || speed === undefined || speed >= MIN_GPS_SPEED_MPS);
      if (!compassIsFresh() && gpsHeadingUsable) {
        setHeading(heading);
      }
    },
    (err) => {
      console.info('Player location unavailable:', err && err.message);
      position = null;
      playerEl.hidden = true;
    },
    GEO_OPTIONS,
  );
}
