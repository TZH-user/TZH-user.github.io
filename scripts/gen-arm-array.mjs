/**
 * 生成声学相机全阵列坐标数据(供 AcousticFlowDemo 第①段渲染)。
 * 源:projects/02-acoustic-cam-fpga/arm_ep4ce10/data/arms12_x10_g070_p0800_coords.csv
 * (12 臂 × 10 麦,逐麦毫米坐标,Zynq 世代全阵列主参考)。运行:node scripts/gen-arm-array.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = dirname(fileURLToPath(import.meta.url));
const SRC = 'F:/Zcode/GitHub/projects/02-acoustic-cam-fpga/arm_ep4ce10/data/arms12_x10_g070_p0800_coords.csv';

const rows = readFileSync(SRC, 'utf8').trim().split(/\r?\n/);
const header = rows[0].split(',');
if (header[0] !== 'mic_id' || header[3] !== 'x_mm' || header[4] !== 'y_mm') {
  throw new Error('CSV 表头不符: ' + rows[0]);
}
const mics = rows.slice(1).map((l) => {
  const c = l.split(',');
  return { i: +c[0], arm: +c[1], idx: +c[2], x: +c[3], y: +c[4], r: +c[7] };
});
const maxR = Math.max(...mics.map((m) => m.r));
if (mics.length !== 120 || maxR < 990) throw new Error(`数据异常: n=${mics.length} maxR=${maxR}`);
const out = { source: 'arms12_x10_g070_p0800_coords.csv', n: mics.length, maxR, mics };
const dest = join(ROOT, '..', 'src', 'lib', 'data', 'arm-array.json');
writeFileSync(dest, JSON.stringify(out));
console.log(`✓ ${dest}  n=${mics.length}  maxR=${maxR}mm  ${(JSON.stringify(out).length / 1024).toFixed(1)}KB`);
