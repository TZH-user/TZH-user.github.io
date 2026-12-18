---
title: 基于 ZU07 MPSoC 的高速光互连与时序分发载板
group: hardware
tier: featured
weight: 5
period: 2026.12 ~ 至今 · 在研
tags: [Cadence OrCAD, Allegro, ZU07 MPSoC, SFP+, QSFP+, 时钟树, 高速接口]
cover: /assets/diagrams/zu07-carrier.svg
coverAlt: 架构图：MZU07A 核心板经三组 BTB 连接器扩展 2 组 2×4 SFP+ 与 QSFP+ 光口，配 CDCM61002/LMK00304 参考时钟树
summary: 面向多光口互连与时间同步的在研载板——为 ZU07 MPSoC 规划 12 路高速 SerDes 光互连（2 组 2×4 SFP+ + 1 路 QSFP+）、CDCM61002/LMK00304 同源参考时钟树与 TXS0108E 跨压域管理总线；原理图完成、网表核查通过，当前进入 Allegro 布局。
metrics:
  - { label: 光互连通道, value: 12 路 SerDes }
  - { label: 光口配置, value: 2×2×4 SFP+ + QSFP+ }
  - { label: 参考时钟, value: CDCM61002 + LMK00304 }
  - { label: 当前进度, value: 原理图完成 · 布局中 }
repoNote: 在研项目，原理图与布局源文件暂不公开；本页截图取自 Cadence OrCAD / Allegro 工程只读副本。
---

## 背景与我的角色

个人在研项目：面向多光口光互连与时间同步（White Rabbit 方向）的载板。以米联客 MZU07A（ZU07 MPSoC）核心板为计算核心，自主完成载板原理图设计、全板网表核查，以及当前进行中的 Allegro 布局。这是从"FPGA + 板卡"转向"高速接口 + 时序分发"的一次完整板级设计练习。

## 系统架构

页首为系统框图（据 OrCAD 原理图 P02_Block 整理）：核心板通过三组 FX10A 系列 BTB 连接器（168P / 140P / 168P）引出高速收发器与 PS 外设；载板把 12 路 SerDes 分配给 2 组 2×4 SFP+（8 路）与 1 路 QSFP+（4 通道），并配套同源参考时钟树、光模块管理总线电平转换、电源与调试接口。

![OrCAD 原理图 · 系统框图页（P02_Block）](/assets/shots/zu07-block.webp)

## 技术要点

### 1. 12 路 SerDes 光互连通道规划

- 2 组 2×4 SFP+（8 路）+ 1 路 QSFP+（4 通道）= **12 路高速 SerDes**，逐通道完成引脚映射与光口笼子（2×4 SFP+ cage / QSFP+ cage）配套。
- 管理侧信号（I²C、TX_DISABLE、TX_FAULT、RX_LOS、MOD_ABS、RS0/RS1）全部成组引出，按组接入电平转换。

### 2. 同源参考时钟树

- **CDCM61002** 由 25 MHz 本地晶振驱动，产生 GT_REFCLK_OUT_P/N 等参考时钟；
- **LMK00304** 做时钟扇出与输入选择（CLKIN_SEL[1:0] 支持手动切换晶振 / 板内其他时钟），向核心板与下级连接器同源派发，预留光口恢复时钟接入；
- 原理图中以红字写明时序约束：IO 控制时钟选择时不得拉低 A6。

![OrCAD 原理图 · 参考时钟树页（P11_PL_CLOCK）](/assets/shots/zu07-clock.webp)

### 3. 光模块管理总线跨压域转换

三片 **TXS0108E**（A / B / C 三页）分别服务两组 SFP+ 与 QSFP+ 管理通路，完成 1.8 V ↔ 3.3 V 跨压域转换；每路离页连接器与网络标签按组命名（A_ / B_ / C_ 前缀），避免跨页同名网络误并。

### 4. 电源与调试接口

VIN 12 V 输入，板载 5 V / 3.3 V / 1.8 V 电源分页（P13_POWER）；PS 侧引出 UART-232（CP2104）、PS ETH、USB 3.0、TF、CAN、JTAG、按键与 LED。

## 当前进度

- **原理图完成**：Block / 光口 / 时钟 / 电平转换 / 电源 / PS 外设等分页全部完成；全板网表已导出核查，修复了拷贝页（P08）的离页网络误并——128 对离页连接器 + 128 个网络标签批量改名（A_ → B_），网表连接关系可追溯。
- **Allegro 布局中**：光口笼子封装（SFP+ 2×4 cage、QSFP+ cage）已放置，ratsnest 连线显示到核心板的互连走向；后续继续布局布线与约束。

![Allegro 布局工作区：光口笼子已放置，布局进行中](/assets/shots/zu07-layout.webp)

> 进度说明：以上截图来自 Cadence OrCAD / Allegro 工程的临时只读副本，未改动工程原件；本页仅展示截图，不公开工程源文件与完整 BOM。
