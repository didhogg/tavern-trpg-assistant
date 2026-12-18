// 库里的地图（P8-2 第二步，驾驶员 12-15 批准补库的地图后端）：已安装的书 / 冒险里作者明确标成地图的图片（imageType map / mapPlayer）。
//   目录用作者自己的提取 MapsUtil.getImageData（小窗 corpusMaps；作者网站「Maps」页同一份），不另写遍历、不改作者数据、不复制正文；
//   正文用安装时已解析存下的那份（service.corpus），不重新下载、不在启动时扫描：用户问到哪一本才算哪一本，结果按库版本记在派生表（可丢、可重算）。
//   列目录不取图：图片只给候选地址（imageUrls，按数据源登记的图片根解析 5etools 的相对 href；外部链接原样），用的时候才取（地图侧缓存）。
//   状态分开报：资料没装 / 这本没装 / 没解析 / 没有地图 / 读取失败 / 有地图，不拿「已下载」推断其他能力。
import { imageUrls, type ImageHref } from './images'
import { getSource } from './sources'
import { parsedKey } from './install'
import { chaptersOf, headOf } from './corpus-shape'
import { authorMapKey } from './map-identity'
import type { LibraryService } from './service'
import type { LibraryView } from './revision'

export type CorpusProp = 'adventure' | 'book'

/** 一张库里的地图在插件里的身份：哪套资料、书还是冒险、哪一本、作者编号（没有作者编号 = 图片相对路径，作者数据里稳定的那个引用）。 */
export interface LibraryMapRef { set: string; prop: CorpusProp; corpus: string; map: string }
export const mapRefKey = (r: LibraryMapRef): string => [r.set, r.prop, r.corpus, r.map].join('|')
export function parseMapRefKey(k: string): LibraryMapRef | null {
  const [set, prop, corpus, ...rest] = k.split('|')
  return set && (prop === 'adventure' || prop === 'book') && corpus && rest.length ? { set, prop, corpus, map: rest.join('|') } : null
}

export interface LibraryMap {
  ref: LibraryMapRef
  key: string
  /** 作者编号（id）；作者没给 = null（身份用图片路径，不拿数组顺序冒充编号）。 */
  id: string | null
  imageType: 'map' | 'mapPlayer'
  title: string | null
  /** 出现在哪些章节（同一张图可能多处引用：每处一条，章节序号 = 书目 contents 里的序号）。 */
  chapters: Array<{ ix: number; name: string }>
  /** 作者原样的图片引用和按图片根解析出的候选地址（第一个不通试下一个）。 */
  href: ImageHref
  urls: string[]
  thumbnail: string[]
  width: number | null
  height: number | null
  /** 作者原样：网格、区块（区块编号 area + 多边形，图片像素坐标）、玩家版指向的主图（mapParent）、署名。 */
  grid: unknown
  regions: Array<{ area: string; points: number[][]; name?: string }>
  parent: unknown
  /** 玩家版指向的主图的身份（authorMapKey(mapParent)；不是玩家版 / 作者没写 = null）。 */
  parentKey: string | null
  credit: string | null
  /** 有区块的图作者带了回正文的页面和编号（page / hash）。 */
  page: string | null
  hash: string | null
  /** 作者给的整条原样（不删字段）。 */
  raw: Record<string, unknown>
}

export type CorpusMapsState =
  | { state: 'ok'; head: { id: string; name: string; source: string; parentSource: string | null }; maps: LibraryMap[] }
  | { state: 'no-maps'; head: { id: string; name: string; source: string; parentSource: string | null }; maps: [] }
  | { state: 'set-missing' | 'not-installed' | 'not-parsed' | 'failed'; message: string; maps: [] }

/** 作者提取结果 → 目录（同一身份合并成一条、章节各记一处；同名不同图不合并）。 */
export function mapsFromChapters(setId: string, prop: CorpusProp, corpus: string, chapters: Array<{ ix: number; name: string; images: Array<Record<string, unknown>> }>): LibraryMap[] {
  const out = new Map<string, LibraryMap>()
  for (const ch of chapters) {
    for (const img of ch.images) {
      const id = typeof img.id === 'string' && img.id ? img.id : null
      const map = authorMapKey(img)
      if (!map) continue // 既没编号也没图片引用：作者数据里认不出是哪张图，不进目录（不拿数组序号顶）
      const key = mapRefKey({ set: setId, prop, corpus, map })
      const hit = out.get(key)
      if (hit) { if (!hit.chapters.some((c) => c.ix === ch.ix)) hit.chapters.push({ ix: ch.ix, name: ch.name }); continue }
      out.set(key, {
        ref: { set: setId, prop, corpus, map }, key, id,
        imageType: img.imageType === 'mapPlayer' ? 'mapPlayer' : 'map',
        title: typeof img.title === 'string' ? img.title : null,
        chapters: [{ ix: ch.ix, name: ch.name }],
        href: img.href as ImageHref, urls: imageUrls(setId, img.href as ImageHref), thumbnail: imageUrls(setId, img.hrefThumbnail as ImageHref),
        width: typeof img.width === 'number' ? img.width : null, height: typeof img.height === 'number' ? img.height : null,
        grid: img.grid ?? null,
        regions: Array.isArray(img.mapRegions) ? img.mapRegions as LibraryMap['regions'] : [],
        parent: img.mapParent ?? null,
        parentKey: authorMapKey(img.mapParent as { id?: unknown; href?: unknown } | undefined),
        credit: typeof img.credit === 'string' ? img.credit : null,
        page: typeof img.page === 'string' ? img.page : null, hash: typeof img.hash === 'string' ? img.hash : null,
        raw: img,
      })
    }
  }
  return [...out.values()]
}

async function corpusLoader(lib: LibraryService, codeSet: string, view: LibraryView, prop: CorpusProp) {
  const frame = await lib.frameOf(codeSet, view)
  const loader = (await frame.call('loaders')).find((l) => l.kind === 'corpus' && l.props.includes(`${prop}Data`))
  return { frame, loader: loader?.index ? loader : null }
}

/**
 * 这本装了没有：安装记录写明了清单 = 看清单；书的清单是 null = 全装（安装时书默认全部解析）；
 * 冒险的清单是 null = 照库页的规矩看这一本的正文解析下来没有（scoped-catalog adventuresOf 同一判断）。
 */
async function installedState(view: LibraryView, setId: string, prop: CorpusProp, corpus: string): Promise<'yes' | 'no'> {
  const list = prop === 'book' ? await view.installedBooks(setId) : await view.installedAdventures(setId)
  if (list) return list.some((x) => x.toLowerCase() === corpus.toLowerCase()) ? 'yes' : 'no'
  if (prop === 'book') return 'yes'
  return (await view.derivedGet(parsedKey(setId, prop, corpus))) ? 'yes' : 'no'
}

/** 一本书 / 冒险里的地图。按库版本记一份（派生表，可丢可重算）。 */
export async function corpusMaps(lib: LibraryService, setId: string, prop: CorpusProp, corpus: string, viewArg?: LibraryView): Promise<CorpusMapsState> {
  let set
  try { set = getSource(setId) } catch { return { state: 'set-missing', message: `没有登记的资料「${setId}」`, maps: [] } }
  const view = viewArg ?? await lib.currentView()
  if (await installedState(view, setId, prop, corpus) === 'no') return { state: 'not-installed', message: `${setId} 没有安装这本${prop === 'book' ? '书' : '冒险'}：${corpus}`, maps: [] }
  const cacheKey = `maps:${setId}:${prop}:${corpus.toLowerCase()}`
  const cacheable = view.published && !view.legacy
  if (cacheable) {
    const hit = await view.derivedGet(cacheKey)
    if (hit?.fingerprint === view.id && hit.value && typeof hit.value === 'object') return hit.value as CorpusMapsState
  }
  const rec = await view.derivedGet(parsedKey(setId, prop, corpus))
  if (!rec) return { state: 'not-parsed', message: `${setId} 里「${corpus}」的正文没有解析（重新安装这本可补上）`, maps: [] }
  let result: CorpusMapsState
  try {
    const { frame, loader } = await corpusLoader(lib, set.codeSet, view, prop)
    if (!loader) return { state: 'failed', message: `作者程序里没有${prop === 'book' ? '书' : '冒险'}的书目加载器`, maps: [] }
    const got = await frame.call('corpusMaps', loader.index!, prop, corpus, rec.value)
    const head = { id: String(got.head.id), name: String(got.head.name ?? got.head.id), source: String(got.head.source), parentSource: got.head.parentSource ? String(got.head.parentSource) : null }
    const maps = mapsFromChapters(setId, prop, String(got.head.id), got.chapters)
    result = maps.length ? { state: 'ok', head, maps } : { state: 'no-maps', head, maps: [] }
  } catch (error) {
    return { state: 'failed', message: error instanceof Error ? error.message : String(error), maps: [] }
  }
  if (cacheable) await view.derivedPut(cacheKey, view.id, result).catch((e: unknown) => console.warn('[trpg-library] 记下地图目录没成功（下次再算）', e))
  return result
}

/** 一套资料里已安装的书和冒险各有几张图（只看已安装的；每本照 corpusMaps 各报各的状态）。 */
export async function setMaps(lib: LibraryService, setId: string, viewArg?: LibraryView): Promise<Array<{ prop: CorpusProp; corpus: string; result: CorpusMapsState }>> {
  const view = viewArg ?? await lib.currentView()
  const out: Array<{ prop: CorpusProp; corpus: string; result: CorpusMapsState }> = []
  for (const prop of ['adventure', 'book'] as const) {
    let ids = prop === 'book' ? await view.installedBooks(setId) : await view.installedAdventures(setId)
    // 安装记录没写清单（null）：按作者书目列出这一版的全部，书 = 全装；冒险 = 只列正文解析下来的（同库页的判断）
    if (ids === null && getSource(setId).kind === 'brew') {
      // 自制：书 / 冒险的目录是已装自制合并出来的那份（不在官方书目里）
      ids = ((await lib.brewCorpora(setId, view))[prop] ?? []).map((x) => x.id)
    } else if (ids === null) {
      try {
        const { frame, loader } = await corpusLoader(lib, getSource(setId).codeSet, view, prop)
        const all = loader ? (await frame.call('corpusList', loader.index!, prop, loader.page!)).map((x) => x.id) : []
        ids = []
        for (const id of all) if (await installedState(view, setId, prop, id) === 'yes') ids.push(id)
      } catch (error) { out.push({ prop, corpus: '*', result: { state: 'failed', message: `列不出这套资料的${prop === 'book' ? '书' : '冒险'}：${error instanceof Error ? error.message : String(error)}`, maps: [] } }); continue }
    }
    for (const corpus of ids) out.push({ prop, corpus, result: await corpusMaps(lib, setId, prop, corpus, view) })
  }
  return out
}

/** 某一章里的地图（阅读器定位当前章用）。 */
export async function chapterMaps(lib: LibraryService, setId: string, prop: CorpusProp, corpus: string, chapter: number, viewArg?: LibraryView): Promise<LibraryMap[]> {
  const r = await corpusMaps(lib, setId, prop, corpus, viewArg)
  return r.maps.filter((m) => m.chapters.some((c) => c.ix === chapter))
}

/**
 * 地图里图钉 / 区块指回正文：作者区块编号 → 章节序号和小标题（作者 getEntryIdLookup，小窗 corpusAreas）。
 * 这本没装 / 没解析 = 整本缺；编号在这一版正文里找不到 = 这一条缺（版本变了）。
 */
export async function areasInCorpus(lib: LibraryService, setId: string, prop: CorpusProp, corpus: string, areas: string[], viewArg?: LibraryView): Promise<{ state: 'ok'; found: Record<string, { chapter: number; name: string | null; depth: number | null }>; missing: string[] } | { state: 'not-installed' | 'not-parsed' | 'failed'; message: string }> {
  const view = viewArg ?? await lib.currentView()
  if (await installedState(view, setId, prop, corpus) === 'no') return { state: 'not-installed', message: `${setId} 没有安装这本：${corpus}` }
  const rec = await view.derivedGet(parsedKey(setId, prop, corpus))
  if (!rec) return { state: 'not-parsed', message: `${setId} 里「${corpus}」的正文没有解析` }
  try {
    const frame = await lib.frameOf(getSource(setId).codeSet, view)
    const found = await frame.call('corpusAreas', rec.value, areas)
    return { state: 'ok', found, missing: areas.filter((a) => !found[a]) }
  } catch (error) { return { state: 'failed', message: error instanceof Error ? error.message : String(error) } }
}

/**
 * 作者原样的地图数据（P8-3 2B 修）：作者自己的 MapsUtil.getImageData 的返回，和作者网站「Maps」页读的 data/generated/gendata-maps.json 同一个格式：
 *   { 书 / 冒险编号: { id, name, source, prop, parentSource, chapters: [{ name, ix, images: [作者图条目原样（含 mapRegions 区块多边形、grid、玩家版指向…）] }] } }
 * 只留 keys 指的那几张图（图的身份 = authorMapKey）和指向它们的玩家版；字段一个不改，一个不加。导入时当「原件」存进战役，卸载资料后还在。
 * 这本没装 / 没解析 / 没有这几张图 = null（不抛错，调用方照样导别的）。
 */
export async function authorMapsOf(lib: LibraryService, setId: string, prop: CorpusProp, corpus: string, keys: readonly string[], viewArg?: LibraryView): Promise<Record<string, unknown> | null> {
  const view = viewArg ?? await lib.currentView()
  if (await installedState(view, setId, prop, corpus) === 'no') return null
  const rec = await view.derivedGet(parsedKey(setId, prop, corpus))
  if (!rec) return null
  const { frame, loader } = await corpusLoader(lib, getSource(setId).codeSet, view, prop)
  if (!loader) return null
  const got = await frame.call('corpusMaps', loader.index!, prop, corpus, rec.value)
  const want = new Set(keys)
  const mine = (img: Record<string, unknown>): boolean => {
    const k = authorMapKey(img as { id?: unknown; href?: unknown })
    const parent = authorMapKey(img.mapParent as { id?: unknown; href?: unknown } | undefined)
    return (!!k && want.has(k)) || (!!parent && want.has(parent))
  }
  const chapters = (got.chapters as Array<{ name: string; ix: number; images: Array<Record<string, unknown>> }>)
    .map((c) => ({ ...c, images: c.images.filter(mine) })).filter((c) => c.images.length)
  if (!chapters.length) return null
  const h = got.head as { id: string; name: string; source: string; parentSource: string | null }
  return { [h.id]: { id: h.id, name: h.name, source: h.source, prop, ...(h.parentSource ? { parentSource: h.parentSource } : {}), chapters } }
}

/**
 * 把一份作者原样的地图数据拆成每张图一份（仍是作者的格式）：一张主图连同指向它的玩家版一份；没有主图的玩家版各自一份。
 * 每张图的条目一字不改、章节结构照旧；没有区块的图、玩家版也各有自己的一份（原件不能因为「没有可画的东西」就不存）。
 */
export function splitAuthorMaps(obj: Record<string, unknown>): Array<{ key: string; data: Record<string, unknown> }> {
  type Img = Record<string, unknown>
  const groups = new Map<string, { head: Record<string, unknown>; chapters: Array<{ name: unknown; ix: unknown; images: Img[] }> }>()
  const entries = Object.values(obj).filter((e): e is Record<string, unknown> => !!e && typeof e === 'object' && !Array.isArray(e))
  const mains = new Set<string>()
  for (const e of entries) for (const c of (e.chapters as Array<{ images: Img[] }>) ?? []) for (const img of c.images) { const k = authorMapKey(img as { id?: unknown; href?: unknown }); if (k && img.imageType !== 'mapPlayer') mains.add(k) }
  for (const e of entries) {
    const { chapters, ...head } = e
    for (const c of (chapters as Array<{ name: unknown; ix: unknown; images: Img[] }>) ?? []) {
      for (const img of c.images) {
        const own = authorMapKey(img as { id?: unknown; href?: unknown })
        if (!own) continue
        const parent = authorMapKey(img.mapParent as { id?: unknown; href?: unknown } | undefined)
        const owner = img.imageType === 'mapPlayer' && parent && mains.has(parent) ? parent : own
        const gk = `${String(e.id)}|${owner}`
        const g = groups.get(gk) ?? { head, chapters: [] }
        let ch = g.chapters.find((x) => x.ix === c.ix)
        if (!ch) { ch = { name: c.name, ix: c.ix, images: [] }; g.chapters.push(ch) }
        ch.images.push(img)
        groups.set(gk, g)
      }
    }
  }
  return [...groups].map(([gk, g]) => ({ key: gk.slice(gk.indexOf('|') + 1), data: { [String(g.head.id)]: { ...g.head, chapters: g.chapters } } }))
}

/** 导入地图要的作者原样：整条书目和正文章节（安装时解析存下的那份）。 */
export async function corpusForImport(lib: LibraryService, setId: string, prop: CorpusProp, corpus: string, viewArg?: LibraryView): Promise<{ head: Record<string, unknown>; data: unknown[] }> {
  const view = viewArg ?? await lib.currentView()
  const value = await lib.corpus(setId, prop, corpus, view)
  const data = chaptersOf(value)
  if (!data) throw new Error(`「${corpus}」的正文不是作者的章节数组`)
  // 书目：安装时随正文存下的那份（作者 pCacheAndGet 一起给的）；没有再去作者书目里取
  const head = headOf(value)
  if (head) return { head: structuredClone(head), data }
  const { frame, loader } = await corpusLoader(lib, getSource(setId).codeSet, view, prop)
  if (!loader) throw new Error(`作者程序里没有${prop === 'book' ? '书' : '冒险'}的书目加载器`)
  return { head: await frame.call('corpusHead', loader.index!, prop, corpus), data }
}

/** 资料库引用的写法：「adventure:AitFR-AVT」整本的地图，「adventure:HBTD#图编号,图编号」只要这几张。 */
export function parseCorpusRef(ref: string): { prop: CorpusProp; corpus: string; maps: string[] | null } | null {
  const m = /^(adventure|book):([^#]+)(?:#(.+))?$/.exec(ref)
  return m ? { prop: m[1] as CorpusProp, corpus: m[2]!, maps: m[3] ? m[3].split(',').map((x) => decodeURIComponent(x.trim())).filter(Boolean) : null } : null
}
/** 图的身份可能是图片路径（里面可能有逗号、#、%）：每个身份各自转义再拼。 */
export const corpusRef = (prop: CorpusProp, corpus: string, maps?: readonly string[]): string => `${prop}:${corpus}${maps?.length ? `#${maps.map((x) => encodeURIComponent(x)).join(',')}` : ''}`
