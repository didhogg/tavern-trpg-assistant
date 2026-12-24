// 笔记、关联、右栏这几份样式全插件一起生效：根上的样式名和别的页面重名，会把别人的排版压坏（.tr 压过人物“特性”弹窗）。
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'

const DIR = 'src/ui/styles', OURS = ['notes.css', 'object.css', 'related.css', 'tree.css', 'pick.css']
/** 单独一个样式名就生效的（不带上级），才会压到别人。 */
const alone = (f: string): Set<string> => new Set([...readFileSync(join(DIR, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(?:^|[},])\s*\.([\w-]+)(?=\s*[,{])/g)].map((m) => m[1]!))
it('新加的样式名不和别的页面重名', () => {
  const others = readdirSync(DIR).filter((f) => f.endsWith('.css') && !OURS.includes(f)), bad: string[] = []
  for (const o of OURS) { const mine = alone(o); for (const f of others) for (const c of alone(f)) if (mine.has(c)) bad.push(`${o} 和 ${f}：.${c}`) }
  expect(bad).toEqual([])
})
