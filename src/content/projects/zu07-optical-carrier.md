---
title: 基于 ZU07 MPSoC 的高速光互连与时序分发载板
group: hardware
tier: featured
weight: 5
period: 2026.12 ~ 至今 · 在研
tags: [Cadence OrCAD, Allegro, ZU07 MPSoC, SFP+, QSFP+, 时钟分发, 高速接口]
cover: /assets/diagrams/zu07-carrier.svg
coverAlt: 架构图：QSFP+ 恢复时钟经 GT_REFCLK_OUT_P/N 送入 LMK00304，扇出 4 路差分时钟到 GTH_223–226 驱动 2×2×4 SFP+ 共 16 口；CDCM61002 提供 25 MHz 本地参考
summary: 面向多光口光互连与时间同步的在研载板——2×2×4 SFP+ 共 16 口 + 1 路 QSFP+（4 通道）；QSFP+ 恢复时钟经 GT_REFCLK_OUT_P/N 送入 LMK00304，四路扇出到 GTH Quad 223–226 驱动 16 口 SFP+ 时钟分发；本地 25 MHz 晶振 + CDCM61002 提供参考；配套 TXS0108E 跨压域管理总线；原理图完成，Allegro 布局中。
metrics:
  - { label: 光口规模, value: 16 口 SFP+ + QSFP+ 4 通道 }
  - { label: 时钟路径, value: QSFP+ 恢复 → LMK00304 → 4×GTH }
  - { label: 本地参考, value: 25 MHz + CDCM61002 }
  - { label: 当前进度, value: 原理图完成 · 布局中 }
repoNote: 在研项目，原理图与布局源文件暂不公开；本页截图取自 Cadence OrCAD / Allegro 工程只读副本。
---

## 背景与我的角色

个人在研项目：面向多光口光互连与时间同步（White Rabbit 方向）的载板。以 MZU07A（ZU07 MPSoC）核心板为计算核心，自主完成载板原理图设计、全板网表核查，以及当前进行中的 Allegro 布局。这是从"FPGA + 板卡"转向"高速接口 + 时序分发"的一次完整板级设计练习。

## 系统架构

页首为时钟分发链路框图（据 OrCAD 原理图与网表 `pstxnet` 整理）；本节下方为载板系统框图（Rev D）。核心板 MZU07A 经三组 FX10A 系列 BTB 连接器引出信号：**上方 168P（BANK28&67&68，PL GPIO 1.8 V，光模块管理）**、**左侧 140P（BANK22&34&22&35&22&66&22&27，高速数据）**、**右侧 168P（BANK50&51&52&65，PS MIO / JTAG / GT 时钟）**；载板对外提供 **2 个 2×4 SFP+ 笼子（每笼 8 口，共 16 口）**与 **1 路 QSFP+（4 通道）**，并配套 QSFP+ 恢复时钟分发、管理总线电平转换、电源与调试接口。

![载板系统框图（Block Diagram Rev D · 2026-12-19）：光口模块、电源与调试、时钟子模块](/assets/shots/zu07-block.webp)

## 技术要点

### 1. 时钟分发：QSFP+ 恢复时钟 → LMK00304 → 16 口 SFP+

按网表逐条核对（网络名与连接关系均来自 `pstxnet`）：

1. **本地参考**：25 MHz 有源晶振 → CDCM61002（XIN）。`OUT0_P/N` 送 LMK00304 的 `CLKIN0`；`OUT1_P/N` 经 100 nF 电容（C262/C263）AC 耦合，输出 `GTH_227_CLKP0/N0`（CON1 J3_B21/B22），作为 QSFP+ 所在 GTH Quad 227 的本地参考时钟。
2. **恢复时钟**：QSFP+ 的 4 路 SerDes 接入 ZU07 收发器，由 CDR 恢复出的时钟经 `GT_REFCLK_OUT_P/N` 从核心板引出（CON1 J3_B4/B5）→ 送入 LMK00304 的 `CLKIN1`（`*CLKIN1/CLKIN1`）。
3. **时钟源选择**：LMK00304 的 `CLKIN_SEL[1:0]`——`CLKIN_SEL0` 由 FPGA GPIO（CON1 J2_B84）控制，`CLKIN_SEL1` 由 SW5 拨码控制；`00` = CLKin0 本地 CDCM，`01` = CLKin1 恢复时钟，`1X` = OSCin（本板未接晶振，禁用）。原理图红字注明："IO 控制时钟选择时不得拉低 A6"。
4. **四路扇出到 16 口 SFP+**：LMK00304 四路差分输出 `CLKOUTA0 / A1 / B0 / B1` 各经 100 nF 电容（C270/C268/C266/C264 及对应 N 端）AC 耦合，输出 `GTH_226 / 225 / 224 / 223_CLKP0/N0`（CON1）→ ZU07 的 4 个 GTH Quad（每 Quad 4 路）→ 驱动 2 个 2×4 SFP+ 笼子共 **16 口** 作为时钟分发输出。

![OrCAD 原理图 · 参考时钟树页（P11_PL_CLOCK）：CDCM61002 → LMK00304 → GTH_227 / GTH_223–226](/assets/shots/zu07-clock.webp)

### 2. 光口规模与高速通道

- **2 个 2×4 SFP+ 笼子**（J1 / J2）：每笼 8 口（LA–LD / TA–TD），每口 1 路 TX + 1 路 RX，共 **16 口 SFP+**；
- **1 路 QSFP+**（J3，38 pin）：4 路 TX + 4 路 RX = **4 通道**；
- 每个 2×4 光口笼视为一个模块：高速串行数据经**左侧座子**（GTH 收发器）连接核心板，管理信号经**上方座子**（PL GPIO，TXS0108E 电平转换）连接；
- 全部高速差分对（SFP+ 16 口 × 4 根、QSFP+ 4 通道 × 4 根）逐一核对到核心板 BTB 引脚，光口笼子封装（2×4 SFP+ cage、QSFP+ cage）按组配套。
- 方向：**QSFP+ 为恢复时钟输入（入）**；**2 个 2×4 SFP+ 笼子的 16 口为时钟分发输出（出）**——恢复时钟经 LMK00304 去抖/扇出后，经 `GTH_223~226_CLKP0/N0` 送入 GTH Quad 223–226 的参考输入，驱动这 16 口 SFP+ 输出。

### 3. 光模块管理总线跨压域转换

**TXS0108E ×17**（U1–U16 服务 SFP+ 16 口管理，U17 服务 QSFP+ 管理；分 A / B / C 三页），完成 3.3 V ↔ 1.8 V 跨压域转换后接入上方座子（PL GPIO，1.8 V 侧）；管理信号 I²C、TX_DISABLE、TX_FAULT、RX_LOS、MOD_ABS、RS0/RS1 成组接入；每路离页连接器与网络标签按组命名（A_ / B_ / C_ 前缀），避免跨页同名网络误并。

### 4. 电源与调试接口

**电源**：DC 12 V 经电源座 U27 → 电源开关 J6 → 保险丝 F1/F2 → LC 滤波 L42/L43 得 VIN_12V（10 pin，另 GND 64 pin），沿同一水平线经左侧座子直接进核心板；两路 **TPS54327 Buck**（U25 → VCC_3V3、U26 → VCC_1V8）的使能 FUN_PWR_EN 由核心板经右侧座子控制。

**PS 侧外设**：RGMII（MIO64–MIO77 / MDC-MDIO）→ RTL8211FD（U21，25 MHz 晶振 X2，内置网络变压器）；UART0（MIO34/MIO35）→ CP2104（U22）→ Mini USB；JTAG（6×2）→ JT1；按键 / LED / 复位（MIO44/MIO45、MIO17/MIO23、PS_SRST_B · MR_MODE）。原 Block 图中的 TF、CAN、USB3.0、M.2 SATA、DP、PL ETH、PCIe、M.2 PCIe 等载板侧未再使用。

## 当前进度

- **原理图完成**：Block / 光口 / 时钟 / 电平转换 / 电源 / PS 外设等分页全部完成；全板网表已导出核查，修复了拷贝页（P08）的离页网络误并——128 对离页连接器 + 128 个网络标签批量改名（A_ → B_），网表连接关系可追溯。
- **Allegro 布局中**：光口笼子封装（SFP+ 2×4 cage、QSFP+ cage）已放置，ratsnest 连线显示到核心板的互连走向；后续继续布局布线与约束。

![Allegro 布局工作区：光口笼子已放置，布局进行中](/assets/shots/zu07-layout.webp)

> 进度说明：以上截图来自 Cadence OrCAD / Allegro 工程的临时只读副本，未改动工程原件；本页仅展示截图，不公开工程源文件与完整 BOM。
