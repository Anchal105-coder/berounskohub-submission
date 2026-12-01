// Functional test in Chrome or Edge.
// 1. Start the server:  python server/serve.py
// 2. Run:  node evidence/tools/functional-test.js evidence/tests/functional-test.txt
const fs = require('fs');
const { launch, sleep } = require('./cdp');

const BASE = 'http://127.0.0.1:' + (process.env.PORT || 8000) + '/';
const PAGES = ['index.html', 'pages/index-cs.html', 'pages/products.html', 'pages/producer.html', 'pages/producers/producer-farma.html', 'pages/producers/producer-cellar.html',
  'pages/producers/producer-bakery.html', 'pages/producers/producer-ceramics.html', 'pages/producers/producer-vineyard.html', 'pages/producers/producer-statek.html', 'pages/producers/producer-keramika.html',
  'pages/producers/producer-hostim.html', 'pages/events.html', 'pages/contact-about.html', 'pages/register.html', 'pages/plan.html', 'pages/privacy.html', '404.html'];

// Ignore errors from extensions and ad blockers
function siteErrors(errors) {
  return errors.filter(function (text) {
    return text.indexOf('adblock') < 0 && text.indexOf('chrome-extension://') < 0;
  });
}

(async function () {
  const browser = await launch(9340);
  const version = await browser.send('Browser.getVersion');
  // Edge names itself "Edg/..." in its user agent
  const edge = version.userAgent.match(/Edg\/([0-9.]+)/);
  const name = edge ? 'Microsoft Edge ' + edge[1] : version.product.replace('HeadlessChrome/', 'Chrome ').replace('Chrome/', 'Chrome ');
  const lines = ['Functional test, ' + new Date().toISOString().slice(0, 10) + ', headless ' + name + ', ' + BASE, ''];
  const log = function (text) {
    lines.push(text);
    console.log(text);
  };
  const run = function (code) {
    return browser.evaluate(code);
  };

  // AI off here; ai-test.js tests it
  await browser.send('Page.addScriptToEvaluateOnNewDocument', {
    source: "const originalFetch = window.fetch; window.fetch = (address, options) => address === '/api/gemini' ?" +
      " Promise.resolve(new Response('{\"available\":false}', { headers: { 'content-type': 'application/json' } }))" +
      " : originalFetch(address, options);"
  });

  log('1. Console errors and horizontal scrolling (320px and 1280px)');
  for (const width of [320, 1280]) {
    await browser.setWidth(width);
    for (const page of PAGES) {
      browser.errors.length = 0;
      await browser.goto(BASE + page);
      await sleep(400);
      const errors = siteErrors(browser.errors);
      const overflow = await run('document.documentElement.scrollWidth - document.documentElement.clientWidth');
      log('   ' + width + 'px ' + page + ': console errors ' + errors.length + ', horizontal overflow ' + overflow + 'px' +
        (errors.length ? ': ' + errors.join(' | ') : ''));
    }
  }

  log('');
  log('2. Product list from data/products.json');
  await browser.setWidth(1280);
  await browser.goto(BASE + 'pages/products.html');
  await sleep(500);
  log('   cards: ' + await run("document.querySelectorAll('[data-products] > li').length") +
    ', count: "' + await run("document.querySelector('[data-count]').textContent") + '"');
  await browser.goto(BASE + 'pages/products.html?cat=wine&q=red');
  await sleep(500);
  log('   ?cat=wine&q=red: "' + await run("document.querySelector('[data-count]').textContent") + '"');
  await browser.goto(BASE + 'pages/products.html?q=zzzz');
  await sleep(500);
  log('   empty state for ?q=zzzz visible: ' + await run("!document.querySelector('[data-empty]').hidden"));

  log('');
  log('3. Error states (JSON blocked in the browser)');
  await browser.send('Network.enable');
  await browser.send('Network.setCacheDisabled', { cacheDisabled: true });
  await browser.send('Network.setBlockedURLs', { urls: ['*products.json*'] });
  await browser.goto(BASE + 'pages/products.html');
  await sleep(500);
  log('   products: error box visible ' + await run("!document.querySelector('[data-error]').hidden") +
    ', count: "' + await run("document.querySelector('[data-count]').textContent") + '"');
  await browser.send('Network.setBlockedURLs', { urls: ['*events.json*'] });
  await browser.goto(BASE + 'pages/events.html');
  await sleep(500);
  log('   calendar: "' + await run("document.querySelector('[data-cal-body]').textContent.trim()") + '"');
  await browser.send('Network.setBlockedURLs', { urls: [] });

  log('');
  log('4. Calendar from data/events.json');
  await browser.goto(BASE + 'pages/events.html');
  await sleep(500);
  log('   days with events this month: ' + await run("document.querySelectorAll('.cal-day.has-event').length") +
    ', selected day: "' + await run("document.querySelector('[data-day-info] h3').textContent") + '"');

  log('');
  log('5. Contact form (validation, JSON to the mock endpoint, success and error)');
  await browser.goto(BASE + 'pages/contact-about.html');
  await sleep(300);
  log('   empty submit, error messages shown: ' +
    await run("document.querySelector('#c-name').form.requestSubmit(), [...document.querySelectorAll('#contact .err')].filter(e => !e.hidden).length"));
  const fill = function (email) {
    return "(() => { document.querySelector('#c-name').value = 'Test'; document.querySelector('#c-email').value = '" + email +
      "'; document.querySelector('#c-message').value = 'Hello'; document.querySelector('#c-name').form.requestSubmit();" +
      " return document.querySelector('#contact [type=submit]').textContent; })()";
  };
  log('   valid submit, button while sending: "' + await run(fill('test@example.cz')) + '"');
  await sleep(900);
  log('   dialog open: ' + await run("document.querySelector('#thanks-dialog').open") +
    ', title: "' + await run("document.querySelector('#thanks-title').textContent") + '"');
  await run("document.querySelector('#thanks-dialog [data-close]').click()");
  await run(fill('test@fail.test'));
  await sleep(900);
  log('   server error, title: "' + await run("document.querySelector('#thanks-title').textContent") +
    '", text: "' + await run("document.querySelector('#thanks-text').textContent") + '"');

  await browser.goto(BASE + 'pages/register.html');
  await sleep(300);
  log('   registration page, empty submit, error messages shown: ' +
    await run("document.querySelector('#r-business').form.requestSubmit(), [...document.querySelectorAll('#register .err')].filter(e => !e.hidden).length"));
  await run("(() => { const set = (id, v) => { document.querySelector(id).value = v; }; set('#r-business', 'Test farm'); set('#r-village', 'Srbsko');" +
    " set('#r-email', 'test@example.cz'); document.querySelector('#r-privacy').checked = true; document.querySelector('#r-business').form.requestSubmit(); })()");
  await sleep(900);
  log('   registration page, valid submit, dialog title: "' + await run("document.querySelector('#thanks-title').textContent") + '"');

  log('');
  log('6. Chat assistant (data from data/assistant.json, AI off)');
  await browser.goto(BASE + 'index.html');
  await sleep(300);
  await run("document.querySelector('.assistant-btn').click()");
  await sleep(800);
  await run("window.BerounskoAssistant.ask('where can I buy goat cheese')");
  await sleep(1500);
  log('   answer: "' + await run("[...document.querySelectorAll('.msg-bot > p:not(.msg-note)')].pop().textContent.slice(0, 100)") + '…"');
  log('   links: ' + await run("[...document.querySelectorAll('.msg-bot')].pop().querySelectorAll('.msg-links a').length"));

  log('');
  log('7. Plan my day (data from data/plan.json, AI off)');
  await browser.goto(BASE + 'pages/plan.html');
  await sleep(500);
  await run("document.querySelector('#plan-form').requestSubmit()");
  await sleep(1500);
  log('   status: "' + await run("document.querySelector('[data-status]').textContent") +
    '", stops: ' + await run("document.querySelectorAll('.timeline li').length"));


  const text = function (selector) {
    return "(document.querySelector('" + selector + "') || {}).textContent";
  };
  const count = function (selector) {
    return run("document.querySelectorAll('" + selector + "').length");
  };
  // Record the JSON sent by forms
  const spy = "(() => { const api = window.BerounskoApi, send = api.send; window.__sent = [];" +
    " api.send = function (name, data) { window.__sent.push([name, data]); return send(name, data); }; })()";

  log('');
  log('8. Lists loaded from JSON: producers, events and home pages');
  await browser.goto(BASE + 'pages/producer.html');
  await sleep(600);
  log('   producers: cards ' + await count('[data-list] > li') + ', count "' + await run(text('[data-count]')) + '"');
  await browser.goto(BASE + 'pages/events.html#vinobrani');
  await sleep(700);
  log('   events: ongoing ' + await count('#panel-ongoing .event') + ', past ' + await count('#panel-past .event') +
    ', future ' + await count('#panel-future .event'));
  log('   events.html#vinobrani selects tab: ' + await run("document.querySelector('[role=tab][aria-selected=true]').id"));
  for (const home of ['index.html', 'pages/index-cs.html']) {
    await browser.goto(BASE + home);
    await sleep(600);
    log('   ' + home + ': this week ' + await count('[data-render=week] > li') + ', products ' +
      await count('[data-render=featured-products] > li') + ', events ' + await count('[data-render=featured-events] > li') +
      ', first product "' + await run(text('[data-render=featured-products] .card-title')) + '"');
  }

  await browser.goto(BASE + 'pages/producer.html');
  await sleep(600);
  log('   producers map pins ' + await count('[data-pins] .pin') + ', next market "' +
    await run(text('.next-market a')) + '"');

  log('');
  log('8b. Producer profiles built from data/producers.json');
  for (const page of PAGES.filter((p) => p.indexOf('/producers/') > -1)) {
    await browser.goto(BASE + page);
    await sleep(600);
    log('   ' + page.split('/').pop() + ': h1 "' + await run(text('h1')) + '", tags ' + await count('.banner-text .tag') +
      ', products ' + await count('.mini-list > li') + ', opening hours days ' + await count('.week-days li') +
      ', today marked ' + await count('.week-days li.is-today') + ', facts ' + await count('.facts > div') +
      ', directions "' + await run("decodeURIComponent(document.querySelector('.visit a.btn').href)") + '"');
  }

  log('');
  log('9. Loading failures on these lists');
  await browser.send('Network.setBlockedURLs', { urls: ['*producers.json*', '*events.json*'] });
  for (const page of ['pages/producers/producer-farma.html', 'pages/producer.html', 'pages/events.html', 'index.html']) {
    await browser.goto(BASE + page);
    await sleep(600);
    log('   ' + page + ' with data blocked: error boxes visible ' + await count('[data-state=error]:not([hidden])') +
      ', loading text visible ' + await count('[data-state=loading]:not([hidden])'));
  }
  await browser.send('Network.setBlockedURLs', { urls: [] });
  await run("document.querySelector('[data-render=featured-events]').parentNode.querySelector('[data-retry]').click()");
  await sleep(600);
  log('   "Try again" after the connection returns: events ' + await count('[data-render=featured-events] > li'));
  await browser.send('Network.setBlockedURLs', { urls: ['*producers.json*'] });
  await browser.goto(BASE + 'pages/producers/producer-farma.html');
  await sleep(600);
  log('   profile with data blocked: name still visible ' +
    await run("getComputedStyle(document.querySelector('.banner-text')).visibility === 'visible'"));
  await browser.send('Network.setBlockedURLs', { urls: [] });
  await run("document.querySelector('[data-retry]').click()");
  await sleep(600);
  log('   "Try again" on the profile: products ' + await count('.mini-list > li') + ', header lines ' +
    await count('.banner-text > [data-from-data]') + ', error box visible ' + await count('[data-state=error]:not([hidden])'));

  log('');
  log('10. Plan my day and assistant send JSON and handle errors');
  for (const wishes of ['', 'x@fail.test']) {
    await browser.goto(BASE + 'pages/plan.html');
    await sleep(500);
    await run(spy);
    await run("document.querySelector('#pl-wishes').value = '" + wishes + "'; document.querySelector('#plan-form').requestSubmit()");
    await sleep(1600);
    log('   plan, wishes "' + wishes + '": sent ' + await run('JSON.stringify(window.__sent)'));
    log('      status: "' + await run(text('[data-status]')) + '"');
  }
  await browser.goto(BASE + 'index.html');
  await sleep(500);
  await run("document.querySelector('.assistant-btn').click()");
  await sleep(900);
  await run(spy);
  const lastAnswer = "[...document.querySelectorAll('.msg-bot')].pop().textContent";
  for (const question of ['city of France', 'x@fail.test']) {
    await run("window.BerounskoAssistant.ask('" + question + "')");
    await sleep(1600);
    log('   assistant, "' + question + '": "' + (await run(lastAnswer)).slice(0, 200) + '"');
  }
  log('   assistant sent: ' + await run('JSON.stringify(window.__sent)'));

  log('');
  log('11. Visitors are not asked for an AI key');
  log('   key fields or AI settings in the assistant panel: ' +
    await count('.assistant-panel input[type=password], .assistant-panel details'));

  log('');
  log('12. Image priority');
  for (const page of PAGES) {
    await browser.goto(BASE + page);
    await sleep(500);
    log('   ' + page + ': preload with high priority ' + await count('link[rel=preload][as=image][fetchpriority=high]') +
      ', lazy images ' + await count('img[loading=lazy]') + ', lazy without low priority ' +
      await count('img[loading=lazy]:not([fetchpriority=low])') + ', broken images ' +
      await run("(async () => { const list = [...document.images]; list.forEach(i => i.loading = 'eager');" +
        " await Promise.all(list.map(i => i.decode().catch(() => 0))); return list.filter(i => !i.naturalWidth).length; })()"));
  }

  log('');
  log('13. Empty data (the browser answers every list file with no items)');
  await browser.send('Page.addScriptToEvaluateOnNewDocument', {
    source: "const realFetch = window.fetch; window.fetch = (address, options) =>" +
      " /(products|producers|events)\\.json/.test(address) ? Promise.resolve(new Response('{\"items\":[]}'," +
      " { headers: { 'content-type': 'application/json' } })) : realFetch(address, options);"
  });
  for (const page of ['pages/products.html', 'pages/producer.html', 'pages/producers/producer-farma.html',
    'pages/events.html', 'index.html']) {
    await browser.goto(BASE + page);
    await sleep(600);
    log('   ' + page + ': ' + await run("[...document.querySelectorAll('[data-empty], [data-state=empty], [data-cal-body]')]" +
      ".filter(e => !e.hidden).map(e => '\"' + e.textContent.trim() + '\"').join(', ')"));
  }

  log('');
  log('14. Without internet access (every address outside this computer is blocked)');
  await browser.send('Network.setBlockedURLs', { urls: ['https://*'] });
  for (const page of ['index.html', 'pages/events.html', 'pages/producers/producer-farma.html', 'pages/plan.html']) {
    browser.errors.length = 0;
    await browser.goto(BASE + page);
    await sleep(900);
    // the blocked weather request is expected
    const own = siteErrors(browser.errors).filter((text) => text.indexOf('open-meteo') < 0);
    log('   ' + page + ': heading shown ' + await run("Boolean(document.querySelector('h1').offsetHeight)") +
      ', fonts loaded ' + await run("document.fonts.ready.then(() => document.fonts.check('16px Figtree'))") +
      ', files loaded from outside ' + await run("performance.getEntriesByType('resource').filter(r => r.name.indexOf(location.origin) !== 0 && r.transferSize > 0).length") +
      ', other console errors ' + own.length);
  }

  await browser.close();
  fs.writeFileSync(process.argv[2] || 'functional-test.txt', lines.join('\n') + '\n');
})().catch(function (error) {
  console.error(error);
  process.exit(1);
});
