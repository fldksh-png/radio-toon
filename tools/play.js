const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../docs/index.html#watch/1')); await p.waitForTimeout(1000);
  const start = p.locator('#story [data-dc-click]', { hasText: '시작' });
  console.log('start buttons', await start.count());
  await start.first().click({ force: true }); await p.waitForTimeout(1500);
  for (let i = 0; i < 6; i++) { await p.locator('#story [data-dc-click]', { hasText: '다음' }).last().click({ force: true }); await p.waitForTimeout(700); }
  const cut = await p.locator('#story').innerText(); console.log(cut.slice(0, 60).replace(/\n/g, ' | '));
  await p.screenshot({ path: '/tmp/claude-0/s/play.png' });
  console.log(JSON.stringify(errs)); await b.close();
})();
