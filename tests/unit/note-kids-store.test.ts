/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样数据，测试里按需读 */
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { headBoxes } from '../../src/core/map/note-kids'
import { useAppStore } from '../../src/stores/app'
import { useCampaignStore } from '../../src/stores/campaign'
import { useMapStore } from '../../src/stores/map'

const F = 'trpg-assistant'
const official = new Proxy({}, { get: (_t, k) => (k === 'then' ? undefined : async (r: { data?: unknown }) => structuredClone(r?.data ?? r)) })
const later = (): unknown => new Proxy(() => new Promise(() => undefined), { get: (_t, k) => (k === 'then' || typeof k === 'symbol' ? undefined : k === 'generation' ? 1 : later()) })
function open() {
  setActivePinia(createPinia())
  vi.spyOn(useAppStore(), 'svc').mockReturnValue(new Proxy({}, { get: (_t, k) => (k === 'rules' ? { get: () => null } : k === 'backend' ? { kernel: { session: async () => official } } : later()) }) as never)
  const c = useCampaignStore(); c.owner = { ownerKey: `w${Math.random()}` } as never
  c.workspace = { ruleId: 'dnd5e2014', data: { kernel: { actors: [] }, map: { folders: [], journal: [], noteLinks: [], relLinks: [], positions: [], groups: [], sources: [], scenes: [], layers: [] } } } as never
  const map = useMapStore(); map.setSight('full')
  const block = (): any => (c.workspace as any).data.map
  /** 名字树：下级缩在上一层里。 */
  const tree = (): string[] => {
    const b = block(), out: string[] = []
    const walk = (folder: string | null, d: number): void => {
      for (const f of b.folders.filter((x: any) => x.folder === folder)) { const head = [...headBoxes(b)].find(([, x]) => x === f)?.[0]; out.push(`${'  '.repeat(d)}${head ? `@${f.name}` : `[${f.name}]`}`); walk(f._id, d + 1) }
      for (const n of b.journal.filter((x: any) => x.folder === folder)) if (!b.folders.some((f: any) => f._id === folder && f.flags?.[F]?.note === n._id)) out.push(`${'  '.repeat(d)}${n.name}`)
    }
    walk(null, 0)
    return out
  }
  return { map, block, tree }
}
beforeEach(() => { (globalThis as { window?: unknown }).window ??= globalThis })
async function church() {
  const w = open(), head = await w.map.createNote({ name: '教堂', top: true, entries: ['教堂正文'] }), a = await w.map.createNote({ name: '门厅', under: head, entries: ['门厅正文'] }), b = await w.map.createNote({ name: '圣堂', under: head, entries: ['圣堂正文'] })
  return { ...w, head, a, b }
}

describe('笔记带下级：走存档', () => {
  it('自己写的笔记能写下级；同一篇只建一个文件夹', async () => {
    const w = await church()
    expect(w.tree()).toEqual(['@教堂', '  门厅', '  圣堂'])
    expect(w.block().folders).toHaveLength(1)
  })
  it('改名、拿光下级、撤销', async () => {
    const w = await church()
    w.map.renameNoteAt(w.head, '大教堂')
    expect(w.block().folders[0].name).toBe('大教堂')
    w.map.placeNoteAt(w.a, { folder: null, before: null })
    const before = JSON.stringify(w.block()), undo = w.map.placeNoteAt(w.b, { folder: null, before: null })
    expect(w.block().folders).toEqual([])
    expect(w.tree().sort()).toEqual(['圣堂', '大教堂', '门厅'])
    undo()
    expect(JSON.stringify(w.block())).toBe(before)
  })
  it('放到一篇身上 = 装进去；撤销逐字一样', async () => {
    const w = await church(), other = await w.map.createNote({ name: '墓地', top: true })
    const before = JSON.stringify(w.block()), made = await w.map.underNote(other, (raw, folder) => ({ ...raw, journal: (raw.journal as any[]).map((n) => (n._id === w.a ? { ...n, folder } : n)) }))
    expect(w.tree()).toEqual(['@教堂', '  圣堂', '@墓地', '  门厅'])
    made.undo()
    expect(JSON.stringify(w.block())).toBe(before)
  })
  it('复制带着下级；删「只删这篇」下级提一层，撤销逐字一样', async () => {
    const w = await church()
    w.map.duplicateNote(w.head)
    expect(w.tree()).toEqual(['@教堂', '  门厅', '  圣堂', '@教堂（副本）', '  门厅', '  圣堂'])
    const before = JSON.stringify(w.block()), undo = w.map.deleteNoteUndoable(w.head)
    expect(w.tree()).toEqual(['@教堂（副本）', '  门厅', '  圣堂', '门厅', '圣堂'])
    undo()
    expect(JSON.stringify(w.block())).toBe(before)
  })
  it('导出再导回：层级和那一格都在，编号换了的跟着换', async () => {
    const w = await church(), inner = await w.map.createNote({ name: '祭坛', under: w.b })
    void inner
    const text = w.map.exportFolderText(w.block().folders.find((f: any) => f.flags[F].note === w.head)._id).text, want = w.tree()
    await w.map.importJournal(text)
    expect(w.tree()).toEqual([...want, ...want])
    expect(headBoxes(w.block()).size).toBe(4)
    const fresh = open()
    await fresh.map.importJournal(text)
    expect(fresh.tree()).toEqual(want)
    expect(JSON.stringify(fresh.block().journal.map((n: any) => [n.name, n.pages[0].flags[F].entries]))).toBe(JSON.stringify(w.block().journal.slice(0, 4).map((n: any) => [n.name, n.pages[0].flags[F].entries])))
  })
  it('没有带下级的：导出和以前一样，只有日志', async () => {
    const w = open(), id = await w.map.createNote({ name: '甲', top: true })
    expect((JSON.parse(w.map.exportNotesText(new Set([id]))) as any[]).every((x) => Array.isArray(x.pages))).toBe(true)
  })
})
