// 左栏【笔记】拖一行到另一行（稿 §5.3.6 那张表）：每一行一条，提示字照稿写；存档那半：文件夹和好几页的日志排在一起、一篇放上去拿下来。
import { describe, expect, it } from 'vitest'
import { readNoteFolders, readNotes } from '../../src/core/map/journal'
import { heldRows, withUnit } from '../../src/core/map/note-attach'
import { chainTo, noteModel, type NoteNode } from '../../src/core/map/note-rows'
import { moveTo, places, planMove, positions, stepOf, type MoveCtx } from '../../src/core/map/note-moves'
import { boxOrderIn, noteOrderIn, placeBox, placeNote } from '../../src/core/map/note-order'
import type { PlaceNode, PlacedNote } from '../../src/core/map/note-places'

type Row = Record<string, unknown>
const F = 'trpg-assistant'
const page = (id: string, sort = 0): Row => ({ _id: id, name: id, type: 'text', sort, flags: { [F]: { entries: [id] } } })
const note = (id: string, folder: string | null = null, sort = 0, mine: Row = {}): Row => ({ _id: id, name: id, folder, sort, pages: [page(`${id}p`)], flags: { [F]: { manual: true, ...mine } } })
const book = (id: string, folder: string | null, sort: number, pages: string[]): Row => ({ _id: id, name: id, folder, sort, pages: pages.map((p, i) => page(p, i * 100)), flags: { [F]: { manual: true } } })
const folder = (id: string, up: string | null = null, sort = 0): Row => ({ _id: id, name: id, type: 'JournalEntry', folder: up, sort })
const raw = (): Row => ({
  folders: [folder('伏笔', null, 100), folder('人物小传', null, 300), folder('反派', '人物小传', 100)],
  journal: [note('仆人宿舍'), note('敲门暗号'), note('哨兵'), note('蜡', '伏笔', 100), note('灯', '伏笔', 200), note('杜兰', '人物小传', 100), note('开团', null, 100), note('收尾', null, 200), book('名册', null, 200, ['白班', '夜班'])],
})
const K = (n: string): string => JSON.stringify(['actor', n])
const V = (n: string): PlacedNote['via'] => ({ kind: 'feature', layer: 'L', feature: n })
const at = (kind: PlaceNode['kind'], name: string, notes: PlacedNote[], kids: PlaceNode[] = []): PlaceNode => ({ kind, key: kind === 'atlas' ? `folder:${name}` : K(name), name, notes, kids, count: 0 })
const put = (n: string, via: PlacedNote['via'], p: string | null = null): PlacedNote => ({ note: n, page: p, via })
const model = (order: 'manual' | 'name' = 'manual') => noteModel({
  groups: { maps: [at('atlas', '剑湾', [], [at('scene', '北地', [put('哨兵', { kind: 'pin', scene: 'S', pin: 'x' })], [at('spot', '白石村', [put('仆人宿舍', V('村')), put('敲门暗号', V('村')), put('蜡', V('村'))]), at('spot', '河口镇', [put('仆人宿舍', V('河')), put('杜兰', V('河'))])])])], people: [at('person', '瑟琳', [put('灯', { kind: 'actor', actor: 'a' })])], items: [], entries: [] },
  notes: readNotes(raw().journal as Row[]), folders: readNoteFolders(raw().folders), books: new Set(['名册']), placed: new Set(['仆人宿舍', '敲门暗号', '哨兵']), order, limited: false,
})
const M = model()
const find = (path: string, m = M): NoteNode => { const l = path.split('/'), hit = chainTo(m.roots, (n) => { let x: NoteNode | undefined = n; for (const p of [...l].reverse()) { if (x?.name !== p) return false; x = x.up } return true }); if (!hit) throw new Error(`没有 ${path}`); return hit.node }
const C: MoveCtx = { order: 'manual', searching: false }
const go = (from: string, to: string, zone: 'before' | 'into' | 'after' = 'into', c = C) => { const p = planMove(c, find(from), find(to), zone); return p.ok ? [p.hint, p.move] : p.why }
const U = (n: string, p: string | null = null) => ({ note: n, page: p })

describe('稿 §5.3.6 的表', () => {
  it('我的文件夹里的笔记 → 另一篇的上半、下半：排在它前面、后面', () => {
    expect(go('伏笔/灯', '伏笔/蜡', 'before')).toEqual(['放在「蜡」之前', { do: 'file', unit: U('灯'), into: { kind: 'folder', id: '伏笔' }, before: U('蜡') }])
    expect(go('伏笔/蜡', '伏笔/灯', 'after')).toEqual(['放在「灯」之后', { do: 'file', unit: U('蜡'), into: { kind: 'folder', id: '伏笔' }, before: null }])
    expect(go('开团', '伏笔/蜡', 'after')).toEqual(['放在「蜡」之后', { do: 'file', unit: U('开团'), into: { kind: 'folder', id: '伏笔' }, before: U('灯') }])
    expect([go('伏笔/蜡', '伏笔/灯', 'before'), go('伏笔/灯', '伏笔/蜡', 'after')]).toEqual(['已经在这里了', '已经在这里了'])
  })
  it('→ 文件夹：放进去；→「我的文件夹」组头：最外层', () => {
    expect(go('开团', '人物小传')).toEqual(['放进「人物小传」里面', { do: 'file', unit: U('开团'), into: { kind: 'folder', id: '人物小传' }, before: null }])
    expect(go('伏笔/蜡', '我的文件夹')).toEqual(['放到最外层', { do: 'file', unit: U('蜡'), into: null, before: null }])
    expect([go('伏笔/蜡', '伏笔'), go('开团', '我的文件夹')]).toEqual(['已经在这里了', '已经在最外层了'])
  })
  it('→ 地图、地点、人物：放到它上面，文件夹里也还在', () => {
    expect(go('开团', '白石村')).toEqual(['放到「白石村」', { do: 'put', unit: U('开团'), to: K('白石村'), from: null, before: null }])
    expect(go('开团', '北地')).toEqual(['放到「北地」', { do: 'put', unit: U('开团'), to: K('北地'), from: null, before: null }]); expect(go('开团', '瑟琳')[1]).toMatchObject({ to: K('瑟琳'), from: null })
    expect(go('开团', '白石村/敲门暗号', 'before')).toEqual(['放到「白石村」', { do: 'put', unit: U('开团'), to: K('白石村'), from: null, before: U('敲门暗号') }])
  })
  it('文件夹 → 文件夹的上、中、下；组头；自动的那几组不行', () => {
    expect(go('人物小传', '伏笔', 'before')).toEqual(['放在「伏笔」之前', { do: 'box', box: { kind: 'folder', id: '人物小传' }, into: null, before: { kind: 'folder', id: '伏笔' } }])
    expect(go('伏笔', '人物小传')).toEqual(['放进「人物小传」里面', { do: 'box', box: { kind: 'folder', id: '伏笔' }, into: { kind: 'folder', id: '人物小传' }, before: null }])
    expect(go('伏笔', '名册', 'after')[1]).toEqual({ do: 'box', box: { kind: 'folder', id: '伏笔' }, into: null, before: { kind: 'folder', id: '人物小传' } })
    expect(go('反派', '我的文件夹')).toEqual(['放到最外层', { do: 'box', box: { kind: 'folder', id: '反派' }, into: null, before: null }])
    expect([go('伏笔', '白石村'), go('伏笔', '白石村/仆人宿舍', 'before'), go('伏笔', '地图上的笔记')]).toEqual(Array(3).fill('文件夹不能放到地点上，一次拖一篇'))
    expect([go('人物小传', '反派'), go('人物小传', '人物小传/杜兰', 'after')]).toEqual(Array(2).fill('不能放进自己里面'))
  })
  it('地点下面的笔记 → 同一个地点下另一篇：排先后', () => {
    expect(go('白石村/蜡', '白石村/仆人宿舍', 'before')).toEqual(['放在「仆人宿舍」之前', { do: 'order', at: K('白石村'), units: [U('蜡'), U('仆人宿舍'), U('敲门暗号')] }])
    expect(go('白石村/仆人宿舍', '白石村/敲门暗号', 'after')[1]).toEqual({ do: 'order', at: K('白石村'), units: [U('敲门暗号'), U('仆人宿舍'), U('蜡')] }); expect(go('白石村/仆人宿舍', '白石村/敲门暗号', 'before')).toBe('已经在这里了')
  })
  it('→ 另一个地点：从这里挪过去；已经放着它的：不行', () => {
    expect(go('白石村/敲门暗号', '河口镇')).toEqual(['从「白石村」挪到「河口镇」', { do: 'put', unit: U('敲门暗号'), to: K('河口镇'), from: K('白石村'), before: null }])
    expect(go('白石村/敲门暗号', '河口镇/杜兰', 'before')[1]).toMatchObject({ to: K('河口镇'), from: K('白石村'), before: U('杜兰') }); expect([go('白石村/仆人宿舍', '河口镇'), go('白石村/仆人宿舍', '白石村')]).toEqual(['已经在这里了', '已经在这里了'])
  })
  it('→ 文件夹、组头：也放进去，地点上还在', () => {
    expect(go('白石村/敲门暗号', '伏笔')).toEqual(['放进「伏笔」里面，「白石村」上还在', { do: 'file', unit: U('敲门暗号'), into: { kind: 'folder', id: '伏笔' }, before: null }])
    expect(go('白石村/敲门暗号', '我的文件夹')).toEqual(['放到最外层，「白石村」上还在', { do: 'file', unit: U('敲门暗号'), into: null, before: null }]); expect(go('白石村/蜡', '伏笔')).toBe('已经在这里了')
    expect(go('白石村/敲门暗号', '伏笔/灯', 'before')).toEqual(['放在「灯」之前，「白石村」上还在', { do: 'file', unit: U('敲门暗号'), into: { kind: 'folder', id: '伏笔' }, before: U('灯') }])
  })
  it('→ 地图集、自动那几组的组头：不行', () => expect([go('开团', '剑湾'), go('开团', '地图上的笔记'), go('白石村/敲门暗号', '人物身上的笔记')]).toEqual(Array(3).fill('要放到具体的地图或地点上')))
  it('图钉带来的：不排先后；拖到别处是再放一处，图钉还在', () => { expect(go('哨兵', '河口镇')).toEqual(['放到「河口镇」，图钉还在', { do: 'put', unit: U('哨兵'), to: K('河口镇'), from: null, before: null }]); expect(go('哨兵', '伏笔')[0]).toBe('放进「伏笔」里面，图钉还在') })
  it('按名称、搜索时：不能排先后，能放进去', () => {
    const N: MoveCtx = { order: 'name', searching: false }, S: MoveCtx = { order: 'manual', searching: true }
    expect([go('伏笔/灯', '伏笔/蜡', 'before', N), go('伏笔', '人物小传', 'before', N), go('白石村/蜡', '白石村/仆人宿舍', 'before', N)]).toEqual(Array(3).fill('按名称排列中，只能放进去')); expect(go('伏笔/灯', '伏笔/蜡', 'before', S)).toBe('搜索时不能排先后，清空后再拖')
    expect(go('开团', '伏笔', 'into', N)[0]).toBe('放进「伏笔」里面'); expect(go('伏笔', '人物小传', 'into', S)[0]).toBe('放进「人物小传」里面')
  })
})
describe('整理位置', () => {
  it('上移、下移、最前、最后，管你点的那一处；到头了不动', () => {
    const n = find('白石村/敲门暗号'), f = find('伏笔/灯'); expect([stepOf(n, 'up'), stepOf(n, 'down'), stepOf(n, 'first'), stepOf(n, 'last')]).toEqual([0, 2, 0, 2]); expect(moveTo(n, 0)).toEqual({ do: 'order', at: K('白石村'), units: [U('敲门暗号'), U('仆人宿舍'), U('蜡')] })
    expect(moveTo(f, 0)).toEqual({ do: 'file', unit: U('灯'), into: { kind: 'folder', id: '伏笔' }, before: U('蜡') }); expect([moveTo(f, 1), moveTo(f, 2), moveTo(f, -1)]).toEqual([null, null, null])
  })
  it('移到指定位置：现在的那一项写着；移到…：自己和自己下面的不能选', () => {
    expect(positions(find('白石村/敲门暗号'))).toEqual([{ to: 0, label: '放在最前', here: false }, { to: 1, label: '放在「仆人宿舍」之后', here: true }, { to: 2, label: '放在「蜡」之后', here: false }])
    expect(places(find('我的文件夹'), null, { kind: 'folder', id: '人物小传' }).map((p) => [p.depth, p.label, p.here ?? p.why ?? ''])).toEqual([[0, '最外层', true], [0, '伏笔', ''], [0, '名册', ''], [0, '人物小传', '不能放进自己里面'], [1, '反派', '不能放进自己里面']])
  })
})
describe('存档那半', () => {
  it('文件夹和好几页的日志排在一起；单篇另排；挪动只改该改的', () => {
    const r = raw(); expect(boxOrderIn(r, null).map((b) => b.id)).toEqual(['伏笔', '名册', '人物小传']); expect(noteOrderIn(r, null)).not.toContain('名册')
    const a = placeBox(r, { kind: 'folder', id: '人物小传' }, { parent: null, before: { kind: 'book', id: '名册' } }); expect(boxOrderIn(a, null).map((b) => b.id)).toEqual(['伏笔', '人物小传', '名册'])
    const b = placeBox(a, { kind: 'book', id: '名册' }, { parent: '人物小传', before: { kind: 'folder', id: '反派' } }); expect([boxOrderIn(b, null), boxOrderIn(b, '人物小传')].map((l) => l.map((x) => x.id))).toEqual([['伏笔', '人物小传'], ['名册', '反派']])
    expect(() => placeBox(r, { kind: 'folder', id: '人物小传' }, { parent: '反派', before: null })).toThrow('不能放进自己里面')
    const c = placeNote(r, '收尾', { folder: null, before: '开团' }); expect(boxOrderIn(c, null).map((x) => x.id)).toEqual(['伏笔', '名册', '人物小传']); expect((c.journal as Row[]).find((n) => n._id === '名册')).toBe((r.journal as Row[]).find((n) => n._id === '名册'))
  })
  const H = { kind: 'actor', actor: 'a' } as const, S = { kind: 'scene', scene: 'S' } as const, deps = { newId: () => 'new', nativeNotes: () => [] }, rows = (b: Row, h: typeof H | typeof S = H) => heldRows(b, h, () => []).map((x) => `${x.note}${x.page ? `/${x.page}` : ''}`)
  it('放上去排最后，也能指定排在谁前面；整本放着的只拿掉一篇，换成其余几篇，先后不变', () => {
    let b: Row = { ...raw(), scenes: [{ _id: 'S', journal: null }] }
    b = withUnit(b, H, U('开团'), true, deps); b = withUnit(b, H, U('名册'), true, deps); b = withUnit(b, H, U('收尾'), true, deps); expect(rows(b)).toEqual(['开团', '名册', '收尾']); expect(withUnit(b, H, U('名册', '白班'), true, deps)).toBe(b)
    const less = withUnit(b, H, U('名册', '白班'), false, deps); expect(rows(less)).toEqual(['开团', '名册/夜班', '收尾']); expect(less.journal).toBe(b.journal)
    expect(rows(withUnit(b, H, U('蜡'), true, deps, U('名册', '夜班')))).toEqual(['开团', '名册/白班', '蜡', '名册/夜班', '收尾']); expect(rows(withUnit(b, H, U('蜡'), true, deps, U('收尾')))).toEqual(['开团', '名册/白班', '名册/夜班', '蜡', '收尾'])
  })
  it('地图：第一篇是主笔记；拿掉主笔记，下一篇顶上', () => {
    let b: Row = { ...raw(), scenes: [{ _id: 'S', journal: null, journalEntryPage: null }] }; const main = (x: Row): unknown => (x.scenes as Row[])[0]!.journal
    b = withUnit(b, S, U('开团'), true, deps); expect(b.noteLinks).toBeUndefined(); b = withUnit(b, S, U('收尾'), true, deps); expect([main(b), rows(b, S)]).toEqual(['开团', ['开团', '收尾']])
    const c = withUnit(b, S, U('开团'), false, deps); expect([main(c), rows(c, S)]).toEqual(['收尾', ['收尾']]); expect(() => withUnit(b, { kind: 'scene', scene: '没有' }, U('蜡'), true, deps)).toThrow('这张地图已经不在了')
  })
})
