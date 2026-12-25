// P8-5B0：同一层几份瓦片 / 视频底图的整理（core/map/base-combo.ts）：顺序、拆开、并入、旧数据改当底图。预期按造数据时写的内容核对。
import { describe, expect, it } from 'vitest'
import { baseUsesOn, basePartsOn, dataUseToBase, levelLeftovers, moveBase, orderedBases, pickPart, setBaseOrder } from '../../src/core/map/base-combo'
import { readSources, useKeyOf, type SourceDoc } from '../../src/core/map/sources/records'

const f = (path: string) => ({ hash: path, name: path, path, size: 1, mime: 'x', asset: `trpg-asset/${path}` })
const src = (id: string, uses: SourceDoc['uses'], over: Partial<SourceDoc> = {}): SourceDoc => ({ id, reader: 'pmtiles', entry: `${id}.pmtiles`, deps: [], open: {}, uses, view: {}, name: `${id}.pmtiles`, batch: 'B', files: [f(`${id}.pmtiles`)], ...over })
const item = () => 'tiles'
const raw = (sources: SourceDoc[]) => ({ sources })
const at = { scene: 'M', level: 'L1' }

describe('同一层的几份底图', () => {
  const two = [src('A', [{ as: 'base', scene: 'M', level: 'L1', view: { tiles: { order: 1 } } }]), src('B', [{ as: 'base', scene: 'M', level: 'L1', view: { tiles: { order: 0 } } }]), src('D', [{ as: 'data', scene: 'M' }], { reader: 'geojson' })]
  it('只数这一层的底图用途；顺序按 order，没写 order 的排后面', () => {
    expect(baseUsesOn(two, 'M', 'L1').map((x) => x.source.id)).toEqual(['A', 'B'])
    expect(orderedBases(two, 'M', 'L1', item).map((s) => s.id)).toEqual(['B', 'A'])
    const noOrder = [src('A', [{ as: 'base', scene: 'M', level: 'L1' }]), src('B', [{ as: 'base', scene: 'M', level: 'L1', view: { tiles: { order: 0 } } }])]
    expect(orderedBases(noOrder, 'M', 'L1', item).map((s) => s.id)).toEqual(['B', 'A'])
  })
  it('重排：按给定顺序写 order；给的和现有对不上就报错、不写', () => {
    const next = setBaseOrder(raw(two), 'M', 'L1', ['A', 'B'], item) as { sources: SourceDoc[] }
    expect(orderedBases(next.sources, 'M', 'L1', item).map((s) => s.id)).toEqual(['A', 'B'])
    expect(next.sources.find((s) => s.id === 'A')!.uses[0]!.view).toEqual({ tiles: { order: 0 } })
    expect(() => setBaseOrder(raw(two), 'M', 'L1', ['A'], item)).toThrow(/对不上/)
    expect(() => setBaseOrder(raw(two), 'M', 'L1', ['A', 'X'], item)).toThrow(/对不上/)
    expect(next.sources.find((s) => s.id === 'D')).toEqual(two[2]) // 别的来源不动
  })
  it('拆开：一份换到另一层，顺序去掉；另一份不动；整份记录仍能被存档读回来（关系按编号，不按文件名）', () => {
    const next = moveBase(raw(two), 'A', at, { scene: 'M', level: 'L2' }, item) as { sources: SourceDoc[] }
    const a = next.sources.find((s) => s.id === 'A')!
    expect(a.uses).toEqual([{ as: 'base', scene: 'M', level: 'L2' }])
    expect(baseUsesOn(next.sources, 'M', 'L1').map((x) => x.source.id)).toEqual(['B'])
    expect(readSources(next).problems).toEqual([])
    expect(() => moveBase(raw(two), 'D', at, { scene: 'M', level: 'L2' }, item)).toThrow(/不在这一层/)
  })
  it('并入：移到有底图的那一层并写顺序；目标层上已经有同一份就报错', () => {
    const split = [src('A', [{ as: 'base', scene: 'M', level: 'L2' }]), src('B', [{ as: 'base', scene: 'M', level: 'L1' }])]
    const next = moveBase(raw(split), 'A', { scene: 'M', level: 'L2' }, at, item, 0) as { sources: SourceDoc[] }
    expect(next.sources.find((s) => s.id === 'A')!.uses).toEqual([{ as: 'base', scene: 'M', level: 'L1', view: { tiles: { order: 0 } } }])
    const dup = [src('A', [{ as: 'base', scene: 'M', level: 'L1' }, { as: 'base', scene: 'M', level: 'L2' }])]
    expect(() => moveBase(raw(dup), 'A', { scene: 'M', level: 'L2' }, at, item)).toThrow(/已经在目标/)
  })
  it('旧数据里误挂成「数据 · 瓦片」的：就地改成这一层的底图用途，来源的其它用途、修改、原件不动', () => {
    const old = src('Z', [{ as: 'data', scene: 'M', level: 'L1', view: { tiles: { visible: false } } }, { as: 'data', scene: 'OTHER' }], { edits: { k: { a: 1 } } })
    const next = dataUseToBase(raw([old]), 'Z', at, item, 1) as { sources: SourceDoc[] }
    const z = next.sources[0]!
    expect(z.uses.map((u) => useKeyOf(u))).toEqual(['base:M:L1', 'data:OTHER:'])
    expect(z.uses[0]!.view).toEqual({ tiles: { order: 0 } }) // 这一层没有别的底图：顺序从 0 起，不留空档
    expect(z.edits).toEqual({ k: { a: 1 } })
    expect(z.files).toEqual(old.files)
    expect(() => dataUseToBase(raw([z]), 'Z', at, item)).toThrow(/不是挂在这一层上的数据/)
  })
})

describe('并入后原层还能不能去掉（levelLeftovers）', () => {
  const MAP_FLAG = 'trpg-assistant'
  const scene = (lv: Record<string, unknown>, extra: Record<string, unknown> = {}) => ({ _id: 'M', name: 'Map', levels: [{ _id: 'L1', name: '1' }, { _id: 'L2', name: '2', ...lv }], ...extra })
  const rawOf = (sc: Record<string, unknown>, rest: Record<string, unknown> = {}) => ({ scenes: [sc], layers: [], positions: [], folders: [], sources: [], ...rest })
  it('什么都没有 = 空；同一张图别的层上的东西不算', () => {
    expect(levelLeftovers(rawOf(scene({})), 'M', 'L2')).toEqual([])
    expect(levelLeftovers(rawOf(scene({}), { layers: [{ id: 'h', scene: 'M', level: 'L1' }] }), 'M', 'L2')).toEqual([])
  })
  it('玩家版、几个版本、手画图层、位置、场景物件、别的来源用途、笔记用途：只要有一样就列出来，不许删层', () => {
    expect(levelLeftovers(rawOf(scene({ flags: { [MAP_FLAG]: { playerImage: 'p.png' } } })), 'M', 'L2')).toEqual(['玩家版'])
    expect(levelLeftovers(rawOf(scene({ flags: { [MAP_FLAG]: { versions: [{ id: 'a', name: 'a' }, { id: 'b', name: 'b', src: 'b.png' }] } } })), 'M', 'L2')).toContain('几个版本')
    expect(levelLeftovers(rawOf(scene({}), { layers: [{ id: 'h', scene: 'M', level: 'L2' }] }), 'M', 'L2')).toEqual(['手画 / 要素图层'])
    expect(levelLeftovers(rawOf(scene({}), { positions: [{ scene: 'M', level: 'L2' }] }), 'M', 'L2')).toEqual(['位置'])
    expect(levelLeftovers(rawOf(scene({}, { walls: [{ _id: 'w', levels: ['L2'] }] })), 'M', 'L2')).toEqual(['场景物件（walls）'])
    const other = src('D', [{ as: 'data', scene: 'M', level: 'L2' }], { reader: 'geojson' })
    expect(levelLeftovers(rawOf(scene({}), { sources: [other] }), 'M', 'L2')).toEqual(['来源用途'])
    const note = src('N', [{ as: 'notes', scene: 'M', level: 'L2' }], { reader: 'markdown' })
    expect(levelLeftovers(rawOf(scene({}), { sources: [note] }), 'M', 'L2')).toEqual(['来源用途'])
  })
})

describe('并入时目标层原来没写 order 的底图不能被新成员压到下面', () => {
  const unordered = () => [src('B', [{ as: 'base', scene: 'M', level: 'L1' }]), src('C', [{ as: 'base', scene: 'M', level: 'L1' }]), src('A', [{ as: 'base', scene: 'M', level: 'L2' }])]
  it('moveBase 排到最下面：原来的两份先规范成 0、1，新的是 2；顺序读出来仍是 B、C、A', () => {
    const next = moveBase(raw(unordered()), 'A', { scene: 'M', level: 'L2' }, at, item, 2) as { sources: SourceDoc[] }
    expect(orderedBases(next.sources, 'M', 'L1', item).map((x) => x.id)).toEqual(['B', 'C', 'A'])
    expect(['B', 'C', 'A'].map((id) => next.sources.find((x) => x.id === id)!.uses[0]!.view)).toEqual([{ tiles: { order: 0 } }, { tiles: { order: 1 } }, { tiles: { order: 2 } }])
  })
  it('插在最上面（0）：原有的往后挪，不重叠', () => {
    const next = moveBase(raw(unordered()), 'A', { scene: 'M', level: 'L2' }, at, item, 0) as { sources: SourceDoc[] }
    expect(orderedBases(next.sources, 'M', 'L1', item).map((x) => x.id)).toEqual(['A', 'B', 'C'])
  })
  it('旧数据转底图同样：原来没写 order 的那份仍在上面', () => {
    const list = [src('B', [{ as: 'base', scene: 'M', level: 'L1' }]), src('Z', [{ as: 'data', scene: 'M', level: 'L1' }])]
    const next = dataUseToBase(raw(list), 'Z', at, item, 1) as { sources: SourceDoc[] }
    expect(orderedBases(next.sources, 'M', 'L1', item).map((x) => x.id)).toEqual(['B', 'Z'])
  })
  it('拆开再并回，顺序和拆之前一样', () => {
    const two = [src('A', [{ as: 'base', scene: 'M', level: 'L1', view: { tiles: { order: 0 } } }]), src('B', [{ as: 'base', scene: 'M', level: 'L1', view: { tiles: { order: 1 } } }])]
    const split = moveBase(raw(two), 'A', at, { scene: 'M', level: 'L2' }, item) as { sources: SourceDoc[] }
    const back = moveBase(split, 'A', { scene: 'M', level: 'L2' }, at, item, 0) as { sources: SourceDoc[] }
    expect(orderedBases(back.sources, 'M', 'L1', item).map((x) => x.id)).toEqual(['A', 'B'])
  })
})

describe('换一套链接底图', () => {
  it('换到另一套：本地那份一起收起，只画这一套；换回原来那套：本地和备用都回来', () => {
    const items = () => ['day', 'night'], use = (view: Record<string, object>) => [{ as: 'base' as const, scene: 'M', level: 'L1', view }]
    const local = src('local', [{ as: 'base', scene: 'M', level: 'L1' }]), link = src('link', use({ night: { removed: true, purged: true }, day: { order: 1, backupOf: { source: 'local', item: 'day' } } }))
    const of = (s: { id: string }) => (s.id === 'link' ? items() : ['day'])
    const shown = (x: unknown) => basePartsOn(readSources(x).sources, 'M', 'L1', of).map((p) => `${p.source.id}.${p.item}${p.backupOf ? '*' : ''}`)
    const start = raw([local, link])
    expect(shown(start)).toEqual(['link.day*', 'local.day'])
    const at = (x: unknown) => basePartsOn(readSources(x).sources, 'M', 'L1', of).find((p) => p.source.id === 'link')!
    const night = pickPart(start, at(start), 'night', of)
    expect(shown(night)).toEqual(['link.night'])
    expect(shown(pickPart(night, at(night), 'day', of))).toEqual(['link.day*', 'local.day'])
  })
})
