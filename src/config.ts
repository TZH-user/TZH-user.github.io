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
  tagline: '服务器单板硬件开发实习 · PCB 设计与板级调试',
  /** 首页与关于页共用的岗位及设计经历摘要 */
  intro: '2028 届，桂林电子科技大学导航工程本科在读。独立设计声学相机的四层主控板和 132 麦阵列板，核对 BOM 与贴装资料，跟进 SMT 贴片并完成回板调试。目前在做 ZU07 多光口载板的 Allegro 布局。',
  /** 邮箱 */
  email: 'mailto:1815222138@qq.com',
  /** 外链 */
  github: 'https://github.com/TZH-user',
  gitee: 'https://gitee.com/bending-the-willow-branches',
  /** 备案前引导（微信内打开提示） */
  wechatTip: '欢迎通过邮件联系我，交流硬件开发实习、板卡设计或项目细节。',
} as const;

export type SiteConfig = typeof SITE;
