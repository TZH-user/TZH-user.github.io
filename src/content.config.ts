import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * 项目集合：新增项目 = 在 src/content/projects/ 新增一个 .md 文件，无需改组件。
 * slug 即文件名（不含扩展名），URL 为 /projects/<slug>/。
 */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    /** 展示分组：hardware = 硬件项目，test = 测试与仪器，other = 其他项目（折叠，不在首页出现） */
    group: z.enum(['hardware', 'test', 'other']),
    tier: z.enum(['featured', 'secondary']),
    /** 列表排序权重，越小越靠前 */
    weight: z.number().default(50),
    period: z.string(),
    tags: z.array(z.string()),
    cover: z.string().optional(),
    coverAlt: z.string().optional(),
    summary: z.string(),
    sourceRepo: z.string().optional(),
    sourceRepoCN: z.string().optional(),
    report: z.string().optional(),
    /** 量化指标条：详情页头部与首页卡片共用 */
    metrics: z
      .array(z.object({ label: z.string(), value: z.string() }))
      .default([]),
    /** 洛天依等第三方形象版权声明（有则详情页底部展示） */
    copyrightNote: z.string().optional(),
    /** 代码仓库尚未公开时显示的说明 */
    repoNote: z.string().optional(),
    /** 内置交互演示组件（真实数据可视化，渲染在正文之后，按数组顺序渲染多个） */
    demo: z.array(z.enum(['fir-wave', 'mod-threshold', 'acoustic-flow'])).optional(),
  }),
});

export const collections = { projects };
