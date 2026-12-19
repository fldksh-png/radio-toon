const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const [name, w, h, y] of [['thumb', 640, 360, 350], ['og', 1200, 630, 330], ['kakao', 800, 400, 350]]) {
    const scale = name === 'thumb' ? 2 : 1;
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
    await p.goto(`file://${__dirname}/thumb.html?w=${w}&h=${h}&y=${y}`); await p.waitForTimeout(2500);
    await p.screenshot({ path: `${__dirname}/../docs/img/${name}.png` }); await p.close();
  }
  await b.close(); console.log('ok');
})();
