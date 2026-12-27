// VTT 来源 → 官方场景 / 日志（P8-F F3）：单一入口导进来的 UVTT、FVTT 场景、FVTT 冒险，落地成插件里的官方 FVTT 场景和笔记。
//   UVTT：照搬来的 atlas-vtt 读法 + FVTT-DD-Import 的字段换算（uvtt-scene.ts）出官方墙、门、灯；
//     楼层高度不编（v2 §8：原件没写高度就是「未指定」），层名只当可改的建议。原件另外作为来源存着，场景里没有对应字段的内容都还在原件里。
//   FVTT 场景 / 冒险里的场景：官方 Scene 原样（自带网格的另外标「已校准」）；楼层底图指着 FVTT 世界里的文件时，同一批里有同名图片就用它，没有就如实写。
//   FVTT 日志 / 冒险里的日志：JournalEntry 原样交笔记库的官方导入（stores/map-notes.ts importFvttJournal）。冒险里其余集合只保存在原件里。
import { readImageInfo } from '../image-read'
import { readUvtt, uvttCellSize, uvttScene, UVTT_LIMITS, type SceneDraft, type UvttRead } from '../uvtt-scene'
import type { OriginalFile } from '../sources/types'
import type { SourceDoc } from '../sources/records'
import type { LoadedSource } from './views'
import { MAP_FLAG } from '../data'
import { fvttFileRefs, type FvttRefWhere } from '../sources/readers/json'
import { fileResolver } from '../tile-origin'

type Bytes = (f: OriginalFile) => Promise<Uint8Array>
const REF_NAMES: Record<FvttRefWhere, string> = { background: '底图', foreground: '前景图', note: '图钉图标', tile: '图块', token: '棋子', door: '门扇图', sound: '声音', fog: '迷雾图', drawing: '绘图纹理' }
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

/** 一组 UVTT 来源 → 一张官方场景草稿（同一次导入的几份 = 几层楼）。 */
export async function uvttDraft(docs: readonly SourceDoc[], bytes: Bytes): Promise<SceneDraft> {
  const reads: UvttRead[] = []
  for (const d of docs) {
    const f = d.files.find((x) => x.path === d.entry)!
    const text = new TextDecoder().decode(await bytes(f)), map = readUvtt(text)
    const ext = map.image.type.split('/')[1] ?? 'png'
    const info = await readImageInfo(new Blob([map.image.bytes as Uint8Array<ArrayBuffer>], { type: map.image.type }), `map.${ext}`)
    const cellSize = uvttCellSize(map, info)
    if (cellSize === null) throw new Error(`「${d.name}」地图图片 ${info.width} × ${info.height} 像素，和 ${map.size.x} × ${map.size.y} 格对不上`)
    if (cellSize < UVTT_LIMITS.cellPixels) throw new Error(`「${d.name}」地图图片太小，放不下它的网格`)
    reads.push({ fileName: d.name, bytes: f.size, map, width: info.width, height: info.height, cellSize, raw: JSON.parse(text) as Record<string, unknown> })
  }
  const draft = uvttScene(reads)
  // 高度不编：原件没写楼层高度，不按「第几层」往上叠（去掉 floors）
  const { floors: _floors, ...rest } = draft
  return rest
}

/** FVTT 场景来源（单独的场景导出 / 冒险里的场景）→ 场景草稿；楼层底图按文件名对同一批的图片。loaded 要已读出 scenes 这一项（MapContentService.withItem）。 */
export async function fvttDrafts(d: SourceDoc, loaded: LoadedSource, refs: Readonly<Record<string, string>> = {}): Promise<SceneDraft[]> {
  // 场景引用的底图 = 认领时认成这条来源依赖的图片（json.ts fvttBackgrounds）
  const deps = d.files.filter((f) => f.path !== d.entry)
  // 引用先按完整路径对，再按文件名对（同名不同路径的几份 = 按文件名分不清，不乱配）：和图块「原件依据」（tile-origin.ts）同一条规则
  const byName = fileResolver(deps)
  // 模组包里的引用已经认好了（refs = 原文写法 → 原件表里的路径），不再按文件名猜
  const fileOf = (ref: string): OriginalFile | undefined => { const at = refs[ref]; return at ? deps.find((f) => f.path === at) : byName(ref) }
  const out: SceneDraft[] = []
  for (const o of loaded.objects.get('scenes') ?? []) {
    const raw = structuredClone(o.value) as Record<string, unknown>
    const levels = Array.isArray(raw.levels) ? raw.levels.filter(isObj) : []
    const walls = Array.isArray(raw.walls) ? raw.walls.filter(isObj) : []
    const doors = walls.filter((w) => Number(w.door) > 0).length
    // 场景自带网格（官方 grid.size > 0 且不是「无」）= 导进来就是校准过的：只标 gridCalibrated，distance / units / shiftX / shiftY / color / alpha 一个字不动
    const g = isObj(raw.grid) ? raw.grid : null
    if (g && Number(g.size) > 0 && Number(g.type) !== 0) {
      const flags = isObj(raw.flags) ? raw.flags : {}
      raw.flags = { ...flags, [MAP_FLAG]: { ...(isObj(flags[MAP_FLAG]) ? flags[MAP_FLAG] : {}), gridCalibrated: true } }
    }
    const draft: SceneDraft = { name: String(raw.name), data: raw, images: {}, counts: { levels: levels.length || 1, walls: walls.length - doors, doors, windows: 0, lights: Array.isArray(raw.lights) ? raw.lights.length : 0 }, notes: [] }
    const srcs: Array<{ key: string; src: string }> = levels.flatMap((l) => {
      const src = isObj(l.background) ? l.background.src : undefined
      return typeof src === 'string' && src && typeof l._id === 'string' ? [{ key: l._id, src }] : []
    })
    const top = isObj(raw.background) ? raw.background.src : undefined
    if (!levels.length && typeof top === 'string' && top) srcs.push({ key: '', src: top })
    for (const { key, src } of srcs) {
      if (/^(trpg-asset\/|https?:|data:)/.test(src)) continue
      const img = fileOf(src)
      if (img && /^(image|video)\//.test(img.mime)) draft.images[key] = { asset: img.asset, type: img.mime, name: img.name }
      else draft.notes.push(`底图 ${src} 是 FVTT 世界里的文件，没一起选进来，导入后在楼层上换底图`)
    }
    // 图钉图标、图块、棋子引用的文件：同批选进来了就存下、改指；没选进来照实写（引用原样留着，FVTT 里显示缺图）
    const missing = new Set<string>()
    for (const r of fvttFileRefs(raw).filter((x) => x.where !== 'background')) {
      if (draft.files?.[r.src]) continue
      const f = fileOf(r.src)
      if (f) (draft.files ??= {})[r.src] = { type: f.mime, name: f.name, asset: f.asset }
      else missing.add(`${REF_NAMES[r.where]} ${r.src}`)
    }
    if (raw.playlist || raw.playlistSound) draft.notes.push('场景指着的播放列表目标不在这份文件里，编号原样保留')
    if (missing.size) draft.notes.push(`${[...missing].slice(0, 5).join('、')}${missing.size > 5 ? ` 等 ${missing.size} 个` : ''}是 FVTT 世界里的文件，没一起选进来（引用原样留着，显示为缺图）`)
    out.push(draft)
  }
  if (d.reader === 'fvtt' && loaded.items.some((i) => i.kind !== 'Scene' && i.kind !== 'JournalEntry' && !i.key.includes('/'))) {
    out[0]?.notes.push(`「${d.name}」里的其余内容（${loaded.items.filter((i) => !i.key.includes('/') && i.kind !== 'Scene' && i.kind !== 'JournalEntry').map((i) => `${i.kind} ${i.count ?? 0}`).join('、')}）原样保存在原件里，这次不导入`)
  }
  return out
}

/** FVTT 日志来源（单独的日志导出 / 冒险里的日志）→ JournalEntry 原样（交笔记库导入）。loaded 要已读出 journal 这一项。 */
/** 作者自己的日志文件夹（冒险里的 Folder，type = JournalEntry）；loaded 要已读出 folders 这一项。单独的日志导出没有。 */
export const fvttJournalFolders = (loaded: LoadedSource): Record<string, unknown>[] => (loaded.objects.get('folders') ?? []).map((o) => o.value).filter((f): f is Record<string, unknown> => isObj(f) && f.type === 'JournalEntry')
export const fvttJournal = (loaded: LoadedSource): Record<string, unknown>[] => (loaded.objects.get('journal') ?? []).map((o) => structuredClone(o.value) as Record<string, unknown>)
