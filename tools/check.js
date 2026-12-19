const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const url = 'file://' + path.resolve(__dirname, '../docs/index.html');
  for (const [name, w, h] of [['m', 390, 844], ['pc', 1100, 760], ['fold', 720, 840]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    p.on('pageerror', e => errs.push(name + ': ' + e.message));
    await p.goto(url); await p.waitForTimeout(1200);
    await p.screenshot({ path: `/tmp/claude-0/s/chk-${name}.png` });
    if (name !== 'fold') {
      await p.goto(url + '#watch/1'); await p.waitForTimeout(1500);
      await p.screenshot({ path: `/tmp/claude-0/s/chk-${name}-w.png` });
    }
    await p.close();
  }
  console.log(JSON.stringify(errs)); await b.close();
})();
