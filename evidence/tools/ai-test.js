// AI test through our server.
// A stand-in replaces Google, so no key is needed.
// Run:  node evidence/tools/ai-test.js evidence/tests/ai-test.txt
// Starts its own server. Set PYTHON if needed.
const fs = require('fs');
const http = require('http');
const path = require('path');
const { spawn } = require('child_process');
const { launch, sleep } = require('./cdp');

const FAKE_KEY = 'stand-in-for-a-gemini-key-0000000000';
const GOOGLE_PORT = 8031;
const PYTHON = process.env.PYTHON || 'python';

// ---------- The stand-in for Google ----------

let mode = 'ok';
let calls = [];

function standInAnswer(system, user) {
  if (system.indexOf('Intent agent') > -1) return { interests: ['dairy'], avoid: [], pace: 'relaxed', notes: '' };
  if (system.indexOf('Planner agent') > -1) {
    const first = JSON.parse(user.split('\n\n')[0]).candidates[0];
    return { title: 'Stand-in plan', tips: [], stops: [{ id: first.id, start: first.open, end: first.close,
      activity: 'Visit', reason: 'Test', travel: 'Walk' }] };
  }
  if (system.indexOf('Writer agent') > -1) return { intro: 'Stand-in introduction.', tip: 'Stand-in tip.' };
  return { answer: 'Stand-in AI answer.', used: [1] };
}

const google = http.createServer(function (request, response) {
  let raw = '';
  request.on('data', (part) => { raw += part; });
  request.on('end', function () {
    const model = request.url.replace(/^\//, '').split(':')[0];
    const body = JSON.parse(raw);
    calls.push({ model: model, key: request.headers['x-goog-api-key'] });
    const send = function (status, data) {
      response.writeHead(status, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify(data));
    };
    if (mode === 'quota') return send(429, { error: { message: 'Quota exceeded' } });
    if (mode === 'bad-key') return send(400, { error: { message: 'API key not valid. Please pass a valid API key.' } });
    if (mode === 'first-model-missing' && calls.length === 1) return send(404, { error: { message: 'Model not found' } });
    const answer = standInAnswer(body.systemInstruction.parts[0].text, body.contents[0].parts[0].text);
    send(200, { candidates: [{ content: { parts: [{ text: 'thinking', thought: true }, { text: JSON.stringify(answer) }] } }] });
  });
});

// ---------- Our server ----------

async function startSite(port, key) {
  const child = spawn(PYTHON, [path.join(__dirname, '..', '..', 'server', 'serve.py'), String(port)], {
    env: Object.assign({}, process.env, { GEMINI_API_KEY: key, GEMINI_API_URL: 'http://127.0.0.1:' + GOOGLE_PORT + '/' })
  });
  const site = { child: child, output: '', base: 'http://127.0.0.1:' + port + '/' };
  child.stdout.on('data', (part) => { site.output += part; });
  child.stderr.on('data', (part) => { site.output += part; });
  for (let attempt = 0; attempt < 50; attempt++) {
    if (await fetch(site.base + 'api/gemini').then((r) => r.ok, () => false)) return site;
    await sleep(200);
  }
  throw new Error('The server did not start: ' + site.output);
}

// Raw request, to set Host and Origin
function post(port, headers, body, address) {
  return new Promise(function (resolve, reject) {
    const request = http.request({ host: '127.0.0.1', port: port, method: 'POST', path: address || '/api/gemini',
      headers: Object.assign({ 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) }, headers) },
    function (response) {
      let text = '';
      response.on('data', (part) => { text += part; });
      response.on('end', () => resolve({ status: response.statusCode, text: text }));
    });
    request.on('error', reject);
    request.end(body);
  });
}

(async function () {
  const lines = ['AI test, ' + new Date().toISOString().slice(0, 10) + ', headless Chrome. Google is replaced by a local stand-in.', ''];
  let failures = 0;
  const check = function (label, passed, detail) {
    failures += passed ? 0 : 1;
    const text = (passed ? 'PASS  ' : 'FAIL  ') + label + (detail === undefined ? '' : '  [' + detail + ']');
    lines.push(text);
    console.log(text);
  };

  await new Promise((resolve) => google.listen(GOOGLE_PORT, '127.0.0.1', resolve));
  const withKey = await startSite(8032, FAKE_KEY);
  const withoutKey = await startSite(8033, '');
  const browser = await launch(9345);
  const run = (code) => browser.evaluate(code);

  const requests = [];
  browser.send('Network.enable');
  await browser.send('Network.setCacheDisabled', { cacheDisabled: true });

  const lastMessage = "[...document.querySelectorAll('.msg-bot')].pop().textContent";
  async function openAssistant(site) {
    await browser.goto(site.base + 'index.html');
    await sleep(400);
    await run("document.querySelector('.assistant-btn').click()");
    await sleep(900);
  }
  async function ask(question) {
    await run("window.BerounskoAssistant.ask('" + question + "')");
    await sleep(1800);
    return run(lastMessage);
  }
  async function plan(site) {
    await browser.goto(site.base + 'pages/plan.html');
    await sleep(500);
    await run("document.querySelector('#plan-form').requestSubmit()");
    await sleep(2500);
    return run("document.querySelector('[data-status]').textContent");
  }
  // Record what the page sends
  const spy = "(() => { const real = window.fetch; window.__calls = []; window.fetch = (address, options) => {" +
    " window.__calls.push(JSON.stringify([address, options && options.headers, options && options.body]));" +
    " return real(address, options); }; })()";

  lines.push('Server with a key');
  check('server says AI is available', (await (await fetch(withKey.base + 'api/gemini')).text()) === '{"available": true}');
  check('terminal says AI is on', withKey.output.indexOf('AI: on') > -1);

  await openAssistant(withKey);
  check('assistant panel has no key field or AI settings',
    await run("!document.querySelector('.assistant-panel input[type=password], .assistant-panel details')"));
  await run(spy);
  calls = [];
  let message = await ask('where can I buy goat cheese');
  check('assistant answers with AI at once', message.indexOf('Stand-in AI answer.') > -1 &&
    message.indexOf('Answered with AI') > -1, message.slice(0, 120));
  check('server sends its key to Google', calls.length === 1 && calls[0].key === FAKE_KEY);
  requests.push(...await run('window.__calls'));

  await browser.goto(withKey.base + 'pages/plan.html');
  await sleep(500);
  await run(spy);
  calls = [];
  await run("document.querySelector('#plan-form').requestSubmit()");
  await sleep(2500);
  const status = await run("document.querySelector('[data-status]').textContent");
  const shown = await run("document.body.textContent.indexOf('Stand-in introduction.') > -1");
  check('Plan my day uses the AI agents', status.indexOf('ready') > -1 && shown && calls.length >= 3,
    calls.length + ' calls, status "' + status + '"');
  requests.push(...await run('window.__calls'));

  const sent = requests.join('\n');
  check('the page never sends or receives the key', sent.indexOf(FAKE_KEY) < 0 && sent.indexOf('goog') < 0,
    requests.length + ' requests checked');
  const files = await Promise.all(['assets/js/config.js', 'assets/js/api.js', 'api/gemini']
    .map((name) => fetch(withKey.base + name).then((r) => r.text())));
  check('no served file contains the key', files.every((text) => text.indexOf(FAKE_KEY) < 0));
  for (const address of ['.env', '../.env', '%2e%2e/.env', '..%2f.env']) {
    const response = await fetch(withKey.base + address);
    check('the .env file is not served: /' + address, response.status === 404, response.status);
  }

  lines.push('', 'When Google has a problem');
  await openAssistant(withKey);
  mode = 'first-model-missing';
  calls = [];
  message = await ask('goat cheese');
  check('missing model: the next one answers', message.indexOf('Stand-in AI answer.') > -1 && calls.length === 2,
    calls.map((c) => c.model).join(', '));
  mode = 'quota';
  calls = [];
  message = await ask('goat cheese again');
  check('quota used up: all models tried, answer from the listings', calls.length === 4 &&
    message.indexOf('The AI service is not available right now') > -1, calls.length + ' calls');
  mode = 'bad-key';
  calls = [];
  message = await ask('goat cheese once more');
  check('wrong key: answer from the listings, no technical message for the visitor', calls.length === 1 &&
    message.indexOf('The AI service is not available right now') > -1 && message.indexOf('API key') < 0);
  check('wrong key: the reason is shown in the server terminal, without the key',
    withKey.output.indexOf('API key not valid') > -1 && withKey.output.indexOf(FAKE_KEY) < 0);
  const planStatus = await plan(withKey);
  check('Plan my day falls back to the rule-based plan', planStatus.indexOf('The AI planner is not available') > -1 &&
    await run("document.querySelectorAll('.timeline li').length > 0"), planStatus);
  mode = 'ok';

  lines.push('', 'Only this website may use the key');
  const task = JSON.stringify({ system: 'a', user: 'b' });
  calls = [];
  for (const [label, headers, body, expected] of [
    ['request from another website', { Origin: 'https://example.com' }, task, 403],
    ['plain form request', { 'Content-Type': 'text/plain' }, task, 403],
    ['other host name', { Host: 'example.com:8032' }, task, 403],
    ['too large request', {}, JSON.stringify({ system: 'a', user: 'b'.repeat(70000) }), 413],
    ['not JSON', {}, 'hello', 400],
    ['missing fields', {}, '{}', 400]
  ]) {
    // a refused large body may close early
    const result = await post(8032, headers, body).catch((error) => ({ status: error.code }));
    check(label + ' is refused', result.status === expected || (expected === 413 && result.status === 'ECONNRESET'),
      result.status);
  }
  check('refused requests never reach Google', calls.length === 0, calls.length + ' calls');
  check('POST to another address is not found', (await post(8032, {}, task, '/api/other')).status === 404);
  check('same website is accepted', (await post(8032, { Origin: 'http://127.0.0.1:8032' }, task)).status === 200);

  lines.push('', 'Server without a key');
  check('server says AI is not available', (await (await fetch(withoutKey.base + 'api/gemini')).text()) === '{"available": false}');
  check('terminal says AI is off', withoutKey.output.indexOf('AI: off') > -1);
  calls = [];
  browser.errors.length = 0;
  await openAssistant(withoutKey);
  message = await ask('where can I buy goat cheese');
  check('assistant answers from the listings', message.indexOf('From Berounsko Hub listings') > -1);
  const offStatus = await plan(withoutKey);
  check('Plan my day makes a rule-based plan', offStatus.indexOf('ready') > -1, offStatus);
  const errors = browser.errors.filter((text) => text.indexOf('adblock') < 0 && text.indexOf('chrome-extension://') < 0);
  check('no console errors', errors.length === 0, errors.join(' | ') || 0);
  check('a direct request answers 503', (await post(8033, {}, task)).status === 503);
  check('nothing was sent to Google', calls.length === 0);

  lines.push('', 'Failed checks: ' + failures);
  console.log(lines[lines.length - 1]);
  await browser.close();
  withKey.child.kill();
  withoutKey.child.kill();
  google.close();
  fs.writeFileSync(process.argv[2] || 'ai-test.txt', lines.join('\n') + '\n');
  process.exit(failures ? 1 : 0);
})().catch(function (error) {
  console.error(error);
  process.exit(1);
});
