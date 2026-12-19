// .dc.html 파일들 → js/components.js
const fs = require('fs'), path = require('path');
const [, , outFile, ...files] = process.argv;
let js = '/* 자동 생성: tools/compile.js */\n';
for (const f of files) {
  const s = fs.readFileSync(f, 'utf8'), name = path.basename(f).replace('.dc.html', '');
  const x = s.match(/<x-dc>([\s\S]*?)<\/x-dc>/)[1];
  const helm = (x.match(/<helmet>([\s\S]*?)<\/helmet>/) || [, ''])[1];
  const tpl = x.replace(/<helmet>[\s\S]*?<\/helmet>/, '').trim();
  const sm = s.match(/<script type="text\/x-dc"[^>]*data-props='([^']*)'[^>]*>([\s\S]*?)<\/script>/);
  const pj = JSON.parse(sm[1]), defaults = {};
  for (const k in pj) if (k[0] !== '$') defaults[k] = pj[k].default;
  js += `DC.define(${JSON.stringify(name)}, {tpl: ${JSON.stringify(tpl)}, head: ${JSON.stringify(helm.trim())}, defaults: ${JSON.stringify(defaults)}, logic: function (DCLogic) {\n${sm[2]}\nreturn Component; }});\n`;
}
fs.writeFileSync(outFile, js);
console.log('wrote', outFile, js.length);
