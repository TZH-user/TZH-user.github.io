---
title: ZU07 MPSoC 多光口载板
group: hardware
tier: featured
weight: 5
period: 2026.12 至今 · 布局中
tags: [OrCAD Capture, Allegro, SerDes, White Rabbit, 时钟分配]
cover: /assets/covers/optical-ports_UTF-8.svg
coverAlt: 光口分组示意 · 两组八口 SFP+ 与一口四通道 QSFP+
summary: 面向 White Rabbit 时间同步应用，完成 16 口 SFP+ 与 1 口 QSFP+ 的载板原理图，正在进行 Allegro 布局。
metrics:
  - { label: SFP+ 接口, value: 2 组 × 8 口 }
  - { label: QSFP+ 接口, value: 1 口 × 4 通道 }
  - { label: 时钟扇出, value: 4 个 GTH Quad }
  - { label: 当前阶段, value: PCB 布局 }
---

## 载板设计

我以 MZU07A 核心板为基础，负责载板原理图、高速通道与板间连接器引脚映射、参考时钟树、管理总线及 PCB 布局。两组 2 × 4 的 SFP+ 笼子提供 16 个光口，另一只 QSFP+ 笼子提供 4 条高速通道。

<figure>
  <picture>
    <source media="(max-width: 680px)" srcset="/assets/diagrams/zu07-system-mobile_UTF-8.svg" />
    <img src="/assets/diagrams/zu07-system_UTF-8.svg" alt="ZU07 载板框图。16 路 SFP+ 接 GTH 223 至 226，4 路 QSFP+ 接 GTH 227。管理信号经 TXS0108E 连接 PL。" />
  </picture>
  <figcaption>17 个光口对应 20 条高速收发通道。模块管理信号单独经过电平转换，接入核心板 PL 侧。</figcaption>
</figure>

<figure class="layout-progress">
  <img src="/assets/shots/zu07-layout.webp" alt="Allegro 布局工作区局部，青色飞线表示光口与核心板之间待布的连接" loading="lazy" />
  <figcaption><strong>当前进度 · Allegro 布局</strong><br />已完成原理图并放置光口笼子。图中的青色飞线标出了待布的连接，下一步检查差分对约束、参考平面连续性和布线空间。尚无成板同步精度或链路性能实测。</figcaption>
</figure>

## 一次跨页网络排错

把第一组 SFP+ 的电平转换页复制给第二组之后，网表中出现了跨组连接。第一组应该接 U1–U8，第二组应该接 U9–U16，但复制页保留了原来的网络名称，导致两组本应独立的管理信号合并。

| 排查步骤 | 处理与验证 |
| --- | --- |
| 定位 | 对照光口分组和网表节点，确认 P07 与 P08 使用了相同的离页网络名 |
| 修正 | 将改名范围限制在 P08，把 128 个离页连接器和 128 个网络标签的组前缀由 A 改为 B |
| 复核 | 重新导出网表，逐组检查连接器与电平转换器的引脚归属。例如 A、B 组同位置的 RS0 信号分别连接 U8 和 U16 |

一次复制可能把同名错误带到整组接口。后续审图时，我会按每条网络应连接的器件和引脚复核，单独检查跨组共用的信号。

## 双源参考时钟

本地晶振和光链路恢复时钟用途不同。我把两路参考接到同一颗 LMK00304，由它完成**时钟源选择和四路差分扇出**。四路输出分别送往 4 个 GTH Quad，为 16 口 SFP+ 提供同源参考。

![双源时钟分发框图，本地参考与恢复时钟进入 LMK00304，四路输出送往 GTH 223 至 226](/assets/diagrams/zu07-carrier.svg)

<details>
<summary>查看参考时钟引脚、交流耦合和选源方式</summary>

- 本地 25 MHz 晶振送入 CDCM61002。OUT0 接 LMK00304 的 CLKIN0，OUT1 经 C262、C263 交流耦合，为 QSFP+ 对应的 GTH 227 提供参考。
- QSFP+ 链路的恢复时钟从核心板 GT_REFCLK_OUT_P/N 引出，经 CON1 的 J3_B4、J3_B5 接入 CLKIN1。
- CLKIN_SEL0 由 FPGA GPIO 控制，CLKIN_SEL1 由 SW5 控制。两路输入分别对应 00 和 01。
- 四路 CLKOUT 经 100 nF 电容交流耦合至 GTH 226、225、224、223 的参考输入。

</details>

<figure>
  <img src="/assets/shots/zu07-clock.webp" width="1600" height="1032" loading="lazy" alt="P11 参考时钟原理图局部，标出 CDCM61002 的两组输出和 LMK00304 的时钟输入" />
  <figcaption>沿 U19 的 OUT0 可追到 U20 的 CLKIN0。OUT1 经过 C262、C263，送往 GTH 227。</figcaption>
</figure>

## 电源与接口

- **光模块管理**　17 颗 TXS0108E 负责 3.3 V 与 1.8 V 间的电平转换，按光口分组管理 I²C、TX_DISABLE、TX_FAULT、RX_LOS 等信号。
- **电源分配**　12 V 输入经开关、保险丝和 LC 滤波后送往核心板，两路 TPS54327 分别产生 3.3 V 与 1.8 V，受核心板使能信号控制。
- **板级调试**　保留 RGMII 千兆网口、CP2104 串口和 JTAG 调试接口，便于回板后逐项验证。

## Cadence 工程窗口

<div class="software-windows">
  <figure>
    <img src="/assets/shots/zu07-cadence-clock.webp" width="2488" height="1440" data-native-zoom="true" loading="lazy" alt="Cadence Allegro System Design Authoring 完整窗口，包含菜单、工具栏、工程树和 P11_PL_CLOCK 原理图" />
    <figcaption><strong>System Design Authoring</strong> · 在 P11_PL_CLOCK 页核对 U19、U20 的参考时钟输入与选源引脚。</figcaption>
  </figure>
  <figure>
    <img src="/assets/shots/zu07-allegro-layout.webp" width="2488" height="1440" data-native-zoom="true" loading="lazy" alt="Cadence Allegro PCB Designer 完整窗口，包含设计工作流、工具栏、板卡布局、查找面板与命令区" />
    <figcaption><strong>Allegro PCB Designer</strong> · 检查光口笼子和连接器的相对位置。青色飞线表示仍待布线的连接。</figcaption>
  </figure>
</div>
