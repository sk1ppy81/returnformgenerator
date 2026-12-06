// Volgt de baan van het monster. Gebruik: node tools/trace.js <levelIndex> '<onderdelen-json>' [elkeNFrames]
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto((process.env.KL_URL||'http://localhost:8765/index.html?headless'));await p.waitForTimeout(300);
const r=await p.evaluate(a=>window.__kl.trace(a[0],a[1],+a[2]||10),[+process.argv[2],JSON.parse(process.argv[3]),process.argv[4]]);
console.log(JSON.stringify(r.r), r.pts.map(x=>x.join(',')).join(' '));await b.close();})();
