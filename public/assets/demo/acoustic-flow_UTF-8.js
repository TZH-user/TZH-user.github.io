/* 交互信号链。只使用随页面载入的坐标和回归片段，不读取本机设备。 */
(() => {
  const root = document.querySelector('#aflow');
  if (!root) return;
  const get = selector => root.querySelector(selector);
  const all = selector => [...root.querySelectorAll(selector)];
  const canvas = get('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const mics = JSON.parse(root.dataset.model);
  const trace = JSON.parse(root.dataset.trace);
  const tabs = all('[data-aflow-tab]');
  const panels = all('[data-aflow-panel]');
  const readings = all('[data-reading]');
  const seek = get('[data-aflow-seek]');
  const angle = get('#af-angle');
  const toggle = get('[data-aflow-toggle]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const TAU = 2 * Math.PI;
  const rad = d => d * Math.PI / 180;
  const degrees = n => (n > 0 ? '+' : '') + n + '°';
  const mint = '#79efc0', cyan = '#7dbeff', amber = '#ffca78', white = '#e6f0fa';
  const slate = '#a0b6cc', rule = '#22394c';
  const width = 520, height = 330;
  const { cos, sin } = Math;
  ctx.scale(canvas.width / width, canvas.height / height);
  const stageLength = 6800;
  let time = 0, stage = -1, playing = !reduced.matches, visible = false;
  let last = null, frame = 0, plot = null, az = Number(angle.value);
  let sample = 12, compact = false;

  function text(s, x, y, size = 15, color = slate, align = 'left', bold = false) {
    if (compact) size = Math.max(17, size + 1);
    ctx.fillStyle = color;
    ctx.font = (bold ? '600 ' : '') + size + 'px Consolas, "Microsoft YaHei", monospace';
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(s, x, y);
  }
  function line(x1, y1, x2, y2, color = rule, weight = 1) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.strokeStyle = color; ctx.lineWidth = weight; ctx.stroke();
  }
  function circle(x, y, r, color, solid = false, weight = 1) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
    if (solid) { ctx.fillStyle = color; ctx.fill(); }
    else { ctx.strokeStyle = color; ctx.lineWidth = weight; ctx.stroke(); }
  }
  function grid(x, y, w, h, cols, rows) {
    for (let i = 0; i <= cols; i++) line(x + w * i / cols, y, x + w * i / cols, y + h);
    for (let i = 0; i <= rows; i++) line(x, y + h * i / rows, x + w, y + h * i / rows);
  }
  function readout(value) {
    if (readings[stage].textContent !== value) readings[stage].textContent = value;
  }

  // 远场模型。坐标单位 m，方位从 +x 逆时针计，仰角相对阵列平面。
  const el = 30, speed = 343, frequency = 2000;
  const projection = (x, y, a) => x * cos(rad(a)) + y * sin(rad(a));
  function wavefront(progress) {
    const cx = 260, cy = 165, radius = 118;
    const sweep = (progress * 1.62 + .38) % 1;
    const front = 1.15 - sweep * 2.3;
    const arrival = mics.map(([x, y]) => projection(x, y, az));
    const span = (Math.max(...arrival) - Math.min(...arrival)) * cos(rad(el)) / speed;
    const background = ctx.createRadialGradient(cx, cy, 15, cx, cy, 144);
    background.addColorStop(0, '#123140'); background.addColorStop(1, '#0a1c29');
    circle(cx, cy, 132, background, true);
    for (const r of [30, 60, 90, 118, 132]) circle(cx, cy, r, r === 132 ? '#436076' : '#234456');
    for (let d = 0; d < 360; d += 5) {
      const vx = cos(rad(d)), vy = -sin(rad(d)), major = d % 30 === 0;
      if (major) line(cx, cy, cx + vx * 132, cy + vy * 132, '#1d3b4b');
      line(cx + vx * 133, cy + vy * 133, cx + vx * (major ? 141 : 136), cy + vy * (major ? 141 : 136), major ? '#7394ab' : '#436076');
    }
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(-rad(az));
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, 131, 0, TAU); ctx.clip();
    const edge = front * radius;
    const band = ctx.createLinearGradient(edge, 0, edge + 62, 0);
    band.addColorStop(0, '#4efbc959'); band.addColorStop(1, '#4efbc900');
    ctx.fillStyle = band; ctx.fillRect(edge, -134, 63, 268);
    for (const offset of [0, 18, 36]) line(edge + offset, -134, edge + offset, 134, offset ? '#69e4c451' : '#9afee0', offset ? 1 : 1.8);
    ctx.restore();
    ctx.setLineDash([4, 5]); line(0, 0, 142, 0, '#fcbd63d0', 1.6); ctx.setLineDash([]);
    ctx.fillStyle = amber;
    ctx.beginPath(); ctx.moveTo(134, 0); ctx.lineTo(150, -7); ctx.lineTo(150, 7); ctx.closePath(); ctx.fill();
    ctx.restore();
    mics.forEach(([x, y], i) => {
      const u = cx + x * radius, v = cy - y * radius, lag = arrival[i] - front;
      const hot = lag >= 0 && lag < .25;
      if (hot) circle(u, v, 7, '#78ffce41', true);
      circle(u, v, hot ? 3.9 : 2.9, hot ? '#eafff3' : lag >= 0 ? mint : '#578e9e', true);
    });
    circle(cx, cy, 4, amber, true);
    text('AZ ' + degrees(az), 20, 25, 18, amber, 'left', true);
    text('EL 30°', 500, 25, 17, slate, 'right');
    text('120 MIC', 20, 306, 16, mint, 'left', true);
    text('R 1.0 m', 500, 306, 16, slate, 'right');
    text('0°', 419, cy, 16); text('90°', cx, 13, 15, slate, 'center');
    text('180°', 103, cy, 16, slate, 'right'); text('270°', cx, 318, 15, slate, 'center');
    readout((span * 1000).toFixed(2) + ' ms');
  }

  // 同一回归时间窗。PDM 展示 128 位局部，PCM 展示 32 个周期，并保留固有滤波延迟。
  const values = trace.pcm.map(row => row[trace.channel]);
  const amplitude = Math.max(...values.map(Math.abs));
  function decimate(progress) {
    sample = Math.min(values.length - 1, Math.floor(progress * values.length));
    const bits = trace.pdm[sample];
    const x0 = 30, w = 460;
    text('PDM · 1 bit', x0, 28, 18, mint, 'left', true);
    text('128 clocks', 490, 28, 16, slate, 'right');
    grid(x0, 53, w, 65, 8, 2);
    ctx.beginPath();
    for (let i = 0; i < bits.length; i++) {
      const y = bits[i] === '1' ? 59 : 112;
      ctx.lineTo(x0 + i * w / 128, y); ctx.lineTo(x0 + (i + 1) * w / 128, y);
    }
    ctx.strokeStyle = mint; ctx.lineWidth = 1.7; ctx.stroke();
    text('CIC ÷128', 30, 151, 17, white); text('→', 145, 151, 20, slate);
    text('FIR · 72 taps', 184, 151, 17, white); text('→', 351, 151, 20, slate);
    text('DC block', 490, 151, 17, white, 'right');
    text('PCM · 24 bit', x0, 191, 18, cyan, 'left', true);
    text('n = ' + (trace.start + sample), 490, 191, 16, amber, 'right');
    grid(x0, 212, w, 96, 8, 4);
    const px = i => x0 + i * w / (values.length - 1);
    const py = i => 260 - values[i] / amplitude * 42;
    ctx.beginPath();
    values.forEach((_, i) => ctx.lineTo(px(i), py(i)));
    ctx.strokeStyle = cyan; ctx.lineWidth = 2; ctx.stroke();
    values.forEach((_, i) => circle(px(i), py(i), 2.5, cyan, true));
    line(px(sample), 209, px(sample), 312, amber, 1.5);
    circle(px(sample), py(sample), 5.6, amber, true);
    readout([...bits].filter(bit => bit === '1').length + ' / 128');
  }

  function pack(progress) {
    const ch = Math.min(9, Math.floor(progress * 10));
    const row = trace.pcm[sample];
    const hex = v => (v & 0xffffff).toString(16).toUpperCase().padStart(6, '0');
    text('PCM · 10 × 24 bit', 23, 24, 18, mint, 'left', true);
    text('n = ' + (trace.start + sample), 497, 24, 16, amber, 'right');
    row.forEach((value, i) => {
      const y = 55 + i * 21;
      const active = ch === i, color = active ? amber : mint;
      if (active) { ctx.fillStyle = '#392f21'; ctx.fillRect(14, y - 10, 492, 20); }
      text('CH' + i, 24, y, 15, active ? amber : slate);
      for (let b = 0; b < 24; b++) {
        ctx.fillStyle = (value >>> (23 - b)) & 1 ? color : active ? '#705534' : '#223848';
        ctx.fillRect(78 + b * 13 + Math.floor(b / 8) * 5, y - 6, 10, 12);
      }
      text(hex(value), 493, y, 16, active ? amber : white, 'right');
    });
    let x = 20;
    for (const [label, n, w] of [['SYNC',16,80],['ID',8,53],['FCNT',16,78],['PCM',240,188],['CRC',8,81]]) {
      ctx.fillStyle = n === 240 ? '#15463b' : '#182c3b'; ctx.fillRect(x, 270, w - 3, 43);
      text(label, x + w/2, 282, 15, n === 240 ? mint : white, 'center', true);
      text(n + 'b', x + w/2, 301, 14, slate, 'center');
      x += w;
    }
    readout('CH' + ch + '  ·  0x' + hex(row[ch]));
  }

  // 每个候选方向都在原始坐标上做复数相干求和。二维图与方位切片共用一份功率数据。
  const palette = [[12,23,51],[24,54,107],[31,116,163],[35,191,180],[163,231,140],[255,212,96],[255,112,59]];
  function rgb(db) {
    const f = Math.max(0, Math.min(.99999, (db + 36) / 36)) * (palette.length - 1);
    const i = Math.floor(f);
    return palette[i].map((v, j) => v + (palette[i + 1][j] - v) * (f - i));
  }
  // 方位滑块只改变入射方向。首次扫描后复用网格的导向矢量，避免每次拖动重复算三角函数。
  let steering;
  function buildSteering() {
    const k = TAU * frequency / speed;
    const data = new Float32Array(121 * 61 * mics.length * 2);
    let at = 0;
    for (let a = -60; a <= 60; a++) {
      for (let e = 0; e <= 60; e++) {
        const gain = k * cos(rad(e));
        const kx = gain * cos(rad(a)), ky = gain * sin(rad(a));
        for (const [x, y] of mics) {
          const phase = kx * x + ky * y;
          data[at++] = cos(phase);
          data[at++] = sin(phase);
        }
      }
    }
    return data;
  }
  function calculate() {
    steering ??= buildSteering();
    const map = document.createElement('canvas');
    map.width = 121; map.height = 61;
    const surface = map.getContext('2d');
    const image = surface.createImageData(map.width, map.height);
    const cut = [], peak = { db: -Infinity, az: 0, el: 0 };
    const length = 2 * mics.length;
    const source = ((az + 60) * 61 + el) * length;
    let at = 0;
    for (let a = -60; a <= 60; a++) {
      for (let e = 0; e <= 60; e++) {
        let re = 0, im = 0;
        for (let i = source; i < source + length; i += 2) {
          const x = steering[at++], y = steering[at++];
          re += x * steering[i] + y * steering[i + 1];
          im += y * steering[i] - x * steering[i + 1];
        }
        const power = (re * re + im * im) / (mics.length ** 2);
        const db = power > .999999 ? 0 : 10 * Math.log10(Math.max(1e-12, power));
        if (db > peak.db) Object.assign(peak, {db, az: a, el: e});
        if (e === el) cut.push(db);
        const offset = ((60 - e) * map.width + a + 60) * 4;
        image.data.set(rgb(db), offset);
        image.data[offset + 3] = 255;
      }
    }
    surface.putImageData(image, 0, 0);
    return { map, cut, peak };
  }

  const left = 55, top = 52, wide = 430, high = 218;
  const plotX = a => left + (a + 60) / 120 * wide;
  const plotY = db => top + Math.min(1, -db / 36) * high;
  function axes(heat) {
    text(heat ? 'EL (°)' : 'P (dB)', 22, 24, 17, slate, 'left', true);
    for (let i = 0; i <= 4; i++) {
      const val = heat ? 60 - i * 15 : -i * 9;
      text(String(val), left - 10, top + high * i / 4, 15, slate, 'right');
      text(degrees(i * 30 - 60), left + wide * i / 4, top + high + 20, 15, slate, 'center');
    }
    text('AZ (°)', left + wide / 2, 316, 15, slate, 'center');
  }
  function scan(progress) {
    plot ??= calculate();
    const { cut, peak } = plot;
    const cur = Math.round(120 * progress);
    grid(left, top, wide, high, 8, 4);
    axes(false);
    text('PEAK  ' + degrees(peak.az), 484, 23, 17, amber, 'right', true);
    ctx.save();
    ctx.beginPath(); ctx.rect(left, top - 2, wide, high + 3); ctx.clip();
    ctx.beginPath();
    cut.forEach((v, i) => ctx.lineTo(plotX(i - 60), plotY(v)));
    ctx.strokeStyle = '#467386'; ctx.lineWidth = 2; ctx.stroke();
    ctx.lineTo(left + wide, top + high); ctx.lineTo(left, top + high); ctx.closePath();
    const fill = ctx.createLinearGradient(0, top, 0, top + high);
    fill.addColorStop(0, '#50f9bd52'); fill.addColorStop(1, '#50f9bd00');
    ctx.fillStyle = fill; ctx.fill();
    ctx.beginPath();
    for (let i = 0; i <= cur; i++) ctx.lineTo(plotX(i - 60), plotY(cut[i]));
    ctx.strokeStyle = mint; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.restore();
    line(plotX(cur - 60), top, plotX(cur - 60), top + high, cyan, 1.2);
    circle(plotX(cur - 60), plotY(cut[cur]), 4.5, white, true);
    circle(plotX(peak.az), top, 5, amber, true);
    readout(degrees(cur - 60) + '  ·  ' + cut[cur].toFixed(1) + ' dB');
  }
  function heatmap(progress) {
    plot ??= calculate();
    const { map, peak } = plot;
    axes(true);
    const ramp = ctx.createLinearGradient(276, 0, 438, 0);
    palette.forEach((c, i) => ramp.addColorStop(i/(palette.length-1), 'rgb(' + c.join(',') + ')'));
    ctx.fillStyle = ramp; ctx.fillRect(276, 18, 162, 10);
    text('−36', 267, 23, 15, slate, 'right'); text('0 dB', 447, 23, 15, white);
    ctx.save();
    ctx.beginPath(); ctx.rect(left, top, wide, high); ctx.clip();
    // 留出半个网格，让最外一列像素的中心与横轴端点重合。
    ctx.drawImage(map, left - wide / 240, top - high / 120, wide * 121 / 120, high * 61 / 60);
    const sweep = top + high * (1 - Math.min(1, progress / .78));
    if (sweep > top) {
      ctx.fillStyle = '#08131e85'; ctx.fillRect(left, top, wide, sweep - top);
      line(left, sweep, left + wide, sweep, '#d5fff0cf', 1.3);
    }
    ctx.restore();
    const px = plotX(peak.az), py = top + (60 - peak.el) / 60 * high;
    for (const [color, weight] of [['#07121c',4], [white,1.7]]) {
      circle(px, py, 10, color, false, weight);
      line(px-16, py, px+16, py, color, weight);
      line(px, py-16, px, py+16, color, weight);
    }
    readout(degrees(peak.az) + ' / ' + degrees(peak.el));
  }

  const draw = [wavefront, decimate, pack, scan, heatmap];
  const duration = draw.length * stageLength;
  let lastDraw = '';
  function render() {
    const next = Math.min(draw.length - 1, Math.floor(time / stageLength));
    const progress = time / stageLength - next;
    if (next !== stage) {
      stage = next;
      panels.forEach((panel, i) => {
        panel.setAttribute('aria-hidden', String(i !== stage));
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', tabs[i].id);
        tabs[i].setAttribute('aria-selected', String(i === stage));
        tabs[i].tabIndex = i === stage ? 0 : -1;
      });
      const isTrace = stage === 1 || stage === 2;
      get('.azimuth').setAttribute('aria-hidden', String(isTrace));
      get('.azimuth').inert = isTrace;
      get('.trace-note').setAttribute('aria-hidden', String(!isTrace));
      get('.count').textContent = '0' + (stage + 1) + ' / 05';
    }
    compact = canvas.clientWidth < 455;
    const step = stage === 1 ? Math.floor(progress * 32) : stage === 2 ? Math.floor(progress * 10) : progress;
    const key = [stage, step, az, compact].join('/');
    if (key !== lastDraw) {
      ctx.clearRect(0, 0, width, height);
      draw[stage](progress);
      lastDraw = key;
    }
    seek.value = String(Math.round(time / stageLength * 1000));
    const name = tabs[stage].getAttribute('aria-label');
    seek.setAttribute('aria-valuetext', name + ' ' + Math.round(progress * 100) + '%');
    canvas.setAttribute('aria-label', name + '，' + readings[stage].parentElement.textContent.trim());
  }
  function schedule() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    last = null;
    if (playing && visible && !document.hidden && !document.querySelector('#photo-viewer[open]')) {
      frame = requestAnimationFrame(tick);
    }
  }
  function play(active) {
    playing = active;
    const label = active ? '暂停' : time === duration ? '重播' : '播放';
    toggle.querySelector('span').textContent = label;
    toggle.querySelector('[data-play-icon]').style.display = active ? 'none' : '';
    toggle.querySelector('[data-pause-icon]').style.display = active ? '' : 'none';
    schedule();
  }
  function tick(now) {
    frame = 0;
    if (last === null) last = now;
    if (now - last >= 1000 / 30) {
      time = Math.min(duration, time + Math.min(now - last, 100));
      last = now;
      render();
      if (time === duration) { play(false); return; }
    }
    frame = requestAnimationFrame(tick);
  }
  function jump(i) {
    // 手动选段停在有代表性的画面，便于阅读，按播放继续。
    time = (i + [.08, .39, .64, (az + 60) / 120 * .999, .9][i]) * stageLength;
    play(false);
    render();
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => jump(i));
    tab.addEventListener('keydown', event => {
      const at = { ArrowLeft: (i + 4) % 5, ArrowRight: (i + 1) % 5, Home: 0, End: 4 }[event.key];
      if (at === undefined) return;
      event.preventDefault(); jump(at); tabs[at].focus();
    });
  });
  toggle.addEventListener('click', () => {
    if (time === duration) { time = 0; render(); }
    play(!playing);
  });
  seek.addEventListener('input', () => {
    time = Number(seek.value) * stageLength / 1000;
    play(false); render();
  });
  angle.setAttribute('aria-valuetext', degrees(az));
  angle.addEventListener('input', () => {
    az = Number(angle.value);
    get('[data-angle]').textContent = degrees(az);
    angle.setAttribute('aria-valuetext', degrees(az));
    plot = null;
    if (stage === 3 || stage === 4) jump(stage);
    else { play(false); render(); }
  });
  reduced.addEventListener('change', () => { if (reduced.matches) play(false); });
  document.addEventListener('visibilitychange', schedule);
  const viewer = document.querySelector('#photo-viewer');
  if (viewer) new MutationObserver(schedule).observe(viewer, {attributes: true, attributeFilter: ['open']});
  render();
  root.dataset.ready = '';
  for (const el of all('.aflow-tabs,.screen,.meter,.transport,.azimuth,.trace-note')) el.hidden = false;
  play(playing);
  new ResizeObserver(() => {
    if ((canvas.clientWidth < 455) !== compact) render();
  }).observe(canvas);
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    schedule();
  }, {threshold: 0}).observe(get('.screen'));
})();
