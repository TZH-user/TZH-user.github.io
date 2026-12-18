/**
 * 站点全局配置：改这里即可更新全站联系方式与身份信息。
 * 2026-12：定位调整为硬件方向（单板硬件 / PCB 设计 / 板级仿真）。
 */
export const SITE = {
  /** 站点名（<title> 后缀） */
  title: '唐泽瀚 · 硬件方向',
  /** 首页主标题 */
  name: '唐泽瀚',
  /** 拼音名（英文场合） */
  nameEn: 'Tang Zehan',
  /** 一句话定位 */
  tagline: '硬件方向 · 单板硬件 / PCB 设计 / 板级仿真',
  /** 二维码落地页的一句话（About 页复用） */
  intro:
    '2028 届，桂林电子科技大学导航工程本科在读。方向：单板硬件 / PCB 设计 / 板级仿真——从原理图、PCB 布局布线、SIwave 板级仿真，到 BOM、打样贴片与板级调试的完整板卡闭环。做过四层声学相机主控板与十二悬臂阵列板、低噪声 ±5 V 电源模块，正在用 Cadence OrCAD / Allegro 设计 ZU07 多光口高速载板。',
  /** 邮箱 */
  email: 'mailto:1815222138@qq.com',
  /** 外链 */
  github: 'https://github.com/TZH-user',
  gitee: 'https://gitee.com/bending-the-willow-branches',
  /** 备案前引导（微信内打开提示） */
  wechatTip: '本站直连国内节点；若微信内加载异常，点击右上角"在浏览器打开"。',
} as const;

export type SiteConfig = typeof SITE;
