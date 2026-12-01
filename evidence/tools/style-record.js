// Usage (server running on PORT, default 8000): node style-record.js out.json [widths] [pages]
// Saves styles and sizes, to compare two versions
const fs = require('fs');
const { launch, sleep } = require('./cdp');

const BASE = 'http://127.0.0.1:' + (process.env.PORT || 8000) + '/';
const PAGES = ['index.html', 'pages/index-cs.html', 'pages/products.html', 'pages/producer.html', 'pages/producers/producer-farma.html', 'pages/producers/producer-cellar.html',
  'pages/producers/producer-bakery.html', 'pages/producers/producer-ceramics.html', 'pages/producers/producer-vineyard.html', 'pages/producers/producer-statek.html', 'pages/producers/producer-keramika.html',
  'pages/producers/producer-hostim.html', 'pages/events.html', 'pages/contact-about.html', 'pages/plan.html', 'pages/privacy.html', '404.html'];
const WIDTHS = (process.argv[3] || '320,360,380,381,390,500,767,768,800,960,961,1100,1280,1440').split(',').map(Number);
const ONLY = process.argv[4] ? process.argv[4].split(',') : null;

const COLLECT = `(() => {
  const out = [];
  const all = document.querySelectorAll('body *');
  all.forEach((el, i) => {
    const parts = [];
    for (const pseudo of [null, '::before', '::after']) {
      const cs = getComputedStyle(el, pseudo);
      if (pseudo && cs.content === 'none') continue;
      const props = [];
      for (let k = 0; k < cs.length; k++) props.push(cs[k] + ':' + cs.getPropertyValue(cs[k]));
      parts.push((pseudo || '') + '{' + props.sort().join(';') + '}');
    }
    const r = el.getBoundingClientRect();
    const box = [r.x, r.y + scrollY, r.width, r.height].map((n) => Math.round(n * 10) / 10).join(',');
    const text = parts.join('');
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let c = 0; c < text.length; c++) { const ch = text.charCodeAt(c); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    out.push({ path: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\\s+/).join('.') : '') + '@' + i, style: (h1 >>> 0).toString(36) + (h2 >>> 0).toString(36), box });
  });
  return out;
})()`;

(async () => {
  const outFile = process.argv[2];
  const b = await launch(9334);
  await b.send('Network.enable');
  await b.send('Network.setBlockedURLs', { urls: ['*open-meteo*', '*adblock*'] });
  const result = {};
  for (const width of WIDTHS) {
    await b.setWidth(width);
    for (const page of PAGES) {
      if (ONLY && ONLY.indexOf(page) < 0) continue;
      await b.goto(BASE + page);
      await sleep(250);
      await b.evaluate("document.fonts.ready.then(() => true)");
      result[page + '@' + width] = await b.evaluate(COLLECT);
      if (page === 'index.html') {
        if (width <= 960) {
          await b.evaluate("document.querySelector('.menu-btn').click()");
          await sleep(100);
          result['index.html#menu@' + width] = await b.evaluate(COLLECT);
          await b.evaluate("document.querySelector('.menu-btn').click()");
        }
        await b.evaluate("document.querySelector('.assistant-btn').click()");
        await sleep(600);
        result['index.html#assistant@' + width] = await b.evaluate(COLLECT);
      }
    }
    console.log('width', width, 'done');
  }
  await b.close();
  fs.writeFileSync(outFile, JSON.stringify(result));
})().catch((e) => { console.error(e); process.exit(1); });
