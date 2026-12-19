// P8-5B0：同一层几份瓦片 / 视频底图的整理（core/map/base-combo.ts）：顺序、拆开、并入、旧数据改当底图。预期按造数据时写的内容核对。
import { describe, expect, it } from 'vitest'
import { baseUsesOn, dataUseToBase, moveBase, orderedBases, setBaseOrder } from '../../src/core/map/base-combo'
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
    expect(z.uses[0]!.view).toEqual({ tiles: { order: 1 } })
    expect(z.edits).toEqual({ k: { a: 1 } })
    expect(z.files).toEqual(old.files)
    expect(() => dataUseToBase(raw([z]), 'Z', at, item)).toThrow(/不是挂在这一层上的数据/)
  })
})
