---
title: 低压低噪声 ±5 V 电源模块
group: hardware
tier: featured
weight: 15
period: 2026 · 基础工程设计
tags: [电源, 四层板, TPS5430, TPS7A4701, TPS7A3301, SIwave, DC IR Drop, 电源完整性]
cover: /assets/diagrams/low-noise-power.svg
coverAlt: 架构图：TPS5430 前级 DC-DC 预稳压与 TPS7A4701/TPS7A3301 后级 LDO 级联输出 ±5 V
summary: 面向射频前端的低噪声 ±5 V 电源模块——TPS5430 正压 Buck / 负压反相 Buck-Boost 预稳压 + TPS7A4701/TPS7A3301 低噪声 LDO 后级。四层板设计，SIwave 2026 R1 完成 DC IR Drop、EMI 扫描、近场与平面谐振仿真；实物已打样上电，±5 V 输出正常。
metrics:
  - { label: 输出电压, value: ±5 V }
  - { label: 目标电流, value: 0.75 A / 路 }
  - { label: 板卡, value: 四层板 }
  - { label: 板级仿真, value: SIwave 2026 R1 }
repoNote: 库存档的课程设计工程；本页仅展示截图与测试结果，不公开工程源文件与完整 BOM。
---

## 背景与我的角色

基础工程设计个人项目：面向射频前端的低噪声双极性电源模块。从方案比较、器件选型、反馈网络计算、四层 PCB 布局布线，到 SIwave 板级仿真与实物打样测试，独立完成整块板卡的设计闭环。

## 系统方案

采用"前级 DC-DC 预稳压 + 后级低噪声 LDO"级联结构：前级承担主要压差与效率，后级负责纹波抑制与精密稳压。

- **正压支路**：TPS5430 Buck 预稳压 → TPS7A4701 低噪声 LDO → +5 V
- **负压支路**：TPS5430 反相 Buck-Boost 预稳压 → TPS7A3301 负压低噪声 LDO → −5 V
- 设计目标：每路 **0.75 A**；有效输入范围由正压最低输入、负压支路器件应力、输入电容耐压与 LDO 压差共同约束（不直接拿芯片 5.5–36 V 标称范围当模块指标）
- 反馈网络核算：10 kΩ / 3.24 kΩ 分压对应约 4.99 V 而非原设想的 5.3 V——这一偏差在设计文档里显式修正，中间电压与压差余量按实际阻值重新核算

![嘉立创 EDA 原理图（正负压支路、反馈网络与器件选型）](/assets/shots/lvpower-sch.webp)

## 四层板与 SIwave 板级仿真

PCB 采用四层叠层（顶层 / 两个内层 / 底层；外层铜厚约 0.035 mm、内层约 0.015 mm）。使用 **SIwave 2026 R1** 完成 DC IR Drop 分析（电压分布 / 电流密度 / 过孔电流 / 功耗）、EMI Scanner 规则扫描、近场仿真与平面谐振分析。

![PCB 顶层布局（嘉立创 EDA 导出）](/assets/shots/lvpower-board-top.webp)
![PCB 底层布局（嘉立创 EDA 导出）](/assets/shots/lvpower-board-bottom.webp)

### 电压分布（DC IR Drop）

![SIwave 顶层电压分布](/assets/shots/lvpower-si-voltage.webp)

### 电流密度

![SIwave 顶层电流密度分布](/assets/shots/lvpower-si-current.webp)

### 过孔电流

![SIwave 过孔电流分布](/assets/shots/lvpower-si-via.webp)

**仿真结论与边界（如实记录）**

- 仿真云图用于定位高 di/dt 环路、铜箔窄颈、过孔集中区与参考平面不连续位置，是布局优化依据，不替代节点压降与温升实测；
- DC IR Drop 的激励设置为多个 0.25 A 电流源，用于观察趋势，不等同于 0.75 A 满载实测；
- 平面谐振首阶模态约 **0.665 GHz**（Q ≈ 47.9），高于 TPS5430 开关基波，提示电源平面与去耦布局需保持低阻抗；
- EMI Scanner 未发现"关键信号跨分割 / I/O 滤波距离"违规，但提示去耦电容密度与距离、电源过孔密度、参考平面重叠等风险项，已列为后续优化点。

## 实物与初步测试

PCB 打样与焊接完成；万用表确认正负输出正常。纹波用示波器初测（按截图统计栏读数整理）：

| 条件 | 峰峰值 | 有效值 |
|---|---|---|
| 空载 +5 V | 约 2.50 mV | 约 1.22 mV |
| 空载 −5 V | 约 2.81 mV | 约 1.97 mV |
| 带载 +5 V | 约 5.31 mV | 约 1.48 mV |
| 带载 −5 V | 约 3.43 mV | 约 1.34 mV |

![电源模块实物正面](/assets/shots/lvpower-proto-front.webp)
![电源模块实物背面](/assets/shots/lvpower-proto-back.webp)

> 边界声明：纹波截图未完整记录负载电流、探头接法与带宽限制，0.75 A 满载、温升与 µV RMS 输出噪声测试尚未完成；以上纹波只作样机初步证据，不作为"低噪声指标已达标"的结论。

## 成果

- 原理图、四层 PCB、网表与 SIwave 仿真（DC IR Drop / EMI / 近场 / 平面谐振）全链完成
- 实物已打样并焊缝，±5 V 输出正常，空载/带载纹波处于毫伏量级（初步）
- 设计取舍与边界全部成文：反馈网络核算、器件应力、仿真条件与未完成测试项可追溯
