import fs from 'node:fs';
const dist = process.argv[2] || 'dist';
const h = fs.readFileSync(dist + '/projects/acoustic-cam-fpga/index.html', 'utf8');
const js = fs.readFileSync(dist + '/assets/demo/acoustic-flow_UTF-8.js', 'utf8');
const wireless = fs.readFileSync(dist + '/projects/wireless-2026/index.html', 'utf8');
const checks = {
  'aflow 段落区': h.includes('id="aflow"'),
  '五个面板': (h.match(/data-aflow-panel/g) || []).length === 5,
  '五张实测/MATLAB 图': ['/assets/demo/acoustic-cbf-verify120.webp', '/assets/demo/acoustic-cbf-broadband.webp', '/assets/demo/acoustic-cbf-1khz.webp', '/assets/demo/acoustic-closure-30deg.webp', '/assets/demo/acoustic-fir-response.webp'].every((p) => h.includes(p)),
  '独立采集波形已移除': !/EP4CE10 上板真实采集|fir-wave|live_scope 2026-10-02/.test(h),
  '实物和坐标模型分别标注': h.includes('132 麦') && h.includes('120 麦坐标模型'),
  '288 位帧说明': h.includes('288 位'),
  '交互脚本已打包': h.includes('/assets/demo/acoustic-flow_UTF-8.js') && js.includes('data-aflow-panel'),
  '无线阈值演示保留': wireless.includes('AM_ENV_PM_THRESHOLD'),
  '无本机路径': !/file:\/\/\/|[DEF]:\\/i.test(h),
};
for (const [key, ok] of Object.entries(checks)) console.log(ok ? '✓' : '✗', key);
if (Object.values(checks).includes(false)) process.exitCode = 1;
