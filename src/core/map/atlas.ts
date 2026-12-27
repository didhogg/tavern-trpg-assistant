// 地图集（UNIT 2a 补，执行文档 P8-U2a补_地图集 §2）：地图集 = 官方顶层场景文件夹（Folder，type = Scene，没有上级）。
// 只做计算 + 交回要写回的新 map 段；场景 / 文件夹字段由调用方交官方类洗（stores/map.ts）。
// FVTT 导入带来的子文件夹原样保存，归属按「往上找到顶层」算。
import { dropSceneSources } from './sources/records'
import { settleGone } from './cut'
import { mapBlockOf, readMap, type FolderData, type MapView, type SceneData } from './data'
import { descendantsOf, effectiveParents, siblingCmp } from './tree'
import { withSceneFlag } from './ops'

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const idOf = (v: unknown): string | null => (isObject(v) && typeof v._id === 'string' ? v._id : null)
const patch = (raw: unknown, changes: Record<string, unknown>): Record<string, unknown> => ({ ...(isObject(raw) ? raw : {}), ...changes })

/** 场景文件夹（type = Scene）。 */
const sceneFolders = (view: MapView): FolderData[] => view.folders.filter((f) => f.type === 'Scene')

/** 地图集列表：manual = 官方 sort 再按名字；name = 按名字。 */
export function atlasesOf(view: MapView, order: 'manual' | 'name' = 'manual'): FolderData[] {
  const tops = sceneFolders(view).filter((f) => !f.folder)
  const byName = (a: FolderData, b: FolderData) => a.name.localeCompare(b.name, 'zh-Hans-CN')
  return [...tops].sort(order === 'name' ? byName : (a, b) => (a.sort ?? 0) - (b.sort ?? 0) || byName(a, b))
}

/** 某个文件夹编号属于哪个地图集（顺上级找到顶层；找不到 / 成环 / 不是场景文件夹 = null）。 */
export function atlasOfFolder(view: MapView, folderId: string | null | undefined): string | null {
  if (!folderId) return null
  const byId = new Map(sceneFolders(view).map((f) => [f._id, f]))
  const seen = new Set<string>()
  let cur = byId.get(folderId)
  while (cur) {
    if (seen.has(cur._id)) return null
    seen.add(cur._id)
    if (!cur.folder) return cur._id
    cur = byId.get(cur.folder)
  }
  return null
}

/** 某张图属于哪个地图集（null = 未归类）。 */
export const atlasOfScene = (view: MapView, scene: SceneData): string | null => atlasOfFolder(view, scene.folder)

/** 某个地图集里的图（atlas = null → 未归类的图）。 */
export function scenesIn(view: MapView, atlas: string | null): SceneData[] {
  return view.scenes.filter((s) => atlasOfScene(view, s) === atlas)
}

/** 某个地图集下的全部文件夹编号（含自己和子文件夹）。 */
function foldersUnder(view: MapView, atlas: string): Set<string> {
  return new Set(sceneFolders(view).filter((f) => atlasOfFolder(view, f._id) === atlas).map((f) => f._id))
}

/** 这些图用到的场景文件夹，连同一路往上的上级（多级分组整条带走），原来的先后不变。 */
export function foldersUsed(folders: readonly Record<string, unknown>[], used: Iterable<unknown>): Record<string, unknown>[] {
  const byId = new Map(folders.filter((f) => f.type === 'Scene').map((f) => [idOf(f), f]))
  const keep = new Set<string>()
  for (const id of used) for (let cur: unknown = id; typeof cur === 'string' && byId.has(cur) && !keep.has(cur); cur = byId.get(cur)!.folder) keep.add(cur)
  return folders.filter((f) => keep.has(idOf(f) ?? ''))
}

/** 加一个文件夹（已洗过）。编号重复 = 报错。 */
export function addFolder(raw: unknown, folder: Record<string, unknown>): Record<string, unknown> {
  const { block } = mapBlockOf(raw)
  if (block.folders.some((f) => idOf(f) === folder._id)) throw new Error(`地图集编号重复：${String(folder._id)}`)
  return patch(raw, { folders: [...block.folders, folder] })
}

/** 换掉一个文件夹（已洗过，按编号找）。 */
export function replaceFolder(raw: unknown, folder: Record<string, unknown>): Record<string, unknown> {
  const { block } = mapBlockOf(raw)
  let hit = false
  const folders = block.folders.map((f) => { if (idOf(f) === folder._id) { hit = true; return folder } return f })
  if (!hit) throw new Error(`找不到地图集：${String(folder._id)}`)
  return patch(raw, { folders })
}

/** 改一批场景（按编号，交回新 map 段 + 改了的编号；调用方再逐张交官方洗）。 */
export function mapScenes(raw: unknown, fn: (scene: Record<string, unknown>, id: string) => Record<string, unknown> | null): { map: Record<string, unknown>; changed: string[] } {
  const { block } = mapBlockOf(raw)
  const changed: string[] = []
  const scenes = block.scenes.map((s) => {
    const id = idOf(s)
    if (!id || !isObject(s)) return s
    const next = fn(s, id)
    if (!next) return s
    changed.push(id)
    return next
  })
  return { map: patch(raw, { scenes }), changed }
}

/**
 * 把一张图挪到别的地图集（执行文档 §2）。
 * withChildren = true：本图变新集顶层，下级跟着走、父子不变；false：只挪本张，它的直接下级留在原集、上移到它原来的上级。
 */
export function moveSceneToAtlas(raw: unknown, id: string, atlas: string, withChildren: boolean): { map: Record<string, unknown>; changed: string[] } {
  const view = readMap(raw).view
  const scene = view.scenes.find((s) => s._id === id)
  if (!scene) throw new Error(`找不到地图：${id}`)
  if (!atlasesOf(view).some((a) => a._id === atlas)) throw new Error('目标地图集不存在')
  const from = atlasOfScene(view, scene)
  const inFrom = scenesIn(view, from)
  const parents = effectiveParents(inFrom)
  const up = parents.get(id) ?? null
  const kids = withChildren ? descendantsOf(inFrom, id) : new Set<string>()
  // 手动顺序（P8-4 A6）：移过去放在目标集顶层最后；按名称看时 sort 不起作用，照样写（切回手动时就在最后）
  const inTo = scenesIn(view, atlas)
  const toParents = effectiveParents(inTo)
  const end = Math.max(0, ...inTo.filter((x) => (toParents.get(x._id) ?? null) === null).map((x) => x.sort ?? 0)) + 100
  return mapScenes(raw, (s, sid) => {
    if (sid === id) return withSceneFlag({ ...s, folder: atlas, sort: end }, 'parent', undefined)
    if (kids.has(sid)) return { ...s, folder: atlas }
    if (!withChildren && parents.get(sid) === id) return withSceneFlag(s, 'parent', up ?? undefined)
    return null
  })
}

// ───── 中间文件夹（地图集下面的那几层；本战役、地图库同一套） ─────
/** 这个文件夹在树里装着什么：自己和子文件夹、挂在它们里面的图（连同这些图的子地图，树里就显示在这里）。 */
export function folderContents(view: MapView, id: string): { folders: Set<string>; scenes: SceneData[] } {
  const folders = new Set([id])
  for (let grew = true; grew;) { grew = false; for (const f of sceneFolders(view)) if (f.folder && folders.has(f.folder) && !folders.has(f._id)) { folders.add(f._id); grew = true } }
  const parents = effectiveParents(scenesIn(view, atlasOfFolder(view, id)))
  const rootOf = (s: SceneData): SceneData => { let cur = s; for (let up = parents.get(cur._id); up; up = parents.get(cur._id)) cur = view.scenes.find((x) => x._id === up)!; return cur }
  return { folders, scenes: scenesIn(view, atlasOfFolder(view, id)).filter((s) => folders.has(rootOf(s).folder ?? '')) }
}

const middle = (view: MapView, id: string): FolderData => {
  const f = sceneFolders(view).find((x) => x._id === id && x.folder)
  if (!f) throw new Error('找不到这个文件夹')
  return f
}
/** 和它排在一起的子文件夹（手动次序）。 */
export const siblingFolders = (view: MapView, parent: string): FolderData[] => sceneFolders(view).filter((f) => f.folder === parent).sort(siblingCmp('manual'))

/** 挪文件夹：放进哪个地图集或文件夹、谁前面（null = 最后）。里面的图和子文件夹跟着走；换了地图集，挂在外面图下面的留给那张图。没有变化 = 原样。 */
export function moveFolder(raw: unknown, id: string, to: { folder: string; before: string | null }): { map: Record<string, unknown>; changed: string[] } {
  const view = readMap(raw).view, me = middle(view, id), inside = folderContents(view, id)
  if (inside.folders.has(to.folder)) throw new Error('不能放进自己里面')
  const atlas = atlasOfFolder(view, to.folder)
  if (!atlas) throw new Error('目标文件夹不存在')
  const rest = siblingFolders(view, to.folder).filter((f) => f._id !== id).map((f) => f._id), at = to.before ? rest.indexOf(to.before) : -1
  const order = at < 0 ? [...rest, id] : [...rest.slice(0, at), id, ...rest.slice(at)]
  const same = me.folder === to.folder && siblingFolders(view, to.folder).map((f) => f._id).join() === order.join()
  const { block } = mapBlockOf(raw)
  if (same) return { map: patch(raw, {}), changed: [] }
  const folders = block.folders.map((f) => { const i = order.indexOf(idOf(f) ?? ''); return i < 0 ? f : { ...(f as Record<string, unknown>), ...(idOf(f) === id ? { folder: to.folder } : {}), sort: (i + 1) * 100 } })
  let out = patch(raw, { folders })
  if (atlas === atlasOfFolder(view, id)) return { map: out, changed: [] }
  const mine = new Set(inside.scenes.map((s) => s._id)), parents = effectiveParents(scenesIn(view, atlasOfFolder(view, id)))
  // 跟着走的图：文件夹编号不在这个文件夹里的（挂在里面某张图下面的子地图），改记成它上级所在的文件夹；
  // 编号在这里、却挂在外面图下面的，改记成那张图的文件夹，留在原处
  const home = (s: SceneData): string | undefined => { let cur: SceneData | undefined = s; while (cur && !(mine.has(cur._id) ? inside.folders.has(cur.folder ?? '') : !inside.folders.has(cur.folder ?? ''))) { const up: string | null | undefined = parents.get(cur._id); cur = up ? view.scenes.find((x) => x._id === up) : undefined } return cur?.folder ?? undefined }
  const moved = mapScenes(out, (s, sid) => {
    const scene = view.scenes.find((x) => x._id === sid)!
    if (mine.has(sid) ? inside.folders.has(scene.folder ?? '') : !inside.folders.has(scene.folder ?? '')) return null
    const folder = home(scene)
    return folder ? { ...s, folder } : null
  })
  out = moved.map
  return { map: out, changed: moved.changed }
}

/** 只删文件夹（里面的图和子文件夹上提一级，相对次序不变），或连里面的图一起删（照删地图集的规矩）。 */
export function removeFolder(raw: unknown, id: string, how: 'keep' | 'delete', opts: { withNotes?: boolean } = {}): { map: Record<string, unknown>; changed: string[] } {
  const view = readMap(raw).view, me = middle(view, id), parent = me.folder!
  if (how === 'delete') { const inside = folderContents(view, id); return dropInside(raw, inside.folders, new Set(inside.scenes.map((s) => s._id)), opts) }
  const { block } = mapBlockOf(raw)
  // 子文件夹排到原来那个文件夹的位置
  const order = siblingFolders(view, parent).flatMap((f) => (f._id === id ? siblingFolders(view, id).map((k) => k._id) : [f._id]))
  const folders = block.folders.flatMap((f) => { const fid = idOf(f); if (fid === id) return []; const i = order.indexOf(fid ?? ''); return i < 0 ? [f] : [{ ...(f as Record<string, unknown>), folder: parent, sort: (i + 1) * 100 }] })
  const moving = view.scenes.filter((s) => s.folder === id).sort(siblingCmp('manual')).map((s) => s._id)
  const end = Math.max(0, ...view.scenes.filter((s) => s.folder === parent).map((s) => s.sort ?? 0))
  return mapScenes(patch(raw, { folders }), (s, sid) => { const i = moving.indexOf(sid); return i < 0 ? null : { ...s, folder: parent, sort: end + (i + 1) * 100 } })
}

/** 连文件夹带图一起去掉：图上的位置、图层、来源一并清，笔记另外勾了才删。 */
function dropInside(raw: unknown, gone: ReadonlySet<string>, ids: ReadonlySet<string>, opts: { withNotes?: boolean }): { map: Record<string, unknown>; changed: string[] } {
  const { block } = mapBlockOf(raw)
  const folders = block.folders.filter((f) => { const id = idOf(f); return !id || !gone.has(id) })
  const scenes = block.scenes.filter((s) => { const id = idOf(s); return !id || !ids.has(id) })
  const positions = block.positions.filter((p) => !(isObject(p) && typeof p.scene === 'string' && ids.has(p.scene)))
  const layers = block.layers.filter((l) => !(isObject(l) && typeof l.scene === 'string' && ids.has(l.scene)))
  let map: Record<string, unknown> = patch(raw, { folders, scenes, positions, layers })
  for (const id of ids) map = dropSceneSources(map, id)
  return { map: settleGone(raw, map, opts), changed: [] }
}

/** 删一个地图集会影响什么（确认块用）。 */
export interface AtlasDeleteImpact { atlas: FolderData; scenes: SceneData[]; clearsPositions: string[] }
export function atlasDeleteImpactOf(view: MapView, atlas: string): AtlasDeleteImpact | null {
  const folder = atlasesOf(view).find((a) => a._id === atlas)
  if (!folder) return null
  const scenes = scenesIn(view, atlas)
  const ids = new Set(scenes.map((s) => s._id))
  return { atlas: folder, scenes, clearsPositions: view.positions.filter((p) => ids.has(p.scene)).map((p) => p.who) }
}

/**
 * 删地图集：moveTo = 图全部转到这个集（父子、位置不变）；moveTo = null = 连图一起删（这些图上的位置清掉）。
 * 这个集下的子文件夹一起删。交回新 map 段 + 改了 folder 的图（调用方再交官方洗）。
 */
export function deleteAtlas(raw: unknown, atlas: string, moveTo: string | null, opts: { withNotes?: boolean } = {}): { map: Record<string, unknown>; changed: string[] } {
  const view = readMap(raw).view
  if (!atlasesOf(view).some((a) => a._id === atlas)) throw new Error('找不到这个地图集')
  if (moveTo !== null && (moveTo === atlas || !atlasesOf(view).some((a) => a._id === moveTo))) throw new Error('要转去的地图集不存在')
  const gone = foldersUnder(view, atlas)
  const ids = new Set(scenesIn(view, atlas).map((s) => s._id))
  const { block } = mapBlockOf(raw)
  const folders = block.folders.filter((f) => { const id = idOf(f); return !id || !gone.has(id) })
  if (moveTo !== null) {
    return mapScenes(patch(raw, { folders }), (s, sid) => (ids.has(sid) ? { ...s, folder: moveTo } : null))
  }
  return dropInside(raw, gone, ids, opts)
}

/**
 * 存档第 12 版迁移（执行文档 §1）：有地图、且有地图没归属（folder 为空）→ 加「默认地图集」（固定编号），把它们放进去。
 * 已有归属的、指向读不懂文件夹的都不动（后者在管理弹窗「未归类」里兜底）。没地图 = 原样。
 */
export function migrateAtlasV12(map: unknown, defaultFolder: Record<string, unknown>): unknown {
  if (!isObject(map) || !Array.isArray(map.scenes)) return map
  const loose = map.scenes.filter((s) => isObject(s) && !s.folder)
  if (!loose.length) return map
  const folders = Array.isArray(map.folders) ? map.folders : []
  const id = String(defaultFolder._id)
  const has = folders.some((f) => idOf(f) === id)
  return {
    ...map,
    folders: has ? folders : [...folders, defaultFolder],
    scenes: map.scenes.map((s) => (isObject(s) && !s.folder ? { ...s, folder: id } : s)),
  }
}

