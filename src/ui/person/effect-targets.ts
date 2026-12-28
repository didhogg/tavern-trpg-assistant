// 效果「改哪一项」的名字表（效果表展开里的改动列表、新建 / 编辑弹窗的下拉共用一份）。
// 取官方字段定义（person.fields 的字段树）：叶子字段里能写数字或公式的，名字 = 上一层名字 · 本项名字；界面不另写名单。
// 官方的「派生」字段（护甲加值、最低护甲……）本来就是效果的目标（效果在人物算数之前改它），所以也列；只有选项 / 文字 / 标签类（要的不是一个数）不列。
import type { Glossary, ShownField } from '../../rules/kernel/people'

export interface TargetOption { value: string; label: string }
export interface ChangeText { key: string; mode: string; value: string }

/** 下拉里的项：extraKeys = 已有改动里用到、字段树里没有的键（官方算出的字段、别的写法），原样列出来。 */
export function effectTargets(tree: ShownField | null | undefined, glossary: Glossary | null | undefined, extraKeys: string[] = []): TargetOption[] {
  const out: TargetOption[] = []
  const tables = glossary?.tables ?? {}
  // 键名 → 名字：属性 / 技能 / 工具 / 感官各自的官方名（字段本身没写名字时用）
  const names: Record<string, string> = { ...(tables.abilities ?? {}), ...(tables.skills ?? {}), ...(tables.tools ?? {}), ...(tables.senses ?? {}) } as Record<string, string>
  const walk = (n: ShownField, prefix: string): void => {
    const last = n.path.split('.').pop() ?? ''
    const here = n.label ? String(n.label) : names[last] ?? ''
    if (n.children) { n.children.forEach((c) => walk(c, here || prefix)); return }
    if (!(n.kind === 'number' || n.kind === 'formula')) return
    const own = n.label ? String(n.label) : names[last] ?? ''
    if (!own) return
    out.push({ value: n.path, label: prefix && prefix !== own ? `${prefix} · ${own}` : own })
  }
  if (tree) walk(tree, '')
  for (const key of extraKeys) if (key && !out.some((o) => o.value === key)) out.push({ value: key, label: key })
  return out
}

/** 展开里一条改动写成一句话：「力量 · 属性值 加 +2」。 */
export function changeLine(c: ChangeText, targets: TargetOption[], modes: Array<{ value: string; label: string }>): string {
  const target = targets.find((t) => t.value === c.key)?.label ?? c.key
  const mode = modes.find((m) => m.value === c.mode)?.label ?? c.mode
  return `${target} ${mode} ${c.value}`.trim()
}

/** 一条效果的改动写成话（一条一行）：效果页展开和状态药丸小窗共用。 */
export const changeLines = (changes: unknown, targets: Parameters<typeof changeLine>[1], modes: Parameters<typeof changeLine>[2]): string[] =>
  (Array.isArray(changes) ? changes as Array<{ key?: unknown; type?: unknown; value?: unknown }> : []).map((c) => changeLine({ key: String(c.key ?? ''), mode: String(c.type ?? 'add'), value: String(c.value ?? '') }, targets, modes))
