// The site opened by double-click (file://), without any server, in headless Chrome or Edge.
// Run:  node evidence/tools/file-test.js evidence/tests/file-test.txt
const fs = require('fs');
const path = require('path');
const { pathToFileURL, fileURLToPath } = require('url');
const { launch, sleep } = require('./cdp');

const SITE = path.join(__dirname, '..', '..', 'src');
const BASE = pathToFileURL(SITE).href + '/';
const PAGES = fs.readdirSync(SITE, { recursive: true }).map((f) => f.split(path.sep).join('/'))
  .filter((f) => f.endsWith('.html')).sort();

(async function () {
  const browser = await launch(9370);
  await browser.send('Network.enable');
  await browser.send('Network.setBlockedURLs', { urls: ['*adblock*'] });
  const version = await browser.send('Browser.getVersion');
  const lines = ['File test (no server), ' + new Date().toISOString().slice(0, 10) + ', headless ' + version.product, ''];
  let failures = 0;
  const check = function (label, passed, detail) {
    failures += passed ? 0 : 1;
    const text = (passed ? 'PASS  ' : 'FAIL  ') + label + (detail === undefined ? '' : '  [' + detail + ']');
    lines.push(text);
    console.log(text);
  };
  const run = (code) => browser.evaluate(code);
  const ownErrors = () => browser.errors.filter((e) => !/adblock|chrome-extension|open-meteo/.test(e));

  for (const width of [360, 1280]) {
    await browser.setWidth(width);
    for (const page of PAGES) {
      browser.errors.length = 0;
      await browser.goto(BASE + page);
      await sleep(700);
      const state = await run("(async () => { const list = [...document.images]; list.forEach(i => i.loading = 'eager');" +
        " await Promise.all(list.map(i => i.decode().catch(() => 0)));" +
        " return { styled: getComputedStyle(document.body).fontFamily.indexOf('Figtree') > -1, font: document.fonts.check('16px Figtree')," +
        " broken: list.filter(i => !i.naturalWidth).length, errorBoxes: document.querySelectorAll('[data-state=error]:not([hidden])').length," +
        " overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth," +
        " links: [...document.querySelectorAll('a[href^=\"file:\"], a:not([href*=\":\"])')].map(a => a.href).filter(h => h.indexOf('file:') === 0) }; })()");
      const missing = state.links.filter((link) => !fs.existsSync(fileURLToPath(link.split('#')[0].split('?')[0])));
      const errors = ownErrors();
      check(width + 'px ' + page, state.styled && state.font && !state.broken && !state.errorBoxes && !state.overflow && !missing.length && !errors.length,
        'broken images ' + state.broken + ', error boxes ' + state.errorBoxes + ', missing links ' + missing.length + ', errors ' + errors.length +
        (errors.length ? ': ' + errors.join(' | ').slice(0, 200) : ''));
    }
  }

  await browser.setWidth(1280);
  const count = (selector) => run("document.querySelectorAll('" + selector + "').length");
  async function open(page) {
    await browser.goto(BASE + page);
    await sleep(800);
  }

  lines.push('', 'Features');
  await open('index.html');
  check('home: products, events and week from data', await count('[data-render=featured-products] > li') === 4 &&
    await count('[data-render=featured-events] > li') === 3 && await count('[data-render=week] > li') >= 2);
  await run("document.querySelector('form[action*=\"products.html\"] input').value = 'cheese'; document.querySelector('form[action*=\"products.html\"]').requestSubmit()");
  await sleep(1500);
  check('home search opens the filtered products', (await run('location.href')).indexOf('products.html?q=cheese') > -1 &&
    await count('[data-list] > li:not([hidden])') > 0, await run("document.querySelector('[data-count]').textContent"));
  await run("document.querySelector('[data-cat=wine]').click()");
  await sleep(300);
  check('products: category filter keeps working', ownErrors().length === 0);
  await open('pages/producer.html');
  check('producers: 8 cards and map pins', await count('[data-list] > li') === 8 && await count('[data-pins] .pin') === 8);
  await run("document.querySelector('[data-list] a.btn').click()");
  await sleep(1200);
  check('producer card opens its profile', await count('.mini-list > li') > 0 && await count('.week-days li') === 7);
  await open('pages/events.html#vinobrani');
  check('events: tabs, deep link and calendar', await run("document.querySelector('[role=tab][aria-selected=true]').id") === 'tab-past' &&
    await count('.cal-day.has-event') > 0);
  await open('pages/contact-about.html');
  await run("(() => { const set = (id, v) => { document.querySelector(id).value = v; }; set('#c-name', 'Test'); set('#c-email', 'test@example.cz'); set('#c-message', 'Hello'); document.querySelector('#c-name').form.requestSubmit(); })()");
  await sleep(900);
  check('contact form shows the thank-you dialog', await run("document.querySelector('#thanks-dialog').open"));
  await open('pages/plan.html');
  await run("document.querySelector('#plan-form').requestSubmit()");
  await sleep(1800);
  check('Plan my day makes a plan', await count('.timeline li') > 0, await run("document.querySelector('[data-status]').textContent"));
  browser.errors.length = 0;
  await open('pages/producers/producer-farma.html');
  await run("document.querySelector('.assistant-btn').click()");
  await sleep(1200);
  await run("window.BerounskoAssistant.ask('where can I buy goat cheese')");
  await sleep(1800);
  const answer = await run("[...document.querySelectorAll('.msg-bot')].pop().textContent");
  const link = await run("([...document.querySelectorAll('.msg-bot a')].pop() || {}).href || ''");
  check('assistant answers from the site data', answer.indexOf('From Berounsko Hub listings') > -1);
  check('assistant link points to an existing file', Boolean(link) && fs.existsSync(fileURLToPath(link.split('#')[0])));
  const copies = await run("JSON.stringify(window.BEROUNSKO_DATA)");
  const same = fs.readdirSync(path.join(SITE, 'data')).filter((f) => f.endsWith('.json')).every((f) =>
    JSON.stringify(JSON.parse(copies)[f.replace('.json', '')]) === JSON.stringify(JSON.parse(fs.readFileSync(path.join(SITE, 'data', f), 'utf8'))));
  check('data copy (offline.js) matches the JSON files', same);
  check('no console errors during the features', ownErrors().length === 0, ownErrors().join(' | ').slice(0, 200));

  lines.push('', 'Failed checks: ' + failures);
  console.log(lines[lines.length - 1]);
  await browser.close();
  fs.writeFileSync(process.argv[2] || 'file-test.txt', lines.join('\n') + '\n');
  process.exit(failures ? 1 : 0);
})().catch(function (error) {
  console.error(error);
  process.exit(1);
});
