// Maps marker types to icon URLs: images/icons/<type>.png
// Every PNG in images/icons/ is picked up automatically by Vite, so adding a
// new icon file is enough to support a new marker type. Unicode file names
// (e.g. "döner.png") are handled via NFC normalization on both sides.

const iconFiles = import.meta.glob('../images/icons/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
});

const iconUrls = new Map();

for (const [path, url] of Object.entries(iconFiles)) {
  let fileName = path.split('/').pop() || '';
  try {
    fileName = decodeURIComponent(fileName);
  } catch {
    // Keep the raw file name if it is not percent-encoded.
  }
  const type = fileName.replace(/\.png$/i, '').normalize('NFC');
  iconUrls.set(type, url);
}

export function getIconUrl(type) {
  if (typeof type !== 'string') return null;
  return iconUrls.get(type.normalize('NFC')) ?? null;
}

// Simple neutral fallback (white dot with black outline) used only when a
// marker type has no matching icon or the icon fails to load.
export const FALLBACK_ICON_URL =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">' +
      '<circle cx="20" cy="20" r="12" fill="#ffffff" stroke="#000000" stroke-width="3"/>' +
      '</svg>',
  );
