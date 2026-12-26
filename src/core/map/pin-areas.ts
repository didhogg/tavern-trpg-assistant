// 图钉带着自己的区块：书里的地图，导入器给一张图建的第几个图钉，就是这张图区块数组里的第几个。从两份原件按次序现算，不存。
//   图钉是主角（改名、挂笔记、藏起、删除都在它身上）；配上的区块不再单独列，几何挂在图钉要素上（画布点选、高亮、右栏「所在」认它）。
//   个数对不上就不硬配，写进图钉层的问题里。用户改过的区块照旧单独留着，不动。
import type { MapLayer } from './layers'

export interface PinAreas { layers: MapLayer[]; /** 配掉的区块键 → 图钉键：以前指着区块的地方找到图钉。 */ alias: ReadonlyMap<string, string> }

export function attachPinAreas(layers: readonly MapLayer[]): PinAreas {
  const changed = new Map<MapLayer, MapLayer | null>(), alias = new Map<string, string>()
  for (const regions of layers) {
    const of = regions.meta?.regionOf
    if (!of) continue
    const pins = layers.find((l) => l.scene === regions.scene && l.meta?.pinOrder?.corpus === of.corpus)
    if (!pins) continue
    const order = pins.meta!.pinOrder!.ids
    const byId = new Map(regions.features.map((f) => [f.id, f]))
    const at = new Map<string, (typeof regions.features)[number] | undefined>(), slot = new Map<string, number>()
    if (order.length === of.total) order.forEach((id, i) => { slot.set(id, i) })
    else {
      // 作者有的区块不放图钉（指着书里没有的小节）：照图钉记着的区块编号，顺着区块次序对；对不齐就不配
      const said = new Map(pins.features.map((f) => [f.id, (f.properties.libRef as { area?: unknown } | undefined)?.area ?? (f.properties.flags as Record<string, { libRef?: { area?: unknown } }> | undefined)?.['trpg-assistant']?.libRef?.area]))
      let j = 0
      for (let i = 0; i < of.total && j < order.length; i++) if (said.get(order[j]!) !== undefined && byId.get(`#${i}`)?.properties.area === said.get(order[j]!)) slot.set(order[j++]!, i)
    }
    if (slot.size !== order.length) {
      changed.set(pins, { ...pins, meta: { ...pins.meta!, problems: [...pins.meta!.problems, `图钉 ${order.length} 个、区块 ${of.total} 个，个数对不上，没有按次序配对`] } })
      continue
    }
    for (const [id, i] of slot) at.set(id, byId.get(`#${i}`))
    const used = new Set<string>()
    const features = pins.features.map((f) => {
      const r = at.get(f.id)
      if (!r?.geometry || r.edited) return f
      return { ...f, area: r.geometry, ...(r.properties.libRef ? { properties: { ...f.properties, libRef: r.properties.libRef } } : {}) }
    })
    // 图钉删掉了，它的区块也跟着没了
    for (const [id, i] of slot) { const r = byId.get(`#${i}`); if (r && !r.edited) { used.add(r.id); alias.set(`${regions.id}/${r.id}`, `${pins.id}/${id}`) } }
    changed.set(pins, { ...pins, features })
    const rest = regions.features.filter((f) => !used.has(f.id))
    // 没配上图钉的那几块 = 书里没有它指的小节（名字现算用，不改数据）
    const paired = new Set([...slot.values()].map((i) => `#${i}`)), noSection = new Set(rest.flatMap((r) => (paired.has(r.id) ? [] : [r.id])))
    changed.set(regions, rest.length ? { ...regions, features: rest, count: rest.length, ...(noSection.size ? { meta: { ...regions.meta!, noSection } } : {}) } : null)
  }
  return { layers: changed.size ? layers.flatMap((l) => { const n = changed.get(l); return n === undefined ? [l] : n ? [n] : [] }) : [...layers], alias }
}

const faces = new WeakMap<MapLayer, MapLayer | null>()
/** 带区块的图钉层 → 一层"区域"（键还是图钉的键）：右栏「所在」、按区域分组用。没有带区块的 = null。 */
export function pinFaces(l: MapLayer): MapLayer | null {
  let out = faces.get(l)
  if (out === undefined) {
    const features = l.features.flatMap(({ area, ...f }) => (area ? [{ ...f, geometry: area }] : []))
    faces.set(l, out = features.length ? { ...l, features } : null)
  }
  return out
}
