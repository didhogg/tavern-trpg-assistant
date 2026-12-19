// 本身就是 JSON 的格式（P8-F F1）：GeoJSON（RFC 7946）、UVTT 一家（atlas-vtt 校验）。读法就是 JSON 本身，不另写解析。
//   对象 = 原样的 JSON 片段；编号照格式自己的：GeoJSON 要素有 id 且不重复就用 id，否则用原顺序号「#序号」（原件不变，序号就稳）；
//   UVTT 每个数组字段一项，对象编号 = 原数组下标。顶层其余字段原样进 root。
import type { CatalogItem } from '../types'
import { parseUvtt } from '../../vendor/atlas-uvtt/parseUvtt'
import { ADVENTURE_COLLECTIONS, fvttKindOf, isFvttScene, isObj } from '../formats'
import { authorMapKey } from '../../../../library/map-identity'
export { ADVENTURE_COLLECTIONS, fvttKindOf, fvttScenesOf, isGeoJson, isUvttName } from '../formats'


/**
 * GeoJSON 要素属性里「指向同批文件的相对路径」（P8-5A，驾驶员 12-20 有条件批准）：
 *   不猜列名：看每个属性值是不是一个相对路径、并且正好是这批原件里真实存在的文件。
 *   不独占认领：同一个文件要被至少 2 个要素的值引用才算依赖（共用资源），只被 1 个要素引用的不拿，免得吞掉真正的底图；
 *   与已确认依赖同目录、同扩展名的文件一并归入（同一套资源，例如用了 35 个图标、目录里放着 76 个，其余 41 个也跟着走，原件关系不丢）。
 *   只看 files，不看 has：「想要但没有」的依赖列表由 has 全放行时也不会凭空多出来。
 */
export function geojsonFileRefs(raw: unknown, entry: string, files: ReadonlyArray<{ path: string }>): string[] {
  if (!isObj(raw)) return []
  const feats: unknown[] = raw.type === 'FeatureCollection' ? (Array.isArray(raw.features) ? raw.features : []) : raw.type === 'Feature' ? [raw] : []
  if (!feats.length) return []
  const dir = entry.split('/').slice(0, -1)
  const norm = (rel: string): string => [...dir, ...rel.split('/')].reduce<string[]>((a, x) => (x === '..' ? a.slice(0, -1) : x === '.' || x === '' ? a : [...a, x]), []).join('/')
  const byLower = new Map<string, string>()
  for (const f of files) if (f.path !== entry) byLower.set(f.path.toLowerCase(), f.path)
  const seen = new Map<string, number>()
  const cache = new Map<string, string | null>()
  const lookup = (v: string): string | null => {
    if (cache.has(v)) return cache.get(v)!
    let hit: string | null = null
    if (v.length < 300 && !/^([a-z][a-z0-9+.-]*:|\/|#)/i.test(v) && /\.[a-z0-9]{2,5}$/i.test(v)) {
      let rel = v
      try { rel = decodeURIComponent(v) } catch { /* 原样 */ }
      hit = byLower.get(norm(rel).toLowerCase()) ?? null
    }
    cache.set(v, hit)
    return hit
  }
  for (const f of feats) {
    const props = isObj(f) && isObj(f.properties) ? f.properties : null
    if (!props) continue
    const mine = new Set<string>()
    for (const v of Object.values(props)) { if (typeof v !== 'string') continue; const hit = lookup(v); if (hit) mine.add(hit) }
    for (const hit of mine) seen.set(hit, (seen.get(hit) ?? 0) + 1)
  }
  const used = [...seen].filter(([, n]) => n >= 2).map(([p]) => p)
  if (!used.length) return []
  const ext = (p: string): string => (/\.([^./]+)$/.exec(p)?.[1] ?? '').toLowerCase()
  const sets = new Set(used.map((p) => `${p.split('/').slice(0, -1).join('/')}|${ext(p)}`))
  return files.map((f) => f.path).filter((p) => p !== entry && sets.has(`${p.split('/').slice(0, -1).join('/')}|${ext(p)}`))
}

export interface JsonRead {
  items: CatalogItem[]
  objects: Map<string, Array<{ id: string | number; value: unknown }>>
  root: Record<string, unknown>
  problems: string[]
}

export function readGeoJson(value: Record<string, unknown>): JsonRead {
  const features: unknown[] = value.type === 'FeatureCollection' ? (Array.isArray(value.features) ? value.features : [])
    : value.type === 'Feature' ? [value] : []
  const ids = features.map((f) => (f && typeof f === 'object' ? (f as { id?: unknown }).id : undefined))
  const own = ids.every((id) => typeof id === 'string' || typeof id === 'number') && new Set(ids.map(String)).size === ids.length
  const keys = new Set<string>()
  for (const f of features) for (const k of Object.keys(((f as { properties?: object } | null)?.properties) ?? {})) keys.add(k)
  const { features: _f, ...root } = value
  const items: CatalogItem[] = []
  if (value.type === 'FeatureCollection' || value.type === 'Feature') {
    items.push({ key: 'features', name: 'features', kind: 'FeatureCollection', family: 'data', count: features.length, detail: { idSource: own ? 'id' : 'index', propertyKeys: [...keys] } })
  } else {
    items.push({ key: 'geometry', name: String(value.type), kind: String(value.type), family: 'data', count: 1, detail: {} })
  }
  const objects = new Map<string, Array<{ id: string | number; value: unknown }>>()
  objects.set(items[0]!.key, items[0]!.key === 'geometry' ? [{ id: '#0', value }] : features.map((f, i) => ({ id: own ? ids[i] as string | number : `#${i}`, value: f })))
  return { items, objects, root: value.type === 'FeatureCollection' ? root : { type: value.type }, problems: [] }
}

/** UVTT：顶层每个数组字段一项（line_of_sight、objects_line_of_sight、portals、lights…，有什么列什么）；内嵌图片 = 底图一项。 */
export function readUvttJson(text: string): JsonRead {
  const problems: string[] = []
  const checked = parseUvtt(text)
  if (!checked.ok) problems.push(`atlas-vtt 校验没通过：${checked.problem}`)
  const value = JSON.parse(text) as Record<string, unknown>
  const items: CatalogItem[] = []
  const objects = new Map<string, Array<{ id: string | number; value: unknown }>>()
  const root: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(value)) {
    if (k === 'image' && typeof v === 'string') {
      items.push({ key: 'image', name: 'image', kind: checked.ok ? checked.map.image.type : 'image', family: 'base', count: null, detail: { base64Length: v.length, ...(checked.ok ? { origin: checked.map.origin, size: checked.map.size } : {}) } })
      root.image = '（内嵌图片，原件里原样保存）'
    } else if (Array.isArray(v)) {
      items.push({ key: k, name: k, kind: 'array', family: 'data', count: v.length, detail: {} })
      objects.set(k, v.map((x, i) => ({ id: String(i), value: x })))
    } else root[k] = v
  }
  return { items, objects, root, problems }
}

/**
 * FVTT 场景自己写明的底图（每个 Level 的 background.src；没有 Level 时场景的 background.src）。
 * 认领时按这些引用把同批选进来的图片认成 FVTT 来源的依赖（同 QGIS 工程认它引用的文件）；落地时同一份引用给场景配底图。
 * 世界外的地址（http、data:、本插件资产地址）不是批内文件，不算。
 */
export function fvttBackgrounds(raw: unknown): Array<{ scene: string; level: string; src: string }> {
  const scenes = Array.isArray(raw) ? raw : isObj(raw) && Array.isArray(raw.scenes) ? raw.scenes : [raw]
  const out: Array<{ scene: string; level: string; src: string }> = []
  for (const s of scenes) {
    if (!isFvttScene(s)) continue
    const id = typeof s._id === 'string' ? s._id : ''
    const levels = Array.isArray(s.levels) ? s.levels.filter(isObj) : []
    for (const l of levels) { const src = isObj(l.background) ? l.background.src : undefined; if (typeof src === 'string' && src && typeof l._id === 'string') out.push({ scene: id, level: l._id, src }) }
    const top = isObj(s.background) ? s.background.src : undefined
    if (!levels.length && typeof top === 'string' && top) out.push({ scene: id, level: '', src: top })
  }
  return out.filter((x) => !/^(trpg-asset\/|https?:|data:)/.test(x.src))
}
/**
 * FVTT 场景写明引用的全部文件（P8-2 复验）：底图（同 fvttBackgrounds），外加图钉图标（notes[].texture.src）、图块（tiles[].texture.src）、
 *   棋子（tokens[].texture.src）。认领时同批选进来的这些文件都算这条 FVTT 来源的依赖（不单独成一层），落地时场景里的引用改指存下的那份。
 *   世界外的地址（http、data:、本插件资产地址）和 Foundry 自带的图标（icons/…）不是批内文件，不算。
 */
export function fvttFileRefs(raw: unknown): Array<{ scene: string; where: 'background' | 'note' | 'tile' | 'token'; src: string }> {
  const scenes = Array.isArray(raw) ? raw : isObj(raw) && Array.isArray(raw.scenes) ? raw.scenes : [raw]
  const out: Array<{ scene: string; where: 'background' | 'note' | 'tile' | 'token'; src: string }> = fvttBackgrounds(raw).map((b) => ({ scene: b.scene, where: 'background' as const, src: b.src }))
  for (const s of scenes) {
    if (!isFvttScene(s)) continue
    const id = typeof s._id === 'string' ? s._id : ''
    for (const [k, where] of [['notes', 'note'], ['tiles', 'tile'], ['tokens', 'token']] as const) {
      for (const x of Array.isArray(s[k]) ? (s[k] as unknown[]).filter(isObj) : []) { const src = isObj(x.texture) ? x.texture.src : undefined; if (typeof src === 'string' && src) out.push({ scene: id, where, src }) }
    }
  }
  return out.filter((x) => !/^(trpg-asset\/|https?:|data:|icons\/)/.test(x.src))
}
/** 引用路径 → 文件名（Foundry 存的是世界里的路径，批内按文件名对上；大小写不敏感，同 Foundry 在大小写不敏感系统上的行为）。 */
export const refFileName = (p: string): string => (p.split(/[\\/]/).pop() ?? p).toLowerCase()

const withIds = (v: unknown): v is Array<{ _id: string }> => Array.isArray(v) && v.every((x) => isObj(x) && typeof x._id === 'string')
/** 一组文档的每个嵌入集合（墙、灯、日志页…有 _id 的数组）各一项，编号仍是 _id。 */
/** FVTT 内嵌集合里「位置是一个点」的：集合名 → 位置字段、名字字段。要加灯、棋子等，在这里加一行（各自的单元再开）。 */
const FVTT_POINT_COLLECTIONS: Record<string, { fields: [string, string]; name: string }> = { notes: { fields: ['x', 'y'], name: 'text' } }

function embedded(docs: Array<Record<string, unknown>>, items: CatalogItem[], objects: JsonRead['objects']): void {
  for (const d of docs) {
    for (const [k, v] of Object.entries(d)) {
      if (!withIds(v) || !v.length) continue
      const item = `${String(d._id)}/${k}`
      // 几何登记（FVTT 格式自己的）：图钉 notes 的位置在 x / y 两个字段里，坐标就是场景像素；和别的要素一样可以改名、移动、删除（改动记在这张图自己的来源修改里，原件不动）
      const geo = FVTT_POINT_COLLECTIONS[k]
      items.push({ key: item, name: `${String(d.name)} · ${k}`, kind: k, family: 'data', count: v.length, detail: { parent: d._id, ...(geo ? { pointFields: geo.fields, geometryFields: [{ name: geo.fields.join(','), type: 'Point' }], coords: 'pixel', levelField: 'levels', naming: { field: geo.name, by: 'format' }, iconPath: ['texture', 'src'] } : {}) } })
      objects.set(item, v.map((x) => ({ id: x._id, value: x })))
    }
  }
}

/**
 * FVTT 文档导出（场景 / 日志 / 冒险），按 Foundry 自己的文档结构分项：
 *   场景 → scenes（Scene 原样，编号 _id）；日志 → journal（JournalEntry 原样）；冒险 → 它的每个嵌入集合各一项（scenes、journal、actors…），冒险自己的字段进 root。
 *   每个场景 / 日志里带 _id 的内嵌集合（walls、lights、pages…）再各一项。名字字段 = Foundry 文档的 name（格式自己定义的名字）。
 */
export function readFvtt(raw: unknown): JsonRead {
  const kind = fvttKindOf(raw)
  const items: CatalogItem[] = []
  const objects: JsonRead['objects'] = new Map()
  const naming = { field: 'name', by: 'format' }
  const collection = (key: string, docKind: string, docs: Array<Record<string, unknown>>): void => {
    items.push({ key, name: key, kind: docKind, family: 'data', count: docs.length, detail: { naming } })
    objects.set(key, docs.map((d) => ({ id: d._id as string, value: d })))
  }
  const list = (Array.isArray(raw) ? raw : [raw]) as Array<Record<string, unknown>>
  if (kind === 'Scene') { collection('scenes', 'Scene', list); embedded(list, items, objects); return { items, objects, root: { documentName: 'Scene', ...(Array.isArray(raw) ? { list: true } : {}) }, problems: [] } }
  if (kind === 'JournalEntry') { collection('journal', 'JournalEntry', list); embedded(list, items, objects); return { items, objects, root: { documentName: 'JournalEntry', ...(Array.isArray(raw) ? { list: true } : {}) }, problems: [] } }
  if (kind === 'Adventure') {
    const adv = raw as Record<string, unknown>
    const problems: string[] = []
    const root: Record<string, unknown> = { documentName: 'Adventure' }
    for (const [k, v] of Object.entries(adv)) {
      if ((ADVENTURE_COLLECTIONS as readonly string[]).includes(k) && Array.isArray(v)) {
        if (!withIds(v)) { problems.push(`冒险的「${k}」里有没 _id 的文档，这一项原样留在原件里、没有分项`); root[k] = { count: v.length }; continue }
        const docKind = { scenes: 'Scene', journal: 'JournalEntry', actors: 'Actor', items: 'Item', tables: 'RollTable', macros: 'Macro', cards: 'Cards', playlists: 'Playlist', combats: 'Combat', folders: 'Folder' }[k as (typeof ADVENTURE_COLLECTIONS)[number]]
        collection(k, docKind, v as Array<Record<string, unknown>>)
        if (k === 'scenes' || k === 'journal') embedded(v as Array<Record<string, unknown>>, items, objects)
      } else root[k] = v
    }
    return { items, objects, root, problems }
  }
  return { items, objects, root: {}, problems: ['不是认得的 FVTT 文档导出（场景 / 日志 / 冒险）'] }
}

/** TopoJSON（规范 1.0）：每个命名对象一项；几何对象编号有 id 且不重复用 id，否则原顺序号；arcs / transform / bbox 原样进 root（拓扑不展开）。 */
export function readTopoJson(raw: Record<string, unknown>): JsonRead {
  const items: CatalogItem[] = []
  const objects = new Map<string, Array<{ id: string | number; value: unknown }>>()
  for (const [name, obj] of Object.entries((raw.objects as Record<string, Record<string, unknown>>) ?? {})) {
    const geoms = obj.type === 'GeometryCollection' && Array.isArray(obj.geometries) ? obj.geometries as Array<Record<string, unknown>> : [obj]
    const ids = geoms.map((g) => g.id)
    const own = ids.every((id) => typeof id === 'string' || typeof id === 'number') && new Set(ids.map(String)).size === ids.length
    items.push({ key: name, name, kind: String(obj.type), family: 'data', count: geoms.length, detail: { idSource: own ? 'id' : 'index' } })
    objects.set(name, geoms.map((g, i) => ({ id: own ? g.id as string | number : `#${i}`, value: g })))
  }
  const { objects: _o, ...root } = raw
  return { items, objects, root: { ...root, arcs: Array.isArray(raw.arcs) ? { count: raw.arcs.length } : raw.arcs }, problems: [] }
}

/** CityJSON（cityjson.org 规范）：CityObjects 一项，编号 = 原键；vertices 原样（数量记进 root）；transform / metadata 等原样进 root。 */
export function readCityJson(raw: Record<string, unknown>): JsonRead {
  const cos = (raw.CityObjects as Record<string, unknown>) ?? {}
  const { CityObjects: _c, vertices, ...rest } = raw
  const objects = new Map<string, Array<{ id: string | number; value: unknown }>>([['CityObjects', Object.entries(cos).map(([id, v]) => ({ id, value: v }))]])
  objects.set('vertices', [{ id: 'all', value: vertices }])
  return {
    items: [
      { key: 'CityObjects', name: 'CityObjects', kind: 'CityObjects', family: 'base', count: Object.keys(cos).length, detail: { types: [...new Set(Object.values(cos).map((c) => (c as { type?: string }).type))] } },
      { key: 'vertices', name: 'vertices', kind: 'vertices', family: 'base', count: Array.isArray(vertices) ? vertices.length : null, detail: {} },
    ],
    objects, root: rest, problems: [],
  }
}

/** 3D Tiles 瓦片集（tileset.json，规范 1.0 / 1.1）：瓦片树逐个成对象（编号 = 树上的位置路径「0/1/2」），内容地址原样；引用的内容文件是依赖。 */
export function readTileset(raw: Record<string, unknown>): JsonRead {
  const tiles: Array<{ id: string; value: unknown }> = []
  const walk = (t: Record<string, unknown>, path: string): void => {
    const { children, ...self } = t
    tiles.push({ id: path, value: self })
    if (Array.isArray(children)) children.forEach((c, i) => walk(c as Record<string, unknown>, `${path}/${i}`))
  }
  if (isObj(raw.root)) walk(raw.root, '0')
  const { root: _r, ...rest } = raw
  return { items: [{ key: 'tiles', name: 'tiles', kind: '3DTiles', family: 'base', count: tiles.length, detail: {} }], objects: new Map([['tiles', tiles]]), root: rest, problems: [] }
}

/** 3D Tiles 瓦片树里引用的内容地址（content.uri / contents[].uri，旧版 content.url），给认领时找依赖。 */
export function tilesetUris(raw: Record<string, unknown>): string[] {
  const out: string[] = []
  const walk = (t: Record<string, unknown>): void => {
    const cs = [t.content, ...(Array.isArray(t.contents) ? t.contents : [])].filter(isObj)
    for (const c of cs) { const u = c.uri ?? c.url; if (typeof u === 'string') out.push(u) }
    if (Array.isArray(t.children)) t.children.forEach((c) => isObj(c) && walk(c))
  }
  if (isObj(raw.root)) walk(raw.root)
  return out
}

/**
 * 5etools 地图数据（作者 MapsUtil 的返回，原样）：
 *   · 每个作者图条目（map / mapPlayer）一项「条目」：作者条目整份原样（href、尺寸、grid、玩家版指向 mapParent、署名…），不画，只是原件的读出，身份 = authorMapKey；
 *   · 带区块（mapRegions）的 map 再多一项「区块」：每个区块一个面要素。对象编号 = 区块在作者 mapRegions 数组里的原位置「#序号」（技术定位，不是作者编号；
 *     作者的 area 不唯一——CoS 巴洛维亚 28 个区块只有 26 个不同的 area），属性 = 作者区块的原字段（area 照旧是属性，用来回正文）+ 指回库的 libRef，几何 = 作者的点串。
 *   作者的点串只在显示时补成闭合的面（GeoJSON 要求首尾相接），原件一个字不改；区块点数不够的不画、写进问题，但序号不顺延（不用过滤后的顺序改身份）。
 *   item.detail.pixelFrame = 这些坐标所在原图的宽高：画的时候要证明场景和原图是等比例、没有偏移，才换算（content/views.ts），证明不了就如实提示、不画。
 */
export function readFiveToolsMaps(raw: Record<string, unknown>): JsonRead {
  const items: CatalogItem[] = []
  const objects = new Map<string, Array<{ id: string | number; value: unknown }>>()
  const problems: string[] = []
  const root: Record<string, unknown> = {}
  for (const [corpus, entry] of Object.entries(raw)) {
    if (!isObj(entry)) continue
    root[corpus] = { id: entry.id, name: entry.name, source: entry.source, prop: entry.prop }
    for (const ch of Array.isArray(entry.chapters) ? entry.chapters : []) {
      const chapter = ch as { name?: unknown; ix?: unknown; images?: unknown }
      for (const [n, img] of (Array.isArray(chapter.images) ? chapter.images : []).entries()) {
        if (!isObj(img)) continue
        const key = authorMapKey(img as { id?: unknown; href?: unknown })
        if (!key) { problems.push(`第 ${String(chapter.ix)} 章第 ${n + 1} 张图既没有作者编号也没有图片引用，认不出是哪一张，没读`); continue }
        const base = { libraryMap: key, corpus: String(entry.id), prop: entry.prop, source: entry.source, chapterIx: chapter.ix }
        const entryKey = `${String(entry.id)}/${key}/entry`
        items.push({ key: entryKey, name: String(img.title ?? key), kind: 'mapEntry', family: 'data', count: 1, detail: { ...base, imageType: img.imageType, visible: false, geometryFields: [] } })
        objects.set(entryKey, [{ id: '#entry', value: img }])
        if (img.imageType !== 'map' || !Array.isArray(img.mapRegions) || !img.mapRegions.length) continue
        const regionKey = `${String(entry.id)}/${key}/mapRegions`
        const feats: Array<{ id: string | number; value: unknown }> = []
        for (const [i, r] of (img.mapRegions as unknown[]).entries()) {
          if (!isObj(r) || !Array.isArray(r.points) || r.points.length < 3) { problems.push(`「${String(img.title ?? key)}」第 ${i + 1} 个区块没有够三个点，没画（原件里还在）`); continue }
          const ring = (r.points as number[][]).map((p) => [p[0], p[1]])
          const [f, l] = [ring[0]!, ring[ring.length - 1]!]
          if (f[0] !== l[0] || f[1] !== l[1]) ring.push([f[0]!, f[1]!])
          const { points: _p, ...fields } = r
          const area = typeof r.area === 'string' ? r.area : ''
          const id = `#${i}`
          // 显示名 name：区块自己没写名字就用 area 的文字；area 是作者给的正文关联编号，改名只改 name，绝不动 area
          feats.push({ id, value: { type: 'Feature', id, geometry: { type: 'Polygon', coordinates: [ring] }, properties: { ...(typeof fields.name === 'string' && fields.name ? {} : { name: area }), ...fields, libRef: { prop: entry.prop, corpus: String(entry.id), source: String(entry.source ?? ''), area, anchor: '' } } } })
        }
        if (!feats.length) continue
        const width = typeof img.width === 'number' ? img.width : null, height = typeof img.height === 'number' ? img.height : null
        items.push({
          key: regionKey, name: '区块', kind: 'mapRegions', family: 'data', count: feats.length,
          detail: {
            ...base, idSource: 'index', geometryFields: [{ name: 'mapRegions', type: 'Polygon' }], naming: { field: 'name', by: 'format' }, coords: 'pixel',
            ...(width && height ? { pixelFrame: { width, height } } : {}), propertyKeys: ['area'],
          },
        })
        objects.set(regionKey, feats)
      }
    }
  }
  return { items, objects, root, problems }
}
