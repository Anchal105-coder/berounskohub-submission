// axe-core accessibility test, WCAG 2.2 AA.
// 1. Outside the project:  npm install axe-core
// 2. Start the server in the project root:  python server/serve.py
// 3. Set AXE_PATH to axe.min.js, then run this file.
const fs = require('fs');
const { launch, sleep } = require('./cdp');

const BASE = 'http://127.0.0.1:' + (process.env.PORT || 8000) + '/';
const AXE = fs.readFileSync(process.env.AXE_PATH || require.resolve('axe-core/axe.min.js'), 'utf8');
const PAGES = ['index.html', 'pages/index-cs.html', 'pages/products.html', 'pages/producer.html', 'pages/producers/producer-farma.html', 'pages/producers/producer-cellar.html',
  'pages/producers/producer-bakery.html', 'pages/producers/producer-ceramics.html', 'pages/producers/producer-vineyard.html', 'pages/producers/producer-statek.html', 'pages/producers/producer-keramika.html',
  'pages/producers/producer-hostim.html', 'pages/events.html', 'pages/contact-about.html', 'pages/register.html', 'pages/plan.html', 'pages/privacy.html', '404.html'];
const WIDTHS = [390, 820, 1440];
const RUN = "axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } })" +
  ".then(r => ({ passes: r.passes.length, violations: r.violations.map(v => v.id + ' (' + v.impact + '): ' + v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(', ')) }))";

// Extra page states that only appear after an action
const STATES = [
  { name: 'index.html, menu open', page: 'index.html', width: 390, action: "document.querySelector('.menu-btn').click()" },
  { name: 'index.html, assistant open with an answer', page: 'index.html', width: 1440, action: "document.querySelector('.assistant-btn').click(); new Promise(r => setTimeout(r, 900)).then(() => { window.BerounskoAssistant.ask('where can I buy goat cheese'); })" },
  { name: 'contact-about.html, form errors shown', page: 'pages/contact-about.html', width: 390, action: "document.querySelector('#c-name').form.requestSubmit()" },
  { name: 'contact-about.html, thank-you dialog', page: 'pages/contact-about.html', width: 1440, action: "document.querySelector('#c-name').value = 'Test'; document.querySelector('#c-email').value = 'test@example.cz'; document.querySelector('#c-message').value = 'Hello'; document.querySelector('#c-name').form.requestSubmit()" },
  { name: 'plan.html, plan shown', page: 'pages/plan.html', width: 390, action: "document.querySelector('#plan-form').requestSubmit()" }
];

(async function () {
  const browser = await launch(9360);
  await browser.send('Network.enable');
  await browser.send('Network.setBlockedURLs', { urls: ['*adblock*'] });
  const lines = ['axe-core accessibility test, ' + new Date().toISOString().slice(0, 10) + ', headless Chrome', ''];
  let total = 0;

  const test = async function (name) {
    await browser.evaluate(AXE + ';0');
    const result = await browser.evaluate(RUN);
    total += result.violations.length;
    const line = name.padEnd(52) + ' violations ' + result.violations.length + ', passed rules ' + result.passes;
    lines.push(line);
    console.log(line);
    result.violations.forEach(function (violation) {
      lines.push('    ' + violation);
      console.log('    ' + violation);
    });
  };

  lines.push('axe-core version: ' + (AXE.match(/axe v([\d.]+)/) || [])[1]);
  for (const width of WIDTHS) {
    await browser.setWidth(width);
    for (const page of PAGES) {
      await browser.goto(BASE + page);
      await sleep(600);
      await test(width + 'px  ' + page);
    }
  }
  for (const state of STATES) {
    await browser.setWidth(state.width);
    await browser.goto(BASE + state.page);
    await sleep(500);
    await browser.evaluate(state.action + ';0');
    await sleep(2000);
    await test(state.width + 'px  ' + state.name);
  }

  lines.push('', 'TOTAL violations: ' + total);
  console.log('TOTAL violations: ' + total);
  await browser.close();
  fs.writeFileSync(process.argv[2] || 'axe-results.txt', lines.join('\n') + '\n');
})().catch(function (error) {
  console.error(error);
  process.exit(1);
});
