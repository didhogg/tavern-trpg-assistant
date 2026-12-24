// 左栏【笔记】自动那几组要的东西（单元 2 指令 §2.1）：谁放在哪、叫什么、排第几，交给 core/map/note-places.ts 排；区域向 stores/map-places.ts 要。
//   限知下看不见的地点、人物、笔记在这里就拿不到名字，整行不出，也不算数。
import { computed } from 'vue'
import { refKey, parseKey, type HolderRef } from '../../../core/map/refs'
import { noteKey } from '../../../core/map/note-index'
import type { MapLayer } from '../../../core/map/layers'
import { featureHolder, pinKey, placeNotes, type PlaceGroups, type PlaceInput, type Thing } from '../../../core/map/note-places'
import { useRosterStore } from '../../../stores/roster'
import { useCategoryNames } from '../../libview/useCategoryNames'
import { useNotesUi } from './use-notes'

/** 一个图层里每个要素排第几。 */
const orders = new WeakMap<MapLayer, Map<string, number>>()
const orderOf = (l: MapLayer): Map<string, number> => { let m = orders.get(l); if (!m) { m = new Map(l.features.map((f, i) => [f.id, i])); orders.set(l, m) } return m }

export function useNotePlaces() {
  const ui = useNotesUi(), map = ui.map, roster = useRosterStore(), catName = useCategoryNames()
  /** 放着笔记的东西，各自放着哪几篇（照它自己的先后），只含现在看得见的。 */
  const held = computed((): PlaceInput['held'] => {
    const at = new Map<string, HolderRef>()
    for (const n of map.visibleNotes) for (const k of [noteKey(n.id), ...n.pages.map((p) => noteKey(n.id, p.id))]) for (const c of map.noteIndex.incoming(k)) if (c.reason === 'attach' && !at.has(c.source)) { const h = parseKey(c.source); if (h && h.kind !== 'note' && h.kind !== 'page' && h.kind !== 'ext') at.set(c.source, h) }
    return [...at.values()].flatMap((holder) => {
      const notes = map.heldOf(holder).flatMap((x): Array<{ note: string; page: string | null }> => { const n = map.visibleById.get(x.note); return !n ? [] : x.scope === 'whole' ? [{ note: n.id, page: null }] : x.scope.filter((p) => n.pages.some((q) => q.id === p)).map((page) => ({ note: n.id, page })) })
      return notes.length ? [{ holder, notes }] : []
    })
  })
  const pins = computed((): PlaceInput['pins'] => map.scenes.flatMap((s) => map.pinsOf(s._id).flatMap((p) => (p.note && map.visibleById.has(p.note) ? [{ scene: s._id, pin: p.id, note: p.note, page: p.page }] : []))))
  const layerRank = computed(() => new Map(map.allLayers.map((l, i) => [l.id, i])))
  const featureThing = (key: string): Thing | null => {
    const hit = map.featureAnywhere(key), name = hit ? map.featureLabel(key) : null
    return hit && name !== null ? { name, rank: (layerRank.value.get(hit.layer.id) ?? 0) * 1e6 + (orderOf(hit.layer).get(hit.feature.id) ?? 0) } : null
  }
  const thing = (key: string): Thing | null => {
    const info = parseKey(key)
    if (!info || info.kind === 'note' || info.kind === 'page' || info.kind === 'ext') return null
    if (info.kind === 'feature') { const t = featureThing(`${info.layer}/${info.feature}`); return t ? { ...t, name: t.name || '没有名字的地点' } : null }
    const v = ui.view(info)
    if (v.state === 'gone' || !v.name) return null
    switch (info.kind) {
      case 'actor': return { name: v.name, rank: roster.rows.findIndex((r) => r.id === info.actor) }
      case 'item': { const i = v.name.lastIndexOf(' · '); return { name: i > 0 ? v.name.slice(0, i) : v.name, rank: roster.rows.findIndex((r) => r.id === info.actor), ...(i > 0 ? { hint: v.name.slice(i + 3) } : {}) } }
      case 'entry': return { name: v.name, rank: 0, hint: catName(info.prop) }
      default: return { name: v.name, rank: 0 }
    }
  }
  const input = computed((): PlaceInput => ({
    view: map.mapView, order: map.campaignOrder, held: held.value, pins: pins.value, sceneOf: (layer) => map.allLayers.find((l) => l.id === layer)?.scene ?? null,
    thing, area: (k) => { const t = featureThing(k); return t?.name ? t : null }, areas: map.areaPath,
  }))
  const groups = computed((): PlaceGroups => placeNotes(input.value))
  /** 这张图上要算区域的东西：放着笔记的地点、图块，和图钉。 */
  const keysOn = (scene: string): string[] => [
    ...held.value.flatMap((h) => (h.holder.kind === 'feature' || h.holder.kind === 'embedded') && map.holderScene(h.holder) === scene ? [refKey(h.holder)] : []),
    ...pins.value.filter((p) => p.scene === scene).map((p) => pinKey(p.scene, p.pin)),
  ]
  /** 展开到哪张图才算哪张。 */
  const openScene = (scene: string): ReturnType<typeof map.askAreas> => map.askAreas(scene, keysOn(scene))
  return { groups, held, pins, keysOn, openScene, featureHolder }
}
