import { computed, effectScope, shallowRef } from 'vue'
import { expect, it } from 'vitest'
import { readMap } from '../../src/core/map/data'
import { useMapSources } from '../../src/stores/map-sources'
import { bench } from './map-tables-bench'

it('移动只换位置或棋子，不重建来源图层；地图尺寸和来源变化仍更新', async () => {
  const b = bench(), scope = effectScope()
  try {
    const geo = JSON.stringify({ type: 'FeatureCollection', features: Array.from({ length: 1000 }, (_, i) => ({
      type: 'Feature', properties: { name: String(i) }, geometry: { type: 'Point', coordinates: [i, i] },
    })) })
    const loaded = await b.bring({}, { '镇.geojson': geo })
    const raw = shallowRef<Record<string, unknown>>(loaded.map)
    const scenes = computed(() => readMap(raw.value).view.scenes)
    raw.value = { ...raw.value, scenes: scenes.value.map((s) => ({ ...s, width: 1200, height: 800 })) }
    const api = scope.run(() => useMapSources({
      raw: computed(() => raw.value), scenes, limited: () => false, readOnly: computed(() => false),
      positions: computed(() => []), wanted: computed(() => []), app: { svc: () => ({ mapContent: b.svc }) } as never,
      write: () => { throw Error('不应写入') }, areas: async () => ({ state: 'missing' }),
    }))!
    const source = api.sources.value[0]!
    const data = await b.svc.withItem(await b.svc.open(source, [source]), 'features')
    api.loadedSources.value = new Map([[source.id, data]])
    const layers = api.sourceLayerViews.value
    expect(layers[0]?.features.length).toBe(1000)
    const first = scenes.value[0]!
    const t = performance.now()
    for (let i = 0; i < 10; i++) {
      raw.value = { ...raw.value, positions: [], scenes: [{ ...first, tokens: [{ _id: 't', x: i }] }] }
      expect(api.sourceLayerViews.value[0]?.features.length).toBe(1000)
    }
    console.log('10 次移动与图层读取 ms', performance.now() - t)
    expect(api.sources.value[0] === source).toBe(true)
    expect(api.sourceLayerViews.value === layers).toBe(true)
    raw.value = { ...raw.value, scenes: [{ ...first, width: Number(first.width) + 100 }] }
    expect(api.sourceLayerViews.value === layers).toBe(false)
    raw.value = { ...raw.value, sources: [] }
    expect(api.sourceLayerViews.value).toHaveLength(0)
  } finally { scope.stop(); b.db.close() }
})
