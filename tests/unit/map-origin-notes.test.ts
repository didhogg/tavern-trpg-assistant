// 原件笔记（支线 2 返工指令 §2、§3）：从原件现读、不进存档；动了才记一笔。自造数据，不用任何网站的样本。
import { computed, shallowRef } from 'vue'
import { describe, expect, it } from 'vitest'
import { useMapNotes } from '../../src/stores/map-notes'
import { pageHit } from '../../src/core/map/journal'
import { useMapRelations } from '../../src/stores/map-relations'
import { relEnvOf } from '../../src/core/map/rel-edit'
import { buildOriginDescriptions, descriptionColumns, descriptionNotes, originId, rowNotes, type DrawnList, type OriginNote } from '../../src/core/map/origin-notes'
import { linksOf } from '../../src/core/map/links-of'
import { refKey } from '../../src/core/map/refs'
import { DELETED, editKey, mapSourceNotes, readSources, setSourceNotes } from '../../src/core/map/sources/records'
import { carryOver, heldObjects } from '../../src/core/map/file-replace'
import { docsOfMap, instantiateDocs, trimDocs } from '../../src/core/map/library/docs'
import type { BaseDocs } from '../../src/core/map/overlay'

type Row = Record<string, unknown>
const file = { hash: 'h'.repeat(64), name: 'a.json', path: 'a.json', size: 1, mime: 'application/json', asset: 'x' }
const source = { id: 'S', name: 'a.json', batch: 'b', reader: 'places', entry: 'a.json', deps: [], open: {}, files: [file], uses: [{ as: 'data', scene: 'sc' }], view: {} }
const layer = 'src.S.data%3Asc%3A.spots'
const holder = { kind: 'feature', layer, feature: '1' } as const
const list: DrawnList = {
  source: 'S', item: 'spots', layers: [{ layer, scene: 'sc' }],
  rows: [
    { id: '1', name: '灯塔', value: { 名称: '灯塔', 描述: "守塔人住在 [老井](https://m.invalid/map?id=2) 旁边。\n\n'''夜里'''点灯。" } },
    { id: '2', name: '老井', value: { 名称: '老井', link: 'https://m.invalid/map?id=2', 描述: '井水很凉。' } },
    { id: '3', name: '空地', value: { 名称: '空地' } },
  ],
}
const origins = descriptionNotes([list])
const tower = origins[0]!

function fake(start: unknown, opts: { sight?: 'full' | 'limited'; hidden?: Set<string>; origins?: OriginNote[] } = {}) {
  const block = shallowRef<unknown>(start), now = shallowRef(opts.sight ?? 'full')
  const deps = {
    raw: computed(() => block.value), readOnly: computed(() => false), allLayers: computed(() => [{ id: layer, scene: 'sc', name: '点', kind: 'marker', fields: { name: '名称' }, style: {}, features: list.rows.map((r) => ({ id: r.id, properties: r.value, geometry: { type: 'Point', coordinates: [0, 0] } })) }]), scenes: computed(() => [{ _id: 'sc' }]),
    write: (fn: (m: unknown) => Row) => { block.value = fn(block.value) }, edit: async () => undefined,
    kernelFolder: async (op: unknown) => op, kernelJournal: async (d: Row) => d, storeBytes: async () => null,
    sight: () => now.value, origins: () => opts.origins ?? origins, hiddenPlaces: () => opts.hidden ?? new Set<string>(),
  }
  return { api: useMapNotes(deps as never), get: () => block.value as Row, now, deps }
}
const start = (): Row => ({ scenes: [{ _id: 'sc' }], layers: [], folders: [], journal: [], sources: [structuredClone(source)] })
const marks = (b: Row): Record<string, string> => readSources(b).sources[0]?.notes ?? {}

describe('原件说明读成笔记', () => {
  it('哪几列是说明：通用列名，或过半成段的字；地点名、网址列不算', () => {
    expect(descriptionColumns(list.rows.map((r) => r.value)).map((p) => p.join('.'))).toEqual(['描述'])
  })
  it('一个带说明的地点一篇，编号固定，空的地点没有；指向同图地点的链接认成图上跳转', () => {
    expect(origins.map((o) => o.name)).toEqual(['灯塔', '老井'])
    expect(tower.id).toBe(originId('S', editKey('spots', '1')))
    expect(JSON.stringify(tower.entries())).toContain(`{@area 老井|${layer}/2}`)
    expect(tower.holders).toEqual([holder])
  })
  it('没动过不进存档：看得见、搜得到、挂在地点上，存档一字不改', () => {
    const before = start(), f = fake(before), was = JSON.stringify(before)
    expect(f.api.heldRowsOf(holder).map((r) => r.note)).toEqual([tower.id])
    expect(f.api.visibleById.value.get(tower.id)!.text).toContain('守塔人')
    expect(JSON.stringify(f.get())).toBe(was)
  })
  it('旧存档（没有小表的来源）原样读得出，旧笔记一字不动', () => {
    const old = { ...start(), journal: [{ _id: 'OLD', name: '旧笔记', pages: [{ _id: 'p' }] }] }, f = fake(old)
    expect(f.api.notes.value.map((n) => n.id)).toEqual(['OLD', ...origins.map((o) => o.id)])
    expect(f.get()).toBe(old)
  })
})

describe('动过才记一笔', () => {
  it('改正文：同编号存成真笔记挂原地点；撤销回到一字不差', () => {
    const f = fake(start()), was = JSON.stringify(f.get()), page = f.api.visibleById.value.get(tower.id)!.pages[0]!.id
    f.api.setNotePage(tower.id, page, ['改过的话'], true)
    expect(marks(f.get())).toEqual({ [tower.key]: tower.id })
    expect((f.get().journal as Row[]).map((j) => j._id)).toEqual([tower.id])
    expect(f.api.notes.value.filter((n) => n.id === tower.id)).toHaveLength(1)
    // 挂在原地点那一格上（来源对象的修改里），和手写的笔记同一个地方
    expect((readSources(f.get()).sources[0]!.edits![editKey('spots', '1')] as { properties: Row }).properties.note).toEqual([tower.id])
    const secret = fake(JSON.parse(was))
    secret.api.setNoteSecret(tower.id, true)
    expect(marks(secret.get())).toEqual({ [tower.key]: tower.id })
  })
  it('删除只记号；重读不复活；恢复以后原件那篇回来', async () => {
    const f = fake(start())
    await f.api.deleteNote(tower.id)
    expect(marks(f.get())).toEqual({ [tower.key]: DELETED })
    expect(f.api.notes.value.map((n) => n.id)).not.toContain(tower.id)
    expect(f.api.heldRowsOf(holder)).toEqual([])
    expect(fake(JSON.parse(JSON.stringify(f.get()))).api.notes.value.map((n) => n.id)).not.toContain(tower.id)
    expect(f.api.restorable(holder)).toEqual([{ source: 'S', key: tower.key }])
    f.api.restoreOrigins(holder)
    expect(marks(f.get())).toEqual({})
    expect(f.api.heldRowsOf(holder).map((r) => r.note)).toEqual([tower.id])
  })
  it('真的那篇被删掉以后，原件那篇不冒出来', async () => {
    const f = fake(start()), page = f.api.visibleById.value.get(tower.id)!.pages[0]!.id
    f.api.setNotePage(tower.id, page, ['改过的话'], true)
    await f.api.deleteNote(tower.id)
    expect(f.api.notes.value.map((n) => n.id)).not.toContain(tower.id)
  })
  it('限知：没动过的看得见；藏着的地点上的不出现；设秘密以后哪里都不出现', () => {
    expect(fake(start(), { sight: 'limited' }).api.visibleById.value.has(tower.id)).toBe(true)
    expect(fake(start(), { sight: 'limited', hidden: new Set([`${layer}/1`]) }).api.visibleById.value.has(tower.id)).toBe(false)
    const f = fake(start())
    f.api.setNoteSecret(tower.id, true)
    f.now.value = 'limited'
    expect(f.api.visibleNotes.value.map((n) => n.id)).not.toContain(tower.id)
  })
  it('关联还是照旧写（笔记不能当关联目标，原件笔记不受影响）', () => {
    const f = fake(start()), r = useMapRelations({ ...f.deps, env: relEnvOf(() => f.get()) } as never)
    r.addRels(holder, [{ kind: 'url', url: 'https://example.org/a' }])
    expect(marks(f.get())).toEqual({})
  })
})

describe('带走、换文件', () => {
  const marked = () => setSourceNotes(start(), [{ source: 'S', key: tower.key, value: DELETED }, { source: 'S', key: editKey('spots', '2'), value: 'NOTE' }])
  it('换新编号时记录跟着换；不带笔记只留删过的记号', () => {
    const s = readSources(marked()).sources[0]!
    expect(mapSourceNotes(s, (id) => `${id}2`).notes).toEqual({ [tower.key]: DELETED, [editKey('spots', '2')]: 'NOTE2' })
    const docs: BaseDocs = { scene: { _id: 'sc' }, layers: [], notes: [], nfolders: [], sources: [s as unknown as Row] }
    expect((trimDocs(docs, { features: true, notes: false }).sources[0] as Row).notes).toEqual({ [tower.key]: DELETED })
    expect((trimDocs(docs, { features: false, notes: true }).sources[0] as Row).notes).toBeUndefined()
  })
  it('换文件：只有删过记号的地点也列得出来，记号跟着接到新编号上', () => {
    const map = marked(), s = readSources(map).sources[0]!, held = heldObjects(map, s, s.uses[0]!)
    expect(held.map((h) => h.id).sort()).toEqual(['1', '2'])
    const plan = { auto: held, matched: Object.fromEntries(held.map((h) => [h.key, `n${h.id}`])), choose: [], missing: [], resized: [] }
    const got = carryOver(s, plan, {}, () => new Set(['n1', 'n2']), () => undefined, () => 'x')
    expect(got.notes).toEqual({ [editKey('spots', 'n1')]: DELETED, [editKey('spots', 'n2')]: 'NOTE' })
  })
  it('存进地图库、复制战役那条路：记着的笔记编号换成新那篇的，删过的记号照留', () => {
    const made = fake(start()), api = made.api, other = origins[1]!
    api.setNotePage(tower.id, api.visibleById.value.get(tower.id)!.pages[0]!.id, ['改过的话'], true)
    const block = setSourceNotes(made.get(), [{ source: 'S', key: other.key, value: DELETED }]) as Row
    block.noteLinks = [{ holder, note: tower.id }]
    const docs = docsOfMap(block, 'sc')!
    expect(docs.notes.map((n) => n._id)).toEqual([tower.id])
    let n = 0
    const copy = instantiateDocs(docs, () => `new${(n += 1)}`), id = String(copy.notes[0]!._id)
    expect(id).not.toBe(tower.id)
    expect(copy.sources[0]!.notes).toEqual({ [tower.key]: id, [other.key]: DELETED })
    expect((copy.links!.notes[0] as Row).note).toBe(id)
    expect(JSON.stringify(copy.links!.notes[0])).toContain(`src.${String(copy.sources[0]!.id)}.`)
  })
  it('数据行块：一行一篇，只挂对上的地点；没对上的行不出笔记', () => {
    const l = rowNotes([{ source: 'T', item: 'rows', id: '1', table: '房屋', values: { 房名: '红房', 层数: 2 }, places: [{ layer, feature: '1' }] }, { source: 'T', item: 'rows', id: '2', table: '房屋', values: {}, places: [] }])
    expect(l).toHaveLength(1)
    expect(l[0]!.entries()).toEqual([{ type: 'trpgRow', source: 'T', item: 'rows', id: '1' }])
    expect(l[0]!.text).toContain('红房')
  })
})

describe('行笔记存成真的以后', () => {
  it('设了秘密：全知下格子里的字照样搜得到，限知下搜不到', () => {
    const rows = rowNotes([{ source: 'S', item: 'rows', id: '1', table: '房屋', values: { 看守: '裴照' }, places: [{ layer, feature: '1' }] }])
    const f = fake(start(), { origins: rows }), id = rows[0]!.id
    f.api.setNoteSecret(id, true)
    expect((f.get().journal as Row[]).length).toBe(1)
    const found = (): boolean => f.api.visibleNotes.value.some((n) => n.pages.some((p) => pageHit(n, p, '裴照')))
    expect(found()).toBe(true)
    f.now.value = 'limited'
    expect(found()).toBe(false)
  })
})

describe('方案 B：POI 自带外链进【关联 › 其他 › 网址】，不塞在【笔记】底部', () => {
  it('完整外链与 wikiBase 拼出的百科页进 originUrls 与 linksOf，不留在笔记底部；无 wikiBase 不输出死文字圆点', () => {
    const b1 = buildOriginDescriptions([{
      source: 'S', item: 'markers', layers: [{ layer, scene: 'sc' }],
      wikiBase: 'https://wiki.example/wiki/',
      rows: [
        { id: '1', name: '广场', value: { title: '广场', description: '大集市，在 [[上城]] 里，另见 https://video.example/1', link: '广场', _page: '主城/广场' } },
        { id: '2', name: '酒馆', value: { title: '酒馆', description: 'formID=99', links: [{ title: '酒馆', url: 'https://uesp.example/wiki/Tavern' }] } },
      ],
    }])
    expect(b1.relativeSources.has('S')).toBe(true)
    const n1 = b1.notes.find((x) => x.name === '广场')!, n2 = b1.notes.find((x) => x.name === '酒馆')!
    // 笔记只保留正文（含正文内 [[上城]] 与正文内网址），不再把底部自带链接重复写成圆点列表
    expect(JSON.stringify(n1.entries())).toContain('https://wiki.example/wiki/%E4%B8%8A%E5%9F%8E')
    expect(JSON.stringify(n1.entries())).not.toContain('主城/广场')
    expect(n2.entries()).toEqual(['formID=99'])
    // 自带外链进入 urls，且正文里的 video.example/1 不污染 urls
    const h1 = { kind: 'feature', layer, feature: '1' } as const, h2 = { kind: 'feature', layer, feature: '2' } as const
    expect(b1.urls.get(refKey(h1))).toEqual([{ title: '广场', url: 'https://wiki.example/wiki/%E4%B8%BB%E5%9F%8E/%E5%B9%BF%E5%9C%BA' }])
    expect(b1.urls.get(refKey(h2))).toEqual([{ title: '酒馆', url: 'https://uesp.example/wiki/Tavern' }])
    // linksOf 把 originUrls 合并进【关联】
    const rels = linksOf(h2, {
      full: true, rels: () => [], bound: () => [], held: () => [], pages: () => [], entries: () => null, mentioners: () => [], entryOf: () => null, visible: () => true,
      originUrls: (h) => b1.urls.get(refKey(h)) ?? [],
    })
    expect(rels.map((r) => ({ key: r.key, originUrl: r.originUrl }))).toEqual([{ key: 'url:https://uesp.example/wiki/Tavern', originUrl: { title: '酒馆', url: 'https://uesp.example/wiki/Tavern' } }])

    // 没有 wikiBase 时，不输出底部死文字圆点
    const b2 = buildOriginDescriptions([{
      source: 'S2', item: 'markers', layers: [{ layer, scene: 'sc' }],
      rows: [{ id: '1', name: '广场', value: { title: '广场', description: '大集市。', article: 'Market_Square' } }],
    }])
    expect(b2.notes[0]!.entries()).toEqual(['大集市。'])
    expect(b2.urls.size).toBe(0)
    expect(b2.relativeSources.has('S2')).toBe(true)
  })
})
