// node grid.js lvl '<base parts json>' type x0,x1,dx y0,y1,dy a1|a2|...
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto((process.env.KL_URL||'http://localhost:8765/index.html?headless'));await p.waitForTimeout(300);
const [lvl,base,type,xs,ys,as]=process.argv.slice(2);
const r=await p.evaluate(([lvl,base,type,xs,ys,as])=>{const [x0,x1,dx]=xs.split(',').map(Number),[y0,y1,dy]=ys.split(',').map(Number),A=as.split('|').map(Number);const wins=[];
 for(let x=x0;x<=x1;x+=dx)for(let y=y0;y<=y1;y+=dy)for(const a of A){const parts=[...base,{type,x,y,a}];if(window.__kl.test(lvl,parts).kind==='win')wins.push([x,y,a].join(','));}
 return wins;},[+lvl,JSON.parse(base),type,xs,ys,as]);
console.log(r.length, r.slice(0,40).join(' '));await b.close();})();
