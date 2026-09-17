// Active GTA-map areas: sharp rectangles with a subtle border. Everything
// else is covered by blur/dim panels. Supports any number of rectangles.
//
// The panels live inside Google's own overlay pane, so they are moved by the
// same CSS transform as the map tiles and the borders while dragging. That
// keeps the blur edge and the border perfectly in sync (no one-frame lag).
// The panel layout is recomputed on zoom / idle, and during a drag only when
// the viewport approaches the edge of the precomputed region.

function isValidBounds(b) {
  return (
    b &&
    ['north', 'south', 'east', 'west'].every((k) => Number.isFinite(b[k])) &&
    b.north > b.south &&
    b.east > b.west
  );
}

export function getEnabledAreas(areas) {
  if (!Array.isArray(areas)) return [];
  return areas.filter((area) => {
    if (!area || area.enabled !== true) return false;
    if (!isValidBounds(area.bounds)) {
      console.warn(`Active area "${area.name ?? '?'}" has invalid bounds and is ignored.`);
      return false;
    }
    return true;
  });
}

export function isInsideAnyActiveArea(lat, lng, enabledAreas) {
  return enabledAreas.some(({ bounds }) => {
    return lat <= bounds.north && lat >= bounds.south && lng <= bounds.east && lng >= bounds.west;
  });
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function uniqueSorted(values) {
  return [...new Set(values)].sort((a, b) => a - b);
}

export function createActiveAreas(map, enabledAreas) {
  // Geographic borders.
  for (const area of enabledAreas) {
    new google.maps.Rectangle({
      map,
      bounds: area.bounds,
      clickable: false,
      strokeColor: '#000000',
      strokeOpacity: 0.55,
      strokeWeight: 2,
      fillOpacity: 0,
      zIndex: 1,
    });
  }

  class InactiveMaskOverlay extends google.maps.OverlayView {
    constructor() {
      super();
      this.container = document.createElement('div');
      this.container.className = 'inactive-mask';
      this.panels = [];
      this.region = null; // area (in pane pixels) currently covered by panels
    }

    onAdd() {
      this.getPanes().overlayLayer.appendChild(this.container);
    }

    onRemove() {
      this.container.remove();
    }

    getPanel(index) {
      let panel = this.panels[index];
      if (!panel) {
        panel = document.createElement('div');
        panel.className = 'inactive-mask__panel';
        this.container.appendChild(panel);
        this.panels[index] = panel;
      }
      return panel;
    }

    // Visible viewport in pane (div) pixel coordinates.
    getViewportRect(projection) {
      const bounds = map.getBounds();
      if (!bounds) return null;
      const ne = projection.fromLatLngToDivPixel(bounds.getNorthEast());
      const sw = projection.fromLatLngToDivPixel(bounds.getSouthWest());
      if (!ne || !sw) return null;
      return { left: sw.x, right: ne.x, top: ne.y, bottom: sw.y };
    }

    draw() {
      const projection = this.getProjection();
      if (!projection) return;
      const view = this.getViewportRect(projection);
      if (!view) return;

      const viewWidth = view.right - view.left;
      const viewHeight = view.bottom - view.top;
      if (!viewWidth || !viewHeight) return;

      // Cover the viewport plus one viewport of margin on every side so a
      // drag never reveals uncovered map before the next recompute.
      const region = {
        left: view.left - viewWidth,
        right: view.right + viewWidth,
        top: view.top - viewHeight,
        bottom: view.bottom + viewHeight,
      };
      this.region = region;

      // 1. Project active areas and clamp them to the region.
      const rects = [];
      for (const { bounds } of enabledAreas) {
        const ne = projection.fromLatLngToDivPixel(new google.maps.LatLng(bounds.north, bounds.east));
        const sw = projection.fromLatLngToDivPixel(new google.maps.LatLng(bounds.south, bounds.west));
        if (!ne || !sw) continue;
        const rect = {
          left: clamp(sw.x, region.left, region.right),
          right: clamp(ne.x, region.left, region.right),
          top: clamp(ne.y, region.top, region.bottom),
          bottom: clamp(sw.y, region.top, region.bottom),
        };
        if (rect.right > rect.left && rect.bottom > rect.top) rects.push(rect);
      }

      // 2. Split the region along every rectangle edge.
      const xs = uniqueSorted([region.left, region.right, ...rects.flatMap((r) => [r.left, r.right])]);
      const ys = uniqueSorted([region.top, region.bottom, ...rects.flatMap((r) => [r.top, r.bottom])]);

      // 3. Collect cells outside every rectangle, merged into horizontal strips.
      const strips = [];
      for (let j = 0; j < ys.length - 1; j++) {
        const top = ys[j];
        const bottom = ys[j + 1];
        const cy = (top + bottom) / 2;
        let current = null;
        for (let i = 0; i < xs.length - 1; i++) {
          const left = xs[i];
          const right = xs[i + 1];
          const cx = (left + right) / 2;
          const inside = rects.some(
            (r) => cx > r.left && cx < r.right && cy > r.top && cy < r.bottom,
          );
          if (inside) {
            current = null;
          } else if (current && current.right === left) {
            current.right = right;
          } else {
            current = { left, right, top, bottom };
            strips.push(current);
          }
        }
      }

      // 4. Apply to pooled DOM panels.
      strips.forEach((s, index) => {
        const panel = this.getPanel(index);
        panel.style.display = 'block';
        panel.style.left = `${s.left}px`;
        panel.style.top = `${s.top}px`;
        panel.style.width = `${s.right - s.left}px`;
        panel.style.height = `${s.bottom - s.top}px`;
      });
      for (let i = strips.length; i < this.panels.length; i++) {
        this.panels[i].style.display = 'none';
      }
    }

    // During a drag: recompute once the viewport gets within half a viewport
    // of the edge of the covered region.
    ensureCoverage() {
      const projection = this.getProjection();
      if (!projection || !this.region) return;
      const view = this.getViewportRect(projection);
      if (!view) return;
      const marginX = (view.right - view.left) / 2;
      const marginY = (view.bottom - view.top) / 2;
      const r = this.region;
      if (
        view.left < r.left + marginX ||
        view.right > r.right - marginX ||
        view.top < r.top + marginY ||
        view.bottom > r.bottom - marginY
      ) {
        this.draw();
      }
    }
  }

  const overlay = new InactiveMaskOverlay();
  overlay.setMap(map);

  map.addListener('drag', () => overlay.ensureCoverage());

  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => overlay.draw()).observe(map.getDiv());
  }
}
