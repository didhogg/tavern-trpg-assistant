// UVTT（.uvtt .dd2vtt .df2vtt）→ 官方 FVTT 场景草稿（P8-F 执行文档 §4 B1、§6 第 1、2 条）。
//   读文件用搬来的 atlas-vtt 原件（vendor/atlas-uvtt：parseUvtt 校验、clipSegment 裁到图上、floorPlacement 按原点摆楼层、楼层命名）；
//   这里只把 atlas 的结果换成官方字段，字段换算对照 FVTT-DD-Import（参考库 地图调研-2026-12/FVTT-DD-Import/ddimport.js GetWalls / GetDoors / GetLights / _addLevelData）：
//   墙 = Wall { c:[x0,y0,x1,y1], levels:[楼层] }；关着的门 = door 1；开着的 portal（Dungeondraft 的窗）= DD-Import 写法：不是门、光 / 视线「近距」+ 阈值；
//   灯 = AmbientLight { x, y, config:{ angle 360, color, dim = 格数 × 每格距离（官方 grid.distance，结算小窗洗时乘）, bright = dim / 2, alpha = 0.05 × 强度 } }；
//   图上已画好光晕（baked_lighting）→ 灯照 atlas 关着放（hidden）；没写环境光或已烘焙 = 白天（darknessLevel 0），否则 = 1 − 环境光亮度（atlas brightnessOf）。
//   一张图多份 = 多楼层（atlas floorNaming 排序、命名）；同一层几份（Day / Night）= 同一高度的几层楼，名字带上各自那个词（官方没有「同层几张底图」字段，不另造）。
//   网格：文件自带 = 已校准（flags gridCalibrated），比例 UVTT 不带，按默认 1 格 5 尺；格宽官方要整数像素（Scene.grid.size integer，实测小数会被取整），所以取整。
//     图片左上角就是格线（图宽 = 格数 × 每格像素），map_origin 只用来摆楼层，所以 shiftX / shiftY 不用设（设了反而把网格错开）。
//   场景 padding = 0：墙 / 灯坐标就是底图像素（和本插件其余数据同一套），官方读也不偏。
import { parseUvtt } from './vendor/atlas-uvtt/parseUvtt'
import { clipSegment, isWithin, placeableRect } from './vendor/atlas-uvtt/uvttClip'
import { floorPlacement, floorsProblem } from './vendor/atlas-uvtt/uvttFloors'
import { floorNaming, labelOf, sharedWords, wordsOf } from './vendor/atlas-uvtt/uvttFloorNames'
import { uvttSceneName } from './vendor/atlas-uvtt/uvttFileNames'
import { t } from './vendor/atlas-uvtt/atlas-shims'
import type { UvttMap, UvttPoint } from './vendor/atlas-uvtt/uvttTypes'
import { docId } from './ids'
import { MAP_FLAG } from './data'
import { DEFAULT_SCALE } from './grid'

export { UVTT_EXTENSIONS, UVTT_LIMITS } from './vendor/atlas-uvtt/uvttTypes'

/** 一份读好的 UVTT。 */
export interface UvttRead { fileName: string; bytes: number; map: UvttMap; width: number; height: number; cellSize: number }

/** 一张要建的官方场景：data = 官方 Scene 原样字段（底图地址等存图后填），images = 每层要存的底图。 */
export interface SceneDraft {
  name: string
  data: Record<string, unknown>
  /** 楼层编号 → 这层底图（存进图片表后写进 level.background.src）。 */
  images: Record<string, { bytes: Uint8Array; type: string; name: string }>
  /** 输入的第 n 份文件落在第几层（同一层几份落在同一层）；落地时把来源用途对到楼层用。 */
  fileLevels?: number[]
  /** 同一层楼的其余版本（楼层编号 → 它们的名字和底图，第一个版本的底图在 images 里）：存图后写进这层的 flags 版本清单（versions.ts）。 */
  versionImages?: Record<string, { first: string; others: Array<{ name: string; image: { bytes: Uint8Array; type: string; name: string } }> }>
  /** 场景里别处引用的文件（图钉图标、图块、棋子：原引用路径 → 同批选进来的那份）：存进图片表后，场景里等于这个路径的引用改指存下的那份。 */
  files?: Record<string, { bytes: Uint8Array; type: string; name: string }>
  /** 每层楼的第几层（同一层的几份同一个数）：官方 Level 高度按它往上叠。没有 = 不改高度。 */
  floors?: number[]
  /** 光源编号 → 照亮几格：dim / bright 要乘官方每格距离（grid.distance，洗过才知道），交结算小窗洗时换算。 */
  lightCells?: Record<string, number>
  /** 给导入页「认出：…」用。 */
  counts: { levels: number; walls: number; doors: number; windows: number; lights: number; /** 同层几份并成的额外版本数（没有 = 0 或不写）。 */ versions?: number }
  /** 没放进场景的东西和原因。 */
  notes: string[]
}

/** 图片一格多少像素；图片和格数对不上（格子不方）= null。atlas uvttToScene.ts uvttCellSize 原样（每边容 2 像素取整误差）。 */
export function uvttCellSize(map: Pick<UvttMap, 'size'>, image: { width: number; height: number }): number | null {
  const cellSize = image.width / map.size.x
  return Math.abs(cellSize * map.size.y - image.height) <= 2 ? cellSize : null
}

/** 读一份 UVTT 的文字（atlas parseUvtt），图片尺寸由调用方量好给。拒收 = 抛错（原因是 atlas 的话）。 */
export function readUvtt(text: string): UvttMap {
  const r = parseUvtt(text)
  if (!r.ok) throw new Error(r.problem)
  return r.map
}

/** atlas brightnessOf：#rrggbb 的亮度（Rec. 709），0–1。 */
function brightnessOf(color: string): number {
  const ch = (s: number): number => parseInt(color.slice(s, s + 2), 16) / 255
  return Math.round((0.2126 * ch(1) + 0.7152 * ch(3) + 0.0722 * ch(5)) * 100) / 100
}

/**
 * 几份 UVTT 怎么排成楼层：atlas floorNaming 的认法（共同开头 / 结尾是楼名，中间是层号和名字）。
 * 层号有重复（Day_Lvl1 / Night_Lvl1）= 同一层的几份：按层号分组，组里按名字排，名字 = 「第 N 层 · 那个词」。
 */
export function uvttFloorGroups<T extends { fileName: string }>(files: readonly T[], opts: { unnumbered?: 'floors' | 'variants' } = {}): { sceneName: string; levels: Array<{ file: T; name: string; floor: number; /** 同一层几份时这一份的名字（Day / Night）；没有 = null。 */ variant?: string | null }> } {
  if (files.length === 1) return { sceneName: uvttSceneName(files[0]!.fileName), levels: [{ file: files[0]!, name: t('levels.newName', { n: 1 }), floor: 0 }] }
  const naming = floorNaming(files)
  const words = files.map((f) => wordsOf(uvttSceneName(f.fileName)))
  const { lead, tail } = sharedWords(words)
  const labels = words.map((w) => labelOf(w.slice(lead, w.length - tail)))
  const ranks = labels.map((l) => l.rank)
  const repeated = ranks.every((r) => r !== null) && new Set(ranks).size < ranks.length
  // 普通图片（不是 UVTT）名字里都没有层号、也没有地下室 / 屋顶字样：是同一层的几个版本（Bandit_Cave / _Night / _Gridless），同高
  if (opts.unnumbered === 'variants' && ranks.every((r) => r === null) && !labels.some((l) => l.roof)) {
    const names = files.map((f) => uvttSceneName(f.fileName))
    const order = files.map((_, i) => i).sort((a, b) => names[a]!.localeCompare(names[b]!, undefined, { numeric: true, sensitivity: 'base' }))
    return { sceneName: naming.sceneName, levels: order.map((i) => ({ file: files[i]!, name: labels[i]!.name || t('levels.newName', { n: 1 }), floor: 0 })) }
  }
  if (!repeated) return { sceneName: naming.sceneName, levels: naming.floors.map((f, i) => ({ ...f, floor: i })) }
  const distinct = [...new Set(ranks as number[])].sort((a, b) => a - b)
  const order = files.map((_, i) => i).sort((a, b) => ranks[a]! - ranks[b]! || labels[a]!.name.localeCompare(labels[b]!.name, undefined, { numeric: true, sensitivity: 'base' }))
  return {
    sceneName: naming.sceneName,
    levels: order.map((i) => {
      const floor = distinct.indexOf(ranks[i]!)
      const base = t('levels.newName', { n: floor + 1 })
      return { file: files[i]!, name: labels[i]!.name ? `${base} · ${labels[i]!.name}` : base, floor, variant: labels[i]!.name || null }
    }),
  }
}

/** 一组 UVTT → 一张官方场景草稿。images 交来每份的底图字节（atlas readImage 读出的）。 */
export function uvttScene(files: readonly UvttRead[]): SceneDraft {
  const problem = floorsProblem(files.map((f) => ({ fileName: f.fileName, bytes: f.bytes, map: f.map, cellSize: f.cellSize })))
  if (problem) throw new Error(problem)
  const { sceneName, levels: plan } = uvttFloorGroups(files)
  const maps = plan.map((p) => p.file.map)
  const { at } = floorPlacement(maps)
  // 场景网格 = 角上那份的格子（atlas importUvttFloors 同法）
  const ref = Math.max(0, at.findIndex((p) => p.x === 0 && p.y === 0))
  const cell = plan[ref]!.file.cellSize
  const width = Math.round(Math.max(...plan.map((p, i) => (at[i]!.x + p.file.map.size.x) * cell)))
  const height = Math.round(Math.max(...plan.map((p, i) => (at[i]!.y + p.file.map.size.y) * cell)))
  const walls: Record<string, unknown>[] = []
  const lights: Record<string, unknown>[] = []
  const levels: Record<string, unknown>[] = []
  const images: SceneDraft['images'] = {}
  const counts = { levels: plan.length, walls: 0, doors: 0, windows: 0, lights: 0, versions: 0 }
  // 同一层号的几份（Day_Lvl1 / Night_Lvl1）= 一层楼的几个版本（D08-V）：一个官方 Level，第一份是第一版本；
  // 墙 / 门 / 灯只取第一份的（本层数据各版本共用）；其余份只带底图和名字，和第一份的墙灯不一样就如实记一条说明，不静默丢。
  const emit = (p: (typeof plan)[number], i: number, levelId: string): { walls: Record<string, unknown>[]; lights: Record<string, unknown>[]; offset: Record<string, number>; lightCells: Record<string, number>; counts: { levels: number; walls: number; doors: number; windows: number; lights: number }; outside: number; unlit: number } => {
    const { map } = p.file
    const place = at[i]!
    const rect = placeableRect(map.size)
    const fromCorner = (pt: UvttPoint): UvttPoint => ({ x: pt.x - map.origin.x, y: pt.y - map.origin.y })
    const px = (c: UvttPoint): [number, number] => [Math.round((c.x + place.x) * cell), Math.round((c.y + place.y) * cell)]
    const seg = (a: UvttPoint, b: UvttPoint): [number, number, number, number] | null => {
      const [x0, y0] = px(a), [x1, y1] = px(b)
      return x0 === x1 && y0 === y1 ? null : [x0, y0, x1, y1]
    }
    const out = { walls: [] as Record<string, unknown>[], lights: [] as Record<string, unknown>[], lightCells: {} as Record<string, number>, counts: { levels: 0, walls: 0, doors: 0, windows: 0, lights: 0 }, outside: 0, unlit: 0 }
    for (const line of map.polylines) {
      const cells = line.map(fromCorner)
      for (let k = 1; k < cells.length; k++) {
        const inside = clipSegment(cells[k - 1]!, cells[k]!, rect)
        if (!inside) { out.outside++; continue }
        const c = seg(inside[0], inside[1])
        if (c) { out.walls.push({ _id: docId(), c, levels: [levelId] }); out.counts.walls++ }
      }
    }
    for (const portal of map.portals) {
      const [a, b] = [fromCorner(portal.bounds[0]), fromCorner(portal.bounds[1])]
      if (!isWithin(a, rect) || !isWithin(b, rect)) { out.outside++; continue }
      const c = seg(a, b)
      if (!c) continue
      if (portal.closed) { out.walls.push({ _id: docId(), c, door: 1, ds: 0, levels: [levelId] }); out.counts.doors++ }
      else { out.walls.push({ _id: docId(), c, door: 0, light: 30, sight: 30, threshold: { attenuation: true, light: 10, sight: 10 }, levels: [levelId] }); out.counts.windows++ }
    }
    for (const light of map.lights) {
      const pos = fromCorner(light.position)
      if (!isWithin(pos, rect)) { out.outside++; continue }
      if (light.range === 0) { out.unlit++; continue }
      const [x, y] = px(pos)
      const id = docId()
      out.lightCells[id] = light.range
      out.lights.push({ _id: id, x, y, ...(map.bakedLighting ? { hidden: true } : {}), levels: [levelId], config: { angle: 360, color: light.color, alpha: Math.min(1, 0.05 * light.intensity) } })
      out.counts.lights++
    }
    return { ...out, offset: place.x || place.y ? { offsetX: Math.round(place.x * cell), offsetY: Math.round(place.y * cell) } : {} }
  }
  const sig = (e: { walls: Record<string, unknown>[]; lights: Record<string, unknown>[] }): string => JSON.stringify([e.walls.map(({ _id, levels, ...w }) => w), e.lights.map(({ _id, levels, ...l }) => l)])
  const floors: number[] = []
  const fileLevels: number[] = []
  const versionImages: NonNullable<SceneDraft['versionImages']> = {}
  const byFloor = new Map<number, number[]>()
  plan.forEach((p, i) => byFloor.set(p.floor, [...(byFloor.get(p.floor) ?? []), i]))
  let outside = 0, unlit = 0
  const lightCells: Record<string, number> = {}
  const notes: string[] = []
  const nameOfVersion = (i: number, k: number): string => plan[i]!.variant || `版本 ${k + 1}`
  for (const members of byFloor.values()) {
    const i0 = members[0]!
    const levelId = docId()
    const e = emit(plan[i0]!, i0, levelId)
    walls.push(...e.walls); lights.push(...e.lights); Object.assign(lightCells, e.lightCells)
    counts.walls += e.counts.walls; counts.doors += e.counts.doors; counts.windows += e.counts.windows; counts.lights += e.counts.lights
    outside += e.outside; unlit += e.unlit
    const base = members.length > 1 ? t('levels.newName', { n: plan[i0]!.floor + 1 }) : plan[i0]!.name
    levels.push({ _id: levelId, name: base, sort: levels.length, background: { src: null, ...e.offset } })
    images[levelId] = { bytes: plan[i0]!.file.map.image.bytes, type: plan[i0]!.file.map.image.type, name: plan[i0]!.file.fileName }
    floors.push(plan[i0]!.floor)
    for (const i of members) fileLevels[files.indexOf(plan[i]!.file)] = levels.length - 1
    if (members.length > 1) {
      const taken = new Set<string>([nameOfVersion(i0, 0).toLowerCase()])
      const others = members.slice(1).map((i, k) => {
        let name = nameOfVersion(i, k + 1), n = 2
        while (taken.has(name.toLowerCase())) name = `${nameOfVersion(i, k + 1)} ${n++}`
        taken.add(name.toLowerCase())
        const other = emit(plan[i]!, i, 'x')
        if (sig(other) !== sig(e)) notes.push(`「${name}」版的墙、门、灯和「${nameOfVersion(i0, 0)}」版不一样：同一层楼的版本共用一份数据，只导入了它的底图`)
        return { name, image: { bytes: plan[i]!.file.map.image.bytes, type: plan[i]!.file.map.image.type, name: plan[i]!.file.fileName } }
      })
      versionImages[levelId] = { first: nameOfVersion(i0, 0), others }
      counts.versions += others.length
    }
  }
  counts.levels = levels.length
  const bottom = plan[0]!.file.map
  const darkness = bottom.bakedLighting || bottom.ambientLight === null ? 0 : Math.round((1 - brightnessOf(bottom.ambientLight)) * 100) / 100
  if (outside) notes.push(`${outside} 处墙 / 门 / 灯在图片范围外（导出时整张画布的墙都带上了，图只截了其中一块），没放`)
  if (unlit) notes.push(`${unlit} 个范围为 0 的光源没放`)
  return {
    name: sceneName,
    data: { name: sceneName, width, height, padding: 0, grid: { type: 1, size: Math.round(cell), ...DEFAULT_SCALE }, flags: { [MAP_FLAG]: { gridCalibrated: true } }, environment: { darknessLevel: darkness }, levels, walls, lights },
    images,
    floors,
    fileLevels,
    lightCells,
    ...(Object.keys(versionImages).length ? { versionImages } : {}),
    counts,
    notes,
  }
}

/** 一组普通图片 → 一张图多层楼（P8-F A3 / B5：同名多份 = 多楼层，日 / 夜 = 同一层几张；名字照 atlas 认法）。每层带它自己的配准。 */
export function imageFloorsScene(images: ReadonlyArray<{ fileName: string; bytes: Uint8Array; type: string; width: number; height: number; georef?: Record<string, unknown> }>): SceneDraft {
  const { sceneName, levels: plan } = uvttFloorGroups(images, { unnumbered: 'variants' })
  const width = plan[0]!.file.width, height = plan[0]!.file.height
  const levels: Record<string, unknown>[] = []
  const draftImages: SceneDraft['images'] = {}
  const notes: string[] = []
  plan.forEach((p, i) => {
    const id = docId()
    levels.push({ _id: id, name: p.name, sort: i, background: { src: null }, ...(p.file.georef ? { flags: { [MAP_FLAG]: { georef: p.file.georef } } } : {}) })
    draftImages[id] = { bytes: p.file.bytes, type: p.file.type, name: p.file.fileName }
    if (p.file.width !== width || p.file.height !== height) notes.push(`${p.file.fileName} 是 ${p.file.width}×${p.file.height}，和第一层 ${width}×${height} 不一样大，铺满整张图显示`)
  })
  return { name: sceneName, data: { name: sceneName, width, height, padding: 0, levels }, images: draftImages, floors: plan.map((p) => p.floor), counts: { levels: plan.length, walls: 0, doors: 0, windows: 0, lights: 0 }, notes }
}
