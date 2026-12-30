// 笔记可见挂接的唯一计算入口（单元 2 指令 §2.1、盲审 B1–B4）：
//   谁放在哪、当前视角看不看得见、叫什么、整本与指定页如何展开、每枚图钉独立保留，全部只从这里算。
//   先判可见性再取名：未知与隐藏目标均不暴露名称、路径和计数；区分还在读（wait）与已删除（gone）。
//   MapLocalNotes、NotesSidebar、note-views、places-of 共用同一份结果，零后台刷新、零新增存储字段。
import { computed, shallowRef, watch, watchEffect } from 'vue'
import { parseSourceLayerId, sourceLayerScene } from '../../../core/map/content/views'
import { noteKey } from '../../../core/map/note-index'
import type { MapLayer } from '../../../core/map/layers'
import { categoryName } from '../../../core/map/layers'
import { pinKey, placeNotes, unitKey, type PlaceGroups, type PlaceInput, type Thing, featureHolder } from '../../../core/map/note-places'
import { parseKey, refKey, type HolderRef } from '../../../core/map/refs'
import { tokenFlags, type TokenDoc } from '../../../core/map/token-data'
import { noteSubjects } from '../../../core/notes/subject-registry'
import { useRosterStore } from '../../../stores/roster'
import { useCategoryNames } from '../../libview/useCategoryNames'
import { ensureBuiltInSubjects } from '../../notes/register-subjects'
import type { DescribeEnv } from '../../notes/note-views'
import { useNotesUi } from './use-notes'

/** 一个图层里每个要素排第几。 */
const orders = new WeakMap<MapLayer, Map<string, number>>()
const orderOf = (l: MapLayer): Map<string, number> => { let m = orders.get(l); if (!m) { m = new Map(l.features.map((f, i) => [f.id, i])); orders.set(l, m) } return m }
/** 没读出来的（来源打不开）：不算没了，笔记留在原来的地点底下。 */
const broken = shallowRef<ReadonlySet<string>>(new Set())
const lost = shallowRef<ReadonlySet<string>>(new Set()), asked = new Set<string>()
export type Unit = { note: string; page: string | null }
export type HolderState = 'ok' | 'wait' | 'hidden' | 'gone'

type Ui = ReturnType<typeof useNotesUi>

/** 好几页的日志：按存档里实际有几页，限知下只看得见一页的也是。 */
export function booksOf(rawJournal: unknown): ReadonlySet<string> {
  const out = new Set<string>()
  if (!Array.isArray(rawJournal)) return out
  for (const j of rawJournal as Array<{ _id?: unknown; pages?: unknown }>) {
    if (Array.isArray(j?.pages) && j.pages.length > 1) out.add(String(j._id ?? ''))
  }
  return out
}

/** 一处放着的 → 一篇一篇：整本放着的列出每一篇可见页；只有一页的不写页。 */
export function expandUnits(map: Ui['map'], books: ReadonlySet<string>, note: string, page: string | null): Unit[] {
  const n = map.visibleById.get(note)
  if (!n) return []
  if (!books.has(note)) return [{ note, page: null }]
  return n.pages.filter((p) => page === null || p.id === page).map((p) => ({ note, page: p.id }))
}

/** 图钉展开（唯一规则）：只指着整本的算第一可见页，指着指定页的取该页；名字与地图左栏、按关联完全一致。 */
export function expandPin(
  map: Ui['map'],
  books: ReadonlySet<string>,
  p: { note: string | null; page: string | null },
): Array<{ unit: Unit; name: string; secret: boolean }> {
  if (!p.note) return []
  const n = map.visibleById.get(p.note)
  if (!n) return []
  const list = expandUnits(map, books, p.note, p.page)
  const first = p.page === null ? list.slice(0, 1) : list
  return first.map((u) => {
    const pg = u.page ? n.pages.find((x) => x.id === u.page) : n.pages[0]
    return {
      unit: u,
      name: (u.page ? pg?.name : n.name) || '没有名字的笔记',
      secret: n.secret || !!pg?.secret,
    }
  })
}

/**
 * 判断一个持有者在当前视角下的可见状态（先判可见再读名称）。
 * - hidden: 限知下不可见（原件隐藏、gm 隐藏、来源/表格层的 gm 要素、已删/未明要素在限知下），绝不露名、路径、计数。
 * - wait: 来源图层还在读、尚未证实不存在。
 * - gone: 全知下确认不存在。
 * - ok: 当前视角可见且存在。
 */
export function holderStateOf(
  ui: Ui,
  h: HolderRef,
  layerScene: ReadonlyMap<string, string>,
  lostSet: ReadonlySet<string> = lost.value,
): HolderState {
  const map = ui.map
  switch (h.kind) {
    case 'scene': return map.scenes.some((s) => s._id === h.scene) ? 'ok' : 'gone'
    case 'feature': {
      const key = `${h.layer}/${h.feature}`
      const own = map.originPlace(h)
      if (own) return own.hidden ? 'hidden' : 'ok'
      const hit = map.featureAnywhere(key)
      if (hit) return !ui.full.value && hit.feature.gm ? 'hidden' : 'ok'
      if (ui.full.value && map.featureLabel(key) !== null) return 'ok'
      const sc = layerScene.get(h.layer) ?? sourceLayerScene(map.mapSources, h.layer)
      if (!layerScene.has(h.layer) && sc === null) return 'gone'
      if (sourceLayerScene(map.mapSources, h.layer) !== null && !lostSet.has(key)) return 'wait'
      return ui.full.value ? 'gone' : 'hidden'
    }
    case 'embedded': return map.thingState(h).state
    case 'actor': case 'item': return ui.view(h).state === 'gone' ? 'gone' : 'ok'
    case 'entry': return 'ok'
  }
}

/** 仅在 holderStateOf 返回 'ok' 或 'wait' 时返回可展示名称；'hidden' 与 'gone' 一律返回 null。 */
export function holderLabelOf(
  ui: Ui,
  h: HolderRef,
  state: HolderState,
  rosterName: ReadonlyMap<string, string> = new Map(),
  brokenSet: ReadonlySet<string> = broken.value,
): string | null {
  if (state === 'hidden' || state === 'gone') return null
  if (state === 'wait') {
    if (!ui.full.value) return null
    if (h.kind === 'feature') return brokenSet.has(`${h.layer}/${h.feature}`) ? '没读出来的地点' : '正在读…'
    return '正在读…'
  }
  ensureBuiltInSubjects()
  const env: DescribeEnv = {
    scenes: ui.map.scenes as never,
    thingName: (x) => {
      if (x.kind === 'feature') {
        const own = ui.map.originPlace(x)
        if (own && !own.hidden) return own.name || '没有名字的地点'
        return ui.map.featureLabel(`${x.layer}/${x.feature}`) || '没有名字的地点'
      }
      if (x.kind === 'embedded') return ui.map.thingState(x).name || '没有名字'
      return ui.view(x).name
    },
    rosterName,
  }
  const byAdapter = noteSubjects.describe(h, env)
  if (byAdapter) return byAdapter
  return ui.view(h).name || null
}

/** 唯一图钉后缀（每枚独立，不合并）。 */
export const pinSuffixOf = (pinName: string, noteName: string, pageName: string | undefined, idx: number, total: number): string => {
  const t = pinName.trim()
  if (t && t !== noteName && t !== pageName && t !== '笔记图钉') return t
  return total > 1 ? `图钉 ${idx + 1}` : '图钉'
}

export interface VisiblePin {
  key: string
  scene: string
  pin: string
  note: string
  page: string | null
  pinName: string
  unitName: string
  secret: boolean
  label: string
}

export interface VisibleHeld {
  holder: HolderRef
  state: 'ok' | 'wait'
  name: string
  sceneId: string | null
  notes: Unit[]
}

export interface VisibleProjection {
  scene: string
  tokenId: string
  personId: string
  personName: string
  notes: Unit[]
}

export interface VisiblePlace {
  key: string
  name: string
  holder: HolderRef | null
  pins?: { scene: string; ids: string[] }
  info: HolderRef | { kind: 'embedded'; scene: string; field: string; id: string }
}

export interface VisiblePlacements {
  books: ReadonlySet<string>
  layerScene: ReadonlyMap<string, string>
  attached: Array<{ holder: HolderRef; state: HolderState; name: string | null; sceneId: string | null; notes: Unit[] }>
  held: VisibleHeld[]
  pins: VisiblePin[]
  projections: VisibleProjection[]
  placed: ReadonlySet<string>
  /** 按 `unitKey(u)` 索引所有真实挂点与图钉（O(1) 查询，避免逐篇全表扫描）。 */
  byUnit: ReadonlyMap<string, VisiblePlace[]>
  /** 按笔记整篇 id 索引（单篇或整本无指定页查询）。 */
  byNote: ReadonlyMap<string, VisiblePlace[]>
  describe: (h: HolderRef) => string | null
}

/** 收集当前视角下可见的全部挂接、图钉与同步棋子只读投影（可传 sceneId 限定单张地图）。 */
export function collectVisiblePlacements(
  ui: Ui,
  opts: { sceneId?: string; rosterName?: ReadonlyMap<string, string>; books?: ReadonlySet<string>; layerScene?: Map<string, string> } = {},
): VisiblePlacements {
  const map = ui.map
  const books = opts.books ?? booksOf(map.rawJournal)
  const layerScene = opts.layerScene ?? new Map(map.allLayers.map((l) => [l.id, l.scene]))
  const sceneOf = (layer: string): string | null => layerScene.get(layer) ?? sourceLayerScene(map.mapSources, layer)
  const rosterName = opts.rosterName ?? new Map<string, string>()
  const onlyScene = opts.sceneId ?? null
  const sceneNames = new Map(map.scenes.map((s) => [s._id, s.name || '地图']))

  const sceneOfHolder = (h: HolderRef): string | null => {
    if (h.kind === 'scene') return h.scene
    if (h.kind === 'embedded') return h.scene
    if (h.kind === 'feature') return sceneOf(h.layer)
    return null
  }

  // 1. 收集真实持有者（去重；限定场景时不扫其它图）
  const holderMap = new Map<string, HolderRef>()
  for (const n of map.visibleNotes) {
    const keys = [noteKey(n.id), ...n.pages.map((p) => noteKey(n.id, p.id))]
    for (const k of keys) {
      for (const c of map.noteIndex.incoming(k)) {
        if (c.reason !== 'attach') continue
        const said = parseKey(c.source)
        const h = said ? map.objectRef(said) : null
        if (!h || h.kind === 'note' || h.kind === 'page' || h.kind === 'ext') continue
        if (onlyScene && sceneOfHolder(h) !== onlyScene) continue
        const rk = refKey(h)
        if (!holderMap.has(rk)) holderMap.set(rk, h)
      }
    }
  }

  const attached = [...holderMap.values()].map((holder) => {
    const state = holderStateOf(ui, holder, layerScene)
    const name = holderLabelOf(ui, holder, state, rosterName)
    const notes = map.heldRowsOf(holder).flatMap((r) => expandUnits(map, books, r.note, r.page))
    return { holder, state, name, sceneId: sceneOfHolder(holder), notes }
  })

  const held: VisibleHeld[] = attached
    .filter((a): a is typeof a & { state: 'ok' | 'wait'; name: string } => a.notes.length > 0 && (a.state === 'ok' || a.state === 'wait') && a.name !== null)
    .map(({ holder, state, name, sceneId, notes }) => ({ holder, state, name, sceneId, notes }))

  // 2. 收集图钉（每枚独立，复用 expandPin）
  const targetScenes = onlyScene ? map.scenes.filter((s) => s._id === onlyScene) : map.scenes
  const pins: VisiblePin[] = []
  for (const s of targetScenes) {
    const rawPins = map.pinsOf(s._id, { imported: true })
    const expanded = rawPins.flatMap((p) => expandPin(map, books, p).map((ex) => ({ p, ex })))
    // 按笔记统计同图枚数，给无名图钉标「图钉 1 / 图钉 2」
    const counts = new Map<string, number>()
    for (const { ex } of expanded) {
      const ck = unitKey(ex.unit)
      counts.set(ck, (counts.get(ck) ?? 0) + 1)
    }
    const seenIdx = new Map<string, number>()
    for (const { p, ex } of expanded) {
      const ck = unitKey(ex.unit)
      const idx = seenIdx.get(ck) ?? 0
      seenIdx.set(ck, idx + 1)
      const total = counts.get(ck) ?? 1
      const n = map.visibleById.get(ex.unit.note)
      const pgName = ex.unit.page ? n?.pages.find((x) => x.id === ex.unit.page)?.name : undefined
      const suffix = pinSuffixOf(p.name, n?.name ?? '', pgName, idx, total)
      pins.push({
        key: `pin:${s._id}:${p.id}:${ck}`,
        scene: s._id,
        pin: p.id,
        note: ex.unit.note,
        page: ex.unit.page,
        pinName: p.name,
        unitName: ex.name,
        secret: ex.secret,
        label: `${sceneNames.get(s._id) ?? '地图'} · ${suffix}`,
      })
    }
  }

  // 3. 同步人物棋子在地图上的只读投影（仅读当前视角可见棋子；绝不写进 attached / held）
  const projections: VisibleProjection[] = []
  for (const s of targetScenes) {
    const rawSc = s as unknown as { tokens?: TokenDoc[] }
    const tokens = Array.isArray(rawSc.tokens) ? rawSc.tokens : []
    const seenPerson = new Set<string>()
    for (const tok of tokens) {
      const pid = tokenFlags(tok).personId
      if (!pid || seenPerson.has(pid)) continue
      if (map.thingState({ scene: s._id, field: 'tokens', id: tok._id }).state !== 'ok') continue
      seenPerson.add(pid)
      const notes = map.heldRowsOf({ kind: 'actor', actor: pid }).flatMap((r) => expandUnits(map, books, r.note, r.page))
      if (!notes.length) continue
      projections.push({
        scene: s._id,
        tokenId: tok._id,
        personId: pid,
        personName: rosterName.get(pid) || String(tok.name || '人物'),
        notes,
      })
    }
  }

  // 4. 索引 byUnit / byNote（O(1) 供 NotesSidebar / placesOf 查询）
  const byUnit = new Map<string, VisiblePlace[]>()
  const byNote = new Map<string, VisiblePlace[]>()
  const pushPlace = (noteId: string, uk: string, place: VisiblePlace): void => {
    const ul = byUnit.get(uk)
    if (ul) { if (!ul.some((x) => x.key === place.key)) ul.push(place) } else byUnit.set(uk, [place])
    const nl = byNote.get(noteId)
    if (nl) { if (!nl.some((x) => x.key === place.key)) nl.push(place) } else byNote.set(noteId, [place])
  }
  for (const h of held) {
    const place: VisiblePlace = { key: refKey(h.holder), name: h.name, holder: h.holder, info: h.holder }
    for (const u of h.notes) pushPlace(u.note, unitKey(u), place)
  }
  for (const p of pins) {
    const place: VisiblePlace = {
      key: `pin:${p.scene}:${p.pin}`,
      name: p.label,
      holder: null,
      pins: { scene: p.scene, ids: [p.pin] },
      info: { kind: 'embedded', scene: p.scene, field: 'notes', id: p.pin },
    }
    pushPlace(p.note, unitKey({ note: p.note, page: p.page }), place)
  }

  // 已挂在某个“还存在”的东西上（不论现在看不看得见，用来判断「未整理」不把隐藏地点的笔记误算成未整理）
  const placed = new Set<string>([
    ...attached.filter((a) => a.state !== 'gone').flatMap((a) => a.notes.map((n) => n.note)),
    ...pins.map((p) => p.note),
  ])

  const describe = (h: HolderRef): string | null => {
    const st = holderStateOf(ui, h, layerScene)
    return holderLabelOf(ui, h, st, rosterName)
  }

  return { books, layerScene, attached, held, pins, projections, placed, byUnit, byNote, describe }
}

/** 展开哪张图，就去算那张图的区域套区域（算完地点才排进区域里）；左栏和挑笔记那一页共用。 */
export function watchAreas(map: ReturnType<typeof useNotesUi>['map'], byScene: { value: ReadonlyMap<string, readonly string[]> }, scenes: () => Iterable<string>): void {
  const wanted = computed(() => [...scenes()].flatMap((s) => { const keys = byScene.value.get(s); return keys ? [{ s, keys, regions: map.regionsOn(s) }] : [] }))
  watch(wanted, (now, old) => { for (const w of now) if (!old?.some((o) => o.s === w.s && o.keys === w.keys && o.regions === w.regions)) void map.askAreas(w.s, w.keys) }, { immediate: true })
}

export function watchPendingPlaces(map: Ui['map'], placements: { value: VisiblePlacements }): void {
  // 还没读出来的地点：按编号去取。一个只问一次
  function ask(key: string): void {
    asked.add(key)
    void map.ensureFeature(key).then(() => { if (!map.featureAnywhere(key)) lost.value = new Set([...lost.value, key]) }, (e: unknown) => { console.warn('[trpg-assistant] 放着笔记的地点没读出来', key, e); broken.value = new Set([...broken.value, key]) })
  }
  // 那份文件又打得开了：没读出来的重读一次
  watch(() => map.sourceErrors, (now) => { const again = [...broken.value].filter((k) => !now.has(parseSourceLayerId(k.slice(0, k.indexOf('/')))?.source ?? '')); if (again.length) { broken.value = new Set([...broken.value].filter((k) => !again.includes(k))); again.forEach(ask) } })
  watchEffect(() => {
    for (const a of placements.value.attached) if (a.state === 'wait' && a.holder.kind === 'feature') {
      const key = `${a.holder.layer}/${a.holder.feature}`
      if (asked.has(key)) continue
      ask(key)
    }
  })
}

export function useNotePlaces() {
  const ui = useNotesUi(), map = ui.map, roster = useRosterStore(), catName = useCategoryNames()
  const books = computed(() => booksOf(map.rawJournal))
  const layerScene = computed(() => new Map(map.allLayers.map((l) => [l.id, l.scene])))
  const sceneOf = (layer: string): string | null => layerScene.value.get(layer) ?? sourceLayerScene(map.mapSources, layer)
  const rosterName = computed(() => new Map(roster.rows.map((r) => [r.id, r.name])))

  const placements = computed(() => collectVisiblePlacements(ui, { rosterName: rosterName.value, books: books.value, layerScene: layerScene.value }))
  watchPendingPlaces(map, placements)
  const held = computed((): PlaceInput['held'] => placements.value.held.map(({ holder, notes }) => ({ holder, notes })))
  const pins = computed((): PlaceInput['pins'] => placements.value.pins.map((p) => ({ scene: p.scene, pin: p.pin, note: p.note, page: p.page })))
  const placed = computed(() => placements.value.placed)

  const layerRank = computed(() => new Map(map.allLayers.map((l, i) => [l.id, i])))
  const originOf = (key: string) => { const i = key.lastIndexOf('/'); return i > 0 ? map.originPlace({ kind: 'feature', layer: key.slice(0, i), feature: key.slice(i + 1) }) : null }
  const featureThing = (key: string): Thing | null => {
    const own = originOf(key)
    if (own) return own.hidden ? null : { name: own.name, rank: (layerRank.value.get(key.slice(0, key.lastIndexOf('/'))) ?? 0) * 1e6 + own.rank }
    const hit = map.featureAnywhere(key)
    if (!hit || (!ui.full.value && hit.feature.gm)) return null
    const name = map.featureLabel(key)
    return name !== null ? { name, rank: (layerRank.value.get(hit.layer.id) ?? 0) * 1e6 + (orderOf(hit.layer).get(hit.feature.id) ?? 0) } : null
  }
  const thing = (key: string): Thing | null => {
    const info = parseKey(key)
    if (!info || info.kind === 'note' || info.kind === 'page' || info.kind === 'ext') return null
    if (info.kind === 'feature') {
      const st = holderStateOf(ui, info, layerScene.value)
      if (st === 'hidden' || st === 'gone') return null
      const t = featureThing(`${info.layer}/${info.feature}`)
      return t ? { ...t, name: t.name || '没有名字的地点' } : st === 'wait' ? { name: broken.value.has(`${info.layer}/${info.feature}`) ? '没读出来的地点' : '正在读…', rank: Number.MAX_SAFE_INTEGER } : null
    }
    const v = ui.view(info)
    if (v.state === 'gone') return null
    const rank = 'actor' in info ? roster.rows.findIndex((r) => r.id === info.actor) : 0
    switch (info.kind) {
      case 'item': { const i = v.name.lastIndexOf(' · '); return { name: (i > 0 ? v.name.slice(0, i) : v.name) || '没有名字的物品', rank, ...(i > 0 ? { hint: v.name.slice(i + 3) } : {}) } }
      case 'entry': return { name: v.name || '没有名字', rank: 0, hint: catName(info.prop) }
      case 'embedded': { const w = map.sceneObject({ scene: info.scene, collection: info.field, id: info.id }).write; return { name: v.name || '没有名字', rank: w.to === 'source' ? featureThing(w.key)?.rank ?? rank : rank } }
      default: return { name: v.name || '没有名字', rank }
    }
  }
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
  const byScene = computed(() => {
    const m = new Map<string, string[]>(), add = (s: string | null, k: string): void => { if (!s) return; const a = m.get(s); if (a) a.push(k); else m.set(s, [k]) }
    for (const { holder: h } of held.value) if (h.kind === 'feature') { if (!map.originPlace(h)) add(sceneOf(h.layer), refKey(h)) } else if (h.kind === 'embedded') add(h.scene, refKey(h))
    for (const p of pins.value) add(p.scene, pinKey(p.scene, p.pin))
    return m
  })
  return { ui, map, books, groups, placed, byScene, thing, placements }
}
