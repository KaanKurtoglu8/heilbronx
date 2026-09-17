// Loads the Google Maps JavaScript API exactly once.
// Only the core Maps JavaScript API is requested; no additional libraries.

let loadPromise = null;

export function loadGoogleMaps(apiKey) {
  if (loadPromise) return loadPromise;

  loadPromise = new Promise((resolve, reject) => {
    if (window.google && window.google.maps && window.google.maps.Map) {
      resolve(window.google.maps);
      return;
    }

    const callbackName = '__heilbronxMapsReady';
    window[callbackName] = () => {
      delete window[callbackName];
      resolve(window.google.maps);
    };

    const params = new URLSearchParams({
      key: apiKey,
      v: 'weekly',
      loading: 'async',
      callback: callbackName,
    });

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?${params.toString()}`;
    script.async = true;
    script.onerror = () => {
      delete window[callbackName];
      reject(new Error('The Google Maps script could not be loaded.'));
    };
    document.head.appendChild(script);
  });

  return loadPromise;
}
