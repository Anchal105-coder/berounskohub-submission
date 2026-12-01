// Usage: node style-compare.js before.json after.json   (files made by style-record.js)
const fs = require('fs');
const a = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const b = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));

function props(style) {
  const map = {};
  style.split('}').forEach((block) => {
    const [pseudo, body] = block.split('{');
    if (!body) return;
    body.split(';').forEach((p) => {
      const i = p.indexOf(':');
      map[pseudo + ' ' + p.slice(0, i)] = p.slice(i + 1);
    });
  });
  return map;
}

let states = 0, elements = 0, diffStates = 0;
const report = [];
for (const key of Object.keys(a)) {
  states++;
  const A = a[key], B = b[key];
  if (!B || A.length !== B.length) { report.push(key + ': element count ' + A.length + ' vs ' + (B ? B.length : 'missing')); diffStates++; continue; }
  let bad = 0;
  A.forEach((ea, i) => {
    elements++;
    const eb = B[i];
    if (ea.style === eb.style && ea.box === eb.box) return;
    bad++;
    if (bad <= 3) {
      const pa = props(ea.style), pb = props(eb.style);
      const changed = Object.keys(pa).filter((k) => pa[k] !== pb[k]).slice(0, 6).map((k) => k + ': ' + pa[k] + ' to ' + pb[k]);
      report.push(key + '  ' + ea.path + '  box ' + ea.box + ' to ' + eb.box + '  ' + changed.join(' | '));
    }
  });
  if (bad) { diffStates++; report.push(key + ': ' + bad + ' elements differ'); }
}
console.log(report.slice(0, 120).join('\n'));
console.log('states compared', states, 'elements compared', elements, 'states with differences', diffStates);
