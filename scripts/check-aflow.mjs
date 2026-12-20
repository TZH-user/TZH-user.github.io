import fs from 'node:fs';
const h = fs.readFileSync('dist/projects/acoustic-cam-fpga/index.html', 'utf8');
const checks = {
  'aflow 段落区': h.includes('id="aflow"'),
  '五个面板': (h.match(/data-aflow-panel/g) || []).length === 5,
  '五张实测/MATLAB 图': ['/assets/demo/acoustic-cbf-verify120.webp', '/assets/demo/acoustic-cbf-broadband.webp', '/assets/demo/acoustic-cbf-1khz.webp', '/assets/demo/acoustic-closure-30deg.webp', '/assets/demo/acoustic-fir-response.webp'].every((p) => h.includes(p)),
  'fir-wave 演示仍在': h.includes('fir-wave'),
  'U33 标注': h.includes('U33'),
  '288bit 帧说明': h.includes('288 bit'),
  '闭环 0.00°': h.includes('0.00°'),
};
for (const [k, v] of Object.entries(checks)) console.log(v ? '✓' : '✗', k);
console.log(/7897|E:\\|D:\\/i.test(h) ? '✗ 本地化信息泄漏' : '✓ 无本地化信息泄漏');
const w = fs.readFileSync('dist/projects/wireless-2026/index.html', 'utf8');
console.log(w.includes('mod-threshold') || w.includes('ModThreshold') ? '✓ wireless 阈值演示仍在' : '✗ wireless 演示丢失');
const js = fs.readdirSync('dist/_astro').filter((f) => f.endsWith('.js'));
const alljs = js.map((f) => fs.readFileSync('dist/_astro/' + f, 'utf8')).join('');
console.log(alljs.includes('data-aflow-panel') ? '✓ 交互脚本已打包' : '✗ 交互脚本缺失');
console.log(alljs.includes('interval_') ? '✗ 脚本残留草稿代码' : '✓ 无草稿残留');
