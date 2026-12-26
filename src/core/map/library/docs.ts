// 从地图块里取出「一张图的全部条目」（P8-L0 §2、补充第 11 条）：收进地图库、发布、存回都用它。
//   场景本身；scene = 这张图的图层（含要素）；笔记 = 这张图上挂着的（要素属性 note、场景 journal）+ 来源笔记 origin 指向这张图的图层；
//   笔记文件夹 = 这些笔记所在的文件夹和它们的上级。挂接关系本来就记在要素 / 场景身上，所以挂到别的图上 = 那张图的修正，各分支互不串。
import { isObject } from '../../saves/state'
import { MAP_FLAG, readMap } from '../data'
import { atlasOfScene } from '../atlas'
import type { BaseDocs, Doc } from '../overlay'
import { rewrite } from '../level-move'
import { layerPrefix, layerSceneResolver } from '../layer-scene'
import type { SourceUse } from '../sources/types'
import { remapBackup, type SourceDoc, mapSourceNotes, parseEditKey } from '../sources/records'
import { rerefs, retable, tablesUsed } from '../note-table'
import { readNoteLinks, readRelLinks, remapNoteLinks, remapRelLinks, rowsInScene, relRowsOn } from '../note-links'
import { headBoxes } from '../note-kids'
import { usesShowItem } from '../content/source-split'

const idOf = (d: unknown): string => (isObject(d) ? String(d._id ?? d.id ?? '') : '')
const list = (block: Doc, k: string): Doc[] => (Array.isArray(block[k]) ? (block[k] as unknown[]).filter(isObject) as Doc[] : [])
const featuresOf = (layer: Doc): Doc[] => (isObject(layer.data) && Array.isArray(layer.data.features) ? (layer.data.features as unknown[]).filter(isObject) as Doc[] : [])
const noteRefs = (v: unknown): string[] => (Array.isArray(v) ? v : v ? [v] : []).filter((x): x is string => typeof x === 'string' && !!x)
const pluginFlags = (d: Doc): Doc => (isObject(d.flags) && isObject(d.flags[MAP_FLAG]) ? d.flags[MAP_FLAG] as Doc : {})

/** 来源笔记的 origin（UNIT 3 写的 JSON [图层, 要素]）→ 图层编号。 */
function originLayer(note: Doc): string | null {
  const o = pluginFlags(note).origin
  if (typeof o !== 'string') return null
  try { const v = JSON.parse(o) as unknown; return Array.isArray(v) && typeof v[0] === 'string' ? v[0] : null } catch { return null }
}

/** 一篇笔记被一张图要走的范围：整篇，或一组页（任一处显式带整篇就是整篇；多处各挂不同页取并集）。 */
export type Hold = 'whole' | Set<string>
export function addHold(m: Map<string, Hold>, note: unknown, page?: unknown): void {
  const id = typeof note === 'string' ? note : ''
  if (!id) return
  const cur = m.get(id)
  if (cur === 'whole') return
  if (typeof page !== 'string' || !page) { m.set(id, 'whole'); return }
  if (cur) cur.add(page); else m.set(id, new Set([page]))
}
/** 按范围裁出一篇笔记：指定页只留这几页（保持原页序）；一页都找不到 = null（挂接失效，不带空壳）。 */
export function sliceNote(n: Doc, hold: Hold): Doc | null {
  if (hold === 'whole') return n
  const pages = (Array.isArray(n.pages) ? n.pages : []).filter((p) => isObject(p) && typeof p._id === 'string' && hold.has(p._id))
  return pages.length ? { ...n, pages } : null
}

/**
 * 一批图各自的全部条目：一个地图集的图全在这批里 = 用到的笔记带整篇；只有一部分在 = 照旧只带用到的那几页（规划 §4.11）。
 * 导出、导回、存到地图库都走这里，同一篇笔记不会带出去是整篇、放回来又被裁。
 */
export function docsOfMaps(block: Doc, ids: Iterable<string>): Map<string, BaseDocs> {
  const chosen = new Set(ids), view = readMap(block).view
  const partial = new Set(view.scenes.filter((s) => !chosen.has(s._id)).map((s) => atlasOfScene(view, s)))
  const atlas = new Map(view.scenes.map((s) => [s._id, atlasOfScene(view, s)]))
  const out = new Map<string, BaseDocs>()
  for (const id of chosen) { const at = atlas.get(id); const d = docsOfMap(block, id, !!at && !partial.has(at)); if (d) out.set(id, d) }
  return out
}

/** 地图块里一张图的全部条目（原样对象，不复制）。找不到这张图 = null。笔记按这张图挂接的范围裁定：指定页只带那几页；whole = 用到的都带整篇。 */
export function docsOfMap(block: Doc, sceneId: string, whole = false): BaseDocs | null {
  const scene = list(block, 'scenes').find((s) => idOf(s) === sceneId)
  if (!scene) return null
  const layers = list(block, 'layers').filter((l) => l.scene === sceneId)
  const layerIds = new Set(layers.map(idOf))
  const holds = new Map<string, Hold>()
  for (const id of noteRefs(scene.journal)) addHold(holds, id, scene.journalEntryPage) // 官方是一个编号；旧夹具里出现过数组，一并认
  for (const pin of Array.isArray(scene.notes) ? scene.notes : []) if (isObject(pin)) addHold(holds, pin.entryId, pin.pageId)
  for (const l of layers) for (const f of featuresOf(l)) for (const id of noteRefs(isObject(f.properties) ? f.properties.note : undefined)) addHold(holds, id)
  // 来源记录（F3）：用途挂在这张图上的（一条来源同时挂几张图时，每张图的底本各带一份同编号的记录，合成时按编号只认一份）
  const sources = list(block, 'sources').filter((s) => Array.isArray(s.uses) && (s.uses as unknown[]).some((u) => isObject(u) && u.scene === sceneId))
  // 挂在来源对象上的笔记记在来源记录对原对象的修改里（edits[…].properties.note），不在图层要素上：一起带走
  // 几张图共用的一份原件（整本导入的图钉）：修改记着是原件里哪张图上的（键的开头），这张图不画的那些不算在它头上。认法和画布同一条（usesShowItem）
  for (const s of sources) {
    const mine = (s.uses as SourceUse[]).filter((u) => u.scene === sceneId && u.as === 'data')
    for (const [key, e] of Object.entries(isObject(s.edits) ? s.edits : {})) {
      const item = parseEditKey(key)?.item ?? '', parent = item.includes('/') ? item.slice(0, item.indexOf('/')) : undefined
      if (mine.length && !mine.some((u) => usesShowItem(u, { ...(parent ? { parent } : {}) }))) continue
      for (const id of noteRefs(isObject(e) && isObject(e.properties) ? e.properties.note : undefined)) addHold(holds, id)
    }
  }
  // 战役扩展挂接（map.noteLinks）里持有者属于这张图的行
  const sceneOf = layerSceneResolver(block)
  const noteRows = rowsInScene(readNoteLinks(block.noteLinks), sceneId, sceneOf)
  const relRows = relRowsOn(readRelLinks(block.relLinks), sceneId, sceneOf)
  for (const r of noteRows) addHold(holds, r.note, r.page)
  const byId = new Map(list(block, 'journal').map((n) => [idOf(n), n]))
  const boxes = headBoxes(block), upOf = new Map(list(block, 'folders').map((f) => [idOf(f), typeof f.folder === 'string' ? f.folder : '']))
  /** 带下级的一篇跟着走：它下面的整棵一起带（下级自己不用另有挂接）。 */
  const withUnder = (): void => {
    const picked = (n: Doc): boolean => holds.has(idOf(n)) || layerIds.has(originLayer(n) ?? '')
    const heads = new Set(list(block, 'journal').flatMap((n) => { const box = picked(n) ? boxes.get(idOf(n)) : undefined; return box ? [idOf(box)] : [] }))
    if (!heads.size) return
    for (const n of list(block, 'journal')) {
      const seen = new Set<string>()
      for (let at = typeof n.folder === 'string' ? n.folder : ''; at && !seen.has(at); at = upOf.get(at) ?? '') { seen.add(at); if (heads.has(at)) { if (!picked(n)) addHold(holds, idOf(n)); break } }
    }
  }
  const pickNotes = (): Doc[] => {
    withUnder()
    const notes: Doc[] = []
    for (const n of list(block, 'journal')) {
      const id = idOf(n)
      // 来源笔记（origin 指向这张图的图层）没有任何明确挂接时随图整篇走；已有明确挂接（主笔记槽 / 指定页 / 图钉 / 扩展挂接）就按挂接的范围，origin 不自动扩大
      const hold: Hold | undefined = holds.get(id) ?? (layerIds.has(originLayer(n) ?? '') ? 'whole' : undefined)
      const cut = hold ? sliceNote(byId.get(id) ?? n, hold) : null
      if (cut) notes.push(whole ? n : cut)
    }
    return notes
  }
  // 笔记里放着的表、用户指定的列指着的表：不挂在这张图上也一起带走；它那几行上挂着的笔记、关联也带上，带来的笔记里可能又放着别的表，直到不再多
  let notes = pickNotes(), more: Doc[] = []
  for (;;) {
    const now = tablesUsed(list(block, 'sources') as unknown as SourceDoc[], sources as unknown as SourceDoc[], notes) as unknown as Doc[], fresh = now.filter((s) => !more.includes(s))
    if (!fresh.length) break
    more = now
    const heads = fresh.map((s) => layerPrefix(idOf(s), { as: 'table' })), mine = (layer: string): string | null => (heads.some((h) => layer.startsWith(h)) ? sceneId : null)
    for (const s of fresh) for (const e of Object.values(isObject(s.edits) ? s.edits : {})) for (const id of noteRefs(isObject(e) && isObject(e.properties) ? e.properties.note : undefined)) addHold(holds, id)
    for (const r of rowsInScene(readNoteLinks(block.noteLinks), sceneId, mine)) if (!noteRows.includes(r)) { noteRows.push(r); addHold(holds, r.note, r.page) }
    for (const r of readRelLinks(block.relLinks)) if (r.holder.kind === 'feature' && mine(r.holder.layer) && !relRows.some((x) => JSON.stringify(x) === JSON.stringify(r) || (x.type === 'entity' && r.type === 'entity' && JSON.stringify([x.to, x.holder]) === JSON.stringify([r.holder, r.to])))) relRows.push(r)
    notes = pickNotes()
  }
  const kept = new Set(notes.map(idOf))
  const folders = list(block, 'folders').filter((f) => f.type === 'JournalEntry')
  const folderById = new Map(folders.map((f) => [idOf(f), f]))
  const want = new Set<string>()
  for (const n of notes) for (let id = typeof n.folder === 'string' ? n.folder : null; id && !want.has(id); id = (folderById.get(id)?.folder as string | null | undefined) ?? null) if (folderById.has(id)) want.add(id)
  const links = {
    notes: noteRows.filter((r) => kept.has(r.note)).map((r) => ({ holder: r.holder, note: r.note, ...(r.page ? { page: r.page } : {}) }) as Doc),
    rels: relRows.map((r) => ({ ...r }) as unknown as Doc),
  }
  const carried = [...sources, ...more], origins = originRecords(list(block, 'sources'), new Set(carried.map(idOf)), kept)
  return { scene, layers, notes, nfolders: folders.filter((f) => want.has(idOf(f))), sources: [...carried, ...origins], ...(links.notes.length || links.rels.length ? { links } : {}) }
}

/** 整本导入的正文原件不挂在哪张图上：带走笔记时，记着「它出自哪本书」的那几条记录跟着走（只带这几条，不带删过哪些图）。 */
function originRecords(sources: readonly Doc[], had: ReadonlySet<string>, notes: ReadonlySet<string>): Doc[] {
  return sources.flatMap((s) => {
    if (had.has(idOf(s)) || !isObject(s.notes)) return []
    const own = Object.entries(s.notes).filter(([k, v]) => parseEditKey(k)?.item === 'journal' && notes.has(String(v)))
    if (!own.length) return []
    const { edits: _e, lost: _l, ...rest } = s
    return [{ ...rest, notes: Object.fromEntries(own) }]
  })
}

/** 同编号的笔记合成一篇：笔记本身取先到的，页按页编号取并集（同一页取先到的），原页序先到先排。 */
export function mergeNotes(notes: readonly Doc[]): Doc[] {
  const out = new Map<string, Doc>()
  for (const n of notes) {
    const id = idOf(n)
    const have = out.get(id)
    if (!have) { out.set(id, n); continue }
    const pages = [...(Array.isArray(have.pages) ? have.pages : [])]
    const seen = new Set(pages.map((p) => (isObject(p) ? String(p._id ?? '') : '')))
    for (const p of Array.isArray(n.pages) ? n.pages : []) if (isObject(p) && !seen.has(String(p._id ?? ''))) { seen.add(String(p._id ?? '')); pages.push(p) }
    out.set(id, { ...have, pages })
  }
  return [...out.values()]
}

/** 整份克隆一份纯数据。界面里的响应式代理 structuredClone 不认（抛 DataCloneError），退回 JSON 克隆：地图文档本来就是纯 JSON。 */
export function clonePlain<T>(v: T): T {
  try { return structuredClone(v) } catch { return JSON.parse(JSON.stringify(v)) as T }
}

/** 一条东西里引用的本战役人物（笔记正文 {@link 名字|trpg:person/编号}，写法同 ui/map/notes/registry.ts trpgLinkTag）。补充第 10 条。 */
export function personRefs(doc: unknown): string[] {
  const out = new Set<string>()
  for (const m of JSON.stringify(doc ?? null).matchAll(/\|trpg:person\/([^}|"\\]+)\}/g)) out.add(m[1]!)
  return [...out]
}

/** 另存成新底本：整份换新编号（场景、图层、笔记、笔记文件夹），挂接和文件夹指向一并换过来；要素编号在新图层里不会撞，保留。 */
export function reIdDocs(d: BaseDocs, newId: () => string, opts: { sceneId?: string; preset?: NotePreset; /** 整图固定编号的旧 → 新（同一批放入的图共用）。 */ instances?: ReadonlyMap<string, string> } = {}): BaseDocs {
  const ids = new Map<string, string>()
  // 同一批里别的图也带着的同一篇笔记 / 文件夹：编号由批次身份表先定好（note-batch.ts），这里不再各起各的
  for (const [old, now] of opts.preset?.notes ?? []) ids.set(old, now)
  for (const [old, now] of opts.preset?.folders ?? []) ids.set(old, now)
  for (const [old, now] of opts.preset?.tables ?? []) ids.set(old, now)
  const re = (id: unknown): string => { const k = String(id ?? ''); let v = ids.get(k); if (!v) { v = newId(); ids.set(k, v) } return v }
  const sceneId = opts.sceneId ?? re(d.scene._id)
  ids.set(String(d.scene._id ?? ''), sceneId)
  for (const n of d.notes) re(n._id)
  for (const f of d.nfolders) re(f._id)
  const mapNote = (v: unknown): unknown => (Array.isArray(v) ? v.map(mapNote) : typeof v === 'string' && ids.has(v) ? ids.get(v) : v)
  /** 属性里挂的笔记编号换成新编号（要素属性、来源对象的修改同一条规则）；没挂笔记 = 原样（返回空对象，展开不改东西）。 */
  const noted = (props: unknown): { properties?: Doc } => (isObject(props) && 'note' in props ? { properties: { ...props, note: mapNote(props.note) } } : {})
  for (const l of d.layers) re(l.id)
  for (const s of d.sources) re(s.id)
  // 整图的固定编号复制时换新的，跟着走的拆出记录按同一张表换；整图没一起带的照留（对不上 = 普通外来楼层）
  const instances = new Map<string, string>(opts.instances)
  for (const s of d.sources) for (const u of Array.isArray(s.uses) ? s.uses as unknown as SourceUse[] : []) if (u.instance && usedHere(u as unknown as Doc, d.scene._id) && !opts.instances?.has(u.instance)) instances.set(u.instance, newId())
  const reinstance = (u: SourceUse): SourceUse => ({ ...u, ...(u.instance ? { instance: instances.get(u.instance) ?? u.instance } : {}), ...(u.from ? { from: { ...u.from, instance: instances.get(u.from.instance) ?? u.from.instance } } : {}) })
  // 场景里的官方地图笔记标记（Scene.notes 的 entryId / pageId）：entryId 跟着笔记换新，pageId 不变（页编号只在笔记里唯一）
  const pins = Array.isArray(d.scene.notes) ? { notes: d.scene.notes.map((p) => (isObject(p) && typeof p.entryId === 'string' && ids.has(p.entryId) ? { ...p, entryId: ids.get(p.entryId) } : p)) } : {}
  const scene = { ...structuredClone(d.scene), ...pins, _id: sceneId, ...(typeof d.scene.journal === 'string' ? { journal: mapNote(d.scene.journal) } : {}) }
  const layers = d.layers.map((l) => {
    const c = structuredClone(l) as Doc
    const data = isObject(c.data) ? c.data : {}
    const feats = (Array.isArray(data.features) ? data.features : []).map((f) => (isObject(f) ? { ...f, ...noted(f.properties) } : f))
    return { ...c, id: re(l.id), scene: sceneId, data: { ...data, features: feats } }
  })
  const notes = d.notes.map((n) => {
    const copy=structuredClone(n)
    const src=originLayer(n)
    if(src && ids.has(src)){
      const flags=pluginFlags(copy)
      const parts=JSON.parse(String(flags.origin))
      parts[0]=ids.get(src)
      flags.origin=JSON.stringify(parts)
    }
    // 出自哪份原件（导入日志时记的来源编号）：跟着来源换
    const own = pluginFlags(copy)
    if (typeof own.sourceDoc === 'string' && ids.has(own.sourceDoc)) own.sourceDoc = ids.get(own.sourceDoc)
    return { ...retable(copy, (id) => ids.get(id)), _id: ids.get(String(n._id))!, ...(typeof n.folder === 'string' && ids.has(n.folder) ? { folder: ids.get(n.folder) } : {}) }
  })
  const nfolders = d.nfolders.map((f) => {
    const copy = structuredClone(f), mine = pluginFlags(copy)
    // 带下级的那一篇换了编号，文件夹记的跟着换
    if (typeof mine.note === 'string' && ids.has(mine.note)) mine.note = ids.get(mine.note)
    return { ...copy, _id: ids.get(String(f._id))!, ...(typeof f.folder === 'string' && ids.has(f.folder) ? { folder: ids.get(f.folder) } : {}) }
  })
  // 来源记录：换新编号，用途改挂新场景（楼层编号随场景原样保留），工程指向一并换；原件表（哈希、原路径）和读法原样，读取缓存照样共用
  const sources = d.sources.map((s) => {
    const c = rerefs(structuredClone(s) as unknown as SourceDoc, (id) => ids.get(id)) as unknown as Doc
    const uses = (Array.isArray(c.uses) ? c.uses as Doc[] : []).filter((u) => usedHere(u, d.scene._id)).map((u) => u.as === 'table' ? { as: 'table', ...(u.scene === d.scene._id ? { scene: sceneId } : {}) } : remapBackup(reinstance({ ...u, scene: sceneId } as unknown as SourceUse), (id) => ids.get(id)) as unknown as Doc)
    const edits = isObject(c.edits) ? { edits: Object.fromEntries(Object.entries(c.edits).map(([k, e]) => [k, isObject(e) ? { ...e, ...noted(e.properties) } : e])) } : {}
    return { ...mapSourceNotes(c, (id) => ids.get(id) ?? id), ...edits, id: ids.get(String(s.id))!, uses, ...(typeof c.parent === 'string' && ids.has(c.parent) ? { parent: ids.get(c.parent) } : {}) }
  })
  // 扩展关系：持有者的图 / 图层、笔记编号跟着换（来源图层的前缀换写交给 finishInstance 的 rewrite）
  const links = d.links ? {
    notes: remapNoteLinks(readNoteLinks(d.links.notes), { scenes: new Map([[String(d.scene._id), sceneId]]), layers: new Map(d.layers.map((l) => [String(l.id), ids.get(String(l.id))!])), notes: ids }) as unknown as Doc[],
    rels: remapRelLinks(readRelLinks(d.links.rels), { scenes: new Map([[String(d.scene._id), sceneId]]), layers: new Map(d.layers.map((l) => [String(l.id), ids.get(String(l.id))!])) }) as unknown as Doc[],
  } : undefined
  return { scene, layers, notes, nfolders, sources, ...(links ? { links } : {}) }
}

/** 这一处用途跟不跟着这张图走：挂在这张图上的；表总是跟着（它跟着的那张图不在这一份里，就成了独立的表）。 */
const usedHere = (u: Doc, scene: unknown): boolean => u.scene === scene || u.as === 'table'
/** 批次身份表给这一张图的笔记 / 笔记文件夹新编号（旧编号 → 新编号）。 */
export interface NotePreset { notes: ReadonlyMap<string, string>; folders: ReadonlyMap<string, string>; /** 几张图都带着的同一张表。 */ tables?: ReadonlyMap<string, string> }

/** 存回地图库时勾掉的部分（P8-L1 L-B，设计稿 §8.3.2）：不带要素 = 图层只留图层头；不带笔记 = 笔记和笔记文件夹都不带。场景（设置、底图、楼层）总是带。 */
export interface PushInclude { features: boolean; notes: boolean }
export function trimDocs(d: BaseDocs, include: PushInclude): BaseDocs {
  return {
    scene: d.scene,
    layers: include.features ? d.layers : d.layers.map((l) => ({ ...l, data: { ...(isObject(l.data) ? l.data : {}), features: [] } })),
    notes: include.notes ? d.notes : [],
    nfolders: include.notes ? d.nfolders : [],
    // 不带要素 = 来源记录只留读法和原件，不带对原对象的修改（同图层只留图层头）
    // 原件那几篇是文件里的内容：不带要素 = 改过删过的记录一起不带；不带笔记 = 只留删过的记号
    sources: include.features ? (include.notes ? d.sources : d.sources.map((s) => mapSourceNotes(s, () => undefined))) : d.sources.map((s) => { const { edits: _e, lost: _l, notes: _n, ...rest } = s; return rest }),
    ...(d.links ? (include.notes ? { links: d.links } : d.links.rels.length ? { links: { notes: [], rels: d.links.rels } } : {}) : {}),
  }
}

export type PrefixPair = [from: string, to: string]
/** 放入本战役的第一步：整份换新编号 + 算出「写着旧来源图层编号的地方」要换成什么（还没改）。 */
export interface Instance {
  out: BaseDocs
  /** 来源图层键的前缀（src.<来源>.<用途键>.）旧 → 新：每一处用途一对。用途键里编码着场景编号，场景换了新编号，用途键也跟着变。 */
  uses: PrefixPair[]
  /** 来源编号前缀（src.<来源>.）旧 → 新：用途对不上的（旧数据）兜底，放在 uses 后面。 */
  sources: PrefixPair[]
  /** 凭来源编号写成的图层编号，换回改写后的原编号（reIdDocs 给的是随机编号）。 */
  layers: PrefixPair[]
}
export function instanceOf(d: BaseDocs, newId: () => string, opts: { sceneId?: string; preset?: NotePreset; /** 整图固定编号的旧 → 新（同一批放入的图共用）。 */ instances?: ReadonlyMap<string, string> } = {}): Instance {
  const out = reIdDocs(d, newId, opts)
  const uses: PrefixPair[] = [], sources: PrefixPair[] = []
  d.sources.forEach((s, i) => {
    const oldId = String(s.id ?? ''), newSrc = String(out.sources[i]?.id ?? oldId)
    // reIdDocs 只留这张图上的用途、顺序不变：和新的一一对上
    const oldUses = (Array.isArray(s.uses) ? s.uses : []).filter((u) => isObject(u) && usedHere(u, d.scene._id)) as unknown as SourceUse[]
    const newUses = (out.sources[i]?.uses ?? []) as unknown as SourceUse[]
    oldUses.forEach((u, j) => { const a = layerPrefix(oldId, u), b = layerPrefix(newSrc, newUses[j]!); if (a !== b) uses.push([a, b]) })
    if (oldId !== newSrc) sources.push([`src.${oldId}.`, `src.${newSrc}.`])
  })
  const layers: PrefixPair[] = []
  d.layers.forEach((l, i) => {
    const old = String(l.id ?? '')
    const hit = [...uses, ...sources].find(([a]) => old.startsWith(a))
    if (hit) layers.push([String(out.layers[i]?.id ?? ''), old.replace(hit[0], hit[1])])
  })
  return { out, uses, sources, layers }
}
/** 第二步：把整份里所有写着旧来源图层编号的地方换成新的（图层编号、笔记里的区块链接、手动关联、来源对象的修改……同一套前缀换写，level-move 搬层级用的同一个 rewrite）。extra = 同一批里别的图的用途前缀（跨图关联）。 */
export function finishInstance(x: Instance, extra: readonly PrefixPair[] = []): BaseDocs {
  const pairs = [...x.uses, ...extra, ...x.sources, ...x.layers]
  return pairs.length ? rewrite(x.out, pairs) as BaseDocs : x.out
}

/**
 * 放入本战役 = 一份独立副本（P8-3 单元③ 3A，D11「放入本战役」）：整份换新编号，来源记录编号换了，
 * 图层 / 笔记里凭「src.<来源编号>.<用途键>.」写成的引用（来源图层编号、笔记里的区块链接、手动关联）一并跟着换，所以同一张书架图放几次、几个战役各放一次，都互不串改。
 * 用途键里带着场景编号（data:<场景>:<层>），场景换了新编号，用途前缀也按每一处用途单独换，不只换来源编号。
 * 作者原编号（场景 flags 里的库图身份）、图片 / 原件哈希、条目内容原样保留；传进来的 docs 不被改动。
 */
export function instantiateDocs(d: BaseDocs, newId: () => string, opts: { sceneId?: string; preset?: NotePreset; /** 整图固定编号的旧 → 新（同一批放入的图共用）。 */ instances?: ReadonlyMap<string, string> } = {}): BaseDocs {
  return finishInstance(instanceOf(d, newId, opts))
}
