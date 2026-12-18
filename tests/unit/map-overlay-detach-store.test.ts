// P8-3 3A：旧存档「书架引用 + 补丁」转独立图的正式入口 detachFromShelf（store 层）：等版本读完再判断缺不缺、转完不再有引用、缺底本不动。
import { createPinia, setActivePinia } from 'pinia'
import { computed } from 'vue'
import { beforeEach, describe, expect, it } from 'vitest'
import { useAppStore } from '../../src/stores/app'
import { useMapLibraryStore } from '../../src/stores/map-library'
import { useMapOverlay } from '../../src/stores/map-overlay'
import { composeMap, deepFreeze, refsOf, type BaseDocs, type Doc } from '../../src/core/map/overlay'

const V1: BaseDocs = deepFreeze({
  scene: { _id: 'S1', name: '城', width: 1000, height: 800, folder: 'A1', levels: [{ _id: 'lv1', name: '地面', background: { src: 'trpg-asset/x.png' } }], flags: {} },
  layers: [{ id: 'L1', scene: 'S1', name: '地点', kind: 'place', space: 'px', fields: { name: 'name' }, style: {}, data: { type: 'FeatureCollection', features: [{ type: 'Feature', id: 'f1', geometry: { type: 'Point', coordinates: [1, 2] }, properties: { name: '旅店' } }] } }],
  notes: [], nfolders: [], sources: [],
})
const stored0 = (): Doc => ({ refs: [{ map: 'S1', version: 'v1', name: '城' }, { map: 'S9', version: 'gone', name: '缺的图' }], scenes: [], layers: [], journal: [], folders: [{ _id: 'A1', name: '世界', type: 'Scene', folder: null }], patches: { S9: { scene: { name: '我改的缺图' } } } })

function setup(loadDelay = 0, initial: Doc = stored0()) {
  setActivePinia(createPinia())
  const loaded = new Map<string, BaseDocs>()
  const app = useAppStore()
  app.setServices({ mapLibrary: {
    peek: (v: string) => loaded.get(v),
    load: async (v: string) => { await new Promise((r) => setTimeout(r, loadDelay)); if (v === 'v1') { loaded.set(v, V1); return V1 } return null },
  } } as never)
  let stored = initial
  const lib = useMapLibraryStore()
  const deps = {
    raw: computed(() => composeMap(stored, lib.lookup).block), composition: computed(() => composeMap(stored, lib.lookup)),
    write: () => { throw new Error('不该走 write') }, writeStored: (fn: (s: Doc) => Doc) => { stored = fn(stored) }, stored: () => stored,
  }
  return { lib, overlay: useMapOverlay(deps as never), get stored() { return stored } }
}

describe('detachFromShelf（旧存档打开时的转换入口）', () => {
  beforeEach(() => setActivePinia(createPinia()))
  it('读得到的版本转成独立图，缺底本的引用和补丁原样留着；再调不重复写', async () => {
    const t = setup()
    const r = await t.overlay.detachFromShelf()
    expect(r.detached.map((x) => x.map)).toEqual(['S1'])
    expect(r.missing.map((x) => x.map)).toEqual(['S9'])
    expect(refsOf(t.stored).map((x) => x.map)).toEqual(['S9'])
    expect((t.stored.patches as Doc).S9).toEqual({ scene: { name: '我改的缺图' } })
    expect((t.stored.scenes as Doc[]).map((s) => s._id)).toEqual(['S1'])
    const again = await t.overlay.detachFromShelf()
    expect(again.detached).toEqual([])
    expect(refsOf(t.stored).map((x) => x.map)).toEqual(['S9'])
  })
  it('别处已经在读这个版本时，不会把「还没读完」当成缺底本', async () => {
    const t = setup(30)
    const early = t.lib.ensure(['v1', 'gone'])           // 像 map store 的 watch 先开始读
    const r = await t.overlay.detachFromShelf()          // 同时开始转换：要等同一个读取过程
    await early
    expect(r.detached.map((x) => x.map)).toEqual(['S1'])
    expect(r.missing.map((x) => x.map)).toEqual(['S9'])
  })
  it('没有任何引用的存档：什么都不做、不写', async () => {
    const legacy: Doc = { scenes: [{ _id: 'X', name: '旧图' }], layers: [], journal: [], folders: [] }
    const t = setup(0, legacy)
    expect(await t.overlay.detachFromShelf()).toEqual({ detached: [], missing: [] })
    expect(t.stored).toBe(legacy)
  })
})
