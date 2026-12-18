// 从地图块里取出「一张图的全部条目」（P8-L0 §2、补充第 11 条）：收进地图库、发布、存回都用它。
//   场景本身；scene = 这张图的图层（含要素）；笔记 = 这张图上挂着的（要素属性 note、场景 journal）+ 来源笔记 origin 指向这张图的图层；
//   笔记文件夹 = 这些笔记所在的文件夹和它们的上级。挂接关系本来就记在要素 / 场景身上，所以挂到别的图上 = 那张图的修正，各分支互不串。
import { isObject } from '../../saves/state'
import { MAP_FLAG } from '../data'
import type { BaseDocs, Doc } from '../overlay'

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

/** 地图块里一张图的全部条目（原样对象，不复制）。找不到这张图 = null。 */
export function docsOfMap(block: Doc, sceneId: string): BaseDocs | null {
  const scene = list(block, 'scenes').find((s) => idOf(s) === sceneId)
  if (!scene) return null
  const layers = list(block, 'layers').filter((l) => l.scene === sceneId)
  const layerIds = new Set(layers.map(idOf))
  const held = new Set<string>(noteRefs(scene.journal))
  for (const l of layers) for (const f of featuresOf(l)) for (const id of noteRefs(isObject(f.properties) ? f.properties.note : undefined)) held.add(id)
  const notes = list(block, 'journal').filter((n) => held.has(idOf(n)) || layerIds.has(originLayer(n) ?? ''))
  const folders = list(block, 'folders').filter((f) => f.type === 'JournalEntry')
  const byId = new Map(folders.map((f) => [idOf(f), f]))
  const want = new Set<string>()
  for (const n of notes) for (let id = typeof n.folder === 'string' ? n.folder : null; id && !want.has(id); id = (byId.get(id)?.folder as string | null | undefined) ?? null) if (byId.has(id)) want.add(id)
  // 来源记录（F3）：用途挂在这张图上的（一条来源同时挂几张图时，每张图的底本各带一份同编号的记录，合成时按编号只认一份）
  const sources = list(block, 'sources').filter((s) => Array.isArray(s.uses) && (s.uses as unknown[]).some((u) => isObject(u) && u.scene === sceneId))
  return { scene, layers, notes, nfolders: folders.filter((f) => want.has(idOf(f))), sources }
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
export function reIdDocs(d: BaseDocs, newId: () => string, opts: { sceneId?: string } = {}): BaseDocs {
  const ids = new Map<string, string>()
  const re = (id: unknown): string => { const k = String(id ?? ''); let v = ids.get(k); if (!v) { v = newId(); ids.set(k, v) } return v }
  const sceneId = opts.sceneId ?? re(d.scene._id)
  ids.set(String(d.scene._id ?? ''), sceneId)
  for (const n of d.notes) re(n._id)
  for (const f of d.nfolders) re(f._id)
  const mapNote = (v: unknown): unknown => (Array.isArray(v) ? v.map(mapNote) : typeof v === 'string' && ids.has(v) ? ids.get(v) : v)
  for (const l of d.layers) re(l.id)
  const scene = { ...structuredClone(d.scene), _id: sceneId, ...(typeof d.scene.journal === 'string' ? { journal: mapNote(d.scene.journal) } : {}) }
  const layers = d.layers.map((l) => {
    const c = structuredClone(l) as Doc
    const data = isObject(c.data) ? c.data : {}
    const feats = (Array.isArray(data.features) ? data.features : []).map((f) => (isObject(f) && isObject(f.properties) && 'note' in f.properties ? { ...f, properties: { ...f.properties, note: mapNote(f.properties.note) } } : f))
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
    return { ...copy, _id: ids.get(String(n._id))!, ...(typeof n.folder === 'string' && ids.has(n.folder) ? { folder: ids.get(n.folder) } : {}) }
  })
  const nfolders = d.nfolders.map((f) => ({ ...structuredClone(f), _id: ids.get(String(f._id))!, ...(typeof f.folder === 'string' && ids.has(f.folder) ? { folder: ids.get(f.folder) } : {}) }))
  // 来源记录：换新编号，用途改挂新场景（楼层编号随场景原样保留），工程指向一并换；原件表（哈希、原路径）和读法原样，读取缓存照样共用
  for (const s of d.sources) re(s.id)
  const sources = d.sources.map((s) => {
    const c = structuredClone(s) as Doc
    const uses = (Array.isArray(c.uses) ? c.uses as Doc[] : []).filter((u) => u.scene === d.scene._id).map((u) => ({ ...u, scene: sceneId }))
    return { ...c, id: ids.get(String(s.id))!, uses, ...(typeof c.parent === 'string' && ids.has(c.parent) ? { parent: ids.get(c.parent) } : {}) }
  })
  return { scene, layers, notes, nfolders, sources }
}

/** 存回地图库时勾掉的部分（P8-L1 L-B，设计稿 §8.3.2）：不带要素 = 图层只留图层头；不带笔记 = 笔记和笔记文件夹都不带。场景（设置、底图、楼层）总是带。 */
export interface PushInclude { features: boolean; notes: boolean }
export function trimDocs(d: BaseDocs, include: PushInclude): BaseDocs {
  return {
    scene: d.scene,
    layers: include.features ? d.layers : d.layers.map((l) => ({ ...l, data: { ...(isObject(l.data) ? l.data : {}), features: [] } })),
    notes: include.notes ? d.notes : [],
    nfolders: include.notes ? d.nfolders : [],
    // 不带要素 = 来源记录只留读法和原件，不带对原对象的修改（同图层只留图层头）
    sources: include.features ? d.sources : d.sources.map((s) => { const { edits: _e, ...rest } = s; return rest }),
  }
}

/**
 * 放入本战役 = 一份独立副本（P8-3 单元③ 3A，D11「放入本战役」）：整份换新编号，来源记录编号换了，
 * 图层 / 笔记里凭「src.<来源编号>.」写成的引用（来源图层编号、笔记里的区块链接）一并跟着换，所以同一张书架图放几次、几个战役各放一次，都互不串改。
 * 作者原编号（场景 flags 里的库图身份）、图片 / 原件哈希、条目内容原样保留；传进来的 docs 不被改动。
 */
export function instantiateDocs(d: BaseDocs, newId: () => string, opts: { sceneId?: string } = {}): BaseDocs {
  const oldSources = d.sources.map((s) => String(s.id ?? ''))
  const out = reIdDocs(d, newId, opts)
  const pairs: Array<[string, string]> = oldSources.map((old, i) => [`src.${old}.`, `src.${String(out.sources[i]?.id ?? old)}.`] as [string, string]).filter(([a, b]) => a !== b)
  // 凭来源编号推出来的图层编号（src.<来源>.…）不能换成随机编号，要保持「来源编号 + 后缀」的写法：把 reIdDocs 给的随机编号换回改写后的原编号
  d.layers.forEach((l, i) => {
    const old = String(l.id ?? '')
    const hit = pairs.find(([a]) => old.startsWith(a))
    if (hit) pairs.push([String(out.layers[i]?.id ?? ''), old.replace(hit[0], hit[1])])
  })
  if (!pairs.length) return out
  const rewrite = (v: unknown): unknown => {
    if (typeof v === 'string') { let s = v; for (const [a, b] of pairs) if (s.includes(a)) s = s.split(a).join(b); return s }
    if (Array.isArray(v)) return v.map(rewrite)
    if (isObject(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, rewrite(x)]))
    return v
  }
  return rewrite(out) as BaseDocs
}
