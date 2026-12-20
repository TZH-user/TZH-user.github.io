/**
 * 素材管线：把 F:/Zcode/GitHub/projects/ 中的精选素材压缩进 public/assets/。
 * - 图片 → WebP（超 300KB 自动降质量重压，最多 3 轮）
 * - 视频 → H.264 mp4（>10MB 拒绝）
 * - PDF 直接拷贝
 * 用法：npm run assets
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, statSync, copyFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PROJECTS = 'F:/Zcode/GitHub/projects';
const SITE_ASSETS = 'F:/Zcode/GitHub/site-assets';
const OUT = join(ROOT, 'public', 'assets');

const IMAGE_JOBS = [
  // ---- 封面（max 1200px 宽）----
  { src: `${PROJECTS}/01-signal-analyzer/系统部分框图.png`, dest: 'covers/signal-analyzer.webp', width: 1400, preset: 'drawing', q: 85 },
  { src: `${PROJECTS}/03-stm32-infra/root/mso4104b_waveform_20260803_当前波形.png`, dest: 'covers/stm32-infra.webp', width: 1024, preset: 'picture', q: 85 },
  { src: `${PROJECTS}/04-zcode-pet/assets/gen/_idle_poster.png`, dest: 'covers/zcode-pet.webp', width: 800, preset: 'picture', q: 82 },
  // ---- 01 截图（原理图为白底线稿，高质保文字）----
  { src: `${PROJECTS}/01-signal-analyzer/IQ混频器/b3b96186-934f-454b-ad94-d2859372d8ca.png`, dest: 'shots/signal-iq-mixer.webp', width: 1600, preset: 'drawing', q: 88 },
  { src: `${PROJECTS}/01-signal-analyzer/电压抬升/515c4aa7-3454-48ed-99ae-0aab89e7de5d.png`, dest: 'shots/signal-level-shift.webp', width: 1600, preset: 'drawing', q: 88 },
  // ---- 02 实测记录 ----
  { src: `${PROJECTS}/02-acoustic-cam-fpga/arm_ep4ce10/sim/历史数据/wave_view_latest.png`, dest: 'shots/acoustic-waveview.webp', width: 1320, preset: 'picture', q: 82 },
  { src: `${PROJECTS}/02-acoustic-cam-fpga/arm_ep4ce10/sim/历史数据/mic_check/mic_check_20261005_165339.png`, dest: 'shots/acoustic-mic-check.webp', width: 1417, preset: 'picture', q: 82 },
  { src: `${PROJECTS}/02-acoustic-cam-fpga/arm_ep4ce10/sim/历史数据/live_scope/live_scope_20261002_224212.png`, dest: 'shots/acoustic-live-scope.webp', width: 1207, preset: 'picture', q: 82 },
  // ---- 02 工作流演示实测图（CBF 热力图 / MATLAB 闭环与响应）----
  { src: `${PROJECTS}/02-acoustic-cam-fpga/arm_ep4ce10/sim/历史数据/测试帧/test_frame_cbf.png`, dest: 'demo/acoustic-cbf-verify120.webp', width: 1400, preset: 'picture', q: 85 },
  { src: `${PROJECTS}/02-acoustic-cam-fpga/arm_ep4ce10/sim/cam_last_cbf.png`, dest: 'demo/acoustic-cbf-broadband.webp', width: 1120, preset: 'picture', q: 85 },
  { src: `${PROJECTS}/02-acoustic-cam-fpga/arm_ep4ce10/sim/diag_pcm_cbf.png`, dest: 'demo/acoustic-cbf-1khz.webp', width: 1160, preset: 'picture', q: 85 },
  { src: `${PROJECTS}/02-acoustic-cam-fpga/arm_ep4ce10/docs/closure_30deg.png`, dest: 'demo/acoustic-closure-30deg.webp', width: 920, preset: 'drawing', q: 88 },
  { src: `${PROJECTS}/02-acoustic-cam-fpga/arm_ep4ce10/docs/fir_response.png`, dest: 'demo/acoustic-fir-response.webp', width: 920, preset: 'drawing', q: 88 },
  // ---- 新增硬件项目：ZU07 载板（OrCAD 原理图/Allegro 布局截图）----
  { src: `${SITE_ASSETS}/zu07/zu07-block.png`, dest: 'shots/zu07-block.webp', width: 2000, preset: 'drawing', q: 88 },
  { src: `${SITE_ASSETS}/zu07/zu07-clock.png`, dest: 'shots/zu07-clock.webp', width: 1600, preset: 'drawing', q: 88 },
  { src: `${SITE_ASSETS}/zu07/zu07-layout.png`, dest: 'shots/zu07-layout.webp', width: 860, preset: 'picture', q: 85 },
  // ---- 新增硬件项目：低压低噪声 ±5 V 电源（嘉立创 EDA / SIwave / 样机）----
  { src: `${SITE_ASSETS}/low-noise-power/sch.png`, dest: 'shots/lvpower-sch.webp', width: 1500, preset: 'drawing', q: 88 },
  { src: `${SITE_ASSETS}/low-noise-power/board-top.png`, dest: 'shots/lvpower-board-top.webp', width: 1100, preset: 'picture', q: 85 },
  { src: `${SITE_ASSETS}/low-noise-power/board-bottom.png`, dest: 'shots/lvpower-board-bottom.webp', width: 1100, preset: 'picture', q: 85 },
  { src: `${SITE_ASSETS}/low-noise-power/si-voltage.png`, dest: 'shots/lvpower-si-voltage.webp', width: 1500, preset: 'picture', q: 85 },
  { src: `${SITE_ASSETS}/low-noise-power/si-current.png`, dest: 'shots/lvpower-si-current.webp', width: 1500, preset: 'picture', q: 85 },
  { src: `${SITE_ASSETS}/low-noise-power/si-via.png`, dest: 'shots/lvpower-si-via.webp', width: 1500, preset: 'picture', q: 85 },
  { src: `${SITE_ASSETS}/low-noise-power/proto-front.jpg`, dest: 'shots/lvpower-proto-front.webp', width: 1300, preset: 'picture', q: 80 },
  { src: `${SITE_ASSETS}/low-noise-power/proto-back.jpg`, dest: 'shots/lvpower-proto-back.webp', width: 1300, preset: 'picture', q: 80 },
  // ---- 03 实测与工具 ----
  { src: `${PROJECTS}/03-stm32-infra/root/mso4104b_current_20260803.png`, dest: 'shots/autobench-scope-current.webp', width: 1024, preset: 'picture', q: 85 },
];

const VIDEO_JOBS = [
  { src: `${PROJECTS}/04-zcode-pet/assets/gen/h3_idle.mp4`, dest: 'videos/pet-idle.mp4' },
  { src: `${PROJECTS}/04-zcode-pet/assets/gen/h3_working.mp4`, dest: 'videos/pet-working.mp4' },
];

const FILE_JOBS = [
  { src: `${PROJECTS}/05-instrument-automation/labview-console/reports/e8267d_report_20260524.pdf`, dest: 'reports/e8267d-report-20260524.pdf' },
];

const KB = 1024;
const sizeKb = (p) => statSync(p).size / KB;

function ff(args) {
  const r = execFileSync('ffmpeg', ['-y', '-v', 'error', ...args], { stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8' });
  return r;
}

function convertImage(job) {
  const out = join(OUT, job.dest);
  mkdirSync(dirname(out), { recursive: true });
  let q = job.q;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      ff([
        '-i', job.src,
        '-vf', `scale='min(${job.width},iw)':-2:flags=lanczos`,
        '-c:v', 'libwebp',
        '-quality', String(q),
        '-preset', job.preset,
        '-method', '6',
        out,
      ]);
    } catch (e) {
      throw new Error(`ffmpeg 转换失败：${job.src}\n${e.stderr || e.message}`);
    }
    const kb = sizeKb(out);
    if (kb <= 300) {
      console.log(`  ✓ ${job.dest}  ${kb.toFixed(0)}KB  (q${q})`);
      return;
    }
    console.log(`  ↻ ${job.dest} ${kb.toFixed(0)}KB > 300KB，降质重试`);
    q = Math.max(50, q - 10);
  }
  throw new Error(`压缩 3 轮仍超 300KB：${job.dest}`);
}

function convertVideo(job) {
  const out = join(OUT, job.dest);
  mkdirSync(dirname(out), { recursive: true });
  ff([
    '-i', job.src,
    '-c:v', 'libx264', '-profile:v', 'baseline', '-level', '3.1',
    '-pix_fmt', 'yuv420p', '-preset', 'slow', '-crf', '26',
    '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart',
    out,
  ]);
  const mb = sizeKb(out) / KB;
  if (mb > 10) throw new Error(`视频超 10MB：${job.dest} (${mb.toFixed(1)}MB)`);
  console.log(`  ✓ ${job.dest}  ${(mb * 1024).toFixed(0)}KB`);
}

console.log('== 素材压缩开始 ==');
for (const job of IMAGE_JOBS) {
  if (!existsSync(job.src)) throw new Error(`源素材不存在：${job.src}`);
  convertImage(job);
}
for (const job of VIDEO_JOBS) {
  if (!existsSync(job.src)) throw new Error(`源素材不存在：${job.src}`);
  convertVideo(job);
}
for (const job of FILE_JOBS) {
  if (!existsSync(job.src)) throw new Error(`源素材不存在：${job.src}`);
  const out = join(OUT, job.dest);
  mkdirSync(dirname(out), { recursive: true });
  copyFileSync(job.src, out);
  console.log(`  ✓ ${job.dest}  ${(sizeKb(out) / KB).toFixed(2)}MB`);
}
console.log('== 完成 ==');
