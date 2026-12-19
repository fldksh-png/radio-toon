const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('file://' + process.argv[2]); await p.waitForTimeout(1500);
  await p.screenshot({ path: process.argv[3] });
  if (process.argv[4]) { for (const sel of process.argv[4].split('|')) { try { await p.click(sel, { timeout: 3000 }); } catch (e) { errs.push('click fail ' + sel); } await p.waitForTimeout(1200); } await p.screenshot({ path: process.argv[3].replace('.png', '-2.png') }); }
  console.log(JSON.stringify(errs.slice(0, 10))); await b.close();
})();
