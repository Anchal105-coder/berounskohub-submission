// Quick LCP and CLS check with mobile throttling.
// Official numbers come from Lighthouse.
// 1. Start the server:  python server/serve.py
// 2. Run:  node evidence/tools/lcp-check.js evidence/tests/lcp-check.txt
const fs = require('fs');
const { launch, sleep } = require('./cdp');

const BASE = 'http://127.0.0.1:' + (process.env.PORT || 8000) + '/';
const PAGES = (process.argv[3] || 'index,pages/index-cs,pages/products,pages/producer,pages/producers/producer-farma,pages/producers/producer-cellar,pages/producers/producer-bakery,pages/producers/producer-ceramics,' +
  'pages/producers/producer-vineyard,pages/producers/producer-statek,pages/producers/producer-keramika,pages/producers/producer-hostim,pages/events,pages/contact-about,pages/register,pages/plan,pages/privacy,404').split(',');

const WATCH = `
  window.__lcp = { time: 0, element: '' };
  window.__cls = 0;
  new PerformanceObserver(function (list) {
    list.getEntries().forEach(function (entry) {
      const el = entry.element;
      window.__lcp = {
        time: entry.startTime,
        element: el ? el.tagName.toLowerCase() + (el.className ? '.' + String(el.className).split(' ').join('.') : '') + (el.currentSrc ? ' ' + el.currentSrc.split('/').pop() : '') : ''
      };
    });
  }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver(function (list) {
    list.getEntries().forEach(function (entry) {
      if (!entry.hadRecentInput) window.__cls += entry.value;
    });
  }).observe({ type: 'layout-shift', buffered: true });
`;

(async function () {
  const browser = await launch(9341);
  await browser.send('Network.enable');
  await browser.send('Network.setCacheDisabled', { cacheDisabled: true });
  await browser.send('Network.emulateNetworkConditions', {
    offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8
  });
  await browser.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await browser.send('Emulation.setDeviceMetricsOverride', { width: 412, height: 823, deviceScaleFactor: 1.75, mobile: true });
  await browser.send('Page.addScriptToEvaluateOnNewDocument', { source: WATCH });
  await browser.send('Network.setBlockedURLs', { urls: ['*adblock*'] });

  const lines = ['LCP check, ' + new Date().toISOString().slice(0, 10) + ': 412x823 px, DPR 1.75, 150 ms latency, 1.6 Mbit/s, CPU 4x slower, no cache', ''];
  for (const page of PAGES) {
    await browser.goto('about:blank');
    await browser.goto(BASE + page + '.html');
    await sleep(2500);
    const result = await browser.evaluate('({ lcp: Math.round(window.__lcp.time), element: window.__lcp.element, cls: window.__cls.toFixed(3) })');
    const line = (page + '.html').padEnd(40) + ' LCP ' + String(result.lcp).padStart(5) + ' ms   CLS ' + result.cls + '   ' + result.element;
    lines.push(line);
    console.log(line);
  }
  await browser.close();
  fs.writeFileSync(process.argv[2] || 'lcp-check.txt', lines.join('\n') + '\n');
})().catch(function (error) {
  console.error(error);
  process.exit(1);
});
