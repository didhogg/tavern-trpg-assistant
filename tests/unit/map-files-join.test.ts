// P8-5B0 修复：并入底图后原来那一层只有「真的什么都没有」才去掉；有玩家版、手画图层等就留着。用 useMapFiles 的真实 joinBase，依赖用最小替身。
import { createPinia, setActivePinia } from 'pinia'
import { computed, ref, shallowRef } from 'vue'
import { beforeEach, describe, expect, it } from 'vitest'
import { useMapFiles } from '../../src/stores/map-files'
import type { SourceDoc } from '../../src/core/map/sources/records'

const f = (p: string) => ({ hash: p, name: p, path: p, size: 1, mime: 'x', asset: `a/${p}` })
const src = (id: string): SourceDoc => ({ id, reader: 'pmtiles', entry: `${id}.pmtiles`, deps: [], open: {}, uses: [{ as: 'base', scene: 'M', level: id === 'A' ? 'L2' : 'L1' }], view: {}, name: `${id}.pmtiles`, batch: 'B', files: [f(id)] })

function setup(l2: Record<string, unknown>, extra: Record<string, unknown> = {}) {
  setActivePinia(createPinia())
  const raw = shallowRef<Record<string, unknown>>({ scenes: [{ _id: 'M', name: 'Map', levels: [{ _id: 'L1', name: '1' }, { _id: 'L2', name: '2', ...l2 }] }], layers: [], positions: [], folders: [], sources: [src('A'), src('B')], ...extra })
  const removed: string[] = []
  const files = useMapFiles({
    raw: computed(() => raw.value), readOnly: computed(() => false),
    write: (fn) => { raw.value = fn(raw.value) as Record<string, unknown> },
    settle: async (m) => m, addLevel: async () => 'N', renameLevel: async () => undefined,
    removeLevel: async (_s, l) => { removed.push(l) },
    sceneOrThrow: () => (raw.value.scenes as never[])[0]!, setLevelGeoref: async () => undefined, setSceneFrame: async () => undefined, partyOn: () => false, ensureSources: async () => undefined,
    importApi: undefined as never, svc: () => undefined, loadedSources: () => new Map(), sources: () => raw.value.sources as SourceDoc[],
    allLayers: computed(() => []), sourcePage: async () => [], openCatalog: async () => undefined, dataExtent: async () => null, setSpatial: () => undefined,
    preview: ref(null) as never, guide: ref(null) as never, rekeyLocal: () => undefined, assetBytes: async () => null,
  })
  return { files, removed, raw }
}

describe('joinBase：腾空的原层', () => {
  beforeEach(() => setActivePinia(createPinia()))
  it('原层只剩这一份底图：并入后去掉', async () => {
    const t = setup({})
    await t.files.joinBase('M', 'L2', 'L1', 'A', 'A.pmtiles')
    expect(t.removed).toEqual(['L2'])
  })
  it('原层还有玩家版：不去掉', async () => {
    const t = setup({ flags: { 'trpg-assistant': { playerImage: 'p.png' } } })
    await t.files.joinBase('M', 'L2', 'L1', 'A', 'A.pmtiles')
    expect(t.removed).toEqual([])
  })
  it('原层还有手画图层：不去掉；底图本身已经并到目标层', async () => {
    const t = setup({}, { layers: [{ id: 'h', name: 'hand', scene: 'M', level: 'L2' }] })
    await t.files.joinBase('M', 'L2', 'L1', 'A', 'A.pmtiles')
    expect(t.removed).toEqual([])
    expect((t.raw.value.sources as SourceDoc[]).find((s) => s.id === 'A')!.uses[0]).toMatchObject({ level: 'L1' })
  })
})
