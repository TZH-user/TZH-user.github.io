---
title: 低噪声双极性电源
group: hardware
tier: featured
weight: 15
period: 2026.07 · 样机实测
tags: [四层 PCB, SIwave, DC-DC / LDO, 电源完整性]
cover: /assets/covers/power-detail.webp
coverAlt: ±5 V 电源样机正面，中央为正负两路电源器件
summary: 独立完成 ±5 V 电源的器件选型、四层 PCB、SIwave 仿真和样机调试，记录了空载与带载纹波。
metrics:
  - { label: 设计输出, value: ±5 V }
  - { label: 每路目标电流, value: 0.75 A }
  - { label: 空载纹波峰峰值, value: 2.50 / 2.81 mV }
  - { label: 带载初测峰峰值, value: 5.31 / 3.43 mV }
---

## 样机与实测

这块四层板为射频前端提供正、负两路电源。我负责从电源拓扑和反馈网络计算，到 PCB 布局布线、板级仿真、焊接和样机测试的全过程。

使用 RIGOL DS4014E 示波器读取正、负输出轨纹波。下表按原始照片统计栏整理，点击图片可查看仪器读数。

| 测量条件 | 峰峰值 | 有效值 |
| --- | --- | --- |
| 空载，正轨 | 2.50 mV | 1.22 mV |
| 空载，负轨 | 2.81 mV | 1.97 mV |
| 带载，正轨 | 5.31 mV | 1.48 mV |
| 带载，负轨 | 3.43 mV | 1.34 mV |

> **测试范围**　原始记录缺少带载电流、探头接地方式和带宽限制。每路 0.75 A 是设计目标。满载稳压、温升及指定带宽内的输出噪声仍待测试。

<div class="evidence-grid waves">
  <figure><img src="/assets/shots/ripple-idle-pos.webp" loading="lazy" alt="空载正轨纹波，峰峰值约 2.50 mV" /><figcaption>空载 · 正轨 2.50 mVpp</figcaption></figure>
  <figure><img src="/assets/shots/ripple-idle-neg.webp" loading="lazy" alt="空载负轨纹波，峰峰值约 2.81 mV" /><figcaption>空载 · 负轨 2.81 mVpp</figcaption></figure>
  <figure><img src="/assets/shots/ripple-load-pos.webp" loading="lazy" alt="带载正轨纹波，峰峰值约 5.31 mV" /><figcaption>带载 · 正轨 5.31 mVpp</figcaption></figure>
  <figure><img src="/assets/shots/ripple-load-neg.webp" loading="lazy" alt="带载负轨纹波，峰峰值约 3.43 mV" /><figcaption>带载 · 负轨 3.43 mVpp</figcaption></figure>
</div>

## 电路与压差复核

两路 TPS5430 分别构成正压 Buck 与负压反相 Buck-Boost，后级选用 TPS7A4701 和 TPS7A3301。前级预稳压可以降低 LDO 的功耗，同时还要给后级留出稳压所需的压差。

![电源结构图，正负压支路分别预稳压后接入低噪声 LDO](/assets/diagrams/low-noise-power.svg)

**复核中发现的偏差**　按图纸上正压反馈电阻 10 kΩ 与 3.24 kΩ 计算，前级理论电压约为 4.99 V，低于最初设想的 5.3 V。需要核对实焊阻值，并在不同负载下同时测量前级和后级电压，才能判断 +5 V 支路的压差是否足够。

![正负压支路原理图及反馈网络](/assets/shots/lvpower-sch.webp)

## 四层板与仿真

<div class="evidence-grid">
  <figure><img src="/assets/shots/lvpower-board-top.webp" alt="电源板顶层布局与布线" loading="lazy" /><figcaption>顶层 · 检查功率器件和输入输出电容的相对位置</figcaption></figure>
  <figure><img src="/assets/shots/lvpower-board-bottom.webp" alt="电源板底层走线与铺铜" loading="lazy" /><figcaption>底层 · 检查铺铜连续性和跨层回流路径</figcaption></figure>
</div>

我在 Ansys SIwave 中设置多个 0.25 A 电流源，观察直流压降、电流密度和过孔电流的分布。这些结果用于寻找布局风险，满载能力还需要单独验证。

### 电压分布

![SIwave 顶层电压分布与色标](/assets/shots/lvpower-si-voltage.webp)

同一电源网络上，铜箔和过孔的电阻会引入压降。复核时应比较**同一条电源轨**的供电端与负载端。下一版计划在两端留出测试点，方便用实测压降校核模型。

### 电流密度与过孔

<div class="evidence-grid">
  <figure><img src="/assets/shots/lvpower-si-current.webp" alt="SIwave 电流密度分布与色标" loading="lazy" /><figcaption>电流密度 · 沿功率路径检查铜箔窄颈</figcaption></figure>
  <figure><img src="/assets/shots/lvpower-si-via.webp" alt="SIwave 过孔电流分布与色标" loading="lazy" /><figcaption>过孔电流 · 对照跨层位置检查电流分担</figcaption></figure>
</div>

EMI Scanner 提示部分去耦电容离负载偏远、电源过孔密度不足。改版时优先缩短去耦回路，在电流集中的跨层位置增加并联过孔，再用相同激励比较局部电流密度和铜损。

## 下一轮验证

- **压差与温升**　分档增加负载，记录输入电压、两路中间电压、输出电压与器件温升。
- **纹波与噪声**　固定探头接法和测量带宽，记录实际负载电流，再单独测量限定频带内的 RMS 噪声。
- **负压器件应力**　按输入电压与反相输出幅值之和检查开关管和输入器件裕量，确定整板允许的输入范围。
