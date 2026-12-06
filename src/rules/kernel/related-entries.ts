// 显示出口要的“文字出自哪些条目”：怪物还要带上它引用的传奇组（巢穴动作、区域效应的原文在那里，作者导入怪物时从传奇组取）。
// 传奇组编号由本战役作者小窗按作者自己的写法算（rawHashes，和库里“传奇组 ↔ 怪物”对照同一个入口，见 library/legendary-creatures.ts），不手拼。
import type { LibraryService } from '../../library/service'
import type { LibraryView } from '../../library/revision'
import type { CampaignLibrary, EntryRef } from '../../library/scopes'
import type { ScopedLibrary } from '../../library/scoped'
import type { KernelOpen } from './runtime-open'
import { kernelEntryOf } from './entry'

type Row = { ref: EntryRef; entry: unknown; zh: unknown | null }
type Pointer = { name?: unknown; source?: unknown }

export async function legendaryGroupRefs(service: LibraryService, codeSet: string, view: LibraryView, rows: Row[]): Promise<EntryRef[]> {
  const wants = rows.flatMap((row) => {
    // 指针取本战役语言的那份条目（库里的编号按它算）
    const p = ((row.zh ?? row.entry) as { legendaryGroup?: Pointer } | null)?.legendaryGroup
    return row.ref.prop === 'monster' && typeof p?.name === 'string' && typeof p.source === 'string' ? [{ set: row.ref.set, pointer: { name: p.name, source: p.source } }] : []
  })
  if (!wants.length) return []
  const hashes = await (await service.frameOf(codeSet, view)).call('rawHashes', 'legendaryGroup', wants.map((w) => w.pointer))
  return [...new Map(wants.flatMap((w, i) => hashes[i] ? [[`${w.set}|${hashes[i]}`, { set: w.set, prop: 'legendaryGroup', hash: hashes[i]! }]] : [])).values()]
}

/** 用同一版资料准备条目；启动完成后仍查自制包是否成功加载。 */
export async function entriesAt(scoped: ScopedLibrary, lib: CampaignLibrary, refs: EntryRef[], pinned: LibraryView, opened?: KernelOpen | Promise<KernelOpen>): Promise<{ status: 'complete'; rows: Array<{ ref: EntryRef; entry: unknown; zh: unknown | null; name: string | null }>; noEnglish: EntryRef[] } | { status: 'missing' | 'error'; error: string; rows: []; noEnglish: [] }> {
  if (!refs.length) return { status: 'complete', rows: [], noEnglish: [] }
  const view = pinned.forReadBatch()
  const fetched = await scoped.fetch(lib, refs, view)
  const session = await opened
  const work = []
  for (const [i, got] of fetched.entries()) {
    if (!got.ok) return { status: 'missing', error: `取不到 ${refs[i].hash}：${got.reason}`, rows: [], noEnglish: [] }
    const issue = session?.brewIssue(got.ref, got.version.altId, got.source)
    if (issue) return { status: 'error', error: issue, rows: [], noEnglish: [] }
    work.push({ got, ref: refs[i] })
  }
  const rows = []
  const noEnglish: EntryRef[] = []
  const batchSize = 8
  for (let i = 0; i < work.length; i += batchSize) {
    const ready = await Promise.all(work.slice(i, i + batchSize).map(async ({ got, ref }) => {
      const translated = await kernelEntryOf(scoped, lib.codeSet, got.ref, got.item, got.version.altId, view)
      return { got, ref, translated }
    }))
    for (const { got, ref, translated } of ready) {
      if (translated.noEnglish) noEnglish.push(ref)
      const name = (got.item as { name?: unknown } | null)?.name
      rows.push({ ref, entry: translated.entry, zh: translated.entry === got.item ? null : got.item, name: typeof name === 'string' && name.trim() ? name : null })
    }
  }
  return { status: 'complete', rows, noEnglish }
}
