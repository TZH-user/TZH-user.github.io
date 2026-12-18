export const GROUPS = {
  hardware: {
    label: '硬件项目',
    desc: '原理图 / PCB 布局 / 板级仿真 / 多光口高速载板与声学采集硬件',
  },
  test: {
    label: '测试与仪器',
    desc: '仪器自动化与硬件测试工具',
  },
  other: {
    label: '其他项目',
    desc: '软件与 AI 方向的早期项目（不在首页展示）',
  },
} as const;

export type GroupKey = keyof typeof GROUPS;
