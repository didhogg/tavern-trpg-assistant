// npm run assets:phosphor：从 @phosphor-icons/core（MIT）生成素材库「内置」分区用的图标目录（只 Regular 粗细，设计 §10.14 缺口 2）。
//   输出一个懒加载模块：分类、英文标签、每个图标的 SVG 内部内容；内置分区第一次打开才加载，不进主包。
//   分类用 Phosphor 自带的 categories；中文名是界面词典（src/core/assets/builtin/phosphor-labels.ts），不在这里。
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const { icons } = await import('@phosphor-icons/core')
const dir = `${root}node_modules/@phosphor-icons/core/assets/regular/`
const cats = [...new Set(icons.flatMap((i) => i.categories))].sort()
const rows = []
for (const i of icons) {
  const svg = await readFile(`${dir}${i.name}.svg`, 'utf8')
  const inner = /<svg[^>]*>([\s\S]*)<\/svg>/.exec(svg)?.[1]?.trim()
  if (!inner) throw new Error(`读不出 ${i.name}.svg`)
  rows.push([i.name, i.categories.map((c) => cats.indexOf(c)), i.tags.filter((t) => t !== '*new*' && t !== '*updated*'), inner])
}
const body = `// 由 tools/build-phosphor-catalog.mjs 从 @phosphor-icons/core 生成，不要手改。MIT，授权声明见 THIRD_PARTY_NOTICES.md。
export const PHOSPHOR_CATEGORIES: string[] = ${JSON.stringify(cats)}
/** [名字, 分类序号[], 英文标签[], SVG 内部内容]（viewBox 0 0 256 256，fill=currentColor）。 */
export const PHOSPHOR_ICONS: Array<[string, number[], string[], string]> = [
${rows.map((r) => `  ${JSON.stringify(r)},`).join('\n')}
]
`
await writeFile(`${root}src/core/assets/builtin/phosphor-regular.generated.ts`, body)
console.log('写好了', rows.length, '个图标', cats.length, '个分类')
