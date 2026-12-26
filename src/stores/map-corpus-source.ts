// 地图从库里来（P8-2 第二步，stores 一侧；文件 map-corpus-source.ts）：LocationAccess.library 的实现——资料库引用 { kind: 'library', pack: 资料编号, ref: 'adventure:编号[#图编号,…]' }
//   → 库给作者原样（整条书目 + 已解析的正文，library/maps.ts corpusForImport）→ 结算小窗跑作者 Plutonium 的冒险地图导入（commands-map.ts mapCorpus）
//   → 作者导出的场景（底图只存链接、图钉指回库里的区块编号）整份当一份 FVTT 场景文件，交给和本机文件同一个导入分析（认格式、计划、确认、回退都一样）。
//   作者生成的图钉小圆图片随场景一起交进分析，当 FVTT 场景的依赖存下（不单成一层），图钉图标改指存下的那份。
import { chaptersOf } from '../library/corpus-shape'
import { getSource } from '../library/sources'
import type { FileProvider } from '../library/files'
import { cutBook, NOTES_ONLY, type BookImport } from '../core/map/book-cut'
import type { LocationAccess } from '../core/map/content/locations'
import type { ImportInput, LibraryUnder } from '../core/map/content/import'
import { authorMapKey } from '../library/map-identity'
import { authorMapsOf, corpusForImport, parseCorpusRef, splitAuthorMaps } from '../library/maps'
import { imageUrls, type ImageHref } from '../library/images'
import type { LibraryService } from '../library/service'
import type { KernelSession } from '../rules/kernel/host'

export interface LibraryMapDeps {
  lib: () => LibraryService
  /** 结算小窗（作者 Plutonium 在里面）。 */
  kernel: () => Promise<{ session: KernelSession }>
  files: () => FileProvider
}

function idsIn(data: unknown): Set<string> {
  const out = new Set<string>()
  const walk = (v: unknown): void => { if (Array.isArray(v)) { for (const x of v) walk(x) } else if (v && typeof v === 'object') { const id = (v as { id?: unknown }).id; if (typeof id === 'string') out.add(id); for (const x of Object.values(v)) walk(x) } }
  walk(data)
  return out
}
/** 图片编号只在一艘载具里唯一：和书里、和前面几艘撞号的，换成按图片路径的编号，玩家版指的主图跟着换。 */
export function ownIds(images: readonly unknown[], used: Set<string>): unknown[] {
  type Img = { id?: unknown; href?: { path?: unknown; url?: unknown }; mapParent?: { id?: unknown } }
  const renamed = new Map<string, string>()
  for (const i of images as Img[]) {
    if (typeof i.id !== 'string') continue
    if (used.has(i.id)) renamed.set(i.id, `href:${String(i.href?.path ?? i.href?.url ?? i.id)}`)
    used.add(renamed.get(i.id) ?? i.id)
  }
  const to = (id: unknown): string | undefined => (typeof id === 'string' ? renamed.get(id) : undefined)
  return (images as Img[]).map((i) => ({ ...i, ...(to(i.id) ? { id: to(i.id) } : {}), ...(to(i.mapParent?.id) ? { mapParent: { ...i.mapParent, id: to(i.mapParent?.id) } } : {}) }))
}

/** 这本书的载具平面图：在载具的图文文件里，出处是这本书的就跟着它进来。 */
async function vehiclePlans(d: LibraryMapDeps, pack: string, book: string, data: unknown): Promise<unknown[] | 'lost'> {
  const text = await d.files().get(getSource(pack), 'data/fluff-vehicles.json', { allowNetwork: false }) ?? await d.files().get(getSource(pack), 'data/fluff-vehicles.json', { allowNetwork: true, persist: false }).catch((e: unknown) => { console.warn('[trpg-assistant] 载具平面图这次没取到', e); return null })
  if (!text) return 'lost'
  const used = idsIn(data), out: unknown[] = []
  const walk = (v: unknown, vehicle: string, own: unknown[]): void => {
    if (Array.isArray(v)) { for (const x of v) walk(x, vehicle, own); return }
    if (!v || typeof v !== 'object') return
    const o = v as { type?: unknown; imageType?: unknown; title?: unknown }
    if (o.type === 'image' && (o.imageType === 'map' || o.imageType === 'mapPlayer')) own.push(o.imageType === 'map' ? { ...o, title: `${vehicle} · ${String(o.title ?? '平面图')}` } : o)
    else for (const x of Object.values(o)) walk(x, vehicle, own)
  }
  for (const e of (JSON.parse(text) as { vehicleFluff?: Array<{ name?: string; source?: string }> }).vehicleFluff ?? []) if (e.source === book) { const own: unknown[] = []; walk(e, String(e.name ?? ''), own); out.push(...ownIds(own, used)) }
  return out
}
export const VEHICLES_LOST = '载具平面图这次没取到，联网后再导一次会补'
/** 正文里写着的图（主图、玩家版）各是哪个身份。 */
function mapKeysIn(data: unknown): string[] {
  const out: string[] = []
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) { for (const x of v) walk(x); return }
    if (!v || typeof v !== 'object') return
    const o = v as { type?: unknown; imageType?: unknown; id?: unknown; href?: unknown }
    if (o.type === 'image' && (o.imageType === 'map' || o.imageType === 'mapPlayer')) { const k = authorMapKey(o); if (k) out.push(k) }
    for (const x of Object.values(v)) walk(x)
  }
  walk(data)
  return out
}
export interface BookOutline { /** 跟着这本书进来的载具平面图（书目里不列）。 */ vehicles: string[]; lost: boolean; /** 正文写明的上下级 [下级, 上级]。 */ under: Array<[string, string]> }
/** 整本导之前看一眼：这本书连载具一共有哪些图、谁是谁的下级。 */
export async function libraryBookOutline(d: LibraryMapDeps, pack: string, prop: 'adventure' | 'book', corpus: string): Promise<BookOutline> {
  const { head, data } = await corpusForImport(d.lib(), pack, prop, corpus)
  const got = await vehiclePlans(d, pack, String(head.source ?? head.id), data), own = mapKeysIn(data)
  const vehicles = got === 'lost' ? [] : mapKeysIn(got).filter((k) => !own.includes(k))
  return { vehicles, lost: got === 'lost', under: underOf(data, [...own, ...vehicles]) }
}

/** 中文版这本书的图，在英文版里叫什么（按图片路径对）：装了英文版就读本机的，没装现取一次、不存。
 *  不用配英文名 = null；要配却没取到 = 'lost'（作者按英文图名取墙，这样墙和灯就取不到，要写明、记下）。 */
async function englishNames(d: LibraryMapDeps, pack: string, prop: string, corpus: string, signal?: AbortSignal): Promise<Record<string, string> | 'lost' | null> {
  const pair = getSource(pack).pair
  if (!pair || getSource(pack).lang === getSource(pair).lang || getSource(pair).lang !== 'en') return null
  try {
    const source = getSource(pair), path = `${prop}/${prop}-${corpus.toLowerCase()}.json`
    const text = await d.files().get(source, `data/${path}`, { allowNetwork: false }) ?? await d.files().get(source, `data/${path}`, { allowNetwork: true, persist: false, ...(signal ? { signal } : {}) })
    if (!text) return 'lost'
    const data = chaptersOf(JSON.parse(text))
    const byId = new Map<string, string>(), found: Array<{ path: string; title: string; parent: string }> = []
    const walk = (v: unknown): void => {
      if (Array.isArray(v)) { for (const x of v) walk(x); return }
      if (!v || typeof v !== 'object') return
      const o = v as { type?: unknown; id?: unknown; title?: unknown; href?: { path?: unknown }; imageType?: unknown; mapParent?: { id?: unknown }; mapName?: unknown }
      if (o.type === 'image' && typeof o.href?.path === 'string') {
        const title = String(o.mapName ?? o.title ?? '')
        if (typeof o.id === 'string') byId.set(o.id, title)
        found.push({ path: o.href.path, title, parent: o.imageType === 'mapPlayer' ? String(o.mapParent?.id ?? '') : '' })
      }
      for (const x of Object.values(o)) walk(x)
    }
    walk(data)
    return Object.fromEntries(found.flatMap((f) => { const name = f.parent && byId.get(f.parent) ? `${byId.get(f.parent)} (Player Version)` : f.title; return name ? [[f.path, name]] : [] }))
  } catch (e) { if (signal?.aborted) throw e; console.warn('[trpg-assistant] 没取到英文版这本书，墙和灯可能取不全', e); return 'lost' }
}

/** 最近一次从库里导入时作者那边报的问题（图钉对不上区块、某张图作者导入失败…）：analyzeFrom 的 problems 里也有。 */
export function libraryMapAccess(d: LibraryMapDeps): NonNullable<LocationAccess['library']> {
  return async (pack: string, ref: string, signal?: AbortSignal): Promise<{ inputs: ImportInput[]; problems: string[]; under: LibraryUnder[]; book: BookImport }> => {
    const r = parseCorpusRef(ref)
    if (!r) throw new Error(`资料库引用「${ref}」看不懂（写法：adventure:编号 或 book:编号，可加 #图编号）`)
    const { head, data } = await corpusForImport(d.lib(), pack, r.prop, r.corpus)
    signal?.throwIfAborted()
    const file = `${String(head.id)}.book.json`, cut = cutBook({ set: pack, prop: r.prop, corpus: String(head.id), name: String(head.name ?? head.id), data, contents: head.contents })
    const bookInput = (noWalls?: string[]): ImportInput => ({ path: file, file: new Blob([JSON.stringify({ 'trpg-book': { set: pack, prop: r.prop, corpus: String(head.id), ...(noWalls?.length ? { noWalls } : {}) } })], { type: 'application/json' }) })
    const book = { cut, set: pack, prop: r.prop, corpus: String(head.id), file }
    if (r.maps?.length === 1 && r.maps[0] === NOTES_ONLY) return { inputs: [bookInput()], problems: [], under: [], book: { ...book, full: true } }
    const { session } = await d.kernel()
    // 整本一起取载具图；点名要的图正文里没有，那就是载具图
    const own = r.maps ? mapKeysIn(data) : []
    const plans = !r.maps || r.maps.some((m) => !own.includes(m)) ? await vehiclePlans(d, pack, String(head.source ?? head.id), data) : []
    const vehicles = plans === 'lost' ? [] : plans
    const toMap = vehicles.length ? [...data, { type: 'section', name: '载具平面图', entries: vehicles }] : data
    const names = await englishNames(d, pack, r.prop, String(head.id), signal)
    signal?.throwIfAborted()
    const got = await session.call('mapCorpus', { prop: r.prop, head, data: toMap, ...(r.maps ? { maps: r.maps } : {}), ...(names && names !== 'lost' ? { englishNames: names } : {}) })
    // 哪一步没取到、墙少了，都照同一条路：写明、记下，再导时补
    if (names === 'lost') got.noWalls = got.scenes.filter((x) => !(x.scene.walls as unknown[] | undefined)?.length).map((x) => ({ key: x.map.key ?? '', name: String(x.scene.name ?? '') }))
    signal?.throwIfAborted()
    if (!got.scenes.length) {
      // 整本导：一张图都没进来（图连不上之类），正文照常进
      if (!r.maps) return { inputs: [bookInput()], problems: got.problems, under: [], book: { ...book, full: true } }
      throw new Error(`《${String(head.name ?? head.id)}》要的图一张都没能导入${got.problems.length ? `（${got.problems.slice(0, 3).join('；')}）` : ''}`)
    }
    const missing = [...(got.missing?.length ? [`有 ${got.missing.length} 张图这一版资料里没给出，这次没导`] : []), ...(plans === 'lost' ? [VEHICLES_LOST] : [])]
    // 一份 FVTT 场景数组：每个场景带上作者地图的身份（作者编号、主图 / 玩家版、玩家版指向的主图），放进场景 flags，导入后能回到库里这张图
    // 底图地址：作者 Plutonium 按它自己的图片站拼；插件里 5etools 的相对图片路径统一按库登记的图片根解析（和库的地图目录同一规则），候选地址一起记下
    const scenes = got.scenes.map(({ map, scene }) => {
      const urls = imageUrls(pack, map.href as ImageHref)
      const rel = map.href && typeof map.href === 'object' && (map.href as { type?: string }).type === 'internal' ? String((map.href as { path?: string }).path ?? '') : ''
      const swap = (src: unknown): unknown => (typeof src === 'string' && rel && urls[0] && decodeURI(src).endsWith(rel) ? urls[0] : src)
      const levels = Array.isArray(scene.levels) ? (scene.levels as Array<Record<string, unknown>>).map((l) => (l.background && typeof l.background === 'object' ? { ...l, background: { ...(l.background as Record<string, unknown>), src: swap((l.background as { src?: unknown }).src) } } : l)) : scene.levels
      const flags = (scene.flags as Record<string, Record<string, unknown>> | undefined) ?? {}
      return { ...scene, levels, ...(scene.background && typeof scene.background === 'object' ? { background: { ...(scene.background as Record<string, unknown>), src: swap((scene.background as { src?: unknown }).src) } } : {}),
        flags: { ...flags, 'trpg-assistant': { ...(flags['trpg-assistant'] ?? {}), libraryMap: { set: pack, prop: r.prop, corpus: String(head.id), map: map.key, id: map.id, imageType: map.imageType, parent: map.parent, parentMap: map.parentKey, href: map.href, urls } } } }
    })
    // 作者生成的图钉小圆图片（图钉图标）：和场景一起交进同一份分析——FVTT 场景引用的文件按依赖认领（不单成一层），落地时图钉改指存下的那份
    const pucks = got.files.map((f) => ({ path: f.path, file: new Blob([f.bytes], { type: f.type || 'image/webp' }) }))
    // 作者原样的地图数据（区块多边形、网格、玩家版指向…，作者 MapsUtil 的返回、gendata-maps.json 同一格式）：每张图一份，当原件存进战役——
    // 作者导入只把区块变成图钉，多边形不留；原件留着，卸载资料后地图里还在，由登记的读取器读出来画（sources/registry.ts 的「5etools 地图数据」）
    // 一次导入同一本资料，作者地图数据只取一次，再按图拆开（一张主图连玩家版一份；没有区块的图、玩家版也各有一份）
    const originals: ImportInput[] = []
    originals.push(bookInput(got.noWalls?.map((x) => x.key)))
    const keys = got.scenes.map((x) => x.map.key).filter((k): k is string => !!k)
    const whole = keys.length ? await authorMapsOf(d.lib(), pack, r.prop, String(head.id), keys) : null
    for (const [i, part] of (whole ? splitAuthorMaps(whole) : []).entries()) originals.push({ path: `${String(head.id)}.maps.${i + 1}.json`, file: new Blob([JSON.stringify(part.data)], { type: 'application/json' }) })
    return { inputs: [{ path: `${String(head.id)}.scenes.json`, file: new Blob([JSON.stringify(scenes)], { type: 'application/json' }) }, ...pucks, ...originals], problems: [...got.problems, ...missing, ...(got.noWalls?.length ? [`这次联网没取全墙和灯：${got.noWalls.slice(0, 3).map((x) => x.name).join('、')}${got.noWalls.length > 3 ? ' 等' : ''}现在没有墙，联网后再导一次会补取`] : [])], book: { ...book, full: !r.maps }, under: underOf(data, keys).map(([map, parent]) => ({ map: { set: pack, prop: r.prop, corpus: String(head.id), map }, parent: { set: pack, prop: r.prop, corpus: String(head.id), map: parent } })) }
  }
}

/**
 * 书的正文结构里写明的上下级：一张图所在的小节（往外找，取最近的一层）正好是另一张图某个区块指的小节 → 它是那张图的下级。
 *   同一层指向几张图 = 几条都交出去，建树按互相矛盾处理。
 */
export function underOf(chapters: readonly unknown[], want: readonly string[]): Array<[string, string]> {
  type Img = { key: string; path: string[]; areas: string[] }
  const images: Img[] = []
  const walk = (v: unknown, path: string[]): void => {
    if (Array.isArray(v)) { for (const x of v) walk(x, path); return }
    if (!v || typeof v !== 'object') return
    const o = v as { type?: unknown; id?: unknown; href?: unknown; imageType?: unknown; mapRegions?: unknown }
    if (o.type === 'image' && o.imageType === 'map') {
      const key = authorMapKey(o)
      if (key) images.push({ key, path, areas: (Array.isArray(o.mapRegions) ? o.mapRegions : []).flatMap((r) => (typeof (r as { area?: unknown }).area === 'string' ? [(r as { area: string }).area] : [])) })
      return
    }
    const next = typeof o.id === 'string' ? [...path, o.id] : path
    for (const x of Object.values(o)) walk(x, next)
  }
  walk(chapters, [])
  const owners = new Map<string, Set<string>>()
  for (const i of images) for (const a of i.areas) owners.set(a, (owners.get(a) ?? new Set()).add(i.key))
  const wanted = new Set(want)
  return images.filter((i) => wanted.has(i.key)).flatMap((i) => {
    for (const section of [...i.path].reverse()) {
      const up = [...(owners.get(section) ?? [])].filter((k) => k !== i.key)
      if (up.length) return up.filter((k) => wanted.has(k)).map((k): [string, string] => [i.key, k])
    }
    return []
  })
}
