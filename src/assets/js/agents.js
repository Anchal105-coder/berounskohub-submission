// Berounsko Hub - "Plan my day"
// Only on plan.html. Requests go through api.js.
//
// The steps run one after another:
// 1. Intent agent  (Gemini)  reads the form and the free text
// 2. Data tool     (code)    finds places that are open on that day
// 3. Planner agent (Gemini)  makes a timetable
// 4. Checker       (code)    finds problems, one retry
// 5. Writer agent  (Gemini)  writes a short introduction
// Without AI, a rule-based planner makes the plan.

(function () {
  'use strict';

  const form = document.getElementById('plan-form');
  if (!form) {
    return;
  }

  // ---------- Settings ----------

  const Api = window.BerounskoApi;
  const GEMINI_TIMEOUT = 45000;
  let DATA = null;
  // Warning when the request was not sent
  let sendWarning = '';

  const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const WEEKDAYS_CS = ['pondělí', 'úterý', 'středa', 'čtvrtek', 'pátek', 'sobota', 'neděle'];
  const STEP_NAMES = ['intent', 'retrieval', 'planner', 'checker', 'writer'];
  const DEFAULT_INTERESTS = ['dairy', 'nature'];

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  const stepsList = $('[data-steps]');
  const statusText = $('[data-status]');
  const resultBox = $('[data-result]');
  const progressBox = $('[data-progress]');
  const introBox = $('[data-intro]');

  // ---------- Time and distance helpers ----------

  // "9:30" becomes 570 minutes
  function toMinutes(time) {
    const parts = String(time).split(':');
    return Number(parts[0]) * 60 + (Number(parts[1]) || 0);
  }

  // 570 minutes becomes "9:30"
  function toTime(minutes) {
    minutes = Math.max(0, Math.round(minutes));
    return Math.floor(minutes / 60) + ':' + String(minutes % 60).padStart(2, '0');
  }

  // Approximate travel distance in km
  function distanceKm(a, b) {
    const R = 6371;
    const rad = Math.PI / 180;
    const dLat = (b.lat - a.lat) * rad;
    const dLng = (b.lng - a.lng) * rad;
    const x = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const straight = 2 * R * Math.asin(Math.sqrt(x));
    return Math.round(straight * 1.25 * 10) / 10;
  }

  // Walking for short distances, bus or train for longer ones
  function travelMinutes(km) {
    if (km <= 2.5) {
      return Math.round(km * 12);
    }
    return Math.round(10 + km * 3);
  }

  function travelText(km, isCzech) {
    if (km < 0.3) {
      return isCzech ? 'kousek pěšky' : 'a short walk';
    }
    const about = (isCzech ? 'asi ' : 'about ') + travelMinutes(km);
    if (km <= 2.5) {
      return about + (isCzech ? ' min pěšky' : ' min on foot');
    }
    return about + (isCzech ? ' min autobusem, vlakem nebo taxi' : ' min by bus, train or taxi');
  }

  function setStep(name, state, text) {
    const item = $('[data-step="' + name + '"]', stepsList);
    if (!item) {
      return;
    }
    item.className = 'is-' + state;
    $('.state', item).textContent = text || state;
  }

  function setAllSteps(state, text) {
    STEP_NAMES.forEach(function (name) {
      setStep(name, state, text);
    });
  }

  function showStatus(text) {
    statusText.textContent = text;
  }

  function byId(list) {
    const map = {};
    list.forEach(function (item) {
      map[item.id] = item;
    });
    return map;
  }

  // ---------- Gemini call (through our server) ----------

  // Used when nothing is open on the chosen day
  function PlanError(message) {
    this.status = -2;
    this.message = message;
  }

  function callGemini(system, user, schema) {
    return Api.askAI({ system: system, user: user, schema: schema, timeout: GEMINI_TIMEOUT });
  }

  // ---------- 1. Intent agent ----------

  const INTEREST_CODES = ['wine', 'dairy', 'crafts', 'bakery', 'nature'];

  const INTENT_PROMPT = 'You are the Intent agent of Berounsko Hub, a guide to small food and craft producers in okres Beroun, Czechia. ' +
    'Read the visitor request and return JSON only. interests is a list using only these codes: wine, dairy, crafts, bakery, nature. ' +
    'Start from the ticked interests and add or remove codes only when the free text clearly asks for it. ' +
    'avoid lists codes the visitor must not get, for example wine when they say no alcohol. pace is "relaxed" or "full". ' +
    'notes is one short English sentence about special needs, or an empty string. Never invent places.';

  const INTENT_SCHEMA = {
    type: 'object',
    properties: {
      interests: { type: 'array', items: { type: 'string', enum: INTEREST_CODES } },
      avoid: { type: 'array', items: { type: 'string', enum: INTEREST_CODES } },
      pace: { type: 'string', enum: ['relaxed', 'full'] },
      notes: { type: 'string' }
    },
    required: ['interests', 'avoid', 'pace', 'notes']
  };

  // ---------- 2. Data tool: places open on that day ----------

  function findCandidates(request, intent) {
    const date = new Date(request.date + 'T12:00:00');
    const weekday = (date.getDay() + 6) % 7;
    const month = date.getMonth() + 1;
    const station = DATA.stations.find(function (s) {
      return s.id === request.station;
    });
    const wanted = intent.interests.filter(function (interest) {
      return intent.avoid.indexOf(interest) < 0;
    });
    const candidates = [];

    DATA.producers.forEach(function (producer) {
      if (wanted.indexOf(producer.category) < 0 || producer.days.indexOf(weekday) < 0) {
        return;
      }
      candidates.push({
        id: producer.id,
        type: 'producer',
        name: producer.name + ' (' + producer.kind + ')',
        category: producer.category,
        village: producer.village,
        open: producer.open,
        close: producer.close,
        url: producer.url,
        sells: producer.products.join(', '),
        lat: producer.lat,
        lng: producer.lng
      });
    });

    DATA.events.forEach(function (event) {
      const notOnThisDay = request.date < event.start || request.date > event.end ||
        (event.weekdays && event.weekdays.indexOf(weekday) < 0);
      if (notOnThisDay) {
        return;
      }
      // Markets suit every interest
      if (event.category !== 'market' && wanted.indexOf(event.category) < 0) {
        return;
      }
      const eventPlace = DATA.producers.find(function (producer) {
        return event.village.indexOf(producer.village) === 0;
      }) || station;

      candidates.push({
        id: event.id,
        type: 'event',
        name: event.name,
        category: event.category,
        village: event.village,
        open: event.open,
        close: event.close,
        url: event.url,
        lat: eventPlace.lat,
        lng: eventPlace.lng
      });
    });

    if (wanted.indexOf('nature') > -1) {
      DATA.places.forEach(function (place) {
        if (place.days.indexOf(weekday) < 0 || place.months.indexOf(month) < 0) {
          return;
        }
        candidates.push({
          id: place.id,
          type: 'place',
          name: place.name,
          category: 'nature',
          open: place.open,
          close: place.close,
          note: place.note,
          url: '',
          lat: place.lat,
          lng: place.lng
        });
      });
    }

    candidates.forEach(function (candidate) {
      candidate.distance_km = distanceKm(station, candidate);
    });
    candidates.sort(function (a, b) {
      return a.distance_km - b.distance_km;
    });

    return {
      weekday: WEEKDAYS[weekday],
      weekdayIndex: weekday,
      station: station,
      candidates: candidates
    };
  }

  // ---------- 3. Planner agent ----------

  const PLANNER_PROMPT = 'You are the Planner agent of Berounsko Hub. Build a one-day plan for a visitor using ONLY the candidates given in the JSON, referring to each by its id. ' +
    'Rules: the first stop starts after the train arrives plus travel time. Every stop must start and end inside the opening hours of that candidate. ' +
    'Stops must not overlap and must leave enough time to travel between them (about 12 minutes per km on foot, longer distances by bus, train or taxi). ' +
    'Use 3 to 5 stops for a full day ending before 18:00, and 2 to 3 stops for a half day ending before 13:30. Prefer events that happen on that day. ' +
    'Keep travel short by using the distance_km values. Times are 24-hour HH:MM. activity and reason are short and written in the requested language. ' +
    'travel says how to get to this stop from the previous one. Return JSON only.';

  const PLAN_SCHEMA = {
    type: 'object',
    properties: {
      title: { type: 'string' },
      stops: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            start: { type: 'string' },
            end: { type: 'string' },
            activity: { type: 'string' },
            reason: { type: 'string' },
            travel: { type: 'string' }
          },
          required: ['id', 'start', 'end', 'activity', 'reason', 'travel']
        }
      },
      tips: { type: 'array', items: { type: 'string' } }
    },
    required: ['title', 'stops', 'tips']
  };

  // ---------- 4. Checker (rules, no AI) ----------

  function checkPlan(plan, found, request) {
    const problems = [];
    const candidates = byId(found.candidates);
    const arrival = toMinutes(found.station.arrive);
    const maxStops = request.length === 'half' ? 3 : 5;
    const timeFormat = /^\d{1,2}:\d{2}$/;
    let previous = null;

    if (!plan || !Array.isArray(plan.stops) || !plan.stops.length) {
      return ['The plan has no stops.'];
    }

    if (plan.stops.length > maxStops) {
      problems.push('The plan has ' + plan.stops.length + ' stops, the limit is ' + maxStops + '.');
    }

    plan.stops.forEach(function (stop, i) {
      const place = candidates[stop.id];
      const label = 'Stop ' + (i + 1);

      if (!place) {
        problems.push(label + ' uses the id "' + stop.id + '", which is not in the candidate list.');
        return;
      }
      if (!timeFormat.test(stop.start) || !timeFormat.test(stop.end)) {
        problems.push(label + ' (' + place.name + ') needs times in HH:MM format.');
        return;
      }

      const start = toMinutes(stop.start);
      const end = toMinutes(stop.end);

      if (end <= start) {
        problems.push(label + ' (' + place.name + ') ends before it starts.');
      }
      if (start < toMinutes(place.open) || end > toMinutes(place.close)) {
        problems.push(label + ' (' + place.name + ') is outside its opening hours ' + place.open + '-' + place.close + '.');
      }

      const from = previous ? candidates[previous.id] : found.station;
      const needed = travelMinutes(distanceKm(from, place)) - 5;
      const freeTime = start - (previous ? toMinutes(previous.end) : arrival);
      if (freeTime < needed) {
        problems.push(label + ' (' + place.name + ') leaves only ' + freeTime + ' minutes to get there, it needs about ' + (needed + 5) + '.');
      }

      if (request.length === 'half' && end > toMinutes('13:30')) {
        problems.push(label + ' ends after 13:30, which is too late for a half day.');
      }
      if (end > toMinutes('18:00')) {
        problems.push(label + ' ends after 18:00.');
      }

      previous = stop;
    });

    const ids = plan.stops.map(function (stop) {
      return stop.id;
    });
    if (ids.length !== new Set(ids).size) {
      problems.push('A place is used twice.');
    }

    return problems;
  }

  // ---------- 5. Writer agent ----------

  const WRITER_PROMPT = 'You are the Writer agent of Berounsko Hub. Write a warm and short introduction (at most 60 words) to the visitor\'s day plan. ' +
    'Mention the day and two highlights. Use plain text without markdown. tip is one practical sentence, for example about payment in cash or the last train. Return JSON only.';

  const WRITER_SCHEMA = {
    type: 'object',
    properties: {
      intro: { type: 'string' },
      tip: { type: 'string' }
    },
    required: ['intro', 'tip']
  };

  // ---------- Rule-based planner (no AI) ----------

  function stayMinutes(candidate) {
    return candidate.type === 'place' ? 90 : 60;
  }

  function activityText(candidate, isCzech) {
    if (candidate.type === 'event') {
      return (isCzech ? 'Navštivte akci ' : 'Visit ') + candidate.name;
    }
    if (candidate.type === 'place') {
      return (isCzech ? 'Prohlídka, ' : 'Explore ') + candidate.name;
    }
    return (isCzech ? 'Ochutnejte a nakupte, ' : 'Taste and shop at ') + candidate.name;
  }

  function reasonText(candidate, isCzech) {
    if (candidate.type === 'producer') {
      return (isCzech ? 'Prodávají ' : 'They sell ') + candidate.sells.toLowerCase() + '.';
    }
    return candidate.note || (isCzech ? 'Koná se právě v tento den.' : 'It takes place on your date.');
  }

  function rulePlan(found, request) {
    const isCzech = request.language === 'cs';
    const isHalfDay = request.length === 'half';
    const maxStops = isHalfDay ? 3 : 4;
    const dayEnd = toMinutes(isHalfDay ? '13:30' : '17:30');
    const stops = [];
    const used = {};
    let here = found.station;
    let time = toMinutes(found.station.arrive);

    // Put the first event at the front of the list
    let pool = found.candidates.slice();
    const firstEvent = pool.find(function (c) {
      return c.type === 'event';
    });
    if (firstEvent) {
      pool = [firstEvent].concat(pool.filter(function (c) {
        return c !== firstEvent;
      }));
    }

    while (stops.length < maxStops) {
      let best = null;
      let bestStart = 0;

      pool.forEach(function (candidate) {
        if (used[candidate.id]) {
          return;
        }

        // Try not to visit the same kind of place twice in a row
        if (stops.length) {
          const lastCategory = stops[stops.length - 1].category;
          const otherKindLeft = pool.some(function (other) {
            return !used[other.id] && other.category !== candidate.category;
          });
          if (candidate.category === lastCategory && otherKindLeft) {
            return;
          }
        }

        let start = Math.max(time + travelMinutes(distanceKm(here, candidate)), toMinutes(candidate.open));
        start = Math.ceil(start / 15) * 15;
        if (start + stayMinutes(candidate) > Math.min(toMinutes(candidate.close), dayEnd)) {
          return;
        }

        const isBetter = !best ||
          (candidate.type === 'event' && best.type !== 'event') ||
          start < bestStart;
        if (isBetter) {
          best = candidate;
          bestStart = start;
        }
      });

      if (!best) {
        break;
      }

      let stay = stayMinutes(best);
      // Time for lunch after the second stop
      if (stops.length === 1 && !isHalfDay) {
        stay += 30;
      }

      let travelFrom;
      if (stops.length) {
        travelFrom = isCzech ? 'Z předchozí zastávky ' : 'From the last stop ';
      } else {
        travelFrom = isCzech ? 'Z nádraží ' : 'From the station ';
      }

      stops.push({
        id: best.id,
        category: best.category,
        start: toTime(bestStart),
        end: toTime(bestStart + stay),
        activity: activityText(best, isCzech),
        reason: reasonText(best, isCzech),
        travel: travelFrom + travelText(distanceKm(here, best), isCzech) + '.'
      });

      used[best.id] = true;
      here = best;
      time = bestStart + stay;
    }

    const dayName = isCzech ? WEEKDAYS_CS[found.weekdayIndex] : found.weekday;

    return {
      title: (isCzech ? 'Pomalý den na Berounsku, ' : 'A slow day in Berounsko, ') + dayName,
      stops: stops,
      tips: [
        isCzech ? 'Malí výrobci často berou jen hotovost nebo QR platbu.' : 'Small producers often take cash or QR payment only.',
        isCzech ? 'Vlaky do Prahy jezdí z Berouna zhruba každou půlhodinu.' : 'Trains back to Prague leave Beroun about every half hour.'
      ]
    };
  }

  // ---------- Show the plan ----------

  function addElement(parent, tag, text, className) {
    const element = document.createElement(tag);
    if (text) {
      element.textContent = text;
    }
    if (className) {
      element.className = className;
    }
    parent.appendChild(element);
    return element;
  }

  function renderStop(list, stop, place) {
    const item = addElement(list, 'li');
    const time = stop.start.replace(/^0/, '') + '-' + stop.end.replace(/^0/, '');
    addElement(item, 'p', time, 'tl-time');

    const heading = addElement(item, 'h4');
    if (place.url) {
      const link = addElement(heading, 'a', place.name);
      link.href = window.BerounskoSite.url(place.url);
    } else {
      heading.textContent = place.name;
    }

    addElement(item, 'p', stop.activity + '. ' + stop.reason);
    addElement(item, 'p', stop.travel, 'small');
  }

  function render(plan, found, request, writer, mode) {
    const isCzech = request.language === 'cs';
    const candidates = byId(found.candidates);

    resultBox.innerHTML = '';
    addElement(resultBox, 'h3', plan.title);

    let badge;
    if (mode === 'ai') {
      badge = isCzech
        ? 'Přizpůsobeno pomocí AI. Otevírací doba a přesuny jsou zkontrolované.'
        : 'Personalised with AI. Opening hours and travel times checked.';
    } else {
      badge = isCzech ? 'Otevírací doba a přesuny jsou zkontrolované.' : 'Opening hours and travel times checked.';
    }
    addElement(resultBox, 'p', badge, 'small plan-badge');

    if (writer && writer.intro) {
      addElement(resultBox, 'p', writer.intro);
    }

    const timeline = addElement(resultBox, 'ol', '', 'timeline');
    plan.stops.forEach(function (stop) {
      const place = candidates[stop.id] || { name: stop.id, url: '' };
      renderStop(timeline, stop, place);
    });

    const tips = (plan.tips || []).slice();
    if (writer && writer.tip) {
      tips.unshift(writer.tip);
    }
    if (tips.length) {
      addElement(resultBox, 'h4', isCzech ? 'Tipy' : 'Tips');
      const tipList = addElement(resultBox, 'ul', '', 'ticks');
      tips.slice(0, 3).forEach(function (tip) {
        addElement(tipList, 'li', tip);
      });
    }

    const actions = addElement(resultBox, 'p', '', 'plan-result-actions');

    const printButton = addElement(actions, 'button', isCzech ? 'Vytisknout plán' : 'Print plan', 'btn btn-ghost btn-sm');
    printButton.type = 'button';
    printButton.addEventListener('click', function () {
      window.print();
    });

    const changeLink = addElement(actions, 'a', isCzech ? 'Upravit výlet' : 'Change trip', 'btn btn-ghost btn-sm');
    changeLink.href = '#plan-form';
    changeLink.addEventListener('click', function (event) {
      event.preventDefault();
      $('#pl-date').focus();
    });

    resultBox.hidden = false;
    resultBox.focus();
  }

  // ---------- Run everything ----------

  function readForm() {
    const formData = new FormData(form);
    return {
      date: formData.get('pl-date') || $('#pl-date').value,
      station: $('#pl-station').value,
      length: $('#pl-length').value,
      interests: formData.getAll('interests'),
      wishes: $('#pl-wishes').value.trim(),
      language: $('#pl-lang').value
    };
  }

  function resetSteps() {
    setAllSteps('waiting', 'waiting');
    resultBox.hidden = true;
    introBox.hidden = true;
    progressBox.hidden = false;
  }

  function validate() {
    const dateInput = $('#pl-date');
    const errorBox = document.getElementById(dateInput.id + '-err');
    const message = dateInput.value ? '' : 'Choose the date of your trip.';

    dateInput.setAttribute('aria-invalid', message ? 'true' : 'false');
    errorBox.textContent = message;
    errorBox.hidden = !message;

    if (message) {
      dateInput.focus();
      return false;
    }
    return true;
  }

  function interestsOrDefault(request) {
    return request.interests.length ? request.interests : DEFAULT_INTERESTS;
  }

  // Plan without AI
  function runWithoutAI(request) {
    resetSteps();

    const avoidWine = /alcohol|alkohol|no wine|bez vína|children|děti/i.test(request.wishes);
    const intent = {
      interests: interestsOrDefault(request),
      avoid: avoidWine ? ['wine'] : [],
      pace: 'relaxed',
      notes: ''
    };
    setStep('intent', 'done', 'done');

    const found = findCandidates(request, intent);
    setStep('retrieval', 'done', found.candidates.length + ' places');
    setStep('planner', 'done', 'done');

    const plan = rulePlan(found, request);
    setStep('checker', 'done', 'done');
    setStep('writer', 'done', 'done');

    if (!plan.stops.length) {
      showStatus(sendWarning + 'Nothing is open for these interests on that day. Try another date or more interests.');
      return;
    }
    render(plan, found, request, null, 'demo');
    showStatus(sendWarning + 'Your plan is ready.');
  }

  // Plan with the Gemini agents
  function runWithAI(request) {
    resetSteps();

    const buttons = Array.from(form.querySelectorAll('button'));
    buttons.forEach(function (button) {
      button.disabled = true;
    });

    let intent;
    let found;
    let plan;
    let writer;
    let plannerInput;

    const language = request.language === 'cs' ? 'Czech' : 'English';
    const intentInput = 'Date ' + request.date + '. Train station ' + request.station + '. Length ' + request.length + ' day. ' +
      'Ticked interests ' + (request.interests.join(', ') || 'none') + '. ' +
      'Free text "' + request.wishes.replace(/"/g, "'") + '".';

    // Step 1: Intent
    setStep('intent', 'working', 'working');
    showStatus('Reading your wishes.');

    callGemini(INTENT_PROMPT, intentInput, INTENT_SCHEMA)
      .then(function (answer) {
        const interests = (answer.interests || []).filter(function (code) {
          return INTEREST_CODES.indexOf(code) > -1;
        });
        intent = {
          interests: interests.length ? interests : interestsOrDefault(request),
          avoid: answer.avoid || [],
          pace: answer.pace || 'relaxed',
          notes: answer.notes || ''
        };

        let summary = intent.interests.join(', ');
        if (intent.avoid.length) {
          summary += ', avoid ' + intent.avoid.join(', ');
        }
        setStep('intent', 'done', summary);

        // Step 2: Data
        setStep('retrieval', 'working', 'working');
        found = findCandidates(request, intent);
        setStep('retrieval', 'done', found.candidates.length + ' places');

        if (!found.candidates.length) {
          throw new PlanError('Nothing is open for these interests on that day. Try another date or more interests.');
        }

        plannerInput = JSON.stringify({
          language: language,
          date: request.date,
          weekday: found.weekday,
          length: request.length,
          pace: intent.pace,
          notes: intent.notes,
          station: found.station.name,
          train_arrives: found.station.arrive,
          candidates: found.candidates.map(function (c) {
            return {
              id: c.id,
              type: c.type,
              name: c.name,
              village: c.village,
              open: c.open,
              close: c.close,
              distance_km_from_station: c.distance_km,
              sells: c.sells,
              note: c.note
            };
          })
        });

        // Step 3: Planner
        setStep('planner', 'working', 'working');
        showStatus('Building your timetable.');
        return callGemini(PLANNER_PROMPT, plannerInput, PLAN_SCHEMA);
      })
      .then(function (firstPlan) {
        plan = firstPlan;
        setStep('planner', 'done', 'done');

        // Step 4: Checker
        setStep('checker', 'working', 'checking');
        const problems = checkPlan(plan, found, request);
        if (!problems.length) {
          setStep('checker', 'done', 'done');
          return;
        }

        // Send the problems back to the Planner once
        setStep('checker', 'working', 'adjusting');
        setStep('planner', 'working', 'adjusting');
        showStatus('Adjusting the timetable to opening hours.');

        const fixInput = plannerInput +
          '\n\nYour previous plan was ' + JSON.stringify(plan) +
          '\nThe Checker agent found these problems ' + problems.join(' ') +
          ' Return the full corrected plan.';

        return callGemini(PLANNER_PROMPT, fixInput, PLAN_SCHEMA)
          .then(function (fixedPlan) {
            if (checkPlan(fixedPlan, found, request).length) {
              plan = rulePlan(found, request);
            } else {
              plan = fixedPlan;
            }
            setStep('planner', 'done', 'done');
            setStep('checker', 'done', 'done');
          });
      })
      .then(function () {
        // Step 5: Writer (the plan is still shown if this fails)
        setStep('writer', 'working', 'working');
        showStatus('Writing your summary.');
        return callGemini(WRITER_PROMPT, 'Language ' + language + '. Plan ' + JSON.stringify(plan), WRITER_SCHEMA)
          .then(function (answer) {
            writer = answer;
            setStep('writer', 'done', 'done');
          })
          .catch(function () {
            setStep('writer', 'done', 'done');
          });
      })
      .then(function () {
        render(plan, found, request, writer, 'ai');
        showStatus(sendWarning + 'Your plan is ready.');
      })
      .catch(function (error) {
        if (error.status === -2) {
          showStatus(error.message);
          return;
        }

        // Gemini failed: make the plan with rules instead
        setAllSteps('done', 'done');
        showStatus(sendWarning + 'The AI planner is not available right now. Here is a plan based on opening hours and travel times instead.');

        const fallbackFound = found || findCandidates(request, { interests: interestsOrDefault(request), avoid: [] });
        const fallbackPlan = rulePlan(fallbackFound, request);
        if (fallbackPlan.stops.length) {
          render(fallbackPlan, fallbackFound, request, null, 'demo');
        }
      })
      .then(function () {
        buttons.forEach(function (button) {
          button.disabled = false;
        });
      });
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!validate()) {
      return;
    }
    if (!DATA) {
      showStatus('The planner data is still loading. Please try again in a moment.');
      return;
    }

    sendRequest(readForm());
  });

  // Send the request; plan in the browser if it fails
  function sendRequest(request) {
    const buttons = form.querySelectorAll('button');
    buttons.forEach(function (button) {
      button.disabled = true;
    });
    showStatus('Sending your request…');

    Api.send('planDay', request)
      .then(function () {
        return '';
      }, function () {
        return 'Your request could not be sent. This plan was made in your browser. ';
      })
      .then(function (warning) {
        sendWarning = warning;
        return Api.aiAvailable();
      })
      .then(function (available) {
        buttons.forEach(function (button) {
          button.disabled = false;
        });
        if (available) {
          runWithAI(request);
        } else {
          runWithoutAI(request);
        }
      });
  }

  // The places, events and stations come from data/plan.json
  Api.getPlanData()
    .then(function (data) {
      DATA = data;
    })
    .catch(function () {
      showStatus('Sorry, the planner data could not be loaded. Please reload the page.');
    });

  // The default date is the next Saturday
  function setDefaultDate() {
    const dateInput = $('#pl-date');
    const today = new Date();
    today.setHours(12);

    const daysToSaturday = (6 - today.getDay() + 7) % 7 || 7;
    const next = new Date(today.getTime() + daysToSaturday * 864e5);
    const month = String(next.getMonth() + 1).padStart(2, '0');
    const day = String(next.getDate()).padStart(2, '0');
    const iso = next.getFullYear() + '-' + month + '-' + day;

    if (dateInput.value < iso && iso <= dateInput.max) {
      dateInput.value = iso;
    }
  }

  setDefaultDate();

  // Used by the automated tests
  window.BerounskoAgents = {
    setData: function (data) {
      DATA = data;
    },
    findCandidates: findCandidates,
    checkPlan: checkPlan,
    rulePlan: rulePlan
  };
})();
