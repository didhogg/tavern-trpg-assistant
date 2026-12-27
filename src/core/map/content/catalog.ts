// 整张图的内容目录（P8-F3 数据地基修复，规划 §3「补全现有 content 访问层」）：一张图实际拥有的全部内容，只读、按需生成。
//   输入是现成的存档文档（战役合成结果，或书架某一版自己的文档，形状相同）+ 已打开的读取目录；不读整层对象，不复制、不改原始数据。
//   内容从实际场景出发找：每层的底图（官方 Level.background）、瓦片、玩家版；存档 layers 里的图层（旧导入、手画）；
//   来源记录（map.sources）在这张图上的用途；场景里的官方物件（墙、门、灯、棋子…，按场景文档里实际有的集合数）。
//   同一用途只出一行：来源记录的底图用途和这一层实际的底图指同一份原件时合成一行。调用方只认这一个目录，不再自己猜数据存在哪。
import { basesIn } from './bases'
import type { CatalogItem } from '../sources/types'
import { collectAssetHashes } from '../../files/assets'
import { baseLabel, baseOf } from '../base'
import { levelsOf, playerImageOf, type LevelData, type SceneData } from '../data'
import { currentVersionOf, versionsOf } from '../versions'
import { effectiveParents } from '../tree'
import { kindLabel, type MapLayer } from '../layers'
import { legacyViews, sourceViews, sourceLayerId, type LoadedSource } from './views'
import { DELETED, parseEditKey, settingOf, useKeyOf, type SourceDoc } from '../sources/records'
import { useShowsEditItem } from './source-split'
import { noteRefs } from '../journal'
import { homeOf } from './home'
import { shownUses, tableViews } from './tables'
import { tileFactOf } from './facts'
type SourceUse = SourceDoc['uses'][number]
import { isObject } from '../../saves/state'

/** 目录里一份内容的一个子层（能画 / 能查的单位）。layer = 统一视图里的图层编号（看表、定位、样式都用它）；没有 = 这一项不是图层（底图、栅格等）。 */
export interface CatalogPart {
  key: string
  name: string
  layer: string | null
  /** 读取器自己的种类说法（GDAL vector / raster、UVTT array、旧数据 = 存着的种类），原样。 */
  kind: string
  /** 对象数：目录报的真实数量；报不出 = null（未知，不是 0）。 */
  count: number | null
  loaded: 'all' | 'some' | 'none'
  geometry: 'yes' | 'no' | 'unknown'
  problems: string[]
}

/** 一份内容在这张图上的一处用途（一行）。 */
export interface CatalogEntry {
  /** 稳定键：来源用途 = source:编号:用途键；存档图层 = layer:编号；层级底图 = base:层级编号 / player:层级编号。 */
  key: string
  role: 'base' | 'player' | 'data'
  name: string
  /** 读取器登记名（来源）/ 存档图层的出处种类 / 底图种类；界面按它显示格式名。 */
  format: string
  /** 存档里直接存的图层：它存着的种类的中文名（地点、道路…，图层登记表的名字）。 */
  label?: string
  /** 来源记录（没有 = 这份内容是存档里直接存的：旧导入、手画、层级上的底图）。 */
  source: { id: string; name: string; entry: string; deps: string[]; files: Array<{ path: string; size: number; hash: string }> } | null
  /** 原件：资产库里存着导入时的原文件 = has；本来该有却没有 = none；判断不了、或本来就没有原件（在线链接、手画的）= unknown。 */
  original: 'has' | 'none' | 'unknown'
  /** 读取状态：open = 目录已读；closed = 还没打开；needs-build = 读取缓存不在，要用户点重新读取；error = 打开失败；no-reader = 没有读取器（原件已保存）。 */
  state: 'open' | 'closed' | 'needs-build' | 'error' | 'no-reader'
  error: string | null
  /** 这一层有层级版本（≥2 张底图）时，这一行是哪个版本的（active = 现在显示的）。 */
  version?: { name: string; active: boolean }
  /** 底图（role = base / player）：种类和地址。 */
  base?: { kind: string; label?: string; src?: string; active: boolean }
  parts: CatalogPart[]
  /** 存档里直接存的内容指着的资产（下载原件用；来源的原件在 source.files）。 */
  refs?: unknown
  /** 同一层几份瓦片 / 视频底图时，这份在重叠顺序里排第几（0 = 最上面）；只有一份 / 没记 = 没有。 */
  baseOrder?: number
  /** 这张底图是同层另一张的备用（同一张图的链接版），不单独显示。 */
  backup?: true
  /** 文件里有能当底图的画面。 */
  pictures?: true
  /** 瓦片包的缩放范围和编码（读取目录里的真实字段）。 */
  tile?: { min: number; max: number; format: string }
  /** 这一行现在能做的操作（由真实数据和读取能力决定）。 */
  ops: Array<'table' | 'raster' | 'download' | 'rebuild'>
}

export interface CatalogGroup { level: string | null; name: string; entries: CatalogEntry[] }
export interface MapCatalog {
  scene: { id: string; name: string }
  /** level = null：整张图共用（不分层的数据）；其余按层级，高的在上。 */
  groups: CatalogGroup[]
  /** 场景文档里实际有的官方物件集合（墙、灯、棋子…）：集合名 → 个数。 */
  objects: Array<{ kind: string; count: number }>
  children: Array<{ id: string; name: string }>
  /** 本分支移除了的（能在回收站还原的）图层。 */
  removed: string[]
  /**
   * 这张图上指向笔记的地方（笔记本身在战役笔记库，地图只指它）：map = 地图自己的笔记（Scene.journal）；
   * feature = 要素属性 note（存档图层的要素原样；来源图层的要素在本战役的修改里），layer = 统一视图的图层编号；
   * object = 场景里的官方地图笔记标记（Scene.notes 的 entryId）。
   */
  notes: CatalogNote[]
  /** 需要处理的历史异常（空 = 没有）。 */
  attention: CatalogAttention[]
}
/**
 * 需要处理的历史异常（P8-5B0，设计 §5「需要处理」块）：只列「能确定属于这张图」的——以前导入时没认出是什么就按数据存下的、指着已经不在的层级的、
 *   读取缓存不在 / 读不出来的。每条都指回目录里的那一行（entry），按钮由界面按 kind 决定；确定不了归属的不在这里（不做猜测入口）。
 */
export interface CatalogAttention {
  entry: string
  kind: 'no-purpose' | 'stale-level' | 'needs-build' | 'error'
  name: string
  reason: string
}
export type CatalogNote = { note: string; on: 'map' } | { note: string; on: 'feature'; layer: string; feature: string } | { note: string; on: 'object'; kind: string; id: string }

export interface CatalogInput {
  scene: SceneData
  /** 同一地图集 / 同一份文档里的全部场景（找子地图用；书架一版只有它自己）。 */
  scenes: readonly SceneData[]
  /** 存档 map.layers（原样）。 */
  layers: unknown
  sources: readonly SourceDoc[]
  loaded: (id: string) => LoadedSource | undefined
  error: (id: string) => { message: string; needsBuild: boolean } | undefined
  fixedOf: (reader: string) => readonly string[]
}

/** 网址里的文件名（资产库地址只有哈希，不当名字用，调用处改用层级名）。 */
const fileName = (src: string): string => decodeURIComponent(src.split(/[?#]/)[0]!.split('/').pop() ?? src)
const extOf = (src: string): string => (fileName(src).match(/\.([a-z0-9]+)$/i)?.[1] ?? '').toLowerCase()
/** 场景文档里的官方内嵌集合：值是数组、元素都是带 _id 的文档（levels 是楼层，不算物件）。按实际数据找，不列死名单。 */
function sceneObjects(scene: SceneData): Array<{ kind: string; count: number }> {
  const out: Array<{ kind: string; count: number }> = []
  for (const [k, v] of Object.entries(scene as unknown as Record<string, unknown>)) {
    if (k === 'levels' || !Array.isArray(v) || !v.length) continue
    if (v.every((x) => isObject(x) && typeof x._id === 'string')) out.push({ kind: k, count: v.length })
  }
  return out
}

function partOfLayer(l: MapLayer): CatalogPart {
  const geo = l.meta?.geometry ?? (l.features.some((f) => !!f.geometry) ? 'yes' : l.features.length ? 'no' : 'unknown')
  return { key: l.id, name: l.name, layer: l.id, kind: l.meta?.readerKind ?? l.kind ?? 'feature', count: l.count ?? l.features.length, loaded: l.loaded ?? 'all', geometry: geo, problems: l.meta?.problems ?? [] }
}

function sourceState(s: SourceDoc, l: LoadedSource | undefined, err: { message: string; needsBuild: boolean } | undefined): Pick<CatalogEntry, 'state' | 'error'> {
  if (s.reader === 'none') return { state: 'no-reader', error: null }
  if (err) return { state: err.needsBuild ? 'needs-build' : 'error', error: err.message }
  return { state: l ? 'open' : 'closed', error: null }
}

/** 一条来源在一处用途上的子层：目录读了 = 目录里的每一项（数据项对上统一视图的图层编号，叠本图设置：移除的不出）；没读 = 空（数量未知）。 */
function sourceParts(s: SourceDoc, use: SourceUse, l: LoadedSource | undefined, fixed: readonly string[]): CatalogPart[] {
  if (!l) return []
  const uk = useKeyOf(use)
  if (use.as === 'table') return tableViews(s, l, fixed).map(partOfLayer)
  const views = new Map(sourceViews({ ...s, uses: [use] }, l, fixed).map((v) => [v.origin!.item!, v]))
  const out: CatalogPart[] = []
  for (const it of l.items) {
    if (settingOf(s, it.key, uk).removed) continue
    const v = use.as === 'data' ? views.get(it.key) : undefined
    if (v) { out.push(partOfLayer(v)); continue }
    // 结构在左栏地图、文章在笔记、无关的没有导入：不在「文件与数据」里再列一遍
    const home = homeOf(it)
    if (home !== 'canvas' && home !== 'feature' && home !== 'table') continue
    out.push({ key: `${s.id}/${it.key}`, name: it.name, layer: null, kind: it.kind, count: typeof it.count === 'number' ? it.count : null, loaded: l.objects.has(it.key) ? 'all' : l.pins?.get(it.key)?.length ? 'some' : 'none', geometry: 'unknown', problems: it.problems ?? [] })
  }
  return out
}

function sourceEntry(s: SourceDoc, use: SourceUse, inp: CatalogInput, base?: CatalogEntry['base'], one?: CatalogItem): CatalogEntry {
  const all = inp.loaded(s.id), l = all && one ? { ...all, items: [one] } : all
  const st = sourceState(s, l, inp.error(s.id))
  const parts = sourceParts(s, use, l, inp.fixedOf(s.reader))
  const ops: CatalogEntry['ops'] = []
  if (parts.some((p) => p.layer)) ops.push('table')
  if (l?.items.some((i) => i.kind === 'raster')) ops.push('raster')
  if (s.files.length) ops.push('download')
  if (st.state === 'needs-build' || st.state === 'error') ops.push('rebuild')
  const tile = l ? tileFactOf(l.items) : undefined
  const baseItem = l?.items.find((i) => i.what === 'picture')?.key, set = use.as === 'base' && baseItem ? settingOf(s, baseItem, useKeyOf(use)) : undefined
  const order = set?.order
  return {
    key: `source:${s.id}:${useKeyOf(use)}${one ? `#${one.key}` : ''}`, role: use.as === 'base' ? 'base' : 'data', name: one && one.name !== one.key ? one.name : s.name, format: s.reader,
    ...(set?.backupOf ? { backup: true as const } : {}),
    ...(typeof order === 'number' ? { baseOrder: order } : {}), ...(tile && use.as === 'base' ? { tile: { min: tile.min, max: tile.max, format: tile.format } } : {}),
    source: { id: s.id, name: s.name, entry: s.entry, deps: s.deps, files: s.files.map((f) => ({ path: f.path, size: f.size, hash: f.hash })) },
    original: s.files.length ? 'has' : s.location?.kind === 'service' ? 'unknown' : 'none', ...st, ...(base ? { base } : {}), ...(use.as === 'data' && l?.items.some((i) => i.what === 'picture') ? { pictures: true as const } : {}), parts, ops,
  }
}

/** 一份来源在一层上的底图：好几张的一张一行（uMap 的底图和叠加层、WMTS），去掉了的不列；同一份文件里的地点不在底图行里。 */
function baseEntries(s: SourceDoc, use: SourceUse, inp: CatalogInput, base: CatalogEntry['base']): CatalogEntry[] {
  const items = inp.loaded(s.id)?.items ?? [], pics = basesIn(items)
  if (pics.length < 2 && !(pics.length && items.some((i) => i.what === 'thing'))) return [sourceEntry(s, use, inp, base)]
  const uk = useKeyOf(use), rows = pics.filter((i) => !settingOf(s, i.key, uk).removed && (!use.part || use.part === i.key))
  return rows.map((i) => (pics.length < 2 ? { ...sourceEntry(s, use, inp, base, i), key: `source:${s.id}:${uk}` } : sourceEntry(s, use, inp, base, i)))
}
/** 一层的底图 / 玩家版：有来源记录的底图用途、且指同一份原件 = 合成一行（带来源）；否则是存档里直接存的底图。 */
function levelBases(scene: SceneData, lv: LevelData, inp: CatalogInput, used: Set<string>): CatalogEntry[] {
  const out: CatalogEntry[] = []
  const b = baseOf(lv, { official: true }) // 第一个版本（官方 background.src）；其余版本在下面各列一行
  const versions = versionsOf(lv)
  const cur = versions.length ? currentVersionOf(lv) : null
  const uses = inp.sources.filter((s) => !s.parent).flatMap((s) => s.uses.filter((u) => u.as === 'base' && u.scene === scene._id && u.level === lv._id).map((u) => ({ s, u })))
  const src = b.kind === 'image' && !b.video ? b.src : undefined
  const hashes = src ? collectAssetHashes(src) : new Set<string>()
  const match = uses.find(({ s }) => s.files.some((f) => hashes.has(f.hash)))
  if (b.kind !== 'none' && b.kind !== 'canvas') {
    const base = { kind: b.kind === 'unknown' ? b.label : b.kind, label: baseLabel(b), ...(src ? { src } : {}), active: !cur || cur.first }
    if (match) { used.add(useKeyOf(match.u) + match.s.id); out.push(sourceEntry(match.s, match.u, inp, base)) }
    else {
      const tiles = b.kind === 'tiles' ? b.tiles : null
      out.push({
        key: `base:${lv._id}`, role: 'base', name: tiles ? (typeof (tiles as { name?: unknown }).name === 'string' ? String((tiles as { name?: unknown }).name) : scene.name) : src && !hashes.size ? fileName(src) : (versions.length ? `${lv.name || scene.name} · ${versions[0]!.name}` : (lv.name || scene.name)),
        format: tiles ? 'tiles' : (src ? extOf(src) || 'image' : b.kind), source: null,
        original: tiles ? (collectAssetHashes(tiles).size ? 'has' : 'none') : hashes.size ? 'has' : src ? 'none' : 'unknown',
        state: 'open', error: null, base, parts: [], refs: tiles ?? src, ops: (tiles ? collectAssetHashes(tiles).size : hashes.size) ? ['download'] : [],
      })
    }
  }
  if (versions.length && out[0]) out[0].version = { name: versions[0]!.name, active: !!cur?.first }
  // 层级版本（2V）：第一个版本是上面那一行；其余每个版本各一行（底图）。导入时来源（例：夜晚那份 UVTT）已记着这张底图的 = 合成一行（带来源）；否则是存档里直接存的图
  const claimed = new Set<string>()
  if (match) claimed.add(useKeyOf(match.u) + match.s.id)
  for (const v of versions.filter((x) => !x.first)) {
    const h = collectAssetHashes(v.src)
    const at = uses.find(({ s, u }) => !claimed.has(useKeyOf(u) + s.id) && s.files.some((f) => h.has(f.hash)))
    const tag = { name: v.name, active: cur?.id === v.id }
    if (at) {
      claimed.add(useKeyOf(at.u) + at.s.id); used.add(useKeyOf(at.u) + at.s.id)
      out.push({ ...sourceEntry(at.s, at.u, inp, { kind: at.s.reader, label: '图片', src: v.src!, active: tag.active }), version: tag })
      continue
    }
    out.push({ key: `version:${lv._id}:${v.id}`, role: 'base', name: `${lv.name || scene.name} · ${v.name}`, format: extOf(v.src!) || 'image', source: null, original: h.size ? 'has' : 'none', state: 'open', error: null, version: tag, base: { kind: 'image', label: '图片', src: v.src!, active: tag.active }, parts: [], refs: v.src, ops: h.size ? ['download'] : [] })
  }
  // 其余挂在这一层的底图用途（原件在、但不是这一层现在显示的底图）：如实列出，标「不在显示」
  for (const { s, u } of uses) if (!claimed.has(useKeyOf(u) + s.id) && !(match && match.s === s && match.u === u)) { used.add(useKeyOf(u) + s.id); out.push(...baseEntries(s, u, inp, { kind: s.reader, active: false })) }
  const player = playerImageOf(lv)
  if (player) {
    const h = collectAssetHashes(player)
    out.push({ key: `player:${lv._id}`, role: 'player', name: h.size ? (lv.name || scene.name) : fileName(player), format: extOf(player) || 'image', source: null, original: h.size ? 'has' : 'none', state: 'open', error: null, ...(versions.length ? { version: { name: versions[0]!.name, active: !!cur?.first } } : {}), base: { kind: 'image', src: player, active: !cur || cur.first }, parts: [], refs: player, ops: h.size ? ['download'] : [] })
  }
  for (const v of versions.filter((x) => !x.first && x.player)) {
    const h = collectAssetHashes(v.player)
    out.push({ key: `player:${lv._id}:${v.id}`, role: 'player', name: h.size ? `${lv.name || scene.name} · ${v.name}` : fileName(v.player!), format: extOf(v.player!) || 'image', source: null, original: h.size ? 'has' : 'none', state: 'open', error: null, version: { name: v.name, active: cur?.id === v.id }, base: { kind: 'image', src: v.player!, active: cur?.id === v.id }, parts: [], refs: v.player, ops: h.size ? ['download'] : [] })
  }
  return out
}

interface EditsSummary {
  deletedNotesByPart: Map<string, string[]>
  notesByItem: Map<string, Array<{ id: string; notes: string[] }>>
}
const editsSummaryCache = new WeakMap<Record<string, Record<string, unknown>>, EditsSummary>()
function editsSummary(edits: Record<string, Record<string, unknown>> | undefined): EditsSummary | null {
  if (!edits) return null
  let hit = editsSummaryCache.get(edits)
  if (!hit) {
    const deletedNotesByPart = new Map<string, string[]>()
    const notesByItem = new Map<string, Array<{ id: string; notes: string[] }>>()
    for (const [k, e] of Object.entries(edits)) {
      const at = parseEditKey(k)
      if (!at) continue
      if (e[DELETED]) {
        if (at.item.endsWith('/notes')) {
          const part = at.item.slice(0, -'/notes'.length)
          const list = deletedNotesByPart.get(part)
          if (list) list.push(at.id); else deletedNotesByPart.set(part, [at.id])
        }
        continue
      }
      const props = isObject(e.properties) ? e.properties : null
      const notes = props ? noteRefs(props.note) : []
      if (notes.length) {
        const list = notesByItem.get(at.item)
        if (list) list.push({ id: at.id, notes }); else notesByItem.set(at.item, [{ id: at.id, notes }])
      }
    }
    hit = { deletedNotesByPart, notesByItem }
    editsSummaryCache.set(edits, hit)
  }
  return hit
}

/**
 * 场景里的地图笔记标记（Scene.notes，笔记反查读它）在来源里被删掉了吗（图钉的位置 / 名字 / 删除都记在来源修改里，场景里这份只剩日志链接）。
 * 三样都对上才算同一个：来源的数据用途就挂在这张图上、用途的 part（原场景编号）和修改格的集合「<原场景>/notes」对得上、原始编号相同。
 * 旧导入没写 part（说不清是哪个原场景的）= 不猜，不排除。绝不只按 _id 全局排除。
 */
export function deletedSceneNotes(sceneId: string, sources: readonly SourceDoc[]): Set<string> {
  const out = new Set<string>()
  for (const s of sources) {
    if (s.parent) continue
    const sum = editsSummary(s.edits)
    if (!sum || !sum.deletedNotesByPart.size) continue
    for (const u of s.uses) {
      if (u.as !== 'data' || u.scene !== sceneId || !u.part) continue
      for (const id of sum.deletedNotesByPart.get(u.part) ?? []) out.add(id)
    }
  }
  return out
}

/** 这张图上指向笔记的地方（只看存档里的指向，不读笔记、不读整层对象）。 */
function noteLinks(scene: SceneData, mine: readonly MapLayer[], sources: readonly SourceDoc[]): CatalogNote[] {
  const out: CatalogNote[] = []
  const own = (scene as unknown as { journal?: unknown }).journal
  if (typeof own === 'string' && own) out.push({ note: own, on: 'map' })
  for (const l of mine) for (const f of l.features) for (const note of noteRefs(f.properties.note)) out.push({ note, on: 'feature', layer: l.id, feature: f.id })
  for (const s of sources) {
    if (s.parent) continue
    const sum = editsSummary(s.edits)
    if (!sum || !sum.notesByItem.size) continue
    for (const u of s.uses) {
      if ((u.as !== 'data' && u.as !== 'table') || u.scene !== scene._id) continue
      const uk = useKeyOf(u)
      for (const [item, rows] of sum.notesByItem) {
        if (!useShowsEditItem(u, item) || settingOf(s, item, uk).removed || (u.as === 'table' && shownUses(s, { key: item }).length)) continue
        const layer = sourceLayerId(s.id, uk, item)
        for (const r of rows) for (const note of r.notes) out.push({ note, on: 'feature', layer, feature: r.id })
      }
    }
  }
  const marks = (scene as unknown as { notes?: unknown }).notes
  const gone = deletedSceneNotes(scene._id, sources)
  if (Array.isArray(marks)) for (const m of marks) if (isObject(m) && typeof m.entryId === 'string' && m.entryId && !gone.has(String(m._id ?? ''))) out.push({ note: m.entryId, on: 'object', kind: 'notes', id: String(m._id ?? '') })
  return out
}

/** 一张图的整份内容目录。 */
export function mapCatalog(inp: CatalogInput): MapCatalog {
  return catalogOne(inp, legacyViews({ layers: inp.layers, scenes: [inp.scene] }), effectiveParents(inp.scenes))
}

/**
 * 一批图的内容目录（P8-3 B1：左栏树每行的份数 / 状态和地图设置「文件与数据」用同一个目录）：和逐张调 mapCatalog 结果相同，
 * 只是存档图层只读一遍。scenes = 要算的图（也用来找子地图）。
 */
export function mapCatalogs(inp: Omit<CatalogInput, 'scene'>): Map<string, MapCatalog> {
  const legacy = legacyViews({ layers: inp.layers, scenes: inp.scenes })
  const parents = effectiveParents(inp.scenes)
  const out = new Map<string, MapCatalog>()
  for (const scene of inp.scenes) out.set(scene._id, catalogOne({ ...inp, scene }, legacy, parents))
  return out
}

function catalogOne(inp: CatalogInput, legacy: ReturnType<typeof legacyViews>, parents: Map<string, string | null>): MapCatalog {
  const scene = inp.scene
  const mine = legacy.layers.filter((l) => l.scene === scene._id)
  const used = new Set<string>()
  const levels = [...levelsOf(scene)].reverse()
  const groups: CatalogGroup[] = []
  const dataEntries = (level: string | null): CatalogEntry[] => {
    const out: CatalogEntry[] = []
    for (const l of mine.filter((x) => (x.level ?? null) === level)) {
      const original = l.origin?.type === 'legacy' ? l.origin.original ?? 'unknown' : l.origin?.type === 'drawn' ? 'unknown' : 'none'
      out.push({ key: `layer:${l.id}`, role: 'data', name: l.name, format: l.origin?.type === 'drawn' ? 'drawn' : l.source?.kind ?? 'layer', ...(l.kind ? { label: kindLabel(l.kind) } : {}), source: null, original, state: 'open', error: null, parts: [partOfLayer(l)], refs: [l.source, l.source?.kind === 'qgis' ? (scene.flags as Record<string, Record<string, unknown>> | undefined)?.['trpg-assistant']?.source : undefined], ops: ['table', ...(original === 'has' ? ['download' as const] : [])] })
    }
    for (const s of inp.sources) {
      if (s.parent) continue
      for (const u of s.uses) if ((u.as === 'data' || u.as === 'table') && u.scene === scene._id && (u.level ?? null) === level) out.push(sourceEntry(s, u, inp))
    }
    return out
  }
  const whole = dataEntries(null)
  if (whole.length) groups.push({ level: null, name: '', entries: whole })
  for (const lv of levels) groups.push({ level: lv._id, name: lv.name, entries: [...levelBases(scene, lv, inp, used), ...dataEntries(lv._id)] })
  // 底图用途指着已经不在的层级：照样列在整张图下，不丢
  const orphan = inp.sources.filter((s) => !s.parent).flatMap((s) => s.uses.filter((u) => u.as === 'base' && u.scene === scene._id && !levels.some((l) => l._id === u.level) && !used.has(useKeyOf(u) + s.id)).map((u) => sourceEntry(s, u, inp, { kind: s.reader, active: false })))
  // 数据用途指着已经不在的层级：以前这类行哪个层级分组下都没有、整个从目录里消失；照样列在整张图下，并进「需要处理」
  const staleData = inp.sources.filter((s) => !s.parent).flatMap((s) => s.uses.filter((u) => u.as === 'data' && u.scene === scene._id && !!u.level && !levels.some((l) => l._id === u.level)).map((u) => sourceEntry(s, u, inp)))
  const stale = new Set([...orphan, ...staleData].map((e) => e.key))
  if (orphan.length || staleData.length) { if (groups[0]?.level === null) groups[0].entries.push(...orphan, ...staleData); else groups.unshift({ level: null, name: '', entries: [...orphan, ...staleData] }) }
  const attention: CatalogAttention[] = []
  for (const g of groups) for (const e of g.entries) {
    if (stale.has(e.key)) attention.push({ entry: e.key, kind: 'stale-level', name: e.name, reason: '原来挂在已经不在的层级上' })
    else if (e.state === 'no-reader' && e.source && e.role === 'data') attention.push({ entry: e.key, kind: 'no-purpose', name: e.name, reason: '以前导入时没认出这是什么，当时按数据存下了' })
    else if (e.state === 'needs-build') attention.push({ entry: e.key, kind: 'needs-build', name: e.name, reason: '需要重新读取才能显示' })
    else if (e.state === 'error') attention.push({ entry: e.key, kind: 'error', name: e.name, reason: e.error ?? '读取出错' })
  }
  const removedSrc = inp.sources.flatMap((s) => s.uses.filter((u) => u.scene === scene._id && u.as === 'data').flatMap((u) => Object.entries({ ...s.view, ...(u.view ?? {}) }).filter(([, v]) => v.removed && !v.purged).map(([item]) => sourceLayerId(s.id, useKeyOf(u), item))))
  return {
    scene: { id: scene._id, name: scene.name },
    groups,
    notes: noteLinks(scene, mine, inp.sources),
    objects: sceneObjects(scene),
    attention,
    children: inp.scenes.filter((x) => parents.get(x._id) === scene._id).map((x) => ({ id: x._id, name: x.name })),
    removed: [...legacy.removed.filter((l) => l.scene === scene._id).map((l) => l.id), ...removedSrc],
  }
}

/** 目录里所有子层的对象数合计（导出用）：有一个报不出就是未知。只算有几何的数据子层；没有读取器的原件不算。 */
export function featureTotal(c: MapCatalog): number | null {
  let n = 0
  for (const g of c.groups) for (const e of g.entries) {
    if (e.role !== 'data' || e.state === 'no-reader') continue // 没有读取器的原件：只保存，没有可数的要素
    if (e.state !== 'open') return null
    for (const p of e.parts) { if (p.geometry === 'no') continue; if (p.count == null) return null; n += p.count }
  }
  return n
}
