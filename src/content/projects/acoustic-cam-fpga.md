---
title: 132 麦声学相机采集系统
group: hardware
tier: featured
weight: 10
period: 2026 年 · 已交付
tags: [四层 PCB, SMT 贴片, PoE, Altium Designer, PDM, FPGA]
cover: /assets/covers/acoustic-detail.webp
coverAlt: 阵列板贴片细节，麦克风沿 12 条螺旋臂排布
summary: 我独立设计了阵列板和主控板，核对 BOM、封装与贴装资料，送厂贴片后完成上电、时钟和采集链路调试。
metrics:
  - { label: 阵列排布, value: 12 臂 × 11 只 }
  - { label: 四层 PCB, value: 主控板与阵列板 }
  - { label: 生产交付, value: 首次贴片成功 }
  - { label: 双板供电, value: PoE 实测通过 }
demo: [acoustic-flow, fir-wave]
---

## 两块板怎样配合

阵列板上有 **132 只 PDM 数字 MEMS 麦克风**。我把它们沿 12 条螺旋臂排在一块四层 PCB 上，每臂 11 只。板中央给摄像头留出安装空间，边缘的 FPC 连接器把阵列接到主控板。

<div class="evidence-grid">
  <figure><img src="/assets/shots/acoustic-array.webp" alt="132 麦阵列板正面，中央为摄像头安装孔" width="1980" height="1980" loading="lazy" /><figcaption>阵列板正面 · 132 个麦克风位置与中央开孔</figcaption></figure>
  <figure><img src="/assets/shots/acoustic-reverse.webp" alt="阵列板背面走线和固定孔" width="1440" height="1440" loading="lazy" /><figcaption>阵列板背面 · 板内走线与安装孔</figcaption></figure>
</div>

**主控板负责供电和采集。** 照片中的 PoE 版本搭载 Zynq 核心板。我负责外围载板的电源、网口、时钟和板间接口设计，并在回板后验证了由一根网线给两块板供电的方案。

<figure><img src="/assets/shots/acoustic-controller.webp" alt="PoE 主控板实物，左侧为供电和网口，右侧为核心板与 FPC 接口" width="2048" height="972" loading="lazy" /><figcaption>PoE 版主控板 · 从左到右可见供电模块、网口、核心板和 FPC 接口</figcaption></figure>

## 从 PCB 到 SMT

**送厂前，我把原理图、PCB 和贴装资料逐项对齐。** 阵列上重复单元多，一处封装或器件选型错误就可能影响整组麦克风。两块板都需要同时考虑走线、装配空间和回板后的调试。

| 阶段 | 我负责的工作 |
| --- | --- |
| 原理图与布板 | 选定麦克风和连接器，安排时钟分配、去耦与回流路径，检查中央开孔和排线方向 |
| 制板资料 | 用 Altium Designer 完成两块四层板，检查 DRC、DFM 和拼板，输出 Gerber 与钻孔文件 |
| SMT 送厂 | 核对 BOM、器件封装与贴装资料，再交由工厂制板、贴片 |
| 回板调试 | 检查上电和时钟，联调两板间的采集链路，验证 PoE 供电后交付软件团队 |

<div class="evidence-grid">
  <figure><img src="/assets/shots/acoustic-fpc.webp" alt="接入 FPC 排线的阵列板" width="1440" height="1440" loading="lazy" /><figcaption>装配排线 · FPC 从板边接出</figcaption></figure>
  <figure><img src="/assets/shots/acoustic-camera.webp" alt="摄像头与阵列板中央开孔装配实物" width="1440" height="1440" loading="lazy" /><figcaption>安装摄像头 · 中央开孔与固定位置</figcaption></figure>
</div>

## 回板与整机联调

两块板首次打样贴片成功。改版加入 PoE 后，我用交换机实际取电，确认主控板和阵列板可以同时工作。下图分别展示板间连接与装入外壳后的状态。

<div class="evidence-grid">
  <figure><img src="/assets/shots/acoustic-assembly.webp" alt="阵列板、FPC 排线、FPGA 主控板与 RK3568 板卡" width="1440" height="1080" loading="lazy" /><figcaption>联调现场 · 阵列板与主控板通过 FPC 相连，右上为 RK3568 板卡</figcaption></figure>
  <figure><img src="/assets/shots/acoustic-housing.webp" alt="声学相机装入 3D 打印外壳后的内部装配" width="1440" height="1080" loading="lazy" /><figcaption>整机装配 · 阵列、摄像头和主控板装入外壳</figcaption></figure>
</div>

## 采集与验证记录

上方实物是 **132 麦阵列**。下面的采集链、仿真与验收记录分别对应不同配置，所列结果只适用于各自的测试对象。

| 配置 | 已完成的验证 |
| --- | --- |
| 34 麦三臂样机 | 接线扫描 34/34 全通，中心轴音箱标定的 RMS 一致性为 ±4.9 dB |
| 10 通道 FPGA 采集链 | PDM 经 CIC 抽取、差分、72 抽头 FIR 和直流阻隔，输出 16 kHz、24 bit PCM，RTL 与 MATLAB 定点模型逐位对比 |
| 120 麦坐标模型 | 12 臂 × 10 只，用于阵列布局演示和 CBF 算法仿真 |

<div class="evidence-grid">
  <figure><img src="/assets/shots/acoustic-mic-check.webp" alt="34 麦样机的逐通道验收记录" loading="lazy" /><figcaption>34 麦样机 · 逐通道接线扫描</figcaption></figure>
  <figure><img src="/assets/shots/acoustic-live-scope.webp" alt="采集链调试时的实时波形窗口" loading="lazy" /><figcaption>采集链调试 · 实时波形</figcaption></figure>
</div>

<details>
<summary>查看 10 通道采集链的定点设计与资源取舍</summary>

采集时钟为 2.048 MHz。四阶 CIC 按 128 倍抽取，积分器采用 31 位补码回卷，差分采用 32 位运算。第一级舍入并饱和至 18 位，补偿 FIR 使用 48 位累加器，第二级舍入至 24 位 PCM。

在 MAX 10 的 504 个 LAB 约束下，将 CIC 从五阶改为四阶，约节省 120 个 LAB，第一镜像抑制由约 76 dB 降为 61 dB。迁移到 Cyclone IV 后完成上板验证。各组通过同源时钟、同步复位和帧计数器对齐。

</details>
