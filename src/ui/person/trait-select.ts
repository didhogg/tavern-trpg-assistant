// 特质勾选页的「组勾选」选择状态（只管选了哪些键，不管规则：核对官方选项仍在后端 normalize）。
// 一组 = 一张卡片：category 类别（整类）或 flat 列表（伤害类型、状态这种没有类别的）。组左上角是一个经典的三态复选框：
//   全勾 ☑ / 部分 ▣ / 空 ☐；一直点：全勾 → （下面逐项改成部分）→ 清空 → 恢复到打开时的选择 → 全勾……
// 选中集合里存「最粗的键」：整类全勾时只存类别键，个别项被取消时展开成逐项键；写入时后端会再去掉被整类覆盖的子项。
// 层级靠后端给的 parent（官方选项树的父节点），不按缩进猜。

export interface SelRow { key: string; parent?: string; selectable: boolean }
export interface SelIndex { rows: Map<string, SelRow>; kids: Map<string, string[]>; roots: string[]; allKey: string | null }
export type Tri = 'all' | 'some' | 'none'
export type Step = 'all' | 'none' | 'restore'

export function buildIndex(rows: SelRow[]): SelIndex {
  const map = new Map(rows.map((row) => [row.key, row]))
  const kids = new Map<string, string[]>()
  const roots: string[] = []
  for (const row of rows) {
    if (row.parent && map.has(row.parent)) kids.set(row.parent, [...(kids.get(row.parent) ?? []), row.key])
    else roots.push(row.key)
  }
  return { rows: map, kids, roots, allKey: rows.find((row) => row.key.endsWith(':ALL'))?.key ?? null }
}

const ancestorsOf = (idx: SelIndex, key: string): string[] => {
  const out: string[] = []
  for (let at = idx.rows.get(key)?.parent; at && idx.rows.has(at); at = idx.rows.get(at)?.parent) out.push(at)
  return out
}
/** 这个键下面的所有后代键（不含自己）。 */
export function subtree(idx: SelIndex, key: string): string[] {
  return (idx.kids.get(key) ?? []).flatMap((kid) => [kid, ...subtree(idx, kid)])
}
/** 这个键下面所有能勾的最底层项（自己没有子项且能勾时就是自己）。 */
export function leavesOf(idx: SelIndex, key: string): string[] {
  const kids = idx.kids.get(key) ?? []
  if (!kids.length) return idx.rows.get(key)?.selectable ? [key] : []
  return kids.flatMap((kid) => leavesOf(idx, kid))
}

/** 这一项现在算不算选中（整页「所有…」选了、上面某一层类别选了、自己选了、或者它下面全选了）。 */
export function isOn(idx: SelIndex, chosen: ReadonlySet<string>, key: string): boolean {
  if (idx.allKey && key !== idx.allKey && chosen.has(idx.allKey)) return true
  if (chosen.has(key) || ancestorsOf(idx, key).some((parent) => chosen.has(parent))) return true
  if (!idx.kids.has(key)) return false
  const leaves = leavesOf(idx, key)
  return leaves.length > 0 && leaves.every((leaf) => isOn(idx, chosen, leaf))
}

function put(idx: SelIndex, chosen: Set<string>, key: string, on: boolean): void {
  const row = idx.rows.get(key)
  if (!row) return
  if (!row.selectable) { for (const kid of idx.kids.get(key) ?? []) put(idx, chosen, kid, on); return }
  if (on) {
    for (const k of subtree(idx, key)) chosen.delete(k)
    chosen.add(key)
    // 同一类别下面全勾了就收成类别一个键（官方记「整类」，以后库里加新项也算）
    for (const parent of ancestorsOf(idx, key)) {
      if (!idx.rows.get(parent)?.selectable) continue
      if (leavesOf(idx, parent).every((leaf) => isOn(idx, chosen, leaf))) { for (const k of subtree(idx, parent)) chosen.delete(k); chosen.add(parent) }
    }
    return
  }
  // 取消：上面某一层整类选着时，先把那一层展开成逐项，再去掉这一项
  const hit = ancestorsOf(idx, key).find((parent) => chosen.has(parent))
  if (hit) {
    chosen.delete(hit)
    for (const leaf of leavesOf(idx, hit)) chosen.add(leaf)
  } else if (idx.allKey && chosen.has(idx.allKey) && key !== idx.allKey) {
    chosen.delete(idx.allKey)
    for (const root of idx.roots.filter((r) => r !== idx.allKey)) for (const leaf of leavesOf(idx, root)) chosen.add(leaf)
  }
  for (const k of [key, ...subtree(idx, key)]) chosen.delete(k)
}

/** 设一项选中 / 不选；返回新集合，不改原来的。 */
export function setOn(idx: SelIndex, chosen: ReadonlySet<string>, key: string, on: boolean): Set<string> {
  const next = new Set(chosen)
  put(idx, next, key, on)
  return next
}

/** 一组的三态（roots = 这一组最上层的键：类别卡 = [类别键]，flat 卡 = 它的各项）。 */
export function triState(idx: SelIndex, chosen: ReadonlySet<string>, roots: string[]): Tri {
  const leaves = roots.flatMap((root) => leavesOf(idx, root))
  if (!leaves.length) return 'none'
  const on = leaves.filter((leaf) => isOn(idx, chosen, leaf)).length
  return on === leaves.length ? 'all' : on === 0 ? 'none' : 'some'
}
export function countOn(idx: SelIndex, chosen: ReadonlySet<string>, roots: string[]): { on: number; total: number } {
  const leaves = roots.flatMap((root) => leavesOf(idx, root))
  return { on: leaves.filter((leaf) => isOn(idx, chosen, leaf)).length, total: leaves.length }
}
const sameLeaves = (idx: SelIndex, a: ReadonlySet<string>, b: ReadonlySet<string>, roots: string[]): boolean =>
  roots.flatMap((root) => leavesOf(idx, root)).every((leaf) => isOn(idx, a, leaf) === isOn(idx, b, leaf))

/** 点组复选框这一下该做什么：部分（和打开时不同）→ 清空；清空 → 恢复到打开时；全勾 → 清空；打开时就是部分 → 全勾。 */
export function nextStep(idx: SelIndex, chosen: ReadonlySet<string>, original: ReadonlySet<string>, roots: string[]): Step {
  const state = triState(idx, chosen, roots)
  if (state === 'some') return sameLeaves(idx, chosen, original, roots) ? 'all' : 'none'
  if (state === 'all') return 'none'
  return triState(idx, original, roots) === 'none' ? 'all' : 'restore'
}

export function applyStep(idx: SelIndex, chosen: ReadonlySet<string>, original: ReadonlySet<string>, roots: string[], step: Step): Set<string> {
  if (step === 'restore') {
    const scope = new Set(roots.flatMap((root) => [root, ...subtree(idx, root)]))
    return new Set([...[...chosen].filter((key) => !scope.has(key)), ...[...original].filter((key) => scope.has(key))])
  }
  let next = new Set(chosen)
  for (const root of roots) next = setOn(idx, next, root, step === 'all')
  return next
}
