// Berounsko Hub - settings
// Every endpoint of the site is defined here, and only here.
// To use a real backend next semester: set apiBase and mock: false.

// The site works from a server and also when a page is opened by double-click (file://)
window.BerounskoSite = (function () {
  const fromFile = location.protocol === 'file:';
  const root = document.currentScript.src.replace('assets/js/config.js', '');

  // Turns "/pages/plan.html" into an address that works in both cases
  function url(address) {
    if (fromFile && address.charAt(0) === '/') {
      return root + address.slice(1);
    }
    return address;
  }

  // The same for a list of image addresses
  function srcset(list) {
    return list.split(',').map(function (entry) {
      return url(entry.trim());
    }).join(', ');
  }

  // The current page, for example "/pages/events.html"
  function page() {
    if (fromFile) {
      return '/' + location.href.split('?')[0].split('#')[0].slice(root.length);
    }
    if (location.pathname === '/') {
      return '/index.html';
    }
    return location.pathname;
  }

  // Browsers block the app manifest for files, so it is added on a server only
  if (!fromFile) {
    const manifest = document.createElement('link');
    manifest.rel = 'manifest';
    manifest.href = root + 'manifest.webmanifest';
    document.head.appendChild(manifest);
  }

  return { fromFile: fromFile, url: url, srcset: srcset, page: page };
})();

window.BEROUNSKO_CONFIG = {
  apiBase: '',
  mock: true,
  timeout: 8000,

  endpoints: {
    products: '/data/products.json',
    producers: '/data/producers.json',
    events: '/data/events.json',
    plan: '/data/plan.json',
    assistant: '/data/assistant.json',
    contact: '/api/contact',
    register: '/api/register',
    eventRequest: '/api/events/request',
    assistantChat: '/api/assistant',
    planDay: '/api/plan-day',
    // Real request: our server calls Gemini
    ai: '/api/gemini'
  },

  thirdParty: {
    weather: {
      url: 'https://api.open-meteo.com/v1/forecast',
      website: 'https://open-meteo.com/',
      lat: 49.9638,
      lon: 14.072
    },
    mapy: {
      search: 'https://mapy.cz/zakladni',
      tiles: 'https://api.mapy.cz/v1/maptiles/basic/256/{z}/{x}/{y}',
      route: 'https://api.mapy.cz/v1/routing/route'
    }
  }
};
