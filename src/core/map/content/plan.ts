// 导入放置计划（P8-F3 导入地图树，驾驶员 12-15 批）：导入确认前的一份临时清单，只在导入窗口里存在，不进存档。
//   四样东西分开表达、不互相冒充：地图集（Scene.folder）、地图树（Scene.flags 的 parent）、地图层级（Scene.levels）、数据（来源记录的用途）。
//   指向谁一律用 Ref：已有的写真编号 { id }，这份计划里待建的写临时编号 { key }；确认时 store 按「先上级后下级」建出来，临时编号换成真编号，临时编号不落存档。
//   分配了才存：没被分配到任何地图 / 层级（或笔记库）的来源不写存档，它这一批新存的原件字节也清掉（stores/map-import.ts）。
//   自动解析只按文件自己写明的关系（UVTT 一份一张图、FVTT 场景自己的层级与底图、配准旁件、工程依赖）和用户选的入口（新建 / 放进已有图）排，不按文件名、文件夹名猜。
import { atlasesOf, atlasOfFolder, atlasOfScene } from '../atlas'
import { levelHasBase, levelsOf, parentOf, type MapView, type SceneData } from '../data'
import { versionBlocker } from '../versions'
import { treeOf, type TreeNode } from '../tree'
import type { ImportAnalysis } from './import'
import { sourceCan, type CanBe } from './home'
import { baseItemOf, baseSource } from './bases'
import type { ImportFact } from './facts'
import type { Georef } from '../georef'

/** 指向一个地图集 / 地图 / 层级：已有的真编号，或本计划里待建的临时编号。 */
export type Ref = { id: string } | { key: string }

export interface PlanAtlas { key: string; name: string }
/** 地图集里的中间文件夹（官方子 Folder）；parent = null：直接在地图集下。 */
export interface PlanFolder { key: string; name: string; atlas: Ref; parent: Ref | null; /** 书里第几章：分几次导进来也照它排。 */ order?: number }
export interface PlanMap {
  key: string
  name: string
  atlas: Ref
  /** 所在的中间文件夹（在 atlas 里面）；不写 = 直接在地图集下。 */
  folder?: Ref
  /** 上级地图（同一地图集里）；null = 顶层。 */
  parent: Ref | null
  /** 由 FVTT 来源里的一个场景建出（场景自己就是一整张图，带它自己的层级）。 */
  fvtt?: { source: string; scene: string }
  /** 作者写明的底图不在这批里：缺哪一张（预览里写出来；地图照样建）。 */
  missing?: string
}
/** 这一层有没有自己的底图（图片 / UVTT / FVTT 场景层 / 瓦片、视频、地理栅格）：导入、建框架、预览共用这一处判断，不要各处自己列字段。 */
export const planLevelHasBase = (l: Pick<PlanLevel, 'base' | 'uvtt' | 'native' | 'bases'>): boolean => !!(l.base || l.uvtt || l.native || l.bases?.length)

export interface PlanLevel {
  key: string
  /** 属于哪张图（已有的图上加层，或待建的图）。 */
  map: Ref
  name: string
  /** 这一层的底图：图片 / SVG 来源。和 bases 同时有 = 叠在同一层，它在最下面。 */
  base?: string
  /**
   * 这一层的底图是几份不是图片的二维底图（瓦片包、视频；读取器登记 baseAs）：写进存档就是几条「挂在这一层的底图用途」（SourceUse as = base），
   * 不需要新字段。写法 = 来源编号；一份来源里有好几张底图的写「来源#子层」（content/bases.ts）。≥2 份 = 用户选了「组合成一张底图」；顺序 = 重叠时谁在上（下标 0 在最上面），落地时记在各自用途的子层设置 order 上。
   */
  bases?: string[]
  /** 同一张底图的另一份：base 是 of 的备用，不叠上去（内容比对过才写）。都是 bases 里的写法。 */
  backups?: Array<{ base: string; of: string }>
  /** 底图没写位置、算出来的配准（图片像素 ↔ 数据坐标）。 */
  georef?: Georef
  /** 这一层由一份 UVTT 建出（底图 + 墙门灯都在它里面；只能在待建的图上）。 */
  uvtt?: string
  /** FVTT 场景自己带的层级（场景层级编号）：不新建，只给它一个临时编号，好让数据指它。 */
  native?: string
}
export type PlanPut =
  /** 数据（矢量、栅格、工程、只保存不画的原件…）挂到一张图（level = null：整张图都有）或某一层。 */
  | { source: string; as: 'data'; map: Ref; level: Ref | null; /** 只出这一部分（按部分分楼层的来源，写进 uses[].part）。 */ part?: string; /** 这份数据自己的位置（和这一层底图的不一样时才有）。 */ place?: Georef; /** 不单独列出来的子层（内容已经挂到别的对象上）。 */ hide?: string[] }
  /** 图片当一张已有图的已有层级的底图（原来有底图 = 换掉）。 */
  | { source: string; as: 'base'; map: { id: string }; level: { id: string }; /** 用这份来源里的哪一张底图（只有一张 = 不写）。 */ item?: string; /** 一起放上去的几张里谁在上（0 = 最上面；只放一张 = 不写）。 */ order?: number }
  /** 图片放到一层上（已有的或这份计划里待建的）：当作玩家版 / 当作新版本（P8-4 B1-1；不另记来源用途，图只存进图片表，和换文件窗里的玩家版 / 版本同一种存法）。 */
  | { source: string; as: 'extra'; kind: 'player' | 'version'; map: Ref; level: Ref }
  /** 里面的列表当表看：跟着一张图（map），或者独立（null）。 */
  | { source: string; as: 'table'; map: Ref | null }
  /** FVTT 日志进笔记库。 */
  | { source: string; as: 'notes' }
  /** FVTT 来源里一个场景是另一张图的玩家版（作者 mapParent）：它的底图写进那张图第一层的玩家版字段，不单建一张图。 */
  | { source: string; as: 'player'; scene: string; map: Ref }

/**
 * 随附资源（图标目录、样式、配套图片…）：用户明确把这些原件交给某一份来源当依赖（它们才进那份来源的原件表，文件按哈希仍只存一份）。
 *   没有「按引用关系自动认领」：GeoJSON 这类没有依赖写法的格式，不扫描属性去猜哪些文件属于它。to / resources 都是这批里的来源编号。
 */
export interface PlanAttach { to: string; resources: string[] }
export interface ImportPlan { atlases: PlanAtlas[]; folders?: PlanFolder[]; maps: PlanMap[]; levels: PlanLevel[]; puts: PlanPut[]; attach?: PlanAttach[]; /** 用户改过勾选的表（plan-tables.ts 的键）：true = 放一篇笔记。只在预览里用，不进存档。 */ tableNotes?: Record<string, boolean>; /** 用户改过的关联（table-links.ts 的键 → 目标；'' = 不连）。只在预览里用，连上的落进来源记录。 */ links?: Record<string, string>; /** 和战役里同源的 VTT 图怎么办（地图临时编号 → 选择；没写 = 跳过，见 vtt-plan.ts）。 */ vtt?: Record<string, 'skip' | 'copy' | 'overwrite'>; /** 覆盖时被换掉物件上的笔记一起删（默认只断开）。 */ vttNotes?: boolean; /** 预览看到的要覆盖的图的样子（地图临时编号 → 指纹）：确认时变了就停下。 */ vttSeen?: string }

/** 几份文件名共同的开头（按 - _ 空格 . 分词）当地图名的建议；没有共同开头就用第一个。只是可改的默认名，不拿来判断它们是不是一套。 */
export function commonName(names: readonly string[]): string {
  const split = (n: string): string[] => n.split(/(?<=[-_ .])/)
  const first = split(names[0] ?? '')
  let n = 0
  while (n < first.length && names.every((x) => split(x)[n] === first[n])) n++
  const head = first.slice(0, n).join('').replace(/[-_ .]+$/, '')
  return head || names[0] || '新地图'
}

const isKey = (r: Ref): r is { key: string } => 'key' in r
const refStr = (r: Ref): string => (isKey(r) ? `key:${r.key}` : `id:${r.id}`)

// ───────── 自动解析（默认计划） ─────────

/** 用户选的入口：新建（放到哪个地图集、谁下面、叫什么）或放进已有的图（整张图 / 某一层）。 */
export type AutoTarget =
  | { mode: 'new'; atlas: { id: string } | { name: string }; parent: string | null; name: string }
  | { mode: 'into'; scene: string; level: string | null }

// ───────── 校验 ─────────

/** 一份来源能当什么（一次分析里只算一遍）。 */
function canOf(a: ImportAnalysis): (id: string) => CanBe {
  const memo = new Map(a.docs.filter((d) => !d.parent).map((d) => [d.id, sourceCan(a, d)]))
  return (id) => memo.get(id) ?? {}
}

/** 计划有没有问题：交回全部问题（预览里照样能显示）；落地前有一条就不写。 */
export function validatePlan(a: ImportAnalysis, plan: ImportPlan, view: MapView): string[] {
  const out: string[] = []
  const docs = new Map(a.docs.map((d) => [d.id, d]))
  const can = canOf(a)
  const isImage = (id: string): boolean => !!can(id).image
  const isBase = (id: string): boolean => !!can(id).base
  // 跳过的（不是地图资料）、读不了的：任何入口（拖放、换图、在线、直接调用）都不能把它们放进来
  const blockedWhy = (id: string): string | null => { const n = can(id).none; return n && n.as !== 'outside' ? n.reason : null }
  const scenes = new Map(view.scenes.map((s) => [s._id, s]))
  const atlasIds = new Set(atlasesOf(view).map((x) => x._id))
  const keys = new Map<string, string>()
  for (const [kind, list] of [['地图集', plan.atlases], ['文件夹', plan.folders ?? []], ['地图', plan.maps], ['层级', plan.levels]] as const) for (const x of list) { if (keys.has(x.key)) out.push(`临时编号重复：${x.key}`); keys.set(x.key, kind) }
  const pMaps = new Map(plan.maps.map((m) => [m.key, m]))
  const pLevels = new Map(plan.levels.map((l) => [l.key, l]))
  const name = (id: string): string => docs.get(id)?.name ?? id
  const topSource = (id: string, what: string): boolean => {
    const d = docs.get(id)
    if (!d) { out.push(`${what}：这批里没有来源 ${id}`); return false }
    if (d.parent) { out.push(`${what}：「${d.name}」是工程的依赖，只能跟着工程走`); return false }
    const why = blockedWhy(id)
    if (why) { out.push(`${what}：「${d.name}」不能导入（${why}）`); return false }
    return true
  }
  // 地图集
  const atlasOfRef = (r: Ref): string | null => {
    if (isKey(r)) return plan.atlases.some((x) => x.key === r.key) ? refStr(r) : null
    return atlasIds.has(r.id) ? refStr(r) : null
  }
  for (const at of plan.atlases) if (!plan.maps.some((m) => isKey(m.atlas) && m.atlas.key === at.key)) out.push(`新地图集「${at.name}」里没有地图（导入不留空地图集）`)
  // 地图：地图集、上级、成环
  const mapAtlas = new Map<string, string | null>()
  for (const m of plan.maps) {
    const at = atlasOfRef(m.atlas)
    if (!at) out.push(`地图「${m.name}」要放的地图集不存在`)
    mapAtlas.set(m.key, at)
  }
  const sceneAtlas = (s: SceneData): string | null => { const at = atlasOfScene(view, s); return at ? `id:${at}` : null }
  for (const m of plan.maps) {
    if (!m.parent) continue
    if (isKey(m.parent)) {
      const pm = pMaps.get(m.parent.key)
      if (!pm) { out.push(`地图「${m.name}」的上级不在这份计划里`); continue }
      if (pm.key === m.key) { out.push(`地图「${m.name}」不能当自己的上级`); continue }
      if (mapAtlas.get(pm.key) !== mapAtlas.get(m.key)) out.push(`地图「${m.name}」和上级「${pm.name}」不在同一个地图集`)
    } else {
      const ps = scenes.get(m.parent.id)
      if (!ps) { out.push(`地图「${m.name}」的上级地图不存在`); continue }
      if (sceneAtlas(ps) !== mapAtlas.get(m.key)) out.push(`地图「${m.name}」和上级「${ps.name}」不在同一个地图集`)
    }
  }
  for (const m of plan.maps) {
    const seen = new Set([m.key])
    for (let cur = m.parent; cur && isKey(cur);) {
      if (seen.has(cur.key)) { out.push(`地图「${m.name}」的上下级绕成了一个圈`); break }
      seen.add(cur.key)
      cur = pMaps.get(cur.key)?.parent ?? null
    }
  }
  // 中间文件夹：上级在、同一地图集、不成圈；地图指的文件夹要在它自己的地图集里
  const pFolders = new Map((plan.folders ?? []).map((f) => [f.key, f]))
  const folderAtlas = (r: Ref): string | null => (isKey(r) ? (pFolders.has(r.key) ? refStr(pFolders.get(r.key)!.atlas) : null) : (() => { const at = atlasOfFolder(view, r.id); return at ? `id:${at}` : null })())
  for (const f of plan.folders ?? []) {
    if (!atlasOfRef(f.atlas)) out.push(`文件夹「${f.name}」要放的地图集不存在`)
    if (f.parent && folderAtlas(f.parent) !== refStr(f.atlas)) out.push(`文件夹「${f.name}」的上级文件夹不在同一个地图集`)
    const seen = new Set([f.key])
    for (let cur = f.parent; cur && isKey(cur); cur = pFolders.get(cur.key)?.parent ?? null) { if (seen.has(cur.key)) { out.push(`文件夹「${f.name}」绕成了一个圈`); break } seen.add(cur.key) }
  }
  for (const m of plan.maps) if (m.folder && folderAtlas(m.folder) !== refStr(m.atlas)) out.push(`地图「${m.name}」要放的文件夹不在它的地图集里`)
  // FVTT 场景出图
  const usedScenes = new Set<string>()
  for (const m of plan.maps) {
    if (!m.fvtt) continue
    const d = docs.get(m.fvtt.source)
    if (!d || d.reader !== 'fvtt' || !topSource(m.fvtt.source, `地图「${m.name}」`)) { if (d && d.reader !== 'fvtt') out.push(`地图「${m.name}」：「${d.name}」不是 FVTT 场景`); continue }
    if (!a.vtt[d.id]?.scenes.some((s) => s.id === m.fvtt!.scene)) out.push(`地图「${m.name}」：「${d.name}」里没有这个场景`)
    const k = `${d.id}/${m.fvtt.scene}`
    if (usedScenes.has(k)) out.push(`地图「${m.name}」：同一个 FVTT 场景只能建一张图`)
    usedScenes.add(k)
  }
  // 层级
  const usedUvtt = new Set<string>()
  const levelOwner = (l: PlanLevel): { pending?: PlanMap; scene?: SceneData } | null => {
    if (isKey(l.map)) { const pm = pMaps.get(l.map.key); return pm ? { pending: pm } : null }
    const s = scenes.get(l.map.id); return s ? { scene: s } : null
  }
  for (const l of plan.levels) {
    const own = levelOwner(l)
    if (!own) { out.push(`层级「${l.name}」要放的地图不存在`); continue }
    const kinds = [l.base ?? (l.bases?.length ? l.bases : undefined), l.uvtt, l.native].filter((x) => x !== undefined).length
    if (kinds > 1) out.push(`层级「${l.name}」只能是一种：自己的底图（一份或几份叠放）、UVTT、FVTT 场景自带层级`)
    if (l.bases) {
      if (new Set([...l.bases, ...(l.base ? [l.base] : [])]).size !== l.bases.length + (l.base ? 1 : 0)) out.push(`层级「${l.name}」里同一份底图放了两次`)
      for (const b of l.bases) if (topSource(baseSource(b), `层级「${l.name}」`) && ((!isBase(baseSource(b)) && !isImage(baseSource(b))) || (b.includes('#') && !baseItemOf(b, a.loaded[baseSource(b)]?.items)))) out.push(`层级「${l.name}」：「${name(baseSource(b))}」不是能当底图的图片、瓦片、视频或地理栅格`)
    }
    if (l.base !== undefined && topSource(l.base, `层级「${l.name}」`) && !isImage(l.base)) out.push(`层级「${l.name}」：「${name(l.base)}」不是能当底图的图片`)
    if (l.uvtt !== undefined && topSource(l.uvtt, `层级「${l.name}」`)) {
      if (docs.get(l.uvtt)!.reader !== 'uvtt') out.push(`层级「${l.name}」：「${name(l.uvtt)}」不是 UVTT`)
      if (!own.pending || own.pending.fvtt) out.push(`层级「${l.name}」：UVTT 只能建在新建的地图上（不能并进已有的图或 FVTT 场景）`)
      if (usedUvtt.has(l.uvtt)) out.push(`层级「${l.name}」：同一份 UVTT 只能建一层`)
      usedUvtt.add(l.uvtt)
    }
    if (l.native !== undefined) {
      const fv = own.pending?.fvtt
      if (!fv || !a.vtt[fv.source]?.scenes.find((s) => s.id === fv.scene)?.levels.some((x) => x.id === l.native)) out.push(`层级「${l.name}」不是这张 FVTT 场景自己的层级`)
    }
  }
  for (const m of plan.maps) {
    const mine = plan.levels.filter((l) => isKey(l.map) && l.map.key === m.key)
    if (mine.some((l) => l.uvtt) && mine.some((l) => !l.uvtt) && mine.findIndex((l) => !l.uvtt) < mine.map((l) => !!l.uvtt).lastIndexOf(true)) out.push(`地图「${m.name}」：UVTT 层级要排在其他层级前面（UVTT 一起建成场景，其余层级之后再加）`)
  }
  // 分配
  const baseOn = new Set<string>()
  for (const l of plan.levels) if (l.base) baseOn.add(`key:${l.key}`)
  for (const put of plan.puts) {
    const what = `「${name(put.source)}」`
    if (!topSource(put.source, what)) continue
    const d = docs.get(put.source)!
    if (put.as === 'notes') { if (!can(d.id).article) out.push(`${what}里没有能进笔记库的日志`); continue }
    if (put.as === 'table') {
      if (!can(d.id).table) out.push(`${what}里没有能当表看的内容`)
      else if (put.map && !(isKey(put.map) ? pMaps.has(put.map.key) : scenes.has(put.map.id))) out.push(`${what}要跟着的地图不存在`)
      continue
    }
    if (put.as === 'player') {
      if (!a.vtt[d.id]?.scenes.some((x) => x.id === put.scene)) { out.push(`${what}里没有这个玩家版场景`); continue }
      if (!(isKey(put.map) ? pMaps.has(put.map.key) : scenes.has(put.map.id))) out.push(`${what}的玩家版要放的地图不存在`)
      continue
    }
    if (put.as === 'extra') {
      if (!isImage(d.id)) { out.push(`${what}不是能当${put.kind === 'player' ? '玩家版' : '版本'}的图片`); continue }
      if (isKey(put.level)) {
        const l = pLevels.get(put.level.key)
        if (!l || refStr(l.map) !== refStr(put.map)) out.push(`${what}要放的层级不存在`)
        else if (!l.base) out.push(`${what}：「${l.name}」没有图片底图，不能给它加${put.kind === 'player' ? '玩家版' : '另一版'}`)
        continue
      }
      const at = put.level.id
      const s = isKey(put.map) ? undefined : scenes.get(put.map.id)
      const lv = s ? levelsOf(s).find((x) => x._id === at) : undefined
      if (!s || !lv) { out.push(`${what}要放的层级不存在`); continue }
      if (put.kind === 'version') { const why = versionBlocker(lv); if (why) out.push(`${what}：${why}`) }
      else if (!levelHasBase(lv)) out.push(`${what}：这一层还没有底图，不能先放玩家版`)
      continue
    }
    if (put.as === 'base') {
      if (!isImage(d.id) && !isBase(d.id)) { out.push(`${what}不是能当底图的图片、瓦片或视频`); continue }
      const s = scenes.get(put.map.id)
      if (!s || !levelsOf(s).some((x) => x._id === put.level.id)) { out.push(`${what}要当底图的层级不存在`); continue }
      if (!isImage(d.id)) continue // 瓦片、视频、栅格：多记一条这一层的底图用途，和原来的叠在一起
      const k = `id:${put.map.id}/${put.level.id}` // 层级编号只在自己的图里唯一（空白图的默认层编号都一样）
      if (baseOn.has(k)) out.push(`${what}：这一层已经安排了别的底图（同一层不能换两次）`)
      baseOn.add(k)
      continue
    }
    // 底图又有数据项的来源（GeoPackage：栅格 + 矢量表）：底图用途之外，数据项可以另挂数据用途
    const dataToo = (a.loaded[d.id]?.items ?? []).some((i) => i.what === 'thing')
    if (d.reader === 'fvtt' || d.reader === 'uvtt' || ((isImage(d.id) || isBase(d.id)) && !dataToo)) { out.push(`${what}按格式要建成地图 / 层级，不能当数据挂`); continue }
    const m = isKey(put.map) ? pMaps.get(put.map.key) : scenes.get(put.map.id)
    if (!m) { out.push(`${what}要挂的地图不存在`); continue }
    if (!put.level) continue
    if (isKey(put.level)) { const l = pLevels.get(put.level.key); if (!l || refStr(l.map) !== refStr(put.map)) out.push(`${what}要挂的层级不属于那张图`) }
    else if (isKey(put.map) || !levelsOf(scenes.get(put.map.id)!).some((x) => x._id === (put.level as { id: string }).id)) out.push(`${what}要挂的层级不属于那张图`)
  }
  // 待建的地图 / 层级不能是空的（导入不留空图、空层）
  for (const m of plan.maps) {
    const mine = plan.levels.filter((l) => isKey(l.map) && l.map.key === m.key)
    const data = plan.puts.some((x) => x.as === 'data' && isKey(x.map) && x.map.key === m.key)
    if (!m.fvtt && !mine.length && !data) out.push(`地图「${m.name}」是空的（没有底图、层级和数据）`)
  }
  // 随附资源：交给谁、交什么都要合格；资源只能是普通媒体 / 认得但现在画不出的原件，不能是数据、场景
  // 资料只有登记过、而且和这份地图文件核对上了的才能随附（关系清单里写明）；底图也只收这一种
  const records = new Set((a.relations?.relations ?? []).filter((r) => r.kind === 'depends' && r.sure !== 'hint').map((r) => `${r.from.source}|${r.to.source}`))
  const recordOk = (r: string, to: string): boolean => !!can(r).records && records.has(`${r}|${to}`)
  const resourceOk = (id: string): boolean => { const c = can(id); return !!c.image || !!c.base || c.none?.as === 'outside' }
  for (const at of plan.attach ?? []) {
    const host = docs.get(at.to)
    if (!host) { out.push(`随附资源：这批里没有要交给的来源 ${at.to}`); continue }
    if (!topSource(at.to, `随附资源要交给「${host.name}」`)) continue
    if ((isImage(at.to) || isBase(at.to) || can(at.to).scene) && !at.resources.every((r) => recordOk(r, at.to))) out.push(`随附资源：「${host.name}」是底图 / 场景，没有「随附资源」这回事`)
    if (!plan.puts.some((x) => x.source === at.to && (x.as === 'data' || x.as === 'table')) && !plan.levels.some((l) => l.base === at.to || l.bases?.some((b) => baseSource(b) === at.to))) out.push(`随附资源：「${host.name}」自己没有放到任何地图上，资源没地方放`)
    for (const r of at.resources) {
      if (r === at.to) { out.push(`随附资源：「${host.name}」不能随附给自己`); continue }
      if (!topSource(r, `随附给「${host.name}」`)) continue
      if (!resourceOk(r) && !recordOk(r, at.to)) out.push(`随附给「${host.name}」：「${name(r)}」不是能随附的资源`)
    }
  }
  for (const l of plan.levels) {
    if (planLevelHasBase(l)) continue
    if (!plan.puts.some((x) => x.as === 'data' && x.level && isKey(x.level) && x.level.key === l.key)) out.push(`层级「${l.name}」是空的（没有底图和数据）`)
  }
  return out
}

// ───────── 预览（左：文件清单；右：地图集 / 地图树 / 层级；两边互相对得上） ─────────

/** 一个来源去了哪里。 */
export type Placed =
  | { as: 'level'; map: Ref; level: Ref }
  | { as: 'map'; map: Ref }
  | { as: 'data'; map: Ref; level: Ref | null }
  | { as: 'base'; map: Ref; level: Ref }
  | { as: 'notes' }
  /** 当表看（map = null：独立的表）。 */
  | { as: 'table'; map: Ref | null }
  /** 作为资源随附给另一份来源（文件跟着它走）。 */
  | { as: 'resource'; to: string }

export interface PlanFile {
  source: string
  name: string
  /** 这一批里的完整相对路径（文件夹、压缩包里的位置；可选区按它所在的目录分组）。 */
  entry: string
  reader: string
  /** 这次实际读出了什么（数据项数、可画数、瓦片范围、缺的配套文件…）；没读出来的没有。 */
  fact?: ImportFact
  /** 按内容分的类别（home.ts sourceCan）：底图图片 / 瓦片与视频底图 / 数据 / 场景 / 日志 / 暂不能画（保留原件）/ 跳过 / 读不了。 */
  category: 'levels' | 'bases' | 'data' | 'scenes' | 'journal' | 'limited' | 'skipped' | 'failed'
  /** 这份底图是同层另一份的备用（内容比对过）。 */
  /** 'open' / 'blocked' = 当备用接上了，内容没能核对（blocked = 网站不让读）。 */
  backup?: true | 'open' | 'blocked'
  /** 归属不明、默认不导入（可选区）。 */
  candidate: boolean
  /** 跳过 / 读不了 / 这次没有放进来的原因。 */
  reason?: string
  /** 用户随附给它的资源（来源编号）；和它被随附给了谁。 */
  attached: string[]
  attachedTo: string[]
  /** 跟着它走的依赖文件（工程引用的、配准旁件、场景引用的底图…）。 */
  deps: string[]
  placed: Placed[]
}
export interface PlanLevelView { ref: Ref; name: string; pending: boolean; base: string | null; /** 瓦片 / 视频底图（≥2 份 = 合成一层，下标 0 在最上面）。 */ bases: string[]; uvtt: string | null; native: string | null; data: string[] }
/** folder = 所在的中间文件夹（没有 = 直接在地图集下）。 */
export interface PlanMapView { id: string; parent: string | null; name: string; ref: Ref; pending: boolean; folder: Ref | null; fvtt: PlanMap['fvtt'] | null; /** 缺哪张底图。 */ missing?: string; levels: PlanLevelView[]; data: string[] }
export interface PlanFolderView { ref: Ref; name: string; pending: boolean; parent: Ref | null }
/** folders = 这个地图集里的中间文件夹（已有的 + 待建的），上级排在下级前面。 */
export interface PlanAtlasView { ref: Ref; name: string; pending: boolean; folders: PlanFolderView[]; tree: TreeNode<PlanMapView>[] }
export interface PlanView { files: PlanFile[]; atlases: PlanAtlasView[]; unplaced: string[]; problems: string[] }

export function planView(a: ImportAnalysis, plan: ImportPlan, view: MapView): PlanView {
  const can = canOf(a)
  const blocked = (id: string): boolean => { const n = can(id).none; return !!n && n.as !== 'outside' }
  const cat = (id: string): PlanFile['category'] => { const c = can(id); return c.none && c.none.as !== 'outside' ? c.none.as : c.image ? 'levels' : c.base ? 'bases' : c.scene ? 'scenes' : c.article ? 'journal' : c.data ? 'data' : 'limited' }
  /** 没有去处的写明原因（关系清单给的），整份没去处才算。 */
  const leftWhy = new Map((a.relations?.left ?? []).map((x) => [x.end.source, x.why]))
  const leftOf = new Map((a.relations?.left ?? []).map((x) => [x.end.source, x]))
  const placedOf = new Map<string, Placed[]>()
  const add = (id: string, x: Placed): void => { placedOf.set(id, [...(placedOf.get(id) ?? []), x]) }
  for (const m of plan.maps) if (m.fvtt) add(m.fvtt.source, { as: 'map', map: { key: m.key } })
  for (const l of plan.levels) for (const id of new Set([l.base ?? l.uvtt, ...(l.bases ?? []).map(baseSource)])) if (id) add(id, { as: 'level', map: l.map, level: { key: l.key } })
  for (const at of plan.attach ?? []) for (const r of at.resources) add(r, { as: 'resource', to: at.to })
  for (const put of plan.puts) add(put.source, put.as === 'notes' ? { as: 'notes' } : put.as === 'table' ? { as: 'table', map: put.map } : put.as === 'extra' ? { as: 'base', map: put.map, level: put.level } : put.as === 'player' ? { as: 'map', map: put.map } : put.as === 'base' ? { as: 'base', map: put.map, level: put.level } : { as: 'data', map: put.map, level: put.level })
  // 模组包的其余资料跟着同包一起存，不在预览里单列
  const top = a.docs.filter((d) => !d.parent && a.packs?.get(d.id)?.part.kind !== 'extras')
  const reasonOf = (id: string): { reason?: string } => { const why = can(id).none?.reason ?? (placedOf.has(id) ? a.relations?.left?.find((x) => x.base && x.end.source === id)?.why : leftWhy.get(id)); return why ? { reason: why } : {} }
  const files: PlanFile[] = top.map((d) => ({
    source: d.id, name: d.name, entry: d.entry, reader: d.reader, ...(a.facts?.[d.id] ? { fact: a.facts[d.id]! } : {}), category: cat(d.id), candidate: (!!can(d.id).media || !!can(d.id).table) && !!leftOf.get(d.id) && !leftOf.get(d.id)!.same, ...(plan.levels.some((l) => l.backups?.some((x) => baseSource(x.base) === d.id)) ? { backup: a.relations?.relations.find((r) => r.kind === 'backup' && r.from.source === d.id)?.unchecked ?? true as const } : {}), ...reasonOf(d.id),
    attached: (plan.attach ?? []).filter((x) => x.to === d.id).flatMap((x) => x.resources), attachedTo: (plan.attach ?? []).filter((x) => x.resources.includes(d.id)).map((x) => x.to),
    deps: [...d.deps, ...a.docs.filter((x) => x.parent === d.id).map((x) => x.entry)], placed: placedOf.get(d.id) ?? [],
  }))
  // 右边：已有的图 + 待建的图，按同一份树逻辑（tree.ts treeOf）排
  const dataOn = (map: Ref, level: Ref | null): string[] => [...new Set(plan.puts.filter((x) => (x.as === 'data' && refStr(x.map) === refStr(map) && (level ? !!x.level && refStr(x.level) === refStr(level) : !x.level)) || (x.as === 'table' && !level && !!x.map && refStr(x.map) === refStr(map))).map((x) => x.source))]
  const levelView = (map: Ref) => (l: PlanLevel): PlanLevelView => ({ ref: { key: l.key }, name: l.name, pending: !l.native, base: l.base ?? null, bases: l.bases ?? [], uvtt: l.uvtt ?? null, native: l.native ?? null, data: dataOn(map, { key: l.key }) })
  const existing = (s: SceneData): PlanMapView => {
    const ref = { id: s._id }
    const own = levelsOf(s).map((l): PlanLevelView => ({ ref: { id: l._id }, name: l.name ?? '', pending: false, base: plan.puts.find((x) => (x.as === 'base' || x.as === 'extra') && refStr(x.map) === refStr(ref) && refStr(x.level) === `id:${l._id}` && !can(x.source).base)?.source ?? null, bases: plan.puts.flatMap((x) => (x.as === 'base' && x.map.id === s._id && x.level.id === l._id && can(x.source).base ? [x.source] : [])), uvtt: null, native: null, data: dataOn(ref, { id: l._id }) }))
    return { id: refStr(ref), parent: parentOf(s) ? `id:${parentOf(s)}` : null, name: s.name, ref, pending: false, folder: view.folders.some((f) => f._id === s.folder && f.folder) ? { id: s.folder! } : null, fvtt: null, levels: [...own, ...plan.levels.filter((l) => !isKey(l.map) && l.map.id === s._id).map(levelView(ref))], data: dataOn(ref, null) }
  }
  const pending = (m: PlanMap): PlanMapView => {
    const ref = { key: m.key }
    return { id: refStr(ref), parent: m.parent ? refStr(m.parent) : null, name: m.name, ref, pending: true, folder: m.folder ?? null, fvtt: m.fvtt ?? null, ...(m.missing ? { missing: m.missing } : {}), levels: plan.levels.filter((l) => isKey(l.map) && l.map.key === m.key).map(levelView(ref)), data: dataOn(ref, null) }
  }
  const atlases: PlanAtlasView[] = [
    ...atlasesOf(view).map((at) => ({ ref: { id: at._id } as Ref, name: at.name, pending: false })),
    ...plan.atlases.map((at) => ({ ref: { key: at.key } as Ref, name: at.name, pending: true })),
  ].map((at) => {
    const mine = [
      ...view.scenes.filter((s) => atlasOfScene(view, s) === (isKey(at.ref) ? '\0' : at.ref.id)).map(existing),
      ...plan.maps.filter((m) => refStr(m.atlas) === refStr(at.ref)).map(pending),
    ]
    const folders: PlanFolderView[] = []
    const known: PlanFolderView[] = [
      ...view.folders.filter((f) => f.type === 'Scene' && f.folder && !isKey(at.ref) && atlasOfFolder(view, f._id) === at.ref.id).map((f) => ({ ref: { id: f._id }, name: f.name, pending: false, parent: view.folders.some((u) => u._id === f.folder && u.folder) ? { id: f.folder! } : null })),
      ...(plan.folders ?? []).filter((f) => refStr(f.atlas) === refStr(at.ref)).map((f) => ({ ref: { key: f.key }, name: f.name, pending: true, parent: f.parent })),
    ]
    const under = (up: Ref | null): void => { for (const f of known) if ((f.parent ? refStr(f.parent) : '') === (up ? refStr(up) : '') && !folders.includes(f)) { folders.push(f); under(f.ref) } }
    under(null)
    return { ...at, folders, tree: treeOf(mine) }
  })
  return { files, atlases, unplaced: top.filter((d) => !placedOf.has(d.id) && !blocked(d.id)).map((d) => d.id), problems: validatePlan(a, plan, view) }
}
