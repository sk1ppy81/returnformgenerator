// Controleert of elk level nog oplosbaar is met de referentie-oplossing.
// Gebruik: start eerst een server in kettinglab/ (python3 -m http.server 8765), dan: node tools/verify.js
const {chromium} = require('playwright');
const URL = process.env.KL_URL || 'http://localhost:8765/index.html?headless';
const SOLUTIONS = require('./solutions.json');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL); await p.waitForTimeout(300);
  let ok = true;
  for (let i = 0; i < SOLUTIONS.length; i++) {
    const r = await p.evaluate(([i, s]) => window.__kl.test(i, s), [i, SOLUTIONS[i]]);
    const lvl = await p.evaluate(i => window.__kl.LEVELS[i], i);
    const pass = r.kind === 'win' && r.cost <= lvl.par;
    if (!pass) ok = false;
    console.log(`${pass ? 'OK  ' : 'FOUT'} level ${i + 1} ${lvl.name}: ${r.kind}${r.msg ? ' (' + r.msg + ')' : ''}, kosten ${r.cost}, par ${lvl.par}`);
  }
  if (errs.length) { ok = false; console.log('Scriptfouten:', errs); }
  await b.close(); process.exit(ok ? 0 : 1);
})();
