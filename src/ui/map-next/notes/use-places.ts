// 左栏【笔记】要的东西（单元 2 指令 §2.1）：谁放在哪、叫什么、排第几，交给 core/map/note-places.ts 排；区域向 stores/map-places.ts 要。
//   限知下看不见的地点、人物、笔记在这里就拿不到名字，整行不出，也不算数。
//   别的地图上的地点可能还没从来源里读出来：先去读，读到以前排在那张地图下面，读完真没有才算没了（没了 = 那篇笔记回到「我的文件夹」）。
import { computed, shallowRef, watch, watchEffect } from 'vue'
import { parseSourceLayerId, sourceLayerScene } from '../../../core/map/content/views'
import { noteKey } from '../../../core/map/note-index'
import type { MapLayer } from '../../../core/map/layers'
import { categoryName } from '../../../core/map/layers'
import { pinKey, placeNotes, type PlaceGroups, type PlaceInput, type Thing, featureHolder } from '../../../core/map/note-places'
import { parseKey, refKey, type HolderRef } from '../../../core/map/refs'
import { useRosterStore } from '../../../stores/roster'
import { useCategoryNames } from '../../libview/useCategoryNames'
import { useNotesUi } from './use-notes'

/** 一个图层里每个要素排第几。 */
const orders = new WeakMap<MapLayer, Map<string, number>>()
const orderOf = (l: MapLayer): Map<string, number> => { let m = orders.get(l); if (!m) { m = new Map(l.features.map((f, i) => [f.id, i])); orders.set(l, m) } return m }
/** 去来源里找过、真没有的地点（这次打开期间记着）。 */
/** 没读出来的（来源打不开）：不算没了，笔记留在原来的地点底下。 */
const broken = shallowRef<ReadonlySet<string>>(new Set())
const lost = shallowRef<ReadonlySet<string>>(new Set()), asked = new Set<string>()
type Unit = { note: string; page: string | null }

/** 展开哪张图，就去算那张图的区域套区域（算完地点才排进区域里）；左栏和挑笔记那一页共用。 */
export function watchAreas(map: ReturnType<typeof useNotesUi>['map'], byScene: { value: ReadonlyMap<string, readonly string[]> }, scenes: () => Iterable<string>): void {
  const wanted = computed(() => [...scenes()].flatMap((s) => { const keys = byScene.value.get(s); return keys ? [{ s, keys, regions: map.regionsOn(s) }] : [] }))
  watch(wanted, (now, old) => { for (const w of now) if (!old?.some((o) => o.s === w.s && o.keys === w.keys && o.regions === w.regions)) void map.askAreas(w.s, w.keys) }, { immediate: true })
}
export function useNotePlaces() {
  const ui = useNotesUi(), map = ui.map, roster = useRosterStore(), catName = useCategoryNames()
  const rawPages = computed(() => new Map((Array.isArray(map.rawJournal) ? map.rawJournal as Array<{ _id?: unknown; pages?: unknown }> : []).map((j) => [String(j?._id ?? ''), Array.isArray(j?.pages) ? j.pages.length : 0])))
  /** 好几页的日志：按存档里实际有几页，限知下只看得见一页的也是。 */
  const books = computed((): ReadonlySet<string> => new Set([...rawPages.value].filter(([, n]) => n > 1).map(([id]) => id)))
  /** 一处放着的 → 一篇一篇：整本放着的列出每一篇；只有一页的不写页。 */
  const units = (note: string, page: string | null): Unit[] => {
    const n = map.visibleById.get(note)
    if (!n) return []
    if (!books.value.has(note)) return [{ note, page: null }]
    return n.pages.filter((p) => page === null || p.id === page).map((p) => ({ note, page: p.id }))
  }
  const layerScene = computed(() => new Map(map.allLayers.map((l) => [l.id, l.scene])))
  const sceneOf = (layer: string): string | null => layerScene.value.get(layer) ?? sourceLayerScene(map.mapSources, layer)
  /** 这个东西现在：在、还在读、看不见、没了。 */
  function stateOf(h: HolderRef): 'ok' | 'wait' | 'hidden' | 'gone' {
    switch (h.kind) {
      case 'scene': return map.scenes.some((s) => s._id === h.scene) ? 'ok' : 'gone'
      case 'feature': {
        const key = `${h.layer}/${h.feature}`, own = map.originPlace(h)
        if (own) return own.hidden ? 'hidden' : 'ok'
        if (map.featureAnywhere(key)) return 'ok'
        if (!layerScene.value.has(h.layer) && sceneOf(h.layer) === null) return 'gone'
        if (sourceLayerScene(map.mapSources, h.layer) !== null && !lost.value.has(key)) return 'wait'
        return ui.full.value ? 'gone' : 'hidden'
      }
      case 'embedded': { const s = map.thingState(h).state; return s }
      case 'actor': case 'item': return ui.view(h).state === 'gone' ? 'gone' : 'ok'
      case 'entry': return 'ok'
    }
  }
  const attached = computed(() => {
    const at = new Map<string, HolderRef>()
    for (const n of map.visibleNotes) for (const k of [noteKey(n.id), ...n.pages.map((p) => noteKey(n.id, p.id))]) for (const c of map.noteIndex.incoming(k)) if (c.reason === 'attach') { const said = parseKey(c.source), h = said ? map.objectRef(said) : null; if (h && h.kind !== 'note' && h.kind !== 'page' && h.kind !== 'ext') at.set(refKey(h as HolderRef), h as HolderRef) }
    return [...at.values()].map((holder) => ({ holder, state: stateOf(holder), notes: map.heldRowsOf(holder).flatMap((r) => units(r.note, r.page)) }))
  })
  // 还没读出来的地点：按编号去取。一个只问一次
  function ask(key: string): void {
    asked.add(key)
    void map.ensureFeature(key).then(() => { if (!map.featureAnywhere(key)) lost.value = new Set([...lost.value, key]) }, (e: unknown) => { console.warn('[trpg-assistant] 放着笔记的地点没读出来', key, e); broken.value = new Set([...broken.value, key]) })
  }
  // 那份文件又打得开了：没读出来的重读一次
  watch(() => map.sourceErrors, (now) => { const again = [...broken.value].filter((k) => !now.has(parseSourceLayerId(k.slice(0, k.indexOf('/')))?.source ?? '')); if (again.length) { broken.value = new Set([...broken.value].filter((k) => !again.includes(k))); again.forEach(ask) } })
  watchEffect(() => {
    for (const a of attached.value) if (a.state === 'wait' && a.holder.kind === 'feature') {
      const key = `${a.holder.layer}/${a.holder.feature}`
      if (asked.has(key)) continue
      ask(key)
    }
  })
  const held = computed((): PlaceInput['held'] => attached.value.filter((a) => a.notes.length && (a.state === 'ok' || a.state === 'wait')).map(({ holder, notes }) => ({ holder, notes })))
  const pins = computed((): PlaceInput['pins'] => map.scenes.flatMap((s) => map.pinsOf(s._id, { imported: true }).flatMap((p) => {
    if (!p.note || !map.visibleById.has(p.note)) return []
    // 只指着整本的：算第一篇
    const l = units(p.note, p.page), first = p.page === null ? l.slice(0, 1) : l
    return first.map((u) => ({ scene: s._id, pin: p.id, ...u }))
  })))
  /** 放在哪个东西上了的（东西还在，不管现在看不看得见）。 */
  const placed = computed((): ReadonlySet<string> => new Set([...attached.value.filter((a) => a.state !== 'gone').flatMap((a) => a.notes.map((n) => n.note)), ...pins.value.map((p) => p.note)]))

  const layerRank = computed(() => new Map(map.allLayers.map((l, i) => [l.id, i])))
  /** 有原件笔记的地点：名字、先后从原件那份清单拿，不必整层读进画面。 */
  const originOf = (key: string) => { const i = key.lastIndexOf('/'); return i > 0 ? map.originPlace({ kind: 'feature', layer: key.slice(0, i), feature: key.slice(i + 1) }) : null }
  const featureThing = (key: string): Thing | null => {
    const own = originOf(key)
    if (own) return own.hidden ? null : { name: own.name, rank: (layerRank.value.get(key.slice(0, key.lastIndexOf('/'))) ?? 0) * 1e6 + own.rank }
    const hit = map.featureAnywhere(key), name = hit ? map.featureLabel(key) : null
    return hit && name !== null ? { name, rank: (layerRank.value.get(hit.layer.id) ?? 0) * 1e6 + (orderOf(hit.layer).get(hit.feature.id) ?? 0) } : null
  }
  const thing = (key: string): Thing | null => {
    const info = parseKey(key)
    if (!info || info.kind === 'note' || info.kind === 'page' || info.kind === 'ext') return null
    if (info.kind === 'feature') { const t = featureThing(`${info.layer}/${info.feature}`); return t ? { ...t, name: t.name || '没有名字的地点' } : stateOf(info) === 'wait' ? { name: broken.value.has(`${info.layer}/${info.feature}`) ? '没读出来的地点' : '正在读…', rank: Number.MAX_SAFE_INTEGER } : null }
    const v = ui.view(info)
    if (v.state === 'gone') return null
    const rank = 'actor' in info ? roster.rows.findIndex((r) => r.id === info.actor) : 0
    switch (info.kind) {
      case 'item': { const i = v.name.lastIndexOf(' · '); return { name: (i > 0 ? v.name.slice(0, i) : v.name) || '没有名字的物品', rank, ...(i > 0 ? { hint: v.name.slice(i + 3) } : {}) } }
      case 'entry': return { name: v.name || '没有名字', rank: 0, hint: catName(info.prop) }
      // 来源带来的图钉、绘图照它在来源里的先后排
      case 'embedded': { const w = map.sceneObject({ scene: info.scene, collection: info.field, id: info.id }).write; return { name: v.name || '没有名字', rank: w.to === 'source' ? featureThing(w.key)?.rank ?? rank : rank } }
      default: return { name: v.name || '没有名字', rank }
    }
  }
  /** 原件地点在【地图】页签里归哪：几份图层先按图层，再按分类。 */
  const originScenes = computed(() => { const m = new Map<string, Set<string>>(); for (const { holder: h } of held.value) if (h.kind === 'feature' && map.originPlace(h)) { const s = sceneOf(h.layer); if (s) { const l = m.get(s); if (l) l.add(h.layer); else m.set(s, new Set([h.layer])) } } return m })
  const layerById = computed(() => new Map(map.allLayers.map((l) => [l.id, l])))
  function groupsOf(holder: string): Array<{ key: string; name: string; rank: number }> | null {
    const info = parseKey(holder)
    if (info?.kind !== 'feature') return null
    const key = `${info.layer}/${info.feature}`, own = originOf(key)
    if (!own) return null
    const id = info.layer, layer = layerById.value.get(id), out: Array<{ key: string; name: string; rank: number }> = []
    if (!layer) return null
    const category = own.category ? categoryName(layer, own.category) : null
    if ((originScenes.value.get(layer.scene)?.size ?? 0) > 1 || !category) out.push({ key: id, name: layer.name, rank: layerRank.value.get(id) ?? 0 })
    if (category) out.push({ key: `c:${category}`, name: category, rank: layer.style.categories?.findIndex((c) => c.id === own.category) ?? 0 })
    return out
  }
  const groups = computed((): PlaceGroups => placeNotes({
    view: map.mapView, order: map.campaignOrder, held: held.value, pins: pins.value, sceneOf, thing, area: (k) => { const t = featureThing(k); return t?.name ? t : null }, areas: map.areaPath, keyOf: (k) => refKey(map.objectRef(featureHolder(k)) as HolderRef), groups: groupsOf,
  }))
  /** 每张图上要算区域的东西：放着笔记的地点、图块，和图钉。 */
  const byScene = computed(() => {
    const m = new Map<string, string[]>(), add = (s: string | null, k: string): void => { if (!s) return; const a = m.get(s); if (a) a.push(k); else m.set(s, [k]) }
    for (const { holder: h } of held.value) if (h.kind === 'feature') { if (!map.originPlace(h)) add(sceneOf(h.layer), refKey(h)) } else if (h.kind === 'embedded') add(h.scene, refKey(h))
    for (const p of pins.value) add(p.scene, pinKey(p.scene, p.pin))
    return m
  })
  return { ui, map, books, groups, placed, byScene, thing }
}
