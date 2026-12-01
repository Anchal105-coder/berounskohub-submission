// Berounsko Hub - data module
// The only file that talks to the server or to third-party APIs.
// All addresses come from assets/js/config.js.

(function () {
  'use strict';

  const CONFIG = window.BEROUNSKO_CONFIG;
  const Site = window.BerounskoSite;
  const WEATHER_STORAGE = 'berounsko-weather';
  const ONE_HOUR = 3600000;

  const cache = {};
  let aiStatus = null;
  let offlineCopy = null;

  // Error with a status (0 = offline, -1 = bad answer)
  function ApiError(status, message) {
    this.status = status;
    this.message = message;
  }

  function url(name) {
    return CONFIG.apiBase + CONFIG.endpoints[name];
  }

  // fetch with a time limit; answers JSON or text
  function request(address, options, timeout) {
    options = options || {};
    const controller = new AbortController();
    options.signal = controller.signal;
    const timer = setTimeout(function () {
      controller.abort();
    }, timeout || CONFIG.timeout);

    return fetch(address, options)
      .then(function (response) {
        clearTimeout(timer);
        const type = response.headers.get('content-type') || '';
        const body = type.indexOf('json') > -1 ? response.json() : response.text();
        return body.catch(function () {
          return {};
        }).then(function (data) {
          if (!response.ok) {
            const message = (data && data.error && data.error.message) || ('HTTP ' + response.status);
            throw new ApiError(response.status, message);
          }
          return data;
        });
      }, function (error) {
        clearTimeout(timer);
        if (error.name === 'AbortError') {
          throw new ApiError(0, 'The server did not answer in time.');
        }
        throw new ApiError(0, 'The server could not be reached. Check the internet connection.');
      });
  }

  // GET a JSON file once, then reuse the answer
  function getJSON(name) {
    if (!cache[name]) {
      let loading;
      if (Site.fromFile) {
        loading = getOfflineData(name);
      } else {
        loading = request(url(name), { headers: { Accept: 'application/json' } });
      }
      cache[name] = loading.catch(function (error) {
        delete cache[name];
        throw error;
      });
    }
    return cache[name];
  }

  // Browsers do not allow fetch for files, so a copy of the data is loaded as a script
  function getOfflineData(name) {
    return loadOfflineCopy().then(function () {
      return window.BEROUNSKO_DATA[name];
    });
  }

  function loadOfflineCopy() {
    if (!offlineCopy) {
      offlineCopy = new Promise(function (resolve, reject) {
        const script = document.createElement('script');
        script.src = Site.url('/data/offline.js');
        script.onload = resolve;
        script.onerror = function () {
          offlineCopy = null;
          reject(new ApiError(0, 'The data could not be loaded.'));
        };
        document.head.appendChild(script);
      });
    }
    return offlineCopy;
  }

  // ---------- Content data ----------

  function getProducts() {
    return getJSON('products').then(function (data) {
      return data.items;
    });
  }

  function getProducers() {
    return getJSON('producers').then(function (data) {
      return data.items;
    });
  }

  function getEvents() {
    return getJSON('events').then(function (data) {
      return data.items;
    });
  }

  function getPlanData() {
    return getJSON('plan');
  }

  function getAssistantData() {
    return getJSON('assistant');
  }

  // ---------- Forms ----------

  // Acts like the future server. Any text containing @fail.test shows the error state.
  function mockServer(name, body) {
    return new Promise(function (resolve, reject) {
      setTimeout(function () {
        const data = JSON.parse(body);
        const failing = Object.keys(data).some(function (key) {
          return String(data[key]).indexOf('@fail.test') > -1;
        });
        if (failing) {
          reject(new ApiError(500, 'Mock server error'));
          return;
        }
        resolve({ ok: true, endpoint: CONFIG.endpoints[name], received: data });
      }, 600);
    });
  }

  function send(name, data) {
    const body = JSON.stringify(data);
    if (CONFIG.mock) {
      return mockServer(name, body);
    }
    return request(url(name), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: body
    });
  }

  // ---------- Weather (Open-Meteo, no key needed) ----------

  function getWeather() {
    try {
      const saved = JSON.parse(localStorage.getItem(WEATHER_STORAGE) || 'null');
      if (saved && Date.now() - saved.t < ONE_HOUR) {
        return Promise.resolve(saved.w);
      }
    } catch (error) {
      // localStorage can be blocked by the browser
    }

    const weather = CONFIG.thirdParty.weather;
    const params = new URLSearchParams({
      latitude: weather.lat,
      longitude: weather.lon,
      daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max',
      timezone: 'Europe/Prague',
      forecast_days: 7
    });

    return request(weather.url + '?' + params.toString()).then(function (data) {
      try {
        localStorage.setItem(WEATHER_STORAGE, JSON.stringify({ t: Date.now(), w: data }));
      } catch (error) {
        // ignore
      }
      return data;
    });
  }

  // ---------- AI (through our server) ----------

  // True when the server has a key
  function aiAvailable() {
    // AI needs the server, which keeps the key
    if (Site.fromFile) {
      return Promise.resolve(false);
    }
    if (!aiStatus) {
      aiStatus = request(url('ai'), { headers: { Accept: 'application/json' } })
        .then(function (data) {
          return data.available === true;
        })
        .catch(function () {
          // For example a plain static server: ask again next time
          aiStatus = null;
          return false;
        });
    }
    return aiStatus;
  }

  function parseAnswer(text, allowText) {
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start < 0 || end < start) {
      if (allowText) {
        return { answer: text, used: [] };
      }
      throw new ApiError(-1, 'The AI did not return JSON.');
    }
    return JSON.parse(text.slice(start, end + 1));
  }

  // task: { system, user, schema, timeout, allowText }
  function askAI(task) {
    const options = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ system: task.system, user: task.user, schema: task.schema })
    };

    return request(url('ai'), options, task.timeout).then(function (data) {
      return parseAnswer(String(data.text || ''), task.allowText);
    });
  }

  window.BerounskoApi = {
    getProducts: getProducts,
    getProducers: getProducers,
    getEvents: getEvents,
    getPlanData: getPlanData,
    getAssistantData: getAssistantData,
    send: send,
    getWeather: getWeather,
    aiAvailable: aiAvailable,
    askAI: askAI
  };
})();
