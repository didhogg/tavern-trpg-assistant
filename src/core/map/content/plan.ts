// 导入放置计划（P8-F3 导入地图树，驾驶员 12-15 批）：导入确认前的一份临时清单，只在导入窗口里存在，不进存档。
//   四样东西分开表达、不互相冒充：地图集（Scene.folder）、地图树（Scene.flags 的 parent）、地图层级（Scene.levels）、数据（来源记录的用途）。
//   指向谁一律用 Ref：已有的写真编号 { id }，这份计划里待建的写临时编号 { key }；确认时 store 按「先上级后下级」建出来，临时编号换成真编号，临时编号不落存档。
//   分配了才存：没被分配到任何地图 / 层级（或笔记库）的来源不写存档，它这一批新存的原件字节也清掉（stores/map-import.ts）。
//   自动解析只按文件自己写明的关系（UVTT 一份一张图、FVTT 场景自己的层级与底图、配准旁件、工程依赖）和用户选的入口（新建 / 放进已有图）排，不按文件名、文件夹名猜。
import { atlasesOf, atlasOfFolder, atlasOfScene } from '../atlas'
import { MAP_FLAG, backgroundOf, levelHasBase, levelsOf, parentOf, type MapView, type SceneData } from '../data'
import { combineBlocker, type BaseMember } from '../base-combo'
import { versionBlocker } from '../versions'
import { libraryFlagHas } from '../../../library/map-identity'
import { treeOf, type TreeNode } from '../tree'
import { placementOf, type ImportAnalysis } from './import'
import type { ImportFact } from './facts'
import type { RelEnd } from './relations'

/** 指向一个地图集 / 地图 / 层级：已有的真编号，或本计划里待建的临时编号。 */
export type Ref = { id: string } | { key: string }

export interface PlanAtlas { key: string; name: string }
/** 地图集里的中间文件夹（官方子 Folder）；parent = null：直接在地图集下。 */
export interface PlanFolder { key: string; name: string; atlas: Ref; parent: Ref | null }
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
}
/** 这一层有没有自己的底图（图片 / UVTT / FVTT 场景层 / 瓦片、视频、地理栅格）：导入、建框架、预览共用这一处判断，不要各处自己列字段。 */
export const planLevelHasBase = (l: Pick<PlanLevel, 'base' | 'uvtt' | 'native' | 'bases'>): boolean => !!(l.base || l.uvtt || l.native || l.bases?.length)

export interface PlanLevel {
  key: string
  /** 属于哪张图（已有的图上加层，或待建的图）。 */
  map: Ref
  name: string
  /** 这一层的底图：图片 / SVG 来源。 */
  base?: string
  /**
   * 这一层的底图是几份不是图片的二维底图（瓦片包、视频；读取器登记 baseAs）：写进存档就是几条「挂在这一层的底图用途」（SourceUse as = base），
   * 不需要新字段。≥2 份 = 用户选了「组合成一张底图」；顺序 = 重叠时谁在上（下标 0 在最上面），落地时记在各自用途的子层设置 order 上。
   */
  bases?: string[]
  /** 这一层由一份 UVTT 建出（底图 + 墙门灯都在它里面；只能在待建的图上）。 */
  uvtt?: string
  /** FVTT 场景自己带的层级（场景层级编号）：不新建，只给它一个临时编号，好让数据指它。 */
  native?: string
}
export type PlanPut =
  /** 数据（矢量、栅格、工程、只保存不画的原件…）挂到一张图（level = null：整张图都有）或某一层。 */
  | { source: string; as: 'data'; map: Ref; level: Ref | null; /** 只出这一部分（按部分分楼层的来源，写进 uses[].part）。 */ part?: string }
  /** 图片当一张已有图的已有层级的底图（原来有底图 = 换掉）。 */
  | { source: string; as: 'base'; map: { id: string }; level: { id: string } }
  /** 图片放到一张已有图的已有层级上：当作玩家版 / 当作新版本（P8-4 B1-1；不另记来源用途，图只存进图片表，和换文件窗里的玩家版 / 版本同一种存法）。 */
  | { source: string; as: 'extra'; kind: 'player' | 'version'; map: { id: string }; level: { id: string } }
  /** FVTT 日志进笔记库。 */
  | { source: string; as: 'notes' }
  /** FVTT 来源里一个场景是另一张图的玩家版（作者 mapParent）：它的底图写进那张图第一层的玩家版字段，不单建一张图。 */
  | { source: string; as: 'player'; scene: string; map: Ref }

/**
 * 随附资源（图标目录、样式、配套图片…）：用户明确把这些原件交给某一份来源当依赖（它们才进那份来源的原件表，文件按哈希仍只存一份）。
 *   没有「按引用关系自动认领」：GeoJSON 这类没有依赖写法的格式，不扫描属性去猜哪些文件属于它。to / resources 都是这批里的来源编号。
 */
/** 一张表写成一篇笔记，挂到 map 上（to = 挂到哪份数据的对象上；等于整张图时 = 那张图）。和地图同一批写入。 */
export interface PlanNote { source: string; item?: string; map: Ref; to: RelEnd }
export interface PlanAttach { to: string; resources: string[] }
export interface ImportPlan { atlases: PlanAtlas[]; folders?: PlanFolder[]; maps: PlanMap[]; levels: PlanLevel[]; puts: PlanPut[]; attach?: PlanAttach[]; notes?: PlanNote[] }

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

export function autoPlan(a: ImportAnalysis, target: AutoTarget, view: MapView): ImportPlan {
  const plan: ImportPlan = { atlases: [], maps: [], levels: [], puts: [] }
  const p = placementOf(a)
  let n = 0
  const key = (kind: string): string => `${kind}${++n}`
  const docName = (id: string): string => a.docs.find((d) => d.id === id)?.name.replace(/\.[^.]+$/, '') ?? id
  let atlas: Ref
  let parent: Ref | null = null
  if (target.mode === 'new') {
    if ('name' in target.atlas) { const k = key('atlas'); plan.atlases.push({ key: k, name: target.atlas.name }); atlas = { key: k } } else atlas = { id: target.atlas.id }
    parent = target.parent ? { id: target.parent } : null
  } else {
    const s = view.scenes.find((x) => x._id === target.scene)
    const at = s ? atlasOfScene(view, s) : null
    atlas = at ? { id: at } : { key: 'missing' } // 目标不在了 / 未归类：校验时报
  }
  const newMap = (name: string, extra: Partial<PlanMap> = {}): Ref => { const k = key('map'); plan.maps.push({ key: k, name, atlas, parent, ...extra }); return { key: k } }
  // FVTT：每个场景一张图（场景自己的层级跟着来）；日志进笔记库
  // 库里来的图：作者图身份 → 这次新建的那张图（作者原样的地图数据按身份挂到自己那张图上，不按标题、不按顺序）
  const byLibrary = new Map<string, Ref>()
  // 身份 = 资料包（set）+ 资料类型 + 书 / 冒险编号 + 作者图身份；不同资料包里同编号的图不串
  const libKey = (l: { set: string; prop: string; corpus: string; map: string }): string => `${l.set}|${l.prop}|${l.corpus.toLowerCase()}|${l.map}`
  for (const id of p.scenes) {
    const d = a.docs.find((x) => x.id === id)!
    if (d.reader === 'fvtt') {
      const made = new Map<string, Ref>()
      const list = a.vtt[id]?.scenes ?? []
      // 玩家版的主图不在这一份里（只选了玩家版）：本空间里恰好有一张记着那个身份的主图 = 默认并进它；没有或几张都像 = 单独建图（预览里可改落点）
      const existing = (sc: (typeof list)[number]): string | null => {
        if (!sc.playerOf) return null
        const hits = view.scenes.filter((s) => libraryFlagHas((s.flags as Record<string, Record<string, unknown>> | undefined)?.[MAP_FLAG]?.libraryMap, sc.playerOf!, { players: false }) === 'map')
        return hits.length === 1 ? hits[0]!._id : null
      }
      for (const sc of list) if (!(sc.player && list.some((x) => x.id === sc.player)) && !existing(sc)) {
        const ref = newMap(sc.name, { fvtt: { source: id, scene: sc.id } })
        made.set(sc.id, ref)
        if (sc.library) byLibrary.set(libKey(sc.library), ref)
      }
      for (const sc of list) {
        if (sc.player && made.has(sc.player)) plan.puts.push({ source: id, as: 'player', scene: sc.id, map: made.get(sc.player)! })
        else { const into = existing(sc); if (into) plan.puts.push({ source: id, as: 'player', scene: sc.id, map: { id: into } }) }
      }
    }
    else { const m = newMap(docName(id)); plan.levels.push({ key: key('level'), map: m, name: docName(id), uvtt: id }) } // UVTT：一份一张图
  }
  for (const id of p.journal) plan.puts.push({ source: id, as: 'notes' })
  // 作者原样地图数据（读取器给每一项写了它是哪张库图）：整份只对着一张图，且这张图这次新建了 = 直接挂上；对不上的照旧走下面的「散数据」
  const paired = new Set<string>()
  for (const id of p.data) {
    const doc = a.docs.find((x) => x.id === id)
    const pack = doc?.location?.kind === 'library' ? doc.location.pack : null
    const items = (a.loaded[id]?.items ?? []).filter((i) => i.family === 'data')
    const declared = items.filter((i) => typeof i.detail.libraryMap === 'string')
    if (!declared.length) continue
    // 整份只对着一张图（一张主图连它的玩家版）：用资料包 + 类型 + 书编号 + 作者图身份对上这次新建的那张图（玩家版的身份指向主图：同一份条目里的主图）
    const keys = new Set(declared.filter((i) => i.detail.imageType !== 'mapPlayer' || !declared.some((x) => x.detail.imageType !== 'mapPlayer')).map((i) => (pack && typeof i.detail.corpus === 'string' && typeof i.detail.prop === 'string' ? libKey({ set: pack, prop: i.detail.prop, corpus: i.detail.corpus, map: i.detail.libraryMap as string }) : '')))
    const ref = keys.size === 1 ? byLibrary.get([...keys][0]!) : undefined
    if (ref) plan.puts.push({ source: id, as: 'data', map: ref, level: null })
    // 写明了是哪张库图的数据：挂上了就挂上了；没挂上（这次没导那张图）也不当散数据乱挂到别的图（只有一张图时散数据会自动挂上去），留给用户在预览里分配
    paired.add(id)
  }
  // 默认不导入的：归属不明的普通媒体（p.candidates，用户在预览里明确选了才接收）；跳过的、读不了的永远不进计划
  const maybe = new Set(p.candidates)
  const loose = [...p.data.filter((id) => !paired.has(id)), ...p.limited.filter((id) => !maybe.has(id))]
  const images = p.levels.filter((l) => !maybe.has(l.source))
  const bases = p.bases.filter((b) => !maybe.has(b.source))
  if (target.mode === 'into') {
    const scene = { id: target.scene }
    for (const l of images) plan.levels.push({ key: key('level'), map: scene, name: l.name, base: l.source })
    // 瓦片 / 视频底图：文件里没写它们是一套，默认「分开」= 各放一层（预览里可以改成合成一层）
    for (const b of bases) plan.levels.push({ key: key('level'), map: scene, name: b.name, bases: [b.source] })
    for (const id of loose) plan.puts.push({ source: id, as: 'data', map: scene, level: target.level ? { id: target.level } : null })
    return plan
  }
  // 图片：一张一张图（文件里没写它们之间的关系，不合并；用户在预览里拖到一起合成多层）
  for (const l of images) { const m = newMap(l.name); plan.levels.push({ key: key('level'), map: m, name: l.name, base: l.source }) }
  // 瓦片 / 视频底图：同一批的放在同一张图里，默认「分开」= 各放一层，不猜它们是不是一套（合成一层由用户在预览里选）
  if (bases.length) {
    const m = newMap(target.name.trim() || commonName(bases.map((b) => b.name)))
    for (const b of bases) plan.levels.push({ key: key('level'), map: m, name: b.name, bases: [b.source] })
  }
  // 数据：这次只出一张图 = 挂到它上面；一张图都不出 = 一张只有数据的图；出好几张图 = 不猜，留给用户分配
  if (loose.length) {
    const maps = plan.maps
    if (maps.length === 1) for (const id of loose) plan.puts.push({ source: id, as: 'data', map: { key: maps[0]!.key }, level: null })
    else if (!maps.length) { const m = newMap(target.name.trim() || docName(loose[0]!)); for (const id of loose) plan.puts.push({ source: id, as: 'data', map: m, level: null }) }
  }
  if (plan.maps.length === 1 && target.name.trim()) plan.maps[0]!.name = target.name.trim()
  // 一张图都不出（只有日志等）：不留空的新地图集
  if (!plan.maps.length) plan.atlases = []
  return plan
}

// ───────── 校验 ─────────

/** 计划有没有问题：交回全部问题（预览里照样能显示）；落地前有一条就不写。 */
/**
 * existing = 已有的某一层现在放着哪些底图来源（往已有层追加瓦片 / 视频 / 栅格底图时，和现有的一起按「实际能画几份」判断；不给 = 只判断这次计划里的）。
 */
export function validatePlan(a: ImportAnalysis, plan: ImportPlan, view: MapView, existing?: (scene: string, level: string) => BaseMember[]): string[] {
  const out: string[] = []
  const docs = new Map(a.docs.map((d) => [d.id, d]))
  const p = placementOf(a)
  const images = new Set(p.levels.map((l) => l.source))
  const tileBases = new Set(p.bases.map((b) => b.source))
  // 跳过的（不是地图资料）、读不了的：任何入口（拖放、换图、在线、直接调用）都不能把它们放进来
  const blocked = new Map([...p.skipped, ...p.failed].map((x) => [x.source, x.reason]))
  const scenes = new Map(view.scenes.map((s) => [s._id, s]))
  const atlasIds = new Set(atlasesOf(view).map((x) => x._id))
  const keys = new Map<string, string>()
  for (const [kind, list] of [['地图集', plan.atlases], ['地图', plan.maps], ['层级', plan.levels]] as const) for (const x of list) { if (keys.has(x.key)) out.push(`临时编号重复：${x.key}`); keys.set(x.key, kind) }
  const pMaps = new Map(plan.maps.map((m) => [m.key, m]))
  const pLevels = new Map(plan.levels.map((l) => [l.key, l]))
  const name = (id: string): string => docs.get(id)?.name ?? id
  const topSource = (id: string, what: string): boolean => {
    const d = docs.get(id)
    if (!d) { out.push(`${what}：这批里没有来源 ${id}`); return false }
    if (d.parent) { out.push(`${what}：「${d.name}」是工程的依赖，只能跟着工程走`); return false }
    if (blocked.has(id)) { out.push(`${what}：「${d.name}」不能导入（${blocked.get(id)}）`); return false }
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
    const kinds = [l.base, l.uvtt, l.native, l.bases?.length ? l.bases : undefined].filter((x) => x !== undefined).length
    if (kinds > 1) out.push(`层级「${l.name}」只能是一种：图片底图、瓦片 / 视频底图、UVTT、FVTT 场景自带层级`)
    if (l.bases) {
      if (new Set(l.bases).size !== l.bases.length) out.push(`层级「${l.name}」里同一份底图放了两次`)
      for (const b of l.bases) if (topSource(b, `层级「${l.name}」`) && !tileBases.has(b)) out.push(`层级「${l.name}」：「${name(b)}」不是瓦片、视频或地理栅格底图`)
      const why = combineBlocker(l.bases.map((b) => ({ name: name(b), reader: docs.get(b)?.reader ?? '' })))
      if (why) out.push(`层级「${l.name}」：${why}`)
      if (own.scene) { /* 往已有的图上加层：落地时只记底图用途 */ }
    }
    if (l.base !== undefined && topSource(l.base, `层级「${l.name}」`) && !images.has(l.base)) out.push(`层级「${l.name}」：「${name(l.base)}」不是能当底图的图片`)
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
  // 每一层「这次写完之后」的底图：起点 = 现有的（图片底图 + 已挂的瓦片 / 视频），本批的图片、瓦片、视频按顺序往里放，所有入口共用 combineBlocker
  const finalBases = new Map<string, BaseMember[]>()
  for (const l of plan.levels) if (l.base) baseOn.add(`key:${l.key}`)
  for (const put of plan.puts) {
    const what = `「${name(put.source)}」`
    if (!topSource(put.source, what)) continue
    const d = docs.get(put.source)!
    if (put.as === 'notes') { if (!p.journal.includes(d.id)) out.push(`${what}里没有能进笔记库的日志`); continue }
    if (put.as === 'player') {
      if (!a.vtt[d.id]?.scenes.some((x) => x.id === put.scene)) { out.push(`${what}里没有这个玩家版场景`); continue }
      if (!(isKey(put.map) ? pMaps.has(put.map.key) : scenes.has(put.map.id))) out.push(`${what}的玩家版要放的地图不存在`)
      continue
    }
    if (put.as === 'extra') {
      if (!images.has(d.id)) { out.push(`${what}不是能当${put.kind === 'player' ? '玩家版' : '版本'}的图片`); continue }
      const s = scenes.get(put.map.id)
      const lv = s ? levelsOf(s).find((x) => x._id === put.level.id) : undefined
      if (!s || !lv) { out.push(`${what}要放的层级不存在`); continue }
      if (put.kind === 'version') { const why = versionBlocker(lv); if (why) out.push(`${what}：${why}`) }
      else if (!levelHasBase(lv)) out.push(`${what}：这一层还没有底图，不能先放玩家版`)
      continue
    }
    if (put.as === 'base') {
      if (!images.has(d.id) && !tileBases.has(d.id)) { out.push(`${what}不是能当底图的图片、瓦片或视频`); continue }
      const s = scenes.get(put.map.id)
      if (!s || !levelsOf(s).some((x) => x._id === put.level.id)) { out.push(`${what}要当底图的层级不存在`); continue }
      const lv = levelsOf(s).find((x) => x._id === put.level.id)!
      const k = `id:${put.map.id}/${put.level.id}` // 层级编号只在自己的图里唯一（空白图的默认层编号都一样）
      const now = finalBases.get(k) ?? [...(backgroundOf(lv) ? [{ name: '这一层的图片底图', reader: 'image' }] : []), ...(existing?.(put.map.id, put.level.id) ?? [])]
      const me: BaseMember = { name: name(d.id), reader: tileBases.has(d.id) ? d.reader : 'image' }
      if (tileBases.has(d.id)) {
        // 瓦片 / 视频：只是多记一条这一层的底图用途，不换掉原来的图片底图——但画布一层只画一种，图片底图 / 视频 / 在线瓦片 / 栅格和别的叠在一起会被悄悄忽略，写入前就拒绝
        const why = combineBlocker([...now, me])
        if (why) out.push(`${what}：${why}`)
        finalBases.set(k, [...now, me])
      } else {
        // 图片：换掉这一层原来的图片底图（正常换图），但这一层已经有的瓦片 / 视频 / 本批先放的瓦片不会被换掉，要一起判断
        if (baseOn.has(k)) out.push(`${what}：这一层已经安排了别的底图（同一层不能换两次）`)
        baseOn.add(k)
        const kept = now.filter((m) => m.reader !== 'image')
        const why = combineBlocker([...kept, me])
        if (why) out.push(`${what}：${why}`)
        finalBases.set(k, [...kept, me])
      }
      continue
    }
    // 底图又有数据项的来源（GeoPackage：栅格 + 矢量表）：底图用途之外，数据项可以另挂数据用途
    const dataToo = (a.loaded[d.id]?.items ?? []).some((i) => i.family === 'data')
    if (d.reader === 'fvtt' || d.reader === 'uvtt' || images.has(d.id) || (tileBases.has(d.id) && !dataToo)) { out.push(`${what}按格式要建成地图 / 层级，不能当数据挂`); continue }
    const m = isKey(put.map) ? pMaps.get(put.map.key) : scenes.get(put.map.id)
    if (!m) { out.push(`${what}要挂的地图不存在`); continue }
    if (!put.level) continue
    if (isKey(put.level)) { const l = pLevels.get(put.level.key); if (!l || refStr(l.map) !== refStr(put.map)) out.push(`${what}要挂的层级不属于那张图`) }
    else if (isKey(put.map) || !levelsOf(scenes.get(put.map.id)!).some((x) => x._id === (put.level as { id: string }).id)) out.push(`${what}要挂的层级不属于那张图`)
  }
  for (const x of plan.notes ?? []) if (topSource(x.source, `「${name(x.source)}」`) && !(isKey(x.map) ? pMaps.has(x.map.key) : scenes.has(x.map.id))) out.push(`「${name(x.source)}」写成的笔记要挂的地图不存在`)
  // 待建的地图 / 层级不能是空的（导入不留空图、空层）
  for (const m of plan.maps) {
    const mine = plan.levels.filter((l) => isKey(l.map) && l.map.key === m.key)
    const data = plan.puts.some((x) => x.as === 'data' && isKey(x.map) && x.map.key === m.key)
    if (!m.fvtt && !mine.length && !data) out.push(`地图「${m.name}」是空的（没有底图、层级和数据）`)
  }
  // 随附资源：交给谁、交什么都要合格；资源只能是普通媒体 / 认得但现在画不出的原件，不能是数据、场景
  const resourceOk = new Set([...p.levels.map((x) => x.source), ...p.bases.map((x) => x.source), ...p.limited])
  for (const at of plan.attach ?? []) {
    const host = docs.get(at.to)
    if (!host) { out.push(`随附资源：这批里没有要交给的来源 ${at.to}`); continue }
    if (!topSource(at.to, `随附资源要交给「${host.name}」`)) continue
    if (images.has(at.to) || tileBases.has(at.to) || p.scenes.includes(at.to)) out.push(`随附资源：「${host.name}」是底图 / 场景，没有「随附资源」这回事`)
    if (!plan.puts.some((x) => x.source === at.to && x.as === 'data')) out.push(`随附资源：「${host.name}」自己没有放到任何地图上，资源没地方放`)
    for (const r of at.resources) {
      if (r === at.to) { out.push(`随附资源：「${host.name}」不能随附给自己`); continue }
      if (!topSource(r, `随附给「${host.name}」`)) continue
      if (!resourceOk.has(r)) out.push(`随附给「${host.name}」：「${name(r)}」不是能随附的资源`)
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
  /** 按内容分的类别（placementOf）：底图图片 / 瓦片与视频底图 / 数据 / 场景 / 日志 / 暂不能画（保留原件）/ 跳过 / 读不了。 */
  category: 'levels' | 'bases' | 'data' | 'scenes' | 'journal' | 'limited' | 'skipped' | 'failed'
  /** 归属不明、默认不导入（可选区）。 */
  candidate: boolean
  /** 跳过 / 读不了的原因。 */
  reason?: string
  /** 用户随附给它的资源（来源编号）；和它被随附给了谁。 */
  attached: string[]
  attachedTo: string[]
  /** 跟着它走的依赖文件（工程引用的、配准旁件、场景引用的底图…）。 */
  deps: string[]
  placed: Placed[]
}
export interface PlanLevelView { ref: Ref; name: string; pending: boolean; base: string | null; /** 瓦片 / 视频底图（≥2 份 = 合成一层，下标 0 在最上面）。 */ bases: string[]; uvtt: string | null; native: string | null; data: string[] }
export interface PlanMapView { id: string; parent: string | null; name: string; ref: Ref; pending: boolean; fvtt: PlanMap['fvtt'] | null; levels: PlanLevelView[]; data: string[] }
export interface PlanAtlasView { ref: Ref; name: string; pending: boolean; tree: TreeNode<PlanMapView>[] }
export interface PlanView { files: PlanFile[]; atlases: PlanAtlasView[]; unplaced: string[]; problems: string[] }

export function planView(a: ImportAnalysis, plan: ImportPlan, view: MapView): PlanView {
  const p = placementOf(a)
  const blockedBy = new Map([...p.skipped, ...p.failed].map((x) => [x.source, x.reason]))
  const cat = (id: string): PlanFile['category'] => (p.skipped.some((x) => x.source === id) ? 'skipped' : p.failed.some((x) => x.source === id) ? 'failed' : p.levels.some((x) => x.source === id) ? 'levels' : p.bases.some((x) => x.source === id) ? 'bases' : p.scenes.includes(id) ? 'scenes' : p.journal.includes(id) ? 'journal' : p.data.includes(id) ? 'data' : 'limited')
  const maybe = new Set(p.candidates)
  const placedOf = new Map<string, Placed[]>()
  const add = (id: string, x: Placed): void => { placedOf.set(id, [...(placedOf.get(id) ?? []), x]) }
  for (const m of plan.maps) if (m.fvtt) add(m.fvtt.source, { as: 'map', map: { key: m.key } })
  for (const l of plan.levels) for (const id of [l.base ?? l.uvtt, ...(l.bases ?? [])]) if (id) add(id, { as: 'level', map: l.map, level: { key: l.key } })
  for (const at of plan.attach ?? []) for (const r of at.resources) add(r, { as: 'resource', to: at.to })
  for (const put of plan.puts) add(put.source, put.as === 'notes' ? { as: 'notes' } : put.as === 'extra' ? { as: 'base', map: put.map, level: put.level } : put.as === 'player' ? { as: 'map', map: put.map } : put.as === 'base' ? { as: 'base', map: put.map, level: put.level } : { as: 'data', map: put.map, level: put.level })
  const top = a.docs.filter((d) => !d.parent)
  const files: PlanFile[] = top.map((d) => ({
    source: d.id, name: d.name, entry: d.entry, reader: d.reader, ...(a.facts?.[d.id] ? { fact: a.facts[d.id]! } : {}), category: cat(d.id), candidate: maybe.has(d.id), ...(blockedBy.has(d.id) ? { reason: blockedBy.get(d.id)! } : {}),
    attached: (plan.attach ?? []).filter((x) => x.to === d.id).flatMap((x) => x.resources), attachedTo: (plan.attach ?? []).filter((x) => x.resources.includes(d.id)).map((x) => x.to),
    deps: [...d.deps, ...a.docs.filter((x) => x.parent === d.id).map((x) => x.entry)], placed: placedOf.get(d.id) ?? [],
  }))
  // 右边：已有的图 + 待建的图，按同一份树逻辑（tree.ts treeOf）排
  const dataOn = (map: Ref, level: Ref | null): string[] => plan.puts.filter((x) => x.as === 'data' && refStr(x.map) === refStr(map) && (level ? !!x.level && refStr(x.level) === refStr(level) : !x.level)).map((x) => x.source)
  const levelView = (map: Ref) => (l: PlanLevel): PlanLevelView => ({ ref: { key: l.key }, name: l.name, pending: !l.native, base: l.base ?? null, bases: l.bases ?? [], uvtt: l.uvtt ?? null, native: l.native ?? null, data: dataOn(map, { key: l.key }) })
  const existing = (s: SceneData): PlanMapView => {
    const ref = { id: s._id }
    const own = levelsOf(s).map((l): PlanLevelView => ({ ref: { id: l._id }, name: l.name ?? '', pending: false, base: plan.puts.find((x) => (x.as === 'base' || x.as === 'extra') && x.map.id === s._id && x.level.id === l._id && !p.bases.some((b) => b.source === x.source))?.source ?? null, bases: plan.puts.flatMap((x) => (x.as === 'base' && x.map.id === s._id && x.level.id === l._id && p.bases.some((b) => b.source === x.source) ? [x.source] : [])), uvtt: null, native: null, data: dataOn(ref, { id: l._id }) }))
    return { id: refStr(ref), parent: parentOf(s) ? `id:${parentOf(s)}` : null, name: s.name, ref, pending: false, fvtt: null, levels: [...own, ...plan.levels.filter((l) => !isKey(l.map) && l.map.id === s._id).map(levelView(ref))], data: dataOn(ref, null) }
  }
  const pending = (m: PlanMap): PlanMapView => {
    const ref = { key: m.key }
    return { id: refStr(ref), parent: m.parent ? refStr(m.parent) : null, name: m.name, ref, pending: true, fvtt: m.fvtt ?? null, levels: plan.levels.filter((l) => isKey(l.map) && l.map.key === m.key).map(levelView(ref)), data: dataOn(ref, null) }
  }
  const atlases: PlanAtlasView[] = [
    ...atlasesOf(view).map((at) => ({ ref: { id: at._id } as Ref, name: at.name, pending: false })),
    ...plan.atlases.map((at) => ({ ref: { key: at.key } as Ref, name: at.name, pending: true })),
  ].map((at) => {
    const mine = [
      ...view.scenes.filter((s) => atlasOfScene(view, s) === (isKey(at.ref) ? '\0' : at.ref.id)).map(existing),
      ...plan.maps.filter((m) => refStr(m.atlas) === refStr(at.ref)).map(pending),
    ]
    return { ...at, tree: treeOf(mine) }
  })
  return { files, atlases, unplaced: top.filter((d) => !placedOf.has(d.id) && !blockedBy.has(d.id)).map((d) => d.id), problems: validatePlan(a, plan, view) }
}
