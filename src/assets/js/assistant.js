// Berounsko Hub - chat assistant
// Loaded on the first click of the "Ask the hub" button.
//
// How a question is answered:
// 1. Retriever (code)   finds the facts from this website that match the question
// 2. Gemini (AI)        writes a short answer from them
// 3. Guard (code)       keeps only links to our own pages
// Without AI, the answer comes straight from the facts.

(function () {
  'use strict';

  if (window.BerounskoAssistant) {
    return;
  }

  const Api = window.BerounskoApi;
  const isCzech = document.documentElement.lang === 'cs';

  const TEXT_EN = {
    title: 'Ask Berounsko Hub',
    close: 'Close the assistant',
    intro: 'Hello! Ask me about producers, opening hours, events or how to get there. I answer only from the information on this website.',
    label: 'Your question',
    send: 'Send',
    thinking: 'Looking for the answer…',
    loading: 'Loading…',
    loadError: 'Sorry, the assistant could not load its information. Please try again later.',
    modeAI: 'Answered with AI from Berounsko Hub listings',
    modeLocal: 'From Berounsko Hub listings',
    sources: 'Links',
    noMatch: 'I do not have an answer to that yet. Try another question or write to us.',
    disclaimer: 'Please check opening hours with the producer before you travel.',
    you: 'You',
    bot: 'Assistant',
    aiError: 'The AI service is not available right now, so this answer comes from our listings.',
    sendError: 'Your question could not be sent, so this answer comes from our listings.'
  };

  const TEXT_CS = {
    title: 'Zeptejte se Berounsko Hubu',
    close: 'Zavřít asistenta',
    intro: 'Dobrý den! Zeptejte se na výrobce, otevírací doby, akce nebo cestu. Odpovídám jen z informací na tomto webu.',
    label: 'Vaše otázka',
    send: 'Odeslat',
    thinking: 'Hledám odpověď…',
    loading: 'Načítám…',
    loadError: 'Omlouváme se, asistent nemohl načíst informace. Zkuste to prosím později.',
    modeAI: 'Odpověď s pomocí AI z nabídek Berounsko Hub',
    modeLocal: 'Z nabídek Berounsko Hub',
    sources: 'Odkazy',
    noMatch: 'Na to zatím odpověď nemám. Zkuste jinou otázku nebo nám napište.',
    disclaimer: 'Před cestou si prosím ověřte otevírací dobu u výrobce.',
    you: 'Vy',
    bot: 'Asistent',
    aiError: 'Služba AI teď není dostupná, proto odpovídám z našich nabídek.',
    sendError: 'Dotaz se nepodařilo odeslat, proto odpovídám z našich nabídek.'
  };

  const TEXT = isCzech ? TEXT_CS : TEXT_EN;

  // ---------- Words and text helpers ----------

  const STOP_WORDS = ('a an the is are of to in on at for and or i me my we you can do does what where when how ' +
    'which who there this that with from it be by get buy find any some about open opening hours ' +
    'je jsou v na do z a i co kde kdy jak ktery ktera ktere se si mi muzu lze').split(' ');

  const SYNONYMS = {
    cheese: 'syr dairy goat',
    syr: 'cheese dairy',
    kozi: 'goat',
    goat: 'kozi',
    wine: 'vino cellar vineyard',
    vino: 'wine',
    bread: 'chleb bakery sourdough',
    chleb: 'bread bakery',
    pottery: 'ceramics keramika crafts',
    keramika: 'ceramics pottery crafts',
    mug: 'ceramics',
    market: 'trh farmers',
    trh: 'market',
    weekend: 'vikend saturday sunday',
    vikend: 'weekend',
    train: 'vlak s7',
    vlak: 'train',
    castle: 'hrad',
    hrad: 'castle',
    karlstejn: 'karlstejn',
    milk: 'mleko dairy',
    mleko: 'milk dairy'
  };

  function normalize(text) {
    return String(text || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  }

  // Splits text into simple search words and adds synonyms
  function getWords(text) {
    const words = [];
    normalize(text).split(/[^a-z0-9]+/).forEach(function (word) {
      if (word.length < 2 || STOP_WORDS.indexOf(word) > -1) {
        return;
      }
      words.push(word.replace(/(ies|es|s)$/, '') || word);
      if (SYNONYMS[word]) {
        SYNONYMS[word].split(' ').forEach(function (synonym) {
          words.push(synonym);
        });
      }
    });
    return words;
  }

  function toIsoDate(date) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return date.getFullYear() + '-' + month + '-' + day;
  }

  // ---------- 1. Retriever: the site data as small documents ----------

  const DOCS = [];

  function pageTitleFor(DATA, url) {
    const page = DATA.pages.find(function (p) {
      return url.indexOf(p.url) === 0;
    });
    return page ? page.title : 'Berounsko Hub';
  }

  function buildDocs(DATA) {
    DOCS.length = 0;

    DATA.producers.forEach(function (p) {
      DOCS.push({
        id: 'producer:' + p.id,
        url: p.url,
        title: p.name,
        fact: p.name + ' is a ' + p.kind + ' in ' + p.village + ' (' + p.category + '). ' +
          p.shop + ' open ' + p.days.join(', ') + ' ' + p.open + '-' + p.close + '. ' +
          'Address ' + p.address + '. Getting there ' + p.travel + '. Also at ' + p.also + '. ' +
          'Sells ' + p.products.join(', ') + '. Phone ' + p.phone + ', email ' + p.email + '.',
        text: [p.name, p.kind, p.village, p.area, p.category, p.sells, p.products.join(' '), p.about].join(' ')
      });
    });

    DATA.products.forEach(function (product, i) {
      DOCS.push({
        id: 'product:' + i,
        url: product.url,
        title: product.producer,
        fact: product.name + ' costs ' + product.price + ' at ' + product.producer + ' in ' + product.village + '. ' +
          'You can buy it at ' + product.buy.join(', ').toLowerCase() + '.',
        text: [product.name, product.category, product.producer, product.village].join(' ')
      });
    });

    DATA.events.forEach(function (event) {
      DOCS.push({
        id: 'event:' + event.id,
        url: event.url,
        title: event.title,
        event: event,
        fact: event.title + ' (' + event.type + ') at ' + event.venue + ', ' + event.when + '. ' + event.info + '.' +
          (event.end < toIsoDate(new Date()) ? ' This event is over.' : ''),
        text: [event.title, event.type, event.place, event.venue, event.info, 'event events akce'].join(' ')
      });
    });

    DATA.places.forEach(function (place, i) {
      DOCS.push({
        id: 'place:' + i,
        url: place.url,
        title: place.name,
        fact: place.name + '. ' + place.text,
        text: place.name + ' ' + place.text + ' sight visit trip nature'
      });
    });

    DATA.faq.forEach(function (faq, i) {
      DOCS.push({
        id: 'faq:' + i,
        url: faq.url,
        title: pageTitleFor(DATA, faq.url),
        fact: faq.a,
        text: faq.q + ' ' + faq.a
      });
    });

    DOCS.forEach(function (doc) {
      doc.words = Array.from(new Set(getWords(doc.text)));
    });
  }

  // Dates for words like "tomorrow" or "weekend"
  function getDateRange(question) {
    const text = normalize(question);
    const today = new Date();
    let from = null;
    let to = null;

    if (/today|dnes/.test(text)) {
      from = new Date(today);
      to = from;
    } else if (/tomorrow|zitra/.test(text)) {
      from = new Date(today);
      from.setDate(from.getDate() + 1);
      to = from;
    } else if (/weekend|vikend|saturday|sobot|sunday|nedel/.test(text)) {
      from = new Date(today);
      from.setDate(from.getDate() + ((6 - from.getDay() + 7) % 7));
      to = new Date(from);
      to.setDate(from.getDate() + 1);
      if (today.getDay() === 0) {
        from = new Date(today);
        to = new Date(today);
      }
    } else if (/this week|tento tyden|next days|soon|brzy/.test(text)) {
      from = new Date(today);
      to = new Date(today);
      to.setDate(to.getDate() + 7);
    }

    if (!from) {
      return null;
    }
    return [toIsoDate(from), toIsoDate(to)];
  }

  function isEventOn(event, day) {
    const weekday = (new Date(day + 'T12:00:00').getDay() + 6) % 7;
    const inRange = day >= event.start && day <= event.end;
    return inRange && (!event.weekdays || event.weekdays.indexOf(weekday) > -1);
  }

  function isEventInRange(event, range) {
    const day = new Date(range[0] + 'T12:00:00');
    while (toIsoDate(day) <= range[1]) {
      if (isEventOn(event, toIsoDate(day))) {
        return true;
      }
      day.setDate(day.getDate() + 1);
    }
    return false;
  }

  function scoreDoc(doc, questionWords, questionText, range, currentPage) {
    let score = 0;

    questionWords.forEach(function (word) {
      doc.words.forEach(function (docWord) {
        if (docWord === word) {
          score += 2;
        } else if (word.length > 3 && docWord.length > 3 &&
          (docWord.indexOf(word) === 0 || word.indexOf(docWord) === 0)) {
          score += 1;
        }
      });
    });

    if (doc.url === currentPage && score > 0) {
      score += 1;
    }

    // Simple rules give the matching help text a head start
    if (doc.id === 'faq:1' && /how.*(get|go|travel|reach)|get to|getting|jak se (dostanu|dostat)|cesta|doprava|vlak|train|bus/.test(questionText)) {
      score += 6;
    }
    if (doc.id === 'faq:0' && /pay|card|cash|platit|platba|karta|hotovost/.test(questionText)) {
      score += 6;
    }
    if (doc.id === 'faq:2' && /register|join|list my|registr|pridat/.test(questionText)) {
      score += 6;
    }
    if (doc.id === 'faq:3' && /contact|email|phone|kontakt|telefon/.test(questionText)) {
      score += 6;
    }
    if (/^place:/.test(doc.id) && /visit|see|sight|castle|cave|navstivit|hrad|jeskyn/.test(questionText)) {
      score += 1;
    }

    if (range && doc.event) {
      score += isEventInRange(doc.event, range) ? 12 : -2;
    }

    return score;
  }

  function retrieve(question) {
    const questionWords = getWords(question);
    const questionText = normalize(question);
    const range = getDateRange(question);
    const currentPage = window.BerounskoSite.page();

    const scored = DOCS
      .map(function (doc) {
        return { doc: doc, score: scoreDoc(doc, questionWords, questionText, range, currentPage) };
      })
      .filter(function (item) {
        return item.score > 1;
      })
      .sort(function (a, b) {
        return b.score - a.score;
      });

    const facts = scored.slice(0, 8).map(function (item) {
      return item.doc;
    });

    // "Here" means the producer on this page
    if (/this|here|tady|tento|tenhle|tahle|tuhle/.test(questionText)) {
      DOCS.forEach(function (doc) {
        if (doc.url === currentPage && doc.id.indexOf('producer:') === 0) {
          const index = facts.indexOf(doc);
          if (index > -1) {
            facts.splice(index, 1);
          }
          facts.unshift(doc);
        }
      });
    }

    return { facts: facts.slice(0, 8), range: range };
  }

  // ---------- 2. Answer with AI ----------

  const SYSTEM_PROMPT = 'You are the friendly chat assistant of Berounsko Hub, a student website about small food and craft producers, markets and sights in okres Beroun, Czechia. ' +
    'You can talk about anything the visitor asks: greetings, small talk, general questions, travel tips, food, the Czech Republic, and so on. Be helpful and natural, like a normal chat assistant. ' +
    'You also get numbered facts from this website. When the question is about Berounsko Hub, its producers, products, prices, events, opening hours or contacts, base the answer on those facts. ' +
    'Never invent producers, prices, dates, opening hours, phone numbers or links of this website; if the facts do not contain that detail, say so and suggest the Contact Us page. ' +
    'Reply in the language of the question, in at most 150 words of plain text without markdown. ' +
    'Return JSON only, with answer (your reply) and used (the numbers of the facts you used, or an empty list if you used none).';

  const ANSWER_SCHEMA = {
    type: 'object',
    properties: {
      answer: { type: 'string' },
      used: { type: 'array', items: { type: 'integer' } }
    },
    required: ['answer', 'used']
  };

  function buildPrompt(question, facts, history) {
    let factText = facts.map(function (fact, i) {
      return '[' + (i + 1) + '] ' + fact.fact;
    }).join('\n');
    if (!factText) {
      factText = '(no matching facts)';
    }

    let prompt = 'Today is ' + new Date().toDateString() + '. The visitor is on the page "' + document.title + '".\n';
    if (history.length) {
      prompt += 'Earlier in this chat\n';
      prompt += history.map(function (h) {
        return h.role + ' ' + h.text;
      }).join('\n') + '\n';
    }
    prompt += 'Facts\n' + factText + '\nQuestion ' + question;
    return prompt;
  }

  function askAI(question, facts) {
    return Api.askAI({
      system: SYSTEM_PROMPT,
      user: buildPrompt(question, facts, history),
      schema: ANSWER_SCHEMA,
      timeout: 20000,
      allowText: true
    });
  }

  // ---------- Answer without AI ----------

  function smallTalk(question) {
    const text = normalize(question).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (!text) {
      return null;
    }

    const isShort = text.split(' ').length <= 6;
    if (!isShort) {
      return null;
    }

    if (/^(hi|hii+|hey|hello|helo|hallo|yo|hiya|good (morning|afternoon|evening|day)|ahoj|cau|cus|nazdar|zdravim|dobry (den|vecer)|dobre (rano|odpoledne))\b/.test(text)) {
      return isCzech
        ? 'Dobrý den! Rád pomůžu. Zeptejte se třeba na výrobce, kde koupit sýr nebo víno, co se koná o víkendu nebo jak se dostat do Karlštejna.'
        : 'Hi there! Happy to help. Ask me about local producers, where to buy cheese or wine, what is on this weekend, or how to get to Karlštejn.';
    }
    if (/\b(how are you|how r u|how is it going|jak se mas|jak se mate)\b/.test(text)) {
      return isCzech
        ? 'Mám se dobře, děkuji! S čím vám mohu pomoci? Výrobci, akce nebo výlet po Berounsku?'
        : 'I am doing well, thank you! What can I help you with: producers, events or a trip around Berounsko?';
    }
    if (/\b(thanks|thank you|thx|ty|dekuji|diky|dik)\b/.test(text)) {
      return isCzech
        ? 'Rádo se stalo! Kdybyste potřebovali ještě něco, zeptejte se.'
        : 'You are welcome! Ask me anything else about Berounsko any time.';
    }
    if (/\b(bye|goodbye|see you|na shledanou|nashle)\b/.test(text)) {
      return isCzech
        ? 'Na shledanou a hezký výlet po Berounsku!'
        : 'Goodbye, and enjoy your trip around Berounsko!';
    }
    if (/\b(who are you|what are you|what can you do|help|kdo jsi|co umis|pomoc)\b/.test(text)) {
      return isCzech
        ? 'Jsem asistent Berounsko Hubu. Odpovídám na otázky o místních výrobcích, produktech, akcích, otevírací době a cestě.'
        : 'I am the Berounsko Hub assistant. I answer questions about local producers, products, events, opening hours and how to get there.';
    }
    return null;
  }

  function localAnswer(question, result) {
    const talk = smallTalk(question);
    if (talk && result.facts.length < 2) {
      return { answer: talk, used: [] };
    }
    if (!result.facts.length) {
      return { answer: TEXT.noMatch, used: [] };
    }

    let topFacts = result.facts.slice(0, 1);

    if (result.range) {
      const eventFacts = result.facts.filter(function (fact) {
        return fact.event && isEventInRange(fact.event, result.range);
      });
      if (eventFacts.length) {
        topFacts = eventFacts.slice(0, 4);
      }
    }

    const used = topFacts.map(function (fact) {
      return result.facts.indexOf(fact) + 1;
    });

    // Add one more link to a related page
    if (!result.range && result.facts[1]) {
      used.push(2);
    }

    const answer = topFacts.map(function (fact) {
      return fact.fact;
    }).join(' ');

    return { answer: answer, used: used };
  }

  // ---------- 3. Guard: only links to our own pages ----------

  function safeLinks(used, facts) {
    const seen = {};
    const links = [];

    (used || []).forEach(function (number) {
      const fact = facts[number - 1];
      if (!fact || seen[fact.url]) {
        return;
      }
      if (!/^\/(pages\/(producers\/)?)?[a-z0-9-]+\.html(#[a-z0-9-]+)?$/.test(fact.url)) {
        return;
      }
      seen[fact.url] = true;
      links.push({ url: fact.url, title: fact.title });
    });

    return links.slice(0, 3);
  }

  // ---------- Chat window ----------

  let button;
  let panel;
  let log;
  let input;
  let statusText;
  let history = [];
  let busy = false;

  function createElement(tag, attributes, text) {
    const element = document.createElement(tag);
    Object.keys(attributes || {}).forEach(function (name) {
      if (name === 'cls') {
        element.className = attributes[name];
      } else {
        element.setAttribute(name, attributes[name]);
      }
    });
    if (text) {
      element.textContent = text;
    }
    return element;
  }

  function addMessage(who, text, links, note) {
    const message = createElement('div', { cls: 'msg msg-' + who });
    const speaker = who === 'user' ? TEXT.you : TEXT.bot;

    message.appendChild(createElement('span', { cls: 'visually-hidden' }, speaker + ', '));
    message.appendChild(createElement('p', {}, text));

    if (links && links.length) {
      const list = createElement('ul', { cls: 'msg-links', 'aria-label': TEXT.sources });
      links.forEach(function (link) {
        const item = createElement('li');
        item.appendChild(createElement('a', { href: window.BerounskoSite.url(link.url) }, link.title));
        list.appendChild(item);
      });
      message.appendChild(list);
    }

    if (note) {
      message.appendChild(createElement('p', { cls: 'msg-note' }, note));
    }

    log.appendChild(message);
    log.scrollTop = log.scrollHeight;
  }

  function ask(question) {
    question = question.trim();
    if (!question || busy || !DOCS.length) {
      return;
    }

    busy = true;
    addMessage('user', question);
    input.value = '';
    statusText.textContent = TEXT.thinking;

    const result = retrieve(question);

    function showAnswer(answer, mode, note) {
      const links = safeLinks(answer.used, result.facts);
      const text = String(answer.answer || TEXT.noMatch).slice(0, 900);
      addMessage('bot', text, links, note || (mode === 'ai' ? TEXT.modeAI : TEXT.modeLocal));

      history.push({ role: 'Visitor', text: question });
      history.push({ role: 'Assistant', text: String(answer.answer || '').slice(0, 300) });
      history = history.slice(-6);

      statusText.textContent = '';
      busy = false;
      input.focus();
    }

    function answerInBrowser() {
      Api.aiAvailable().then(function (available) {
        if (!available) {
          showAnswer(localAnswer(question, result), 'local');
          return;
        }
        askAI(question, result.facts)
          .then(function (answer) {
            showAnswer(answer, 'ai');
          })
          .catch(function () {
            showAnswer(localAnswer(question, result), 'local', TEXT.aiError);
          });
      });
    }

    // Send the question (mock endpoint for now)
    Api.send('assistantChat', { question: question }).then(answerInBrowser, function () {
      showAnswer(localAnswer(question, result), 'local', TEXT.sendError);
    });
  }

  function buildPanel() {
    panel = createElement('section', {
      id: 'assistant-panel',
      cls: 'assistant-panel',
      role: 'dialog',
      'aria-modal': 'false',
      'aria-labelledby': 'assistant-title'
    });
    panel.hidden = true;

    const head = createElement('div', { cls: 'assistant-head' });
    head.appendChild(createElement('h2', { id: 'assistant-title' }, TEXT.title));
    const closeButton = createElement('button', { type: 'button', cls: 'icon-btn assistant-close', 'aria-label': TEXT.close });
    closeButton.innerHTML = '<span aria-hidden="true">×</span>';
    closeButton.addEventListener('click', close);
    head.appendChild(closeButton);
    panel.appendChild(head);

    log = createElement('div', {
      cls: 'assistant-log',
      role: 'log',
      'aria-live': 'polite',
      'aria-label': TEXT.title,
      tabindex: '0'
    });
    panel.appendChild(log);
    addMessage('bot', TEXT.intro);

    statusText = createElement('p', { cls: 'assistant-status small', role: 'status' });
    panel.appendChild(statusText);

    const form = createElement('form', { cls: 'assistant-form', action: window.BEROUNSKO_CONFIG.endpoints.assistantChat, method: 'post' });
    const label = createElement('label', { for: 'assistant-q', cls: 'visually-hidden' }, TEXT.label);
    input = createElement('input', {
      id: 'assistant-q',
      name: 'q',
      type: 'text',
      autocomplete: 'off',
      maxlength: '300',
      placeholder: TEXT.label
    });
    const sendButton = createElement('button', { type: 'submit', cls: 'btn' }, TEXT.send);
    form.appendChild(label);
    form.appendChild(input);
    form.appendChild(sendButton);
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      ask(input.value);
    });
    panel.appendChild(form);

    panel.appendChild(createElement('p', { cls: 'assistant-disclaimer small' }, TEXT.disclaimer));

    panel.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        event.stopPropagation();
        close();
      }
    });

    document.body.appendChild(panel);
  }

  // Loads the site facts the first time the assistant opens
  function loadData() {
    if (DOCS.length) {
      return;
    }
    statusText.textContent = TEXT.loading;
    Api.getAssistantData()
      .then(function (data) {
        buildDocs(data);
        statusText.textContent = '';
      })
      .catch(function () {
        statusText.textContent = '';
        addMessage('bot', TEXT.loadError);
      });
  }

  function open(openButton) {
    button = openButton;
    if (!panel) {
      buildPanel();
    }
    loadData();
    panel.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    document.body.classList.add('assistant-open');
    input.focus();
  }

  function close() {
    panel.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('assistant-open');
    button.focus();
  }

  function toggle(toggleButton) {
    if (panel && !panel.hidden) {
      close();
    } else {
      open(toggleButton);
    }
  }

  window.BerounskoAssistant = {
    open: open,
    close: close,
    toggle: toggle,
    ask: ask,
    retrieve: retrieve
  };
})();
