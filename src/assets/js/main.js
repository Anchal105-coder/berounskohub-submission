// Berounsko Hub - main script
// Menu, lists, filters, tabs, calendar, forms and weather.
// All data comes through the data module in assets/js/api.js.

(function () {
  'use strict';

  const Api = window.BerounskoApi;
  const Site = window.BerounskoSite;

  // ---------- Helpers ----------

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $$(selector, root) {
    return Array.from((root || document).querySelectorAll(selector));
  }

  // Lower case and without accents, so "Sýr" matches "syr"
  function normalize(text) {
    return (text || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  }

  function toIsoDate(date) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return date.getFullYear() + '-' + month + '-' + day;
  }

  // Monday = 0 ... Sunday = 6
  function weekdayIndex(date) {
    return (date.getDay() + 6) % 7;
  }

  // ---------- Event dates, based on today ----------

  const TODAY = toIsoDate(new Date());
  const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const MONTHS_SHORT_CS = ['led', 'úno', 'bře', 'dub', 'kvě', 'čvn', 'čvc', 'srp', 'zář', 'říj', 'lis', 'pro'];
  const DAYS_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const DAYS_SHORT_CS = ['po', 'út', 'st', 'čt', 'pá', 'so', 'ne'];

  function eventStatus(event) {
    if (event.end < TODAY) {
      return 'past';
    }
    if (event.start > TODAY) {
      return 'future';
    }
    return 'ongoing';
  }

  // The first day from today on which the event takes place, or null
  function nextDate(event) {
    let firstDay = TODAY;
    if (event.start > TODAY) {
      firstDay = event.start;
    }

    const date = new Date(firstDay + 'T12:00:00');
    while (toIsoDate(date) <= event.end) {
      const everyDay = !event.weekdays;
      if (everyDay || event.weekdays.includes(weekdayIndex(date))) {
        return date;
      }
      date.setDate(date.getDate() + 1);
    }
    return null;
  }

  // Events that are not over yet, the soonest first
  function comingEvents(events) {
    const coming = events.filter(function (event) {
      return nextDate(event) !== null;
    });
    return coming.sort(byNextDate);
  }

  function byNextDate(a, b) {
    return nextDate(a) - nextDate(b);
  }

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

  const ARROW_ICON = '<svg class="ico" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  document.documentElement.classList.add('js');

  // ---------- Menu (tablet and mobile) ----------

  const menuButton = $('.menu-btn');
  const nav = $('#main-nav');

  if (menuButton && nav) {
    const setMenu = function (open) {
      menuButton.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    };

    menuButton.addEventListener('click', function () {
      const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
      setMenu(!isOpen);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        menuButton.focus();
      }
    });

    document.addEventListener('click', function (event) {
      const clickedOutside = !nav.contains(event.target) && !menuButton.contains(event.target);
      if (nav.classList.contains('is-open') && clickedOutside) {
        setMenu(false);
      }
    });
  }

  // ---------- Filters for products and producers ----------

  function initFilters(filterRoot) {
    const form = $('[data-filter-form]', filterRoot);
    const list = $('[data-list]', filterRoot);
    const items = $$('[data-list] > li', filterRoot);
    const originalOrder = items.slice();
    const searchInput = $('[data-filter-q]', filterRoot);
    const sortSelect = $('[data-sort]', filterRoot);
    const chips = $$('.chip', filterRoot);
    const countText = $('[data-count]', filterRoot);
    const emptyText = $('[data-empty]', filterRoot);
    const noun = $('.pg-products') ? 'product' : 'producer';

    const params = new URLSearchParams(location.search);
    let category = params.get('cat') || 'all';
    if (params.get('q')) {
      searchInput.value = params.get('q');
    }

    const getChecked = function (name) {
      return $$('input[name="' + name + '"]:checked', filterRoot).map(function (input) {
        return input.value;
      });
    };

    const updateAddress = function () {
      const newParams = new URLSearchParams();
      const search = searchInput.value.trim();
      if (search) {
        newParams.set('q', search);
      }
      if (category !== 'all') {
        newParams.set('cat', category);
      }
      if (sortSelect && sortSelect.value !== 'rec') {
        newParams.set('sort', sortSelect.value);
      }
      const query = newParams.toString() ? '?' + newParams : '';
      history.replaceState(null, '', location.pathname + query + location.hash);
    };

    const applyFilters = function () {
      const search = normalize(searchInput.value.trim());
      const words = search.split(/\s+/);
      const areas = getChecked('area');
      const buyOptions = getChecked('buy');
      const extras = getChecked('extra');
      let shown = 0;

      items.forEach(function (item) {
        const data = item.dataset;
        const text = normalize([data.name, data.producer, data.search, data.area, data.cat].join(' '));
        const itemBuy = (data.buy || '').split(' ');

        const matchCategory = category === 'all' || data.cat === category;
        const matchSearch = !search || words.every(function (word) {
          return text.indexOf(word) > -1;
        });
        const matchArea = areas.length === 0 || areas.indexOf(data.area) > -1;
        const matchBuy = buyOptions.length === 0 || buyOptions.some(function (option) {
          return itemBuy.indexOf(option) > -1;
        });
        const matchExtra = extras.length === 0 || data.extra === 'yes';

        const visible = matchCategory && matchSearch && matchArea && matchBuy && matchExtra;
        item.hidden = !visible;
        if (visible) {
          shown++;
        }
      });

      const plural = shown === 1 ? '' : 's';
      countText.textContent = shown + ' ' + noun + plural + ' shown';
      emptyText.hidden = shown > 0;
      updateAddress();
    };

    const sortItems = function () {
      if (!sortSelect) {
        return;
      }
      const value = sortSelect.value;
      const sorted = originalOrder.slice();

      if (value === 'name') {
        sorted.sort(function (a, b) {
          return a.dataset.name.localeCompare(b.dataset.name, 'cs');
        });
      }
      if (value === 'price-asc') {
        sorted.sort(function (a, b) {
          return a.dataset.price - b.dataset.price;
        });
      }
      if (value === 'price-desc') {
        sorted.sort(function (a, b) {
          return b.dataset.price - a.dataset.price;
        });
      }

      sorted.forEach(function (item) {
        list.appendChild(item);
      });
    };

    const setCategory = function (newCategory) {
      category = newCategory;
      chips.forEach(function (chip) {
        chip.setAttribute('aria-pressed', String(chip.dataset.cat === newCategory));
      });
    };

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        setCategory(chip.dataset.cat);
        applyFilters();
      });
    });

    form.addEventListener('input', applyFilters);

    form.addEventListener('change', function (event) {
      if (event.target === sortSelect) {
        sortItems();
      }
      applyFilters();
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      applyFilters();
    });

    // Wait until the browser has cleared the form
    form.addEventListener('reset', function () {
      setTimeout(function () {
        setCategory('all');
        sortItems();
        applyFilters();
      }, 0);
    });

    if (sortSelect && params.get('sort')) {
      sortSelect.value = params.get('sort');
      sortItems();
    }

    const categoryExists = chips.some(function (chip) {
      return chip.dataset.cat === category;
    });
    setCategory(categoryExists ? category : 'all');
    applyFilters();
  }

  // ---------- Product cards (loaded from data/products.json) ----------

  const isCzech = document.documentElement.lang === 'cs';

  function capitalize(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  function priceText(product) {
    if (product.priceFrom) {
      return 'from ' + product.price + ' CZK';
    }
    if (product.unit) {
      return product.price + ' CZK / ' + product.unit;
    }
    return product.price + ' CZK';
  }

  // options: heading tag, and eager image loading
  function createProductCard(product, producer, options) {
    const czech = isCzech ? product.cs : null;
    const name = czech ? czech.name : product.name;
    const label = czech ? czech.category : capitalize(product.category);
    const card = document.createElement('li');
    card.className = 'card product h-product';
    card.dataset.cat = product.category;
    card.dataset.area = producer.area;
    card.dataset.buy = product.buy.join(' ');
    card.dataset.extra = product.extra ? 'yes' : 'no';
    card.dataset.price = product.price;
    card.dataset.name = product.name;
    card.dataset.producer = producer.name;

    const image = document.createElement('img');
    if (!options.eager) {
      image.loading = 'lazy';
      image.fetchPriority = 'low';
    }
    image.decoding = 'async';
    image.sizes = '(min-width: 961px) 300px, (min-width: 768px) 45vw, (min-width: 381px) 46vw, 92vw';
    image.srcset = Site.srcset(product.photo.srcset);
    image.src = Site.url(product.photo.src);
    image.width = product.photo.width;
    image.height = product.photo.height;
    image.alt = name;
    image.className = 'card-img u-photo';
    card.appendChild(image);

    const body = addElement(card, 'div', '', 'card-body');
    addElement(body, 'p', label, 'tag p-category');
    addElement(body, options.heading, name, 'card-title p-name');
    addElement(body, 'p', producer.name + ' · ' + producer.village, 'meta');

    const price = addElement(body, 'p', '', 'price');
    const priceData = addElement(price, 'data', czech ? czech.price : priceText(product), 'p-price');
    priceData.value = product.price;

    const link = addElement(body, 'a', isCzech ? 'Kde navštívit / koupit' : 'Where to visit / buy', 'more stretched');
    link.href = Site.url(product.url);
    addElement(link, 'span', ' ' + name + (isCzech ? ' u ' : ' at ') + producer.name, 'visually-hidden');
    link.insertAdjacentHTML('beforeend', ' ' + ARROW_ICON);

    return card;
  }

  function byId(items) {
    const found = {};
    items.forEach(function (item) {
      found[item.id] = item;
    });
    return found;
  }

  function loadProducts(filterRoot) {
    const list = $('[data-products]', filterRoot);
    const countText = $('[data-count]', filterRoot);
    const errorBox = $('[data-error]', filterRoot);
    const emptyText = $('[data-empty]', filterRoot);

    countText.textContent = 'Loading products…';
    list.setAttribute('aria-busy', 'true');
    errorBox.hidden = true;

    Promise.all([Api.getProducts(), Api.getProducers()])
      .then(function (results) {
        const products = results[0];
        const producers = byId(results[1]);

        list.innerHTML = '';
        products.forEach(function (product, index) {
          // The first two cards are above the fold, the rest load lazily
          const options = { heading: 'h2', eager: index < 2 };
          list.appendChild(createProductCard(product, producers[product.producer], options));
        });
        list.removeAttribute('aria-busy');

        if (!products.length) {
          countText.textContent = '0 products shown';
          emptyText.textContent = 'There are no products yet. Please come back soon.';
          emptyText.hidden = false;
          return;
        }
        initFilters(filterRoot);
      })
      .catch(function () {
        list.removeAttribute('aria-busy');
        countText.textContent = 'Products could not be loaded.';
        errorBox.hidden = false;
      });
  }

  const filterRoot = $('[data-filter-root]');

  if (filterRoot && $('[data-products]', filterRoot)) {
    $('[data-retry]', filterRoot).addEventListener('click', function () {
      loadProducts(filterRoot);
    });
    loadProducts(filterRoot);
  }

  // ---------- Cards built from data ----------

  // A photo that sits below the first screen
  function createLazyImage(photo, sizes, className) {
    const image = document.createElement('img');
    image.loading = 'lazy';
    image.fetchPriority = 'low';
    image.decoding = 'async';
    image.sizes = sizes;
    image.srcset = Site.srcset(photo.srcset);
    image.src = Site.url(photo.src);
    image.width = photo.width;
    image.height = photo.height;
    image.alt = photo.alt;
    image.className = className;
    return image;
  }

  function addArrow(link) {
    link.insertAdjacentHTML('beforeend', ' ' + ARROW_ICON);
  }

  function addBadge(parent, tag, badge) {
    const element = addElement(parent, tag, '', 'date-badge');
    element.setAttribute('aria-hidden', 'true');
    addElement(element, 'span', badge[0]);
    addElement(element, 'b', badge[1]);
  }

  function createProducerCard(producer, index) {
    const card = document.createElement('li');
    card.className = 'card producer h-card';
    card.dataset.cat = producer.category;
    card.dataset.name = producer.name;
    card.dataset.area = producer.area;
    card.dataset.search = [producer.name, producer.kind, producer.village].join(' ');
    card.appendChild(createLazyImage(producer.card.photo, '160px', 'producer-img u-photo'));

    const body = addElement(card, 'div', '', 'producer-body');
    const top = addElement(body, 'p');
    // The number matches the pin on the district map
    addElement(top, 'span', String(index + 1), 'num').setAttribute('aria-hidden', 'true');
    top.appendChild(document.createTextNode(' '));
    addElement(top, 'span', capitalize(producer.category), 'tag p-category');

    const title = addElement(body, 'h2', '', 'card-title');
    addElement(title, 'span', producer.name, 'p-name');
    title.appendChild(document.createTextNode(' · ' + producer.kind));

    const meta = addElement(body, 'p', '', 'meta');
    addElement(meta, 'span', producer.village, 'p-locality');
    meta.appendChild(document.createTextNode(' · ' + producer.card.sells));

    const link = addElement(card, 'a', 'View profile', 'btn btn-ghost u-url');
    link.href = Site.url(producer.url);
    addElement(link, 'span', ' of ' + producer.name, 'visually-hidden');
    return card;
  }

  // Home cards have no id; links go to the Events page
  function createEventCard(event, onHomePage) {
    let text = Object.assign({}, event.card, onHomePage ? event.home : null);
    const link = Object.assign({}, text.link);
    if (isCzech) {
      text = Object.assign(text, event.cs);
      link.label = event.cs.linkLabel;
    }

    const card = document.createElement('li');
    if (!onHomePage) {
      card.id = event.id;
    }
    card.className = 'card event h-event';
    card.dataset.id = event.id;
    card.appendChild(createLazyImage(text.photo, '(min-width: 961px) 380px, (min-width: 768px) 45vw, 92vw', 'card-img u-photo'));

    const body = addElement(card, 'div', '', 'card-body event-body');
    let badge = text.badge;
    if (eventStatus(event) === 'ongoing' && badge[0] === 'From') {
      const end = event.end.split('-');
      badge = ['Until', Number(end[2]) + '.' + Number(end[1])];
    }
    addBadge(body, 'p', badge);
    const details = addElement(body, 'div');
    addElement(details, 'p', text.tag, 'tag p-category');
    addElement(details, 'h3', text.title, 'card-title p-name');

    const meta = addElement(details, 'p', '', 'meta');
    addElement(meta, 'span', event.place, 'p-location');
    meta.appendChild(document.createTextNode(' · ' + text.when));
    addElement(meta, 'time', '', 'dt-start').dateTime = text.from;
    addElement(meta, 'time', '', 'dt-end').dateTime = text.to;

    addElement(details, 'p', text.summary, 'small');
    const more = addElement(details, 'a', link.label, 'more');
    more.href = Site.url(link.url);
    addElement(more, 'span', ', ' + link.hidden, 'visually-hidden');
    addArrow(more);
    return card;
  }

  // The small "This week" box on the home pages
  function createWeekEntry(event) {
    const date = nextDate(event);
    const day = date.getDate();
    const month = date.getMonth();
    const weekday = weekdayIndex(date);
    const weekly = event.weekdays && event.weekdays.length === 1;

    let everyWord = 'Every';
    let dayName = DAYS_SHORT[weekday];
    let monthName = MONTHS_SHORT[month];
    let dateLabel = dayName + ' ' + day + ' ' + monthName;
    if (isCzech) {
      everyWord = 'Každou';
      dayName = DAYS_SHORT_CS[weekday];
      monthName = MONTHS_SHORT_CS[month];
      dateLabel = dayName + ' ' + day + '. ' + (month + 1) + '.';
    }

    let badge = [monthName, String(day)];
    if (weekly) {
      badge = [everyWord, dayName];
    }

    const entry = document.createElement('li');
    addBadge(entry, 'span', badge);

    const body = addElement(entry, 'div');
    const title = addElement(body, 'p', '', 'tw-title');
    let name = event.short;
    if (isCzech) {
      name = event.cs.title;
    }
    addElement(title, 'a', name).href = Site.url('/pages/events.html#' + event.id);

    const details = addElement(body, 'p', '', 'small');
    addElement(details, 'time', dateLabel).dateTime = toIsoDate(date);
    const hours = event.time[0].replace(/^0/, '') + '-' + event.time[1];
    details.appendChild(document.createTextNode(' · ' + event.place + ' · ' + hours));
    return entry;
  }

  // The weekly market and the next one-day event
  function weekEvents(events) {
    const coming = comingEvents(events);
    const market = coming.find(function (event) {
      return event.featured && event.weekdays;
    });
    const oneDay = coming.find(function (event) {
      return event.start === event.end;
    });

    const chosen = [];
    if (market) {
      chosen.push(market);
    }
    if (oneDay) {
      chosen.push(oneDay);
    }
    return chosen.sort(byNextDate);
  }

  // Three events for the home pages: featured ones first, then the soonest others
  function homeEvents(events) {
    const coming = comingEvents(events);
    const featured = coming.filter(function (event) {
      return event.featured;
    });
    const others = coming.filter(function (event) {
      return !event.featured;
    });
    return featured.concat(others).slice(0, 3);
  }

  function eventCards(choose, onHomePage) {
    return Api.getEvents().then(function (events) {
      return choose(events).map(function (event) {
        return createEventCard(event, onHomePage);
      });
    });
  }

  function eventsWithStatus(status) {
    return function () {
      return eventCards(function (events) {
        const list = events.filter(function (event) {
          return eventStatus(event) === status;
        });
        // The most recent past event comes first
        if (status === 'past') {
          list.sort(function (a, b) {
            return b.start.localeCompare(a.start);
          });
        }
        return list;
      });
    };
  }

  // ---------- Producer profiles ----------

  const WEEKDAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const CLOCK_ICON = '<svg class="ico" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
  const PLACE_ICON = '<svg class="ico" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
  const EXTERNAL_ICON = '<svg class="ico" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';

  // "Fri-Sun · 9:00-17:00"
  function hoursText(hours) {
    const first = hours.days[0];
    const last = hours.days[hours.days.length - 1];
    const days = first === last ? first : first + '-' + last;
    return days + ' · ' + hours.opens + '-' + hours.closes;
  }

  // Tags, short description and opening hours on the header photo
  function fillProfileHeader(producer) {
    const profile = producer.profile;
    const header = $('.banner-text');
    const title = $('h1', header);
    $$('[data-from-data]', header).forEach(function (element) {
      element.remove();
    });

    const tags = document.createElement('ul');
    tags.className = 'tags';
    tags.setAttribute('aria-label', 'Features');
    profile.tags.forEach(function (tag) {
      addElement(tags, 'li', tag, 'tag tag-light');
    });
    header.insertBefore(tags, title);

    const kind = addElement(header, 'p');
    addElement(kind, 'span', capitalize(producer.kind), 'p-job-title');
    kind.appendChild(document.createTextNode(' · ' + profile.place));

    const facts = addElement(header, 'p', '', 'hero-facts');
    [[CLOCK_ICON, hoursText(producer.openingHours)], [PLACE_ICON, producer.village]].forEach(function (fact) {
      const item = addElement(facts, 'span');
      item.innerHTML = fact[0];
      item.appendChild(document.createTextNode(' ' + fact[1]));
      facts.appendChild(document.createTextNode(' '));
    });

    // Second photo in the header corner
    const media = header.parentNode;
    $$('.hero-inset', media).forEach(function (element) {
      element.remove();
    });
    const inset = createLazyImage(profile.aboutPhoto, '(min-width: 768px) 220px, 110px', 'hero-inset');
    inset.loading = 'eager';
    media.appendChild(inset);

    [tags, kind, facts].forEach(function (element) {
      element.setAttribute('data-from-data', '');
    });
  }

  // A part of the page with a heading that also names it
  function addSection(parent, id, heading, className) {
    const section = addElement(parent, 'section', '', className);
    section.setAttribute('aria-labelledby', id);
    addElement(section, 'h2', heading).id = id;
    return section;
  }

  function createProfileProduct(item, products) {
    const product = item.id ? products[item.id] : null;
    const name = product ? product.name : item.name;
    const row = document.createElement('li');
    row.className = 'mini h-product';

    const photo = Object.assign({ alt: name }, item.photo);
    row.appendChild(createLazyImage(photo, '(min-width: 961px) 260px, (min-width: 768px) 30vw, 92vw', 'u-photo'));

    const body = addElement(row, 'div');
    addElement(body, 'h3', name, 'p-name');
    const price = addElement(body, 'p', '', 'price');
    if (product) {
      addElement(price, 'data', priceText(product), 'p-price').value = product.price;
    } else {
      price.textContent = item.priceText;
    }
    return row;
  }

  // This week: open days filled, today outlined
  function createWeekDays(parent, hours) {
    addElement(parent, 'h3', 'Open this week').id = 'hours-h';
    const list = addElement(parent, 'ul', '', 'week-days');
    list.setAttribute('aria-labelledby', 'hours-h');

    const short = function (time) {
      return time.replace(/^0/, '').replace(/:00$/, '');
    };
    const today = weekdayIndex(new Date());
    WEEKDAY_NAMES.forEach(function (day, index) {
      const item = addElement(list, 'li');
      addElement(item, 'b', day);
      if (hours.days.includes(day)) {
        item.className = 'is-open';
        addElement(item, 'span', short(hours.opens) + '-' + short(hours.closes));
      } else {
        addElement(item, 'span', 'closed');
      }
      if (index === today) {
        item.classList.add('is-today');
        item.setAttribute('aria-current', 'date');
        addElement(item, 'span', ', today', 'visually-hidden');
      }
    });
    addElement(parent, 'p', 'Outlined: today. Closed on public holidays.', 'small');
  }

  function createProfile(producer, products, showMeet) {
    const profile = producer.profile;
    const address = producer.address;

    const main = document.createElement('div');
    main.className = 'profile-main';
    const about = addSection(main, 'about-h', profile.aboutTitle, 'glass box');
    addElement(about, 'p', profile.about, 'p-note');

    const productList = addElement(addSection(main, 'products-h', 'Products'), 'ul', '', 'mini-list');
    profile.products.forEach(function (item) {
      productList.appendChild(createProfileProduct(item, products));
    });

    if (showMeet) {
      const meet = addElement(addSection(main, 'meet-h', 'Where to meet them'), 'div', '', 'glass meet');
      addBadge(meet, 'p', profile.meet.badge);
      const meetBody = addElement(meet, 'div');
      addElement(addElement(meetBody, 'h3'), 'a', profile.meet.title).href = Site.url(profile.meet.url);
      addElement(meetBody, 'p', profile.meet.when, 'small');
    }

    const side = document.createElement('aside');
    side.className = 'side';
    side.setAttribute('aria-label', 'Visit information');
    const visit = addSection(side, 'visit-h', 'Visit / buy', 'glass box visit');

    const map = addElement(visit, 'div', '', 'map');
    map.setAttribute('role', 'group');
    map.setAttribute('aria-label', 'Location of ' + producer.name + ' on the district map');
    map.appendChild(createLazyImage({
      src: '/assets/img/places/map-beroun.webp',
      srcset: '/assets/img/places/map-beroun-400.webp 400w, /assets/img/places/map-beroun.webp 595w',
      width: 595,
      height: 530,
      alt: 'Map of the Beroun district with Beroun, Nižbor, Tetín, Srbsko and Koněprusy'
    }, '(min-width: 961px) 280px, 92vw', ''));
    const pin = addElement(map, 'a', '', 'pin');
    pin.href = Site.url(producer.url);
    pin.style.left = profile.mapPosition.left;
    pin.style.top = profile.mapPosition.top;
    pin.setAttribute('aria-label', producer.name + ', ' + producer.village);
    addElement(pin, 'span').setAttribute('aria-hidden', 'true');
    addElement(map, 'span', 'Map data © Google', 'map-credit');

    const facts = addElement(visit, 'dl', '', 'facts');
    const addFact = function (name, text) {
      const row = addElement(facts, 'div');
      addElement(row, 'dt', name);
      return addElement(row, 'dd', text);
    };
    const place = addFact('Address', '');
    place.className = 'p-adr h-adr';
    addElement(place, 'span', address.street, 'p-street-address');
    place.appendChild(document.createTextNode(', '));
    addElement(place, 'span', address.postcode, 'p-postal-code');
    place.appendChild(document.createTextNode(' '));
    addElement(place, 'span', address.town, 'p-locality');
    addElement(place, 'data', '', 'p-latitude').value = producer.geo.lat;
    addElement(place, 'data', '', 'p-longitude').value = producer.geo.lng;
    addFact(profile.shopLabel, hoursText(producer.openingHours));
    addFact('Also at', profile.alsoAt);
    addFact('Getting there', profile.gettingThere);

    createWeekDays(visit, producer.openingHours);

    const directions = addElement(visit, 'a', 'Get directions on Mapy.cz', 'btn btn-block');
    const search = new URLSearchParams({ q: address.street + ', ' + address.postcode + ' ' + address.town });
    directions.href = window.BEROUNSKO_CONFIG.thirdParty.mapy.search + '?' + search;
    directions.target = '_blank';
    directions.rel = 'noopener';
    addElement(directions, 'span', ' (opens in a new tab)', 'visually-hidden');
    directions.insertAdjacentHTML('beforeend', ' ' + EXTERNAL_ICON);

    const contact = addElement(visit, 'div', '', 'visit-contact');
    addElement(contact, 'h3', 'Contact');
    const links = addElement(contact, 'p');
    addElement(links, 'a', producer.phone, 'p-tel').href = 'tel:' + producer.phone.replace(/ /g, '');
    links.appendChild(document.createTextNode(' · '));
    addElement(links, 'a', producer.email, 'u-email').href = 'mailto:' + producer.email;
    addElement(links, 'br');
    const instagram = addElement(links, 'a', profile.instagram.label, 'u-url');
    instagram.href = profile.instagram.url;
    instagram.rel = 'noopener';

    return [main, side];
  }

  // Numbered pins on the district map
  function showPins(producers) {
    const map = $('[data-pins]');
    $$('.pin', map).forEach(function (pin) {
      pin.remove();
    });
    producers.forEach(function (producer, index) {
      const pin = addElement(map, 'a', '', 'pin');
      pin.href = Site.url(producer.url);
      pin.style.left = producer.profile.mapPosition.left;
      pin.style.top = producer.profile.mapPosition.top;
      pin.setAttribute('aria-label', (index + 1) + '. ' + producer.name + ', ' + producer.village);
      addElement(pin, 'span', String(index + 1)).setAttribute('aria-hidden', 'true');
    });
  }

  // The "Next market" box on the Producers page
  function createNextMarket(event) {
    const market = event.nextMarket;
    const date = nextDate(event);
    const badge = document.createDocumentFragment();
    addBadge(badge, 'p', [DAYS_SHORT[weekdayIndex(date)], String(date.getDate())]);

    const body = document.createElement('div');
    addElement(body, 'h2', 'Next market');
    const title = addElement(body, 'p');
    addElement(title, 'a', market.title).href = Site.url('/pages/events.html#' + event.id);
    addElement(body, 'p', market.note, 'small');
    return [badge, body];
  }

  // Builders for each data-render="..." part.
  // No elements returned means "empty".
  const LISTS = {
    producers: function () {
      return Api.getProducers().then(function (producers) {
        showPins(producers);
        return producers.map(createProducerCard);
      });
    },
    profile: function (container) {
      // The profile still works if events fail to load
      const events = Api.getEvents().catch(function () {
        return [];
      });
      return Promise.all([Api.getProducers(), Api.getProducts(), events]).then(function (results) {
        const producer = byId(results[0])[container.dataset.producer];
        if (!producer || !producer.profile) {
          return [];
        }
        fillProfileHeader(producer);
        const meetEvent = byId(results[2])[producer.profile.meet.url.split('#')[1]];
        const isOver = Boolean(meetEvent) && eventStatus(meetEvent) === 'past';
        return createProfile(producer, byId(results[1]), !isOver);
      });
    },
    'next-market': function () {
      return Api.getEvents().then(function (events) {
        const market = events.find(function (event) {
          return event.nextMarket && nextDate(event);
        });
        return market ? createNextMarket(market) : [];
      });
    },
    'featured-products': function () {
      return Promise.all([Api.getProducts(), Api.getProducers()]).then(function (results) {
        const producers = byId(results[1]);
        return results[0]
          .filter(function (product) {
            return product.featured;
          })
          .map(function (product) {
            return createProductCard(product, producers[product.producer], { heading: 'h3' });
          });
      });
    },
    'featured-events': function () {
      return eventCards(homeEvents, true);
    },
    week: function () {
      return Api.getEvents().then(function (events) {
        return weekEvents(events).map(createWeekEntry);
      });
    },
    'events-ongoing': eventsWithStatus('ongoing'),
    'events-past': eventsWithStatus('past'),
    'events-future': eventsWithStatus('future')
  };

  // Handle loading, error and empty states
  function loadList(list) {
    const box = list.parentNode;
    const loadingItem = $('[data-state="loading"]', list);
    const errorBox = $('[data-state="error"]', box);
    const emptyText = $('[data-state="empty"]', box);

    list.setAttribute('aria-busy', 'true');
    loadingItem.hidden = false;
    errorBox.hidden = true;

    LISTS[list.dataset.render](list)
      .then(function (cards) {
        // Cards go before any item that is part of the page itself
        cards.forEach(function (card) {
          list.insertBefore(card, loadingItem);
        });
        loadingItem.remove();
        list.removeAttribute('aria-busy');
        if (emptyText) {
          emptyText.hidden = cards.length > 0;
        }

        if (list.dataset.render === 'producers') {
          if (cards.length) {
            initFilters(filterRoot);
          } else {
            const noProducers = $('[data-empty]', filterRoot);
            $('[data-count]', filterRoot).textContent = '0 producers shown';
            noProducers.textContent = 'There are no producers yet. Please come back soon.';
            noProducers.hidden = false;
          }
        }
        // A link to one event can now find its card
        window.dispatchEvent(new Event('hashchange'));
      })
      .catch(function () {
        loadingItem.hidden = true;
        list.removeAttribute('aria-busy');
        errorBox.hidden = false;
        if (list.dataset.render === 'producers') {
          $('[data-count]', filterRoot).textContent = 'Producers could not be loaded.';
        }
      });
  }

  $$('[data-render]').forEach(function (list) {
    $('[data-retry]', list.parentNode).addEventListener('click', function () {
      loadList(list);
    });
    loadList(list);
  });

  // ---------- Tabs ----------

  $$('[role="tablist"]').forEach(function (tablist) {
    const tabs = $$('[role="tab"]', tablist);

    const selectTab = function (selectedTab, moveFocus) {
      tabs.forEach(function (tab) {
        const isSelected = tab === selectedTab;
        tab.setAttribute('aria-selected', String(isSelected));
        tab.tabIndex = isSelected ? 0 : -1;
        document.getElementById(tab.getAttribute('aria-controls')).hidden = !isSelected;
      });
      if (moveFocus) {
        selectedTab.focus();
      }
    };

    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        selectTab(tab);
      });

      tab.addEventListener('keydown', function (event) {
        let nextTab = null;
        if (event.key === 'ArrowRight') {
          nextTab = tabs[(index + 1) % tabs.length];
        }
        if (event.key === 'ArrowLeft') {
          nextTab = tabs[(index - 1 + tabs.length) % tabs.length];
        }
        if (event.key === 'Home') {
          nextTab = tabs[0];
        }
        if (event.key === 'End') {
          nextTab = tabs[tabs.length - 1];
        }
        if (nextTab) {
          event.preventDefault();
          selectTab(nextTab, true);
        }
      });
    });

    // Open the tab of the event in the address
    const openTabFromHash = function () {
      const target = location.hash && document.getElementById(location.hash.slice(1));
      const panel = target && target.closest('[role="tabpanel"]');
      if (!panel) {
        return;
      }
      const tab = tabs.find(function (t) {
        return t.getAttribute('aria-controls') === panel.id;
      });
      selectTab(tab);
      target.scrollIntoView({ block: 'start' });
    };

    window.addEventListener('hashchange', openTabFromHash);
    openTabFromHash();
  });

  // ---------- Events calendar ----------

  function initCalendar(calendar, events) {
    const tableBody = $('[data-cal-body]', calendar);
    const title = $('#cal-title');
    const dayInfo = $('[data-day-info]', calendar);
    const today = TODAY;
    let currentMonth;
    let selectedDate = null;

    const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
      'August', 'September', 'October', 'November', 'December'];
    const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    const eventsOn = function (date) {
      const day = toIsoDate(date);
      const weekday = weekdayIndex(date);
      return events.filter(function (event) {
        const inRange = day >= event.start && day <= event.end;
        const rightWeekday = !event.weekdays || event.weekdays.indexOf(weekday) > -1;
        return inRange && rightWeekday;
      });
    };

    const dayLabel = function (date) {
      return WEEKDAYS[weekdayIndex(date)] + ' ' + date.getDate() + ' ' + MONTHS[date.getMonth()];
    };

    const showDay = function (date) {
      selectedDate = toIsoDate(date);

      $$('.cal-day[aria-pressed]', tableBody).forEach(function (button) {
        button.setAttribute('aria-pressed', String(button.dataset.date === selectedDate));
      });

      dayInfo.innerHTML = '';
      addElement(dayInfo, 'h3', dayLabel(date));

      const list = addElement(dayInfo, 'ul');
      eventsOn(date).forEach(function (event) {
        const item = addElement(list, 'li');
        const link = addElement(item, 'a', event.short);
        link.href = '#' + event.id;

        const startTime = event.time[0].replace(/^0/, '');
        const details = ', ' + event.place + ' · ' + startTime + '-' + event.time[1];
        item.appendChild(document.createTextNode(details));
      });
    };

    const createDayCell = function (date, dayNumber) {
      const day = toIsoDate(date);
      const dayEvents = eventsOn(date);
      const isToday = day === today;
      let element;

      if (dayEvents.length) {
        element = document.createElement('button');
        element.type = 'button';
        element.className = 'cal-day has-event';
        element.dataset.date = day;
        element.setAttribute('aria-pressed', String(day === selectedDate));

        let label = dayLabel(date) + ', ' + dayEvents.length;
        label += dayEvents.length > 1 ? ' events' : ' event';
        if (isToday) {
          label += ', today';
        }
        element.setAttribute('aria-label', label);

        element.addEventListener('click', function () {
          showDay(date);
        });
      } else {
        element = document.createElement('span');
        element.className = 'cal-day no-event';
      }

      element.textContent = dayNumber;

      if (isToday) {
        element.classList.add('is-today');
        element.setAttribute('aria-current', 'date');
        if (!dayEvents.length) {
          element.insertAdjacentHTML('beforeend', '<span class="visually-hidden">, today</span>');
        }
      }

      const cell = document.createElement('td');
      cell.appendChild(element);
      return cell;
    };

    const renderCalendar = function () {
      const year = currentMonth.getFullYear();
      const month = currentMonth.getMonth();
      const firstDay = new Date(year, month, 1, 12);
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const emptyCells = weekdayIndex(firstDay);

      title.textContent = MONTHS[month] + ' ' + year;
      tableBody.innerHTML = '';

      let row = document.createElement('tr');
      for (let i = 0; i < emptyCells; i++) {
        row.appendChild(document.createElement('td'));
      }

      for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day, 12);
        row.appendChild(createDayCell(date, day));

        if ((emptyCells + day) % 7 === 0) {
          tableBody.appendChild(row);
          row = document.createElement('tr');
        }
      }

      if (row.children.length) {
        while (row.children.length < 7) {
          row.appendChild(document.createElement('td'));
        }
        tableBody.appendChild(row);
      }
    };

    $('[data-cal-prev]', calendar).addEventListener('click', function () {
      currentMonth.setMonth(currentMonth.getMonth() - 1);
      renderCalendar();
    });

    $('[data-cal-next]', calendar).addEventListener('click', function () {
      currentMonth.setMonth(currentMonth.getMonth() + 1);
      renderCalendar();
    });

    // Select the next day with an event
    const hasMainEvent = function (date) {
      return eventsOn(date).some(function (event) {
        return event.id !== 'crafts-popup';
      });
    };

    const startDate = new Date(today + 'T12:00:00');
    for (let i = 0; i < 60 && !hasMainEvent(startDate); i++) {
      startDate.setDate(startDate.getDate() + 1);
    }

    // No event in the next two months: show today
    if (!hasMainEvent(startDate)) {
      startDate.setTime(new Date(today + 'T12:00:00').getTime());
    }

    selectedDate = toIsoDate(startDate);
    currentMonth = new Date(startDate.getFullYear(), startDate.getMonth(), 1, 12);
    renderCalendar();
    showDay(startDate);
  }

  function setCalendarMessage(calendar, text) {
    const tableBody = $('[data-cal-body]', calendar);
    tableBody.innerHTML = '<tr><td colspan="7" class="small"></td></tr>';
    tableBody.querySelector('td').textContent = text;
  }

  const calendar = $('[data-calendar]');

  if (calendar) {
    setCalendarMessage(calendar, 'Loading the calendar…');
    Api.getEvents()
      .then(function (events) {
        if (!events.length) {
          setCalendarMessage(calendar, 'There are no events yet.');
          return;
        }
        initCalendar(calendar, events);
      })
      .catch(function () {
        setCalendarMessage(calendar, 'The calendar could not be loaded. All events are listed in the tabs.');
      });
  }

  // ---------- Forms ----------

  const dialog = $('#thanks-dialog');
  let lastFocused = null;

  const openDialog = function (heading, text, button) {
    if (!dialog) {
      return;
    }
    $('#thanks-title').textContent = heading;
    $('#thanks-text').textContent = text;
    lastFocused = button;

    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    $('[data-close]', dialog).focus();
  };

  if (dialog) {
    $('[data-close]', dialog).addEventListener('click', function () {
      if (dialog.close) {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
    });

    dialog.addEventListener('close', function () {
      if (lastFocused) {
        lastFocused.focus();
      }
    });

    // Clicking the dark background closes the dialog
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) {
        dialog.close();
      }
    });
  }

  const errorMessage = function (field) {
    const validity = field.validity;
    let name = 'This field';
    if (field.labels && field.labels[0]) {
      name = field.labels[0].textContent;
    }
    name = name.replace('*', '').trim();

    if (field.type === 'checkbox' && validity.valueMissing) {
      return 'Please tick this box to continue.';
    }
    if (validity.valueMissing) {
      return name.split('.')[0] + ' is required.';
    }
    if (validity.typeMismatch && field.type === 'email') {
      return 'Enter an email address like name@example.cz.';
    }
    return field.validationMessage;
  };

  const showError = function (field, message) {
    const errorBox = document.getElementById(field.id + '-err');
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (errorBox) {
      errorBox.textContent = message || '';
      errorBox.hidden = !message;
    }
  };

  const recheckField = function (field) {
    if (field.getAttribute('aria-invalid') === 'true') {
      showError(field, field.checkValidity() ? '' : errorMessage(field));
    }
  };

  const collectFormData = function (form) {
    const data = {};
    new FormData(form).forEach(function (value, key) {
      if (data[key]) {
        data[key] = [].concat(data[key], value);
      } else {
        data[key] = value;
      }
    });
    return data;
  };

  $$('form[data-ajax-form]').forEach(function (form) {
    const fields = $$('input, textarea, select', form);

    // Show errors after the first send, then update
    fields.forEach(function (field) {
      field.addEventListener('blur', function () {
        recheckField(field);
      });
      field.addEventListener('change', function () {
        recheckField(field);
      });
      field.addEventListener('input', function () {
        if (field.getAttribute('aria-invalid') === 'true' && field.checkValidity()) {
          showError(field, '');
        }
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      let firstInvalid = null;
      fields.forEach(function (field) {
        if (!field.id) {
          return;
        }
        const valid = field.checkValidity();
        showError(field, valid ? '' : errorMessage(field));
        if (!valid && !firstInvalid) {
          firstInvalid = field;
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const submitButton = form.querySelector('[type="submit"]');
      const buttonText = submitButton.textContent;
      submitButton.disabled = true;
      submitButton.textContent = 'Sending…';

      Api.send(form.dataset.ajaxForm, collectFormData(form))
        .then(function () {
          form.reset();
          openDialog('Thank you!', form.dataset.thanks, submitButton);
        })
        .catch(function () {
          openDialog('Sorry!', 'The message could not be sent. Please try again later or write to hello@berounskohub.cz.', submitButton);
        })
        .then(function () {
          submitButton.disabled = false;
          submitButton.textContent = buttonText;
        });
    });
  });

  // ---------- Chat assistant (loaded on click) ----------

  const assistantButton = $('.assistant-btn');

  if (assistantButton) {
    assistantButton.hidden = false;
    let loading = null;

    const loadScript = function (src) {
      return new Promise(function (resolve, reject) {
        const script = document.createElement('script');
        script.src = src;
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
      });
    };

    assistantButton.addEventListener('click', function () {
      if (window.BerounskoAssistant) {
        window.BerounskoAssistant.toggle(assistantButton);
        return;
      }

      if (!loading) {
        loading = loadScript(Site.url('/assets/js/assistant.js'));
      }
      assistantButton.setAttribute('aria-busy', 'true');

      loading
        .then(function () {
          assistantButton.removeAttribute('aria-busy');
          window.BerounskoAssistant.open(assistantButton);
        })
        .catch(function () {
          assistantButton.removeAttribute('aria-busy');
          loading = null;
        });
    });
  }

  // ---------- Weather box on the home page ----------

  const weatherBox = $('[data-weather]');

  const showWeather = function (weather) {
    const daily = weather.daily;
    const isCzech = document.documentElement.lang === 'cs';

    // Show the next Saturday, or the first day if there is none
    let index = daily.time.findIndex(function (day) {
      return new Date(day + 'T12:00:00').getDay() === 6;
    });
    if (index < 0) {
      index = 0;
    }

    const dayName = new Date(daily.time[index] + 'T12:00:00').toLocaleDateString(isCzech ? 'cs-CZ' : 'en-GB', {
      weekday: 'short',
      day: 'numeric',
      month: isCzech ? 'numeric' : 'short'
    });
    const low = Math.round(daily.temperature_2m_min[index]);
    const high = Math.round(daily.temperature_2m_max[index]);
    const rain = daily.precipitation_probability_max[index];

    weatherBox.innerHTML = '<svg class="ico" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';

    let text;
    if (isCzech) {
      text = 'Počasí v Berouně, ' + dayName + ': ' + low + ' až ' + high + ' °C, pravděpodobnost deště ' + rain + ' %';
    } else {
      text = 'Weather in Beroun, ' + dayName + ': ' + low + ' to ' + high + ' °C, ' + rain + ' % chance of rain';
    }
    weatherBox.appendChild(document.createTextNode(text));

    const source = addElement(weatherBox, 'a', isCzech ? 'Data Open-Meteo.com (CC BY 4.0)' : 'Weather data by Open-Meteo.com (CC BY 4.0)', 'weather-src');
    source.href = window.BEROUNSKO_CONFIG.thirdParty.weather.website;
    source.rel = 'noopener';

    weatherBox.hidden = false;
  };

  if (weatherBox && navigator.onLine !== false) {
    Api.getWeather()
      .then(showWeather)
      .catch(function () {
        // On error the weather box stays hidden
      });
  }
})();
