// 地图 store 的 [关联] 段（UNIT 7b，骨架 §0.5 / §7.3.3，驾驶员 12-14）：要素 / 整张地图的轻字段（relatedPlaces / links / libRefs）读写 + 相关地点现算。
//   不建关系表；规则全在 core/map/relations.ts，这里只接 store 的数据和写入口。只在 useMapStore 的 setup 里调用一次。
import { computed, type ComputedRef } from 'vue'
import { MAP_FLAG, type SceneData } from '../core/map/data'
import { featureName, findFeature, type MapLayer } from '../core/map/layers'
import { setFeatureProps } from '../core/map/content/write'
import { withSceneFlag } from '../core/map/ops'
import type { Note, NoteHolder } from '../core/map/journal'
import type { LayerLink } from '../core/map/layer-types'
import { readRelLink, readRelLinks, type RelLink } from '../core/map/note-links'
import type { NoteIndex } from '../core/map/note-index'
import { parseKey, refKey, type HolderRef, type TargetRef } from '../core/map/refs'
import { addRelsTo, dropRelTo, relsIn, setRelTo, undoRel, type Rel, type RelEnv, type RelPatch, type RelTo } from '../core/map/rel-edit'
import { emptyMapBlock } from '../core/map/data'
import { REL_FIELDS, areaMentions, containingRegions, holderKey, readKeys, readLinks, relatedRows, type Holder, type RelRow } from '../core/map/relations'

type Row = Record<string, unknown>
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)

export interface MapRelationsDeps {
  /** 原样地图块（map.relLinks 在里面）。 */
  raw: ComputedRef<unknown>
  readOnly: ComputedRef<boolean>
  allLayers: ComputedRef<MapLayer[]>
  scenes: ComputedRef<SceneData[]>
  notes: ComputedRef<Note[]>
  holders: ComputedRef<Map<string, NoteHolder[]>>
  /** 当前图上能画的区块层（场景像素）和要素代表点：算「所属区域」用。 */
  regionLayers: ComputedRef<MapLayer[]>
  featurePoint: (key: string) => { x: number; y: number } | null
  write: (fn: (map: unknown) => Row) => void
  edit: (id: string, change: (scene: Row) => Row) => Promise<void>
  env: RelEnv
  /** 现在写到哪（战役、分支、空间）：撤销前核对没换。 */
  context?: () => string
}

/** 关联要用到的两样：地点、地图自己的那几格；谁自己的格子里写着它（从笔记索引反查）。 */
export function relEnvOf(d: { allLayers: ComputedRef<MapLayer[]>; scenes: ComputedRef<SceneData[]>; index: ComputedRef<NoteIndex> }): RelEnv {
  return {
    props: (h) => {
      if (h.kind === 'feature') return findFeature(d.allLayers.value, `${h.layer}/${h.feature}`)?.feature.properties ?? null
      const f = h.kind === 'scene' ? (d.scenes.value.find((s) => s._id === h.scene) as Row | undefined)?.flags : null
      return isObject(f) && isObject(f[MAP_FLAG]) ? f[MAP_FLAG] as Row : null
    },
    from: (t) => d.index.value.incoming(t.kind === 'ext' ? t.ext : refKey(t)).flatMap((c) => { const h = c.reason === 'manual' ? parseKey(c.source) : null; return h && (h.kind === 'feature' || h.kind === 'scene') ? [h as HolderRef] : [] }),
  }
}

export function useMapRelations(d: MapRelationsDeps) {
  const guard = () => { if (d.readOnly.value) throw new Error('只读，不能改') }
  const feature = (key: string) => findFeature(d.allLayers.value, key)
  const scene = (id: string) => d.scenes.value.find((s) => s._id === id) as Row | undefined
  /** 轻字段原值（要素 properties / 地图 flags）。 */
  function fieldOf(h: Holder, field: string): unknown {
    if (h.kind === 'feature') return feature(h.key)?.feature.properties[field]
    const f = scene(h.id)?.flags
    const mine = isObject(f) ? f[MAP_FLAG] : null
    return isObject(mine) ? mine[field] : undefined
  }
  async function setField(h: Holder, field: string, value: unknown[]): Promise<void> {
    guard()
    const v = value.length ? value : undefined
    if (h.kind === 'scene') { if (!scene(h.id)) throw new Error('这张地图已经不在了'); await d.edit(h.id, (s) => withSceneFlag(s, field, v)); return }
    const hit = feature(h.key)
    if (!hit) throw new Error('这个东西已经不在图上了')
    d.write((map) => setFeatureProps(map, hit.layer.id, [hit.feature.id], { [field]: v }))
  }

  // ───── 相关地点 ─────
  const mentions = computed(() => new Map(d.notes.value.map((n) => [n.id, areaMentions(n.pages.map((p) => p.entries ?? []))])))
  function regionsOf(h: Holder): string[] {
    if (h.kind !== 'feature') return []
    const hit = feature(h.key)
    const at = d.featurePoint(h.key)
    if (!hit || !at || !d.regionLayers.value.some((l) => l.id === hit.layer.id || l.scene === hit.layer.scene)) return []
    return containingRegions(d.regionLayers.value, at, hit.layer.spatial?.chain ? h.key : undefined)
  }
  function relatedOf(h: Holder): RelRow[] {
    const selfScene = h.kind === 'scene' ? h.id : feature(h.key)?.layer.scene ?? null
    return relatedRows({ self: h, selfScene, layers: d.allLayers.value, scenes: d.scenes.value as unknown as Row[], mentions: mentions.value, holders: d.holders.value, regions: regionsOf(h) })
  }
  const manualOf = (h: Holder) => readKeys(fieldOf(h, REL_FIELDS.places))
  async function addRelated(h: Holder, key: string): Promise<void> {
    if (key === holderKey(h)) throw new Error('不能关联自己')
    const now = manualOf(h)
    if (!now.includes(key)) await setField(h, REL_FIELDS.places, [...now, key])
  }
  /** [×] 只拿掉手动关联，笔记正文里的 @引用不动。 */
  const removeRelated = (h: Holder, key: string) => setField(h, REL_FIELDS.places, manualOf(h).filter((k) => k !== key))
  /** 目标的名字和所在图；已删 = null。 */
  function placeInfo(key: string): { name: string; scene: string; sceneName: string; isMap: boolean } | null {
    if (key.startsWith('scene:')) { const s = scene(key.slice(6)); return s ? { name: String(s.name), scene: String(s._id), sceneName: '', isMap: true } : null }
    const hit = feature(key)
    return hit ? { name: featureName(hit.layer, hit.feature), scene: hit.layer.scene, sceneName: String(scene(hit.layer.scene)?.name ?? ''), isMap: false } : null
  }

  // ───── 网页链接（自己的 + 挂着的笔记里带的，后者只看） ─────
  const linksOf = (h: Holder): LayerLink[] => readLinks(fieldOf(h, REL_FIELDS.links))
  function noteLinksOf(h: Holder): Array<LayerLink & { note: string }> {
    const ids = h.kind === 'feature' ? [...d.holders.value].filter(([, hs]) => hs.some((x) => x.kind === 'feature' && x.key === h.key)).map(([n]) => n) : [...d.holders.value].filter(([, hs]) => hs.some((x) => x.kind === 'scene' && x.scene === h.id)).map(([n]) => n)
    return d.notes.value.filter((n) => ids.includes(n.id)).flatMap((n) => readLinks(n.links).map((l) => ({ ...l, id: `${n.id}:${l.url}`, note: n.id })))
  }
  async function addLink(h: Holder, link: { title: string; url: string }): Promise<void> {
    const url = link.url.trim()
    if (!/^https?:\/\//i.test(url)) throw new Error('网址要以 http:// 或 https:// 开头')
    const now = linksOf(h)
    if (now.some((l) => l.url === url)) throw new Error('这个网址已经在了')
    await setField(h, REL_FIELDS.links, [...now, { id: `link:${Date.now().toString(36)}`, kind: 'custom', title: link.title.trim() || url, url }])
  }
  const removeLink = (h: Holder, id: string) => setField(h, REL_FIELDS.links, linksOf(h).filter((l) => l.id !== id))
  /** 抓到 / 粘贴的正文记在链接上（tavern-map 同样记 text / fetchedAt / status）。 */
  const setLinkText = (h: Holder, id: string, text: string, status: string) => setField(h, REL_FIELDS.links, linksOf(h).map((l) => (l.id === id ? { ...l, text, status, fetchedAt: Date.now() } : l)))

  // ───── 绑定库内容（作者原样标签 / 人物链接） ─────
  const libRefsOf = (h: Holder): string[] => readKeys(fieldOf(h, REL_FIELDS.lib))
  async function addLibRef(h: Holder, tag: string): Promise<void> { const now = libRefsOf(h); if (!now.includes(tag)) await setField(h, REL_FIELDS.lib, [...now, tag]) }
  const removeLibRef = (h: Holder, tag: string) => setField(h, REL_FIELDS.lib, libRefsOf(h).filter((t) => t !== tag))

  // ───── 没有原生槽的持有者（图块、人物、物品、资料条目…）的手动关联：map.relLinks[]（实体 / 网址两类；已有的 relatedPlaces / links / libRefs 保持原存储，由上面的函数读写） ─────
  const rel = computed(() => readRelLinks(isObject(d.raw.value) ? d.raw.value.relLinks : undefined))
  const nativeHolder = (h: HolderRef): boolean => h.kind === 'feature' || h.kind === 'scene'
  const keyOfTarget = (t: TargetRef): string | null => (t.kind === 'scene' ? `scene:${t.scene}` : t.kind === 'feature' ? `${t.layer}/${t.feature}` : t.kind === 'ext' ? t.ext : null)
  const nativeOf = (h: HolderRef): Holder => (h.kind === 'scene' ? { kind: 'scene', id: h.scene } : { kind: 'feature', key: `${(h as { layer: string }).layer}/${(h as { feature: string }).feature}` })
  /** 只动要动的行：别的行（连读不懂的）原样留着。 */
  const writeRel = (fn: (rows: unknown[]) => unknown[]): void => {
    guard()
    d.write((map) => {
      const b = (isObject(map) ? map : emptyMapBlock()) as Row
      return { ...b, relLinks: fn(Array.isArray(b.relLinks) ? b.relLinks : []) }
    })
  }
  const putRel = (row: RelLink): void => { if (!rel.value.some((r) => refKey(r.holder) === refKey(row.holder) && (r.type === 'entity' && row.type === 'entity' ? refKey(r.to) === refKey(row.to) : r.type === 'url' && row.type === 'url' && r.url === row.url))) writeRel((rows) => [...rows, row]) }
  const cutRel = (is: (r: RelLink) => boolean): void => writeRel((rows) => rows.filter((x) => { const r = readRelLink(x); return !r || !is(r) }))
  /** 一个持有者的手动关联目标（实体）：原生槽的和 relLinks 的合并，去重。 */
  function entitiesOf(h: HolderRef): TargetRef[] {
    const seen = new Set<string>(), out: TargetRef[] = []
    const add = (t: TargetRef): void => { const k = refKey(t); if (!seen.has(k)) { seen.add(k); out.push(t) } }
    if (nativeHolder(h)) for (const k of manualOf(nativeOf(h))) add(k.startsWith('scene:') ? { kind: 'scene', scene: k.slice(6) } : k.startsWith('ext:') ? { kind: 'ext', ext: k } : { kind: 'feature', layer: k.slice(0, k.indexOf('/')), feature: k.slice(k.indexOf('/') + 1) })
    for (const r of rel.value) if (r.type === 'entity' && refKey(r.holder) === refKey(h)) add(r.to)
    return out
  }
  /** 加一条手动关联（不能关联自己；原生槽的持有者写原生槽，其余写 relLinks；一条关系只写一处）。 */
  async function addEntity(h: HolderRef, to: TargetRef): Promise<void> {
    if (refKey(h) === refKey(to)) throw new Error('不能关联自己')
    if (nativeHolder(h)) { const k = keyOfTarget(to); if (k) { await addRelated(nativeOf(h), k); return } }
    putRel({ holder: h, type: 'entity', to })
  }
  async function removeEntity(h: HolderRef, to: TargetRef): Promise<void> {
    if (nativeHolder(h)) { const k = keyOfTarget(to); if (k) { await removeRelated(nativeOf(h), k); return } }
    cutRel((r) => r.type === 'entity' && refKey(r.holder) === refKey(h) && refKey(r.to) === refKey(to))
  }
  /** 没有原生槽的持有者的网页链接。 */
  const urlsOf = (h: HolderRef): Array<{ id: string; url: string; title: string }> => rel.value.flatMap((r) => (r.type === 'url' && refKey(r.holder) === refKey(h) ? [{ id: r.id ?? r.url, url: r.url, title: r.title ?? r.url }] : []))
  function addUrl(h: HolderRef, link: { title: string; url: string }): void {
    const url = link.url.trim()
    if (!/^https?:\/\//i.test(url)) throw new Error('网址要以 http:// 或 https:// 开头')
    putRel({ holder: h, type: 'url', url, ...(link.title.trim() ? { title: link.title.trim() } : {}) })
  }
  const removeUrl = (h: HolderRef, url: string): void => cutRel((r) => r.type === 'url' && refKey(r.holder) === refKey(h) && r.url === url)

  // ───── 关联：两头算同一条，从哪头加、改、去掉都一样（单元 3 §2.1；上面旧的几个等界面换完就删） ─────
  const block = (): Row => (isObject(d.raw.value) ? d.raw.value : {})
  const relsOf = (h: HolderRef): Rel[] => relsIn(block(), d.env, h)
  /** 一次写入，交回撤销：只还这一次动过的那几行，期间别处的改动不受影响；换了战役、分支就不写。没有变化 = 不写。 */
  function change(make: (map: Row) => RelPatch): () => void {
    guard()
    const where = d.context?.(), p = make(block())
    if (!p.rel && !p.cells.length) return () => {}
    d.write((map) => ({ ...(isObject(map) ? {} : emptyMapBlock()), ...p.map }) as Row)
    return () => {
      guard()
      if (d.context && d.context() !== where) throw new Error('这期间切换了战役或存档分支，这次没有写入')
      d.write((map) => undoRel((isObject(map) ? map : {}) as Row, p))
    }
  }
  const addRels = (h: HolderRef, targets: readonly RelTo[]): (() => void) => change((m) => addRelsTo(m, d.env, h, targets))
  const setRel = (h: HolderRef, to: RelTo, said: { say?: string; secret?: boolean }): (() => void) => change((m) => setRelTo(m, d.env, h, to, said))
  const dropRel = (h: HolderRef, to: RelTo): (() => void) => change((m) => dropRelTo(m, d.env, h, to))
  return { relsOf, addRels, setRel, dropRel, entitiesOf, addEntity, removeEntity, urlsOf, addUrl, removeUrl, relatedOf, addRelated, removeRelated, placeInfo, linksOf, noteLinksOf, addLink, removeLink, setLinkText, libRefsOf, addLibRef, removeLibRef }
}
