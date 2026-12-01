// Firefox test.
// 1. Start the server:  python server/serve.py
// 2. Run:  node evidence/tools/firefox-test.js evidence/tests/firefox-test.txt
// Set FIREFOX_PATH if Firefox is not in the default Windows folder.
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const FIREFOX = process.env.FIREFOX_PATH || 'C:/Program Files/Mozilla Firefox/firefox.exe';
// BASE can be a file address, to test the site without a server
const BASE = process.env.BASE || 'http://127.0.0.1:' + (process.env.PORT || 8000) + '/';
const PORT = 9355;
const PAGES = ['index.html', 'pages/index-cs.html', 'pages/products.html', 'pages/producer.html',
  'pages/producers/producer-farma.html', 'pages/producers/producer-cellar.html', 'pages/producers/producer-bakery.html',
  'pages/producers/producer-ceramics.html', 'pages/producers/producer-vineyard.html', 'pages/producers/producer-statek.html',
  'pages/producers/producer-keramika.html', 'pages/producers/producer-hostim.html', 'pages/events.html',
  'pages/contact-about.html', 'pages/register.html', 'pages/plan.html', 'pages/privacy.html', '404.html'];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function connect() {
  for (let attempt = 0; attempt < 100; attempt++) {
    const socket = new WebSocket('ws://127.0.0.1:' + PORT + '/session');
    const open = await new Promise((resolve) => {
      socket.addEventListener('open', () => resolve(true));
      socket.addEventListener('error', () => resolve(false));
    });
    if (open) return socket;
    await sleep(200);
  }
  throw new Error('Firefox did not open its test port');
}

(async function () {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'ff-'));
  const firefox = spawn(FIREFOX, ['--headless', '--no-remote', '--profile', profile,
    '--remote-debugging-port=' + PORT, 'about:blank'], { stdio: 'ignore' });
  const socket = await connect();
  const pending = {};
  const errors = [];
  let id = 0;

  socket.addEventListener('message', (message) => {
    const data = JSON.parse(message.data);
    if (data.id && pending[data.id]) {
      const request = pending[data.id];
      delete pending[data.id];
      data.type === 'error' ? request.reject(new Error(data.message)) : request.resolve(data.result);
    } else if (data.method === 'log.entryAdded' && data.params.level === 'error') {
      errors.push(data.params.text);
    }
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    pending[++id] = { resolve, reject };
    socket.send(JSON.stringify({ id, method, params }));
  });

  const session = await send('session.new', { capabilities: {} });
  await send('session.subscribe', { events: ['log.entryAdded'] });
  const context = (await send('browsingContext.getTree')).contexts[0].context;
  const setWidth = (width) => send('browsingContext.setViewport', { context, viewport: { width, height: 900 } });
  const go = async (page) => {
    await send('browsingContext.navigate', { context, url: BASE + page, wait: 'complete' });
    await sleep(700);
  };
  // Runs code in the page and returns the result as text
  const run = async (code) => {
    const answer = await send('script.evaluate', {
      expression: 'String(' + code + ')', target: { context }, awaitPromise: true
    });
    if (answer.type === 'exception') throw new Error(answer.exceptionDetails.text);
    return answer.result.value;
  };
  const count = (selector) => run("document.querySelectorAll('" + selector + "').length");

  const lines = ['Firefox test, ' + new Date().toISOString().slice(0, 10) + ', headless Firefox ' +
    session.capabilities.browserVersion, ''];
  const log = (text) => { lines.push(text); console.log(text); };

  log('1. Console errors and horizontal scrolling (320px and 1280px)');
  for (const width of [320, 1280]) {
    await setWidth(width);
    for (const page of PAGES) {
      errors.length = 0;
      await go(page);
      const overflow = await run('document.documentElement.scrollWidth - document.documentElement.clientWidth');
      log('   ' + width + 'px ' + page + ': console errors ' + errors.length + ', horizontal overflow ' + overflow + 'px' +
        (errors.length ? ': ' + errors.join(' | ') : ''));
    }
  }

  log('');
  await go('index.html');
  log('   web fonts loaded on the home page: ' + await run("[...document.fonts].filter(f => f.status === 'loaded').length"));
  log('');
  log('2. Main flows');
  await go('index.html');
  log('   home: featured products ' + await count('[data-render=featured-products] > li') +
    ', featured events ' + await count('[data-render=featured-events] > li'));
  await setWidth(800);
  await go('index.html');
  log('   menu at 800px opens: ' + await run("(document.querySelector('.menu-btn').click(), document.querySelector('.menu-btn').getAttribute('aria-expanded'))"));
  await setWidth(1280);
  await go('pages/products.html?cat=wine&q=red');
  log('   products ?cat=wine&q=red: ' + await run("document.querySelector('[data-count]').textContent"));
  await go('pages/producer.html');
  log('   producers: ' + await run("document.querySelector('[data-count]').textContent"));
  await go('pages/producers/producer-farma.html');
  log('   profile: products ' + await count('.mini-list > li') + ', opening hours days ' + await count('.week-days li') +
    ', header visible ' + await run("getComputedStyle(document.querySelector('.banner-text')).visibility"));
  await go('pages/events.html#vinobrani');
  log('   events deep link selects: ' + await run("document.querySelector('[role=tab][aria-selected=true]').id") +
    ', calendar days with events: ' + await count('.cal-day.has-event'));
  await go('pages/contact-about.html');
  await run("(document.querySelector('#c-name').value = 'Test', document.querySelector('#c-email').value = 'test@example.cz'," +
    " document.querySelector('#c-message').value = 'Hello', document.querySelector('#c-name').form.requestSubmit())");
  await sleep(1000);
  log('   contact form dialog: ' + await run("document.querySelector('#thanks-dialog').open + ', ' + document.querySelector('#thanks-title').textContent"));
  await go('pages/plan.html');
  await run("document.querySelector('#plan-form').requestSubmit()");
  await sleep(1600);
  log('   plan: ' + await run("document.querySelector('[data-status]').textContent") + ' stops ' + await count('.timeline li'));
  await go('index.html');
  await run("document.querySelector('.assistant-btn').click()");
  await sleep(900);
  await run("window.BerounskoAssistant.ask('where can I buy goat cheese')");
  await sleep(1600);
  log('   assistant answer links: ' + await run("[...document.querySelectorAll('.msg-bot')].pop().querySelectorAll('.msg-links a').length"));

  await send('browser.close').catch(() => {});
  firefox.kill();
  fs.writeFileSync(process.argv[2] || 'firefox-test.txt', lines.join('\n') + '\n');
  process.exit(0);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
