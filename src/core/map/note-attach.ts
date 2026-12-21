// 把一篇笔记（整篇或指定页）挂到一个持有者上 / 解除（P8-5E E1，规划 §1.2）：纯函数，输入原样地图块，交回新地图块，由调用方一次提交。
//   一条关系只有一个写入位置：
//     要素（含来源对象）整篇   → 原生槽 properties.note（来源对象走来源修改，content/write.setFeatureProps）
//     地图整篇 / 一页          → Scene.journal（+ journalEntryPage），主槽被另一篇占着或要挂多页时才用扩展
//     其余（指定页、人物、物品、条目、图块…、地图的追加笔记） → map.noteLinks[]
//   换范围是一次明确的替换：旧位置同次清掉，不会两处都有，也不会解除后旧关系复活。
//   用到临时页号（#序号）时，在同一次提交里先给原页补真编号、更新旧指向（journal.stabilizePages）。
import { setFeatureProps } from './content/write'
import { pageIdsOf, stabilizePages } from './journal'
import { readNoteLinks, setScope } from './note-links'
import { refKey, type HolderRef } from './refs'

type Row = Record<string, unknown>
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const list = (v: unknown): Row[] => (Array.isArray(v) ? v.filter(isObject) as Row[] : [])

export interface AttachDeps {
  newId: () => string
  /** 要素（含来源对象）原生槽里现在挂着的笔记编号：来源对象的值在内容读取里，不在原样地图块里，所以由调用方读。 */
  nativeNotes: (holder: Extract<HolderRef, { kind: 'feature' }>) => string[]
  /** 调用方当时看到的这篇笔记各页编号（含 #序号）：补号前用它核对原页没变。不给 = 现在的。 */
  expectPages?: readonly string[]
}
export type Scope = 'whole' | readonly string[] | null

export function setHolderScope(block: Row, holder: HolderRef, note: string, scope: Scope, deps: AttachDeps): Row {
  const target = list(block.journal).find((n) => n._id === note)
  if (scope !== null && !target) throw new Error('笔记不存在')
  let journal: unknown[] = Array.isArray(block.journal) ? block.journal : []
  let pages: readonly string[] | null = scope === 'whole' || scope === null ? null : scope
  // 指定页里有临时页号：同一次提交里补真编号
  if (pages?.some((p) => p.startsWith('#'))) {
    const r = stabilizePages(journal, note, deps.expectPages ?? pageIdsOf(target), deps.newId)
    journal = r.journal
    pages = pages.map((p) => r.map[p] ?? p)
  }
  if (pages) {
    const have = new Set(pageIdsOf((journal as Row[]).find((n) => n._id === note)))
    const missing = pages.filter((p) => !have.has(p))
    if (missing.length) throw new Error('指定的页已经不在这篇笔记里了')
    scope = pages.length ? pages : null // 补号之后用真编号
  }
  let next: Row = { ...block, journal }
  const wholeNative = scope === 'whole'
  let links = readNoteLinks(block.noteLinks)
  const moveLinks = (s: Scope): void => { links = setScope(links, holder, note, s === null ? null : s === 'whole' ? 'whole' : s) }

  switch (holder.kind) {
    case 'feature': {
      const now = deps.nativeNotes(holder)
      const has = now.includes(note)
      if (wholeNative) { if (!has) next = setFeatureProps(next, holder.layer, [holder.feature], { note: [...now, note] }); moveLinks(null) }
      else { if (has) { const rest = now.filter((x) => x !== note); next = setFeatureProps(next, holder.layer, [holder.feature], { note: rest.length ? rest : undefined }) }; moveLinks(scope) }
      break
    }
    case 'scene': {
      const scenes = list(next.scenes)
      const s = scenes.find((x) => x._id === holder.scene)
      if (!s) throw new Error('这张地图已经不在了')
      const main = typeof s.journal === 'string' && s.journal ? s.journal : null
      const single = pages && pages.length === 1 ? pages[0]! : null
      const wantNative = (wholeNative || single) && (main === null || main === note)
      const patch = (j: string | null, p: string | null): Row[] => scenes.map((x) => (x === s ? { ...x, journal: j, journalEntryPage: p } : x))
      if (wantNative) { next = { ...next, scenes: patch(note, wholeNative ? null : single) }; moveLinks(null) }
      else {
        if (main === note) next = { ...next, scenes: patch(null, null) }
        moveLinks(scope)
      }
      break
    }
    default: moveLinks(scope)
  }
  return links.length || Array.isArray(block.noteLinks) ? { ...next, noteLinks: links } : next
}

/** 一个持有者现在挂着哪些笔记（原生槽 + 扩展合并读取）：整篇 / 指定页。 */
export function heldBy(block: Row, holder: HolderRef, nativeNotes: (h: Extract<HolderRef, { kind: 'feature' }>) => string[]): Array<{ note: string; scope: 'whole' | string[] }> {
  const out = new Map<string, 'whole' | string[]>()
  if (holder.kind === 'feature') for (const id of nativeNotes(holder)) out.set(id, 'whole')
  if (holder.kind === 'scene') {
    const s = list(block.scenes).find((x) => x._id === holder.scene)
    if (s && typeof s.journal === 'string' && s.journal) out.set(s.journal, typeof s.journalEntryPage === 'string' && s.journalEntryPage ? [s.journalEntryPage] : 'whole')
  }
  const hk = refKey(holder)
  for (const l of readNoteLinks(block.noteLinks)) {
    if (refKey(l.holder) !== hk) continue
    const cur = out.get(l.note)
    if (cur === 'whole') continue
    if (!l.page) { out.set(l.note, 'whole'); continue }
    out.set(l.note, [...(cur ?? []), l.page])
  }
  return [...out].map(([note, scope]) => ({ note, scope }))
}
