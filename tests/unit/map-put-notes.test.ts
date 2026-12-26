// 放笔记（稿 §5.5.2、§5.5.7）：几篇一起放到一个东西上、一篇放到几处、地图上点空白处放图钉、图钉换一篇；都是一次撤销逐字回去。标题前面的框不进正文。
import { computed, shallowRef } from 'vue'
import { getSchema } from '@tiptap/core'
import { EditorState } from '@tiptap/pm/state'
import type { DecorationSet } from '@tiptap/pm/view'
import { describe, expect, it, vi } from 'vitest'
import { refKey } from '../../src/core/map/refs'
import { useMapNotes } from '../../src/stores/map-notes'
import { entriesToDoc } from '../../src/core/map/note-doc'
import { NoteHeads, type Heads } from '../../src/ui/map-next/notes/heads'
import { noteSchema } from '../../src/ui/map-next/notes/schema'

type Row = Record<string, unknown>
const F = 'trpg-assistant', who = { kind: 'actor', actor: 'k1' } as const, other = { kind: 'actor', actor: 'k2' } as const
const note = (id: string, pages = 1): Row => ({ _id: id, name: id, pages: Array.from({ length: pages }, (_, i) => ({ _id: `${id}p${i + 1}`, name: `${id}第${i + 1}页` })) })
function rig(failOn?: string) {
  const block = shallowRef<Row>({ scenes: [{ _id: 'S', name: '海', width: 400, height: 300, notes: [{ _id: 'OLDPIN', entryId: 'A', pageId: null, x: 9, y: 8, text: '起过名', texture: { src: 'x' }, flags: { [F]: { pin: true } } }] }, { _id: 'S2', name: '城', width: 100, height: 100 }], layers: [], folders: [], journal: [note('A'), note('B'), note('C', 3)] }), writes = vi.fn()
  const write = (fn: (m: unknown) => Row): void => { writes(); block.value = fn(block.value) }
  const edit = async (id: string, change: (s: Row) => Row, ensure?: () => void, also?: (m: Row) => Row): Promise<void> => { if (id === failOn) throw new Error('官方校验没过'); ensure?.(); write((m) => { const b = m as Row, next = { ...b, scenes: (b.scenes as Row[]).map((s) => (s._id === id ? change(s) : s)) }; return also ? also(next) : next }) }
  const api = useMapNotes({ raw: computed(() => block.value), readOnly: computed(() => false), allLayers: computed(() => []), scenes: computed(() => block.value.scenes), write, edit, kernelFolder: async (o: unknown) => o, kernelJournal: async (d: Row) => d, storeBytes: async () => null } as never)
  return { api, writes, now: () => JSON.stringify(block.value), pins: (i: number) => (((block.value.scenes as Row[])[i]!.notes ?? []) as Row[]).map((p) => [p.entryId, p.pageId, p.x, p.y]), on: (h: typeof who | typeof other) => api.heldRowsOf(h) }
}

describe('几篇放到一个东西上', () => {
  it('一次写入，照勾的先后；好几页的日志只放勾的那一篇；撤销逐字回去', () => {
    const r = rig(), was = r.now(), undo = r.api.carryNotes([{ note: 'B', page: null }, { note: 'C', page: 'Cp2' }, { note: 'A', page: null }], who)
    expect(r.writes).toHaveBeenCalledOnce(); expect(r.on(who)).toEqual([{ note: 'B', page: null }, { note: 'C', page: 'Cp2' }, { note: 'A', page: null }]); undo(); expect(r.now()).toBe(was)
  })
  it('勾着的时候被删了一篇：整个不写', () => { const r = rig(), was = r.now(); expect(() => r.api.carryNotes([{ note: 'A', page: null }, { note: '没了', page: null }], who)).toThrow(); expect(r.now()).toBe(was) })
})

describe('一篇放到几处', () => {
  const u = { note: 'A', page: null }
  it('两个人物、两张图上三个位置：各处都有，原来的图钉不动，撤销一次全回去', async () => {
    const r = rig(), was = r.now(), undo = await r.api.putNote(u, { holders: [who, other], spots: [{ scene: 'S', x: 10, y: 20 }, { scene: 'S2', x: 5, y: 6 }, { scene: 'S', x: 30, y: 40 }] })
    expect(r.on(who)).toEqual([u]); expect(r.on(other)).toEqual([u]); expect(r.pins(0)).toEqual([['A', null, 9, 8], ['A', null, 10, 20], ['A', null, 30, 40]]); expect(r.pins(1)).toEqual([['A', null, 5, 6]]); undo(); expect(r.now()).toBe(was)
  })
  it('日志里的一篇：图钉指着那一页', async () => { const r = rig(); await r.api.putNote({ note: 'C', page: 'Cp3' }, { holders: [], spots: [{ scene: 'S2', x: 1, y: 2 }] }); expect(r.pins(1)).toEqual([['C', 'Cp3', 1, 2]]) })
  it('第二张图没写成：第一张图上的也收回来，一处都不留', async () => { const r = rig('S2'), was = r.now(); await expect(r.api.putNote(u, { holders: [who], spots: [{ scene: 'S', x: 1, y: 1 }, { scene: 'S2', x: 2, y: 2 }] })).rejects.toThrow('官方校验'); expect(r.now()).toBe(was) })
})

it('图钉换一篇：只换指着谁，位置、起过的名字、作者带来的格子都在；撤销逐字回去', async () => {
  const r = rig(), was = r.now(), undo = await r.api.repointPin('S', 'OLDPIN', { note: 'C', page: 'Cp1' }), p = (JSON.parse(r.now()) as { scenes: Array<{ notes: Row[] }> }).scenes[0]!.notes[0]
  expect(p).toEqual({ _id: 'OLDPIN', entryId: 'C', pageId: 'Cp1', x: 9, y: 8, text: '起过名', texture: { src: 'x' }, flags: { [F]: { pin: true } } }); undo(); expect(r.now()).toBe(was)
})

it('标题前面的框：每个有字的标题一个，勾着的和没勾的分得开；不给就没有；正文一个字不变', () => {
  const doc = getSchema(noteSchema()).nodeFromJSON(entriesToDoc(['头一段', { type: 'entries', name: '前门', entries: ['锁着', { type: 'entries', name: '后门', entries: ['开着'] }] }])), state = EditorState.create({ doc })
  const heads: Heads = { n: 0, on: (n) => n === '后门', flip: () => undefined }, seen = (h: Heads | undefined): string[] | null => {
    const plugin = (NoteHeads(() => h).config.addProseMirrorPlugins as () => Array<{ props: { decorations: (s: EditorState) => DecorationSet | null } }>)()[0]!, set = plugin.props.decorations(state)
    return set ? set.find().map((d) => `${doc.resolve(d.from).parent.textContent}:${String((d.spec as { key: string }).key.split(':')[1])}`) : null
  }
  expect(seen(heads)).toEqual(['前门:false', '后门:true']); expect(seen(undefined)).toBeNull(); expect(state.doc.eq(doc)).toBe(true)
})
it('放笔记时能不能选：图钉只放一篇，地点、图块、地图、空白处照旧；书、楼层说得出为什么', async () => {
  const { noPut } = await import('../../src/ui/map-next/notes/pick-notes'), at = (field: string): string => refKey({ kind: 'embedded', scene: 'S', field, id: 'x' })
  expect(noPut(at('notes'))).toBe('图钉只放一篇，点旁边的空白处另放一个'); expect([at('tiles'), refKey({ kind: 'feature', layer: 'L', feature: 'f' }), refKey({ kind: 'scene', scene: 'S' }), refKey(who), 'spot:S:1:2'].map((k) => noPut(k))).toEqual([null, null, null, null, null])
  expect(noPut(refKey({ kind: 'scene', scene: 'S', level: 'L2' }))).toBe('放到这张地图上'); expect(noPut(refKey({ kind: 'entry', set: 'cn', prop: 'book', hash: 'PHB' }))).toBe('笔记放不到书上')
}, 30_000)
