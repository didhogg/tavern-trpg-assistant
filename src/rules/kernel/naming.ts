// 小窗交回的东西统一按作者编号起名（一个出口，不分类型、不分命令）：
// 作者编号（与 Plutonium 写进物品的 flags 同形）→ refMapperFor（存档用的同一个，官方 / 自制都认）
// → 本战役【库】里看得见的这一条 → 它在本战役语言里的名字。
// 对不上（库里没有、本战役看不见）→ null，调用方按自己的规则处理（显示原名，或当作看不见去掉）。
import type { KernelRef } from '../../schemas/kernel'
import type { KernelRefFlags, KernelRefMapper } from '../../core/saves/split'
import type { CampaignLibrary } from '../../library/scopes'
import type { ScopedLibrary } from '../../library/scoped'
import type { EntryRef } from '../../library/scopes'
import type { LibraryView } from '../../library/revision'
import { refMapperFor } from './rebuild'

export interface Named { ref: KernelRef; label: string }
export type Namer = (id: KernelRefFlags) => Promise<Named | null>

type Row = { ref: EntryRef; item: unknown }
const keyOf = (r: EntryRef): string => `${r.set}|${r.prop}|${r.hash}`

/** 同一次显示请求按编号合并。这里只留下实际取过的名称。 */
export function namerOf(mapper: KernelRefMapper, rowsOf: (refs: EntryRef[]) => Promise<Row[]>): Namer {
  const cached = new Map<string, Promise<string | null>>()
  let batch: { refs: Map<string, EntryRef>; names: Promise<Map<string, string>> } | undefined
  return async (id) => {
    const ref = mapper(id)
    if (!ref) return null
    const key = keyOf(ref)
    let pending = cached.get(key)
    if (!pending) {
      if (!batch) {
        const refs = new Map<string, EntryRef>()
        const names = Promise.resolve().then(async () => {
          batch = undefined
          const rows = await rowsOf([...refs.values()])
          return new Map(rows.map(r => [keyOf(r.ref), String((r.item as { name?: unknown } | null)?.name ?? '')]))
        })
        batch = { refs, names }
      }
      batch.refs.set(key, ref)
      pending = batch.names.then(names => names.get(key) ?? null)
      cached.set(key, pending)
      pending.catch(() => { if (cached.get(key) === pending) cached.delete(key) })
    }
    const label = await pending
    return label === null ? null : { ref, label }
  }
}

export function namerFor(scoped: ScopedLibrary, library: CampaignLibrary, view?: LibraryView): Namer {
  let pending: Promise<Namer> | undefined
  return async (id) => {
    pending ??= refMapperFor(scoped, library, view)
      .then(mapper => namerOf(mapper, async refs => (await scoped.fetch(library, refs, view, true)).flatMap(row => row.ok ? [row] : [])))
      .catch((error: unknown) => { pending = undefined; throw error })
    return (await pending)(id)
  }
}
