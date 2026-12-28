// 地图从库里来（P8-2 第二步，stores 一侧；文件 map-corpus-source.ts）：LocationAccess.library 的实现——资料库引用 { kind: 'library', pack: 资料编号, ref: 'adventure:编号[#图编号,…]' }
//   → 库给作者原样（整条书目 + 已解析的正文，library/maps.ts corpusForImport）→ 结算小窗跑作者 Plutonium 的冒险地图导入（commands-map.ts mapCorpus）
//   → 作者导出的场景（底图只存链接、图钉指回库里的区块编号）整份当一份 FVTT 场景文件，交给和本机文件同一个导入分析（认格式、计划、确认、回退都一样）。
//   作者生成的图钉小圆图片随场景一起交进分析，当 FVTT 场景的依赖存下（不单成一层），图钉图标改指存下的那份。
import { chaptersOf } from '../library/corpus-shape'
import { getSource } from '../library/sources'
import type { FileProvider } from '../library/files'
import { cutBook, NOTES_ONLY, type BookImport } from '../core/map/book-cut'
import { bookNames, outlineOf } from '../core/map/book-plan'
import { playerWalls, wallPlayers } from '../core/map/player-walls'
import type { LocationAccess } from '../core/map/content/locations'
import type { ImportInput } from '../core/map/content/import'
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

/** 载具平面图取到哪一步：ok 有 / none 这本书没有 / lost 这次没下载到（再导会补）/ broken 数据读不懂（再导也补不上）。 */
export type VehicleState = 'ok' | 'none' | 'lost' | 'broken'
export const vehicleNote = (s: VehicleState): string | null => (s === 'lost' ? '载具平面图这次没取到，联网后再导一次（已经导过的选覆盖）' : s === 'broken' ? '载具平面图的数据读不懂，这次没带上' : null)
type VehicleFluff = { name?: string; source?: string }
/** 这套资料里的载具图文：官方的在一个单独的数据文件里（有文件清单的才去取）；自制包的跟着包一起装好了，从装好的条目里拿，不联网。 */
async function vehicleFluff(d: LibraryMapDeps, pack: string, book: string): Promise<VehicleFluff[] | 'lost' | 'broken'> {
  const source = getSource(pack), path = 'data/fluff-vehicles.json'
  if (!source.fileList) return (await d.lib().query(pack, 'vehicleFluff', { source: book })).map((r) => r.item as VehicleFluff)
  let text: string | null
  try { text = await d.files().get(source, path, { allowNetwork: false }) ?? await d.files().get(source, path, { allowNetwork: true, persist: false }) } catch (e) { console.warn('[trpg-assistant] 载具平面图这次没取到', e); return 'lost' }
  if (text === null) return [] // 清单里没有这个文件 = 这套资料没有载具图文
  try { return ((JSON.parse(text) as { vehicleFluff?: VehicleFluff[] }).vehicleFluff ?? []).filter((e) => e.source === book) } catch (e) { console.warn('[trpg-assistant] 载具图文读不懂', e); return 'broken' }
}
/** 这本书的载具平面图：出处是这本书的就跟着它进来。 */
export async function libraryVehicles(d: LibraryMapDeps, pack: string, head: Record<string, unknown>, data: unknown): Promise<{ images: unknown[]; state: VehicleState }> {
  const rows = await vehicleFluff(d, pack, String(head.source ?? head.id))
  if (typeof rows === 'string') return { images: [], state: rows }
  const used = idsIn(data), out: unknown[] = []
  const walk = (v: unknown, vehicle: string, own: unknown[]): void => {
    if (Array.isArray(v)) { for (const x of v) walk(x, vehicle, own); return }
    if (!v || typeof v !== 'object') return
    const o = v as { type?: unknown; imageType?: unknown; title?: unknown }
    if (o.type === 'image' && (o.imageType === 'map' || o.imageType === 'mapPlayer')) own.push(o.imageType === 'map' ? { ...o, title: `${vehicle} · ${String(o.title ?? '平面图')}` } : o)
    else for (const x of Object.values(o)) walk(x, vehicle, own)
  }
  for (const e of rows) { const own: unknown[] = []; walk(e, String(e.name ?? ''), own); out.push(...ownIds(own, used)) }
  return { images: out, state: out.length ? 'ok' : 'none' }
}

/** 中文版这本书的图，在英文版里叫什么（按图片路径对）：装了英文版就读本机的，没装现取一次、不存。
 *  不用配英文名 = null；要配却没取到 = 'lost'（作者按英文图名取墙，这样墙和灯就取不到，要写明、记下）。 */
async function englishNames(d: LibraryMapDeps, pack: string, prop: string, corpus: string, signal?: AbortSignal): Promise<Record<string, string> | 'lost' | null> {
  const pair = getSource(pack).pair
  if (!pair || getSource(pack).lang === getSource(pair).lang || getSource(pair).lang !== 'en') return null
  if (!getSource(pair).fileList) return null // 自制包没有按书分的英文数据文件：不用配，图名照包里写的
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
  return async (pack: string, ref: string, signal?: AbortSignal): Promise<{ inputs: ImportInput[]; problems: string[]; book: BookImport }> => {
    const r = parseCorpusRef(ref)
    if (!r) throw new Error(`资料库引用「${ref}」看不懂（写法：adventure:编号 或 book:编号，可加 #图编号）`)
    const { head, data } = await corpusForImport(d.lib(), pack, r.prop, r.corpus)
    signal?.throwIfAborted()
    const file = `${String(head.id)}.book.json`, cut = cutBook({ set: pack, prop: r.prop, corpus: String(head.id), name: String(head.name ?? head.id), data, contents: head.contents })
    const bookInput = (noWalls?: string[]): ImportInput => ({ path: file, file: new Blob([JSON.stringify({ 'trpg-book': { set: pack, prop: r.prop, corpus: String(head.id), ...(noWalls?.length ? { noWalls } : {}) } })], { type: 'application/json' }) })
    const book = { cut, set: pack, prop: r.prop, corpus: String(head.id), file }
    if (r.maps?.length === 1 && r.maps[0] === NOTES_ONLY) return { inputs: [bookInput()], problems: [], book: { ...book, full: true } }
    const { session } = await d.kernel()
    // 整本一起取载具图；点名要的图正文里没有，那就是载具图
    const own = outlineOf(data), vehicles = !r.maps || r.maps.some((m) => !own.order.includes(m)) ? (await libraryVehicles(d, pack, head, data)).images : []
    const toMap = vehicles.length ? [...data, { type: 'section', name: '载具平面图', entries: vehicles }] : data
    const names = await englishNames(d, pack, r.prop, String(head.id), signal)
    signal?.throwIfAborted()
    // 只点了主图、墙却写在玩家版上：顺带取那张玩家版来换算，换算完不当成用户要的图
    const extra = r.maps ? wallPlayers(toMap, r.maps) : [], want = r.maps ? [...r.maps, ...extra] : null
    const got = await session.call('mapCorpus', { prop: r.prop, head, data: toMap, ...(want ? { maps: want } : {}), ...(names && names !== 'lost' ? { englishNames: names } : {}) })
    // 哪一步没取到、墙少了，都照同一条路：写明、记下，再导时补
    if (names === 'lost') got.noWalls = got.scenes.filter((x) => !(x.scene.walls as unknown[] | undefined)?.length).map((x) => ({ key: x.map.key ?? '', name: String(x.scene.name ?? '') }))
    signal?.throwIfAborted()
    if (!got.scenes.length) {
      // 整本导：一张图都没进来（图连不上之类），正文照常进
      if (!r.maps) return { inputs: [bookInput()], problems: got.problems, book: { ...book, full: true } }
      throw new Error(`《${String(head.name ?? head.id)}》要的图一张都没能导入${got.problems.length ? `（${got.problems.slice(0, 3).join('；')}）` : ''}`)
    }
    const missing = got.missing?.length ? [`有 ${got.missing.length} 张图这一版资料里没给出，这次没导`] : []
    if (got.noWalls?.length) missing.push(`有 ${got.noWalls.length} 张图的墙、灯、区域没取到，联网后再导一次，选覆盖`)
    // 同名的图照整本书的先后加（2），不看这次导了哪几张
    const said = bookNames(got.names ?? [], (vehicles.length ? outlineOf(toMap) : own).parent)
    // 一份 FVTT 场景数组：每个场景带上作者地图的身份（作者编号、主图 / 玩家版、玩家版指向的主图），放进场景 flags，导入后能回到库里这张图
    // 底图地址：作者 Plutonium 按它自己的图片站拼；插件里 5etools 的相对图片路径统一按库登记的图片根解析（和库的地图目录同一规则），候选地址一起记下
    const all = got.scenes.map(({ map, scene }) => {
      const urls = imageUrls(pack, map.href as ImageHref)
      const rel = map.href && typeof map.href === 'object' && (map.href as { type?: string }).type === 'internal' ? String((map.href as { path?: string }).path ?? '') : ''
      const swap = (src: unknown): unknown => (typeof src === 'string' && rel && urls[0] && decodeURI(src).endsWith(rel) ? urls[0] : src)
      const levels = Array.isArray(scene.levels) ? (scene.levels as Array<Record<string, unknown>>).map((l) => (l.background && typeof l.background === 'object' ? { ...l, background: { ...(l.background as Record<string, unknown>), src: swap((l.background as { src?: unknown }).src) } } : l)) : scene.levels
      const flags = (scene.flags as Record<string, Record<string, unknown>> | undefined) ?? {}
      return { ...scene, ...(map.key && said.has(map.key) ? { name: said.get(map.key) } : {}), levels, ...(scene.background && typeof scene.background === 'object' ? { background: { ...(scene.background as Record<string, unknown>), src: swap((scene.background as { src?: unknown }).src) } } : {}),
        flags: { ...flags, 'trpg-assistant': { ...(flags['trpg-assistant'] ?? {}), libraryMap: { set: pack, prop: r.prop, corpus: String(head.id), map: map.key, id: map.id, imageType: map.imageType, parent: map.parent, parentMap: map.parentKey, href: map.href, urls } } } }
    })
    const borrowed = playerWalls(all, toMap)
    const scenes = all.flatMap((s) => {
      const at = s.flags['trpg-assistant'].libraryMap
      if (at.map && extra.includes(at.map)) return []
      return [at.map && borrowed.fill.has(at.map) && at.imageType !== 'mapPlayer' ? { ...s, ...borrowed.fill.get(at.map) } : s]
    })
    const unaligned = borrowed.unaligned.map((name) => `「${name}」：玩家版的墙、灯、区域没有对齐依据，没放上`)
    // 作者生成的图钉小圆图片（图钉图标）：和场景一起交进同一份分析——FVTT 场景引用的文件按依赖认领（不单成一层），落地时图钉改指存下的那份
    const pucks = got.files.map((f) => ({ path: f.path, file: new Blob([f.bytes], { type: f.type || 'image/webp' }) }))
    // 作者原样的地图数据（区块多边形、网格、玩家版指向…，作者 MapsUtil 的返回、gendata-maps.json 同一格式）：每张图一份，当原件存进战役——
    // 作者导入只把区块变成图钉，多边形不留；原件留着，卸载资料后地图里还在，由登记的读取器读出来画（sources/registry.ts 的「5etools 地图数据」）
    // 一次导入同一本资料，作者地图数据只取一次，再按图拆开（一张主图连玩家版一份；没有区块的图、玩家版也各有一份）
    const originals: ImportInput[] = []
    originals.push(bookInput(got.noWalls?.map((x) => x.key)))
    const keys = got.scenes.map((x) => x.map.key).filter((k): k is string => !!k && !extra.includes(k))
    const whole = keys.length ? await authorMapsOf(d.lib(), pack, r.prop, String(head.id), keys) : null
    for (const [i, part] of (whole ? splitAuthorMaps(whole) : []).entries()) originals.push({ path: `${String(head.id)}.maps.${i + 1}.json`, file: new Blob([JSON.stringify(part.data)], { type: 'application/json' }) })
    return { inputs: [{ path: `${String(head.id)}.scenes.json`, file: new Blob([JSON.stringify(scenes)], { type: 'application/json' }) }, ...pucks, ...originals], problems: [...got.problems, ...missing, ...unaligned, ...(got.noWalls?.length ? [`这次联网没取全墙、灯、区域：${got.noWalls.slice(0, 3).map((x) => x.name).join('、')}${got.noWalls.length > 3 ? ' 等' : ''}现在没有墙，联网后再导一次会补取墙、灯、区域`] : [])], book: { ...book, full: !r.maps } }
  }
}
