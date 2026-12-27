// UVTT（.uvtt .dd2vtt .df2vtt）→ 官方 FVTT 场景草稿（P8-F 执行文档 §4 B1、§6 第 1、2 条）。
//   读文件用搬来的 atlas-vtt 原件（vendor/atlas-uvtt：parseUvtt 校验、clipSegment 裁到图上、floorPlacement 按原点摆楼层、楼层命名）；
//   这里只把 atlas 的结果换成官方字段，字段换算对照 FVTT-DD-Import（参考库 地图调研-2026-12/FVTT-DD-Import/ddimport.js GetWalls / GetDoors / GetLights / _addLevelData）：
//   墙 = Wall { c:[x0,y0,x1,y1], levels:[楼层] }；关着的门 = door 1；开着的 portal（Dungeondraft 的窗）= DD-Import 写法：不是门、光 / 视线「近距」+ 阈值；
//   灯 = AmbientLight { x, y, config:{ angle 360, color, dim = 格数 × 每格距离（官方 grid.distance，结算小窗洗时乘）, bright = dim / 2, alpha = 0.05 × 强度 } }；范围 0 照样放（不发光，可点查）。
//   图上已画好光晕（baked_lighting）只记在这一版的环境里，不把灯藏起来；明暗 = 没写环境光或已烘焙算白天（0），否则 1 − 环境光亮度（atlas brightnessOf）。
//   一张图多份 = 多楼层（atlas floorNaming 排序、命名）；同一层几份（Day / Night）= 一层楼的几个版本：完全一样的墙灯按次数配成一份共用，
//     不一样的各自保留，写明属于哪几版（flags versions）。每个对象记着它在原件里的位置，图外放不下的记在场景上（flags kept）。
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
export interface UvttRead { fileName: string; bytes: number; map: UvttMap; width: number; height: number; cellSize: number; /** 原件解析出的整份 JSON：解析器不交出来的字段从这里旁取。 */ raw?: Record<string, unknown> }
/** 一版的明暗：darkness 由环境光换算（烘焙或没写 = 0），ambient 是原件原样的颜色写法。 */
export interface VersionEnvironment { darkness: number; ambient?: string; baked: boolean }
type DraftImage = { bytes: Uint8Array; type: string; name: string }
export interface DraftVersion { id: string; name: string; environment?: VersionEnvironment }
/** 原件里的位置：某份文件的某一项（line_of_sight/3/2、lights/5…）。why 有字 = 这一项没有原样放进场景。 */
export interface Kept { file: string; path: string; why?: string }

/** 一张要建的官方场景：data = 官方 Scene 原样字段（底图地址等存图后填），images = 每层要存的底图。 */
export interface SceneDraft {
  name: string
  data: Record<string, unknown>
  /** 楼层编号 → 这层底图（存进图片表后写进 level.background.src）。asset = 原件已经存好，直接指过去；没有它才给字节。 */
  images: Record<string, { bytes?: Uint8Array; asset?: string; type: string; name: string }>
  /** 输入的第 n 份文件落在第几层（同一层几份落在同一层）；落地时把来源用途对到楼层用。 */
  fileLevels?: number[]
  /** 同一层楼的其余版本（楼层编号 → 它们的名字和底图，第一个版本的底图在 images 里）：存图后写进这层的 flags 版本清单（versions.ts）。 */
  versionImages?: Record<string, { first: DraftVersion; others: Array<DraftVersion & { image: DraftImage }> }>
  /** 场景里别处引用的文件（图钉图标、图块、棋子：原引用路径 → 同批选进来的那份）：存进图片表后，场景里等于这个路径的引用改指存下的那份。 */
  /** asset = 原件已经按原扩展名存好（声音这类不是图片的）：直接指过去，不再当图片存。 */
  files?: Record<string, { bytes?: Uint8Array; type: string; name: string; asset?: string }>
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

/** 没有自己名字的层叫什么：层号照作者写的（B 几 = 地下几层）；byNumber = 这一栋每一份都有层号或名字，否则整栋按次序。 */
const floorTitle = (rank: number | null, place: number, byNumber: boolean): string => (!byNumber || rank === null ? t('levels.newName', { n: place + 1 }) : rank < 0 ? `地下 ${-rank} 层` : t('levels.newName', { n: rank }))

/**
 * 几份 UVTT 怎么排成楼层：atlas floorNaming 的认法（共同开头 / 结尾是楼名，中间是层号和名字）。
 * 层号有重复（Day_Lvl1 / Night_Lvl1）= 同一层的几份：按层号分组，组里按名字排，名字 = 「第 N 层 · 那个词」。
 */
export function uvttFloorGroups<T extends { fileName: string }>(files: readonly T[], opts: { unnumbered?: 'floors' | 'variants' } = {}): { sceneName: string; levels: Array<{ file: T; name: string; floor: number; /** 同层几版合成一层时这层的名字。 */ base?: string; /** 同一层几份时这一份的名字（Day / Night）；没有 = null。 */ variant?: string | null }> } {
  if (files.length === 1) return { sceneName: uvttSceneName(files[0]!.fileName), levels: [{ file: files[0]!, name: t('levels.newName', { n: 1 }), floor: 0 }] }
  const naming = floorNaming(files)
  const words = files.map((f) => wordsOf(uvttSceneName(f.fileName)))
  const { lead, tail } = sharedWords(words)
  const labels = words.map((w) => labelOf(w.slice(lead, w.length - tail)))
  // 几份名字里只有同一个层号（Hall_Day_Lvl1 / Hall_Night_Lvl1）：层号被当成共同部分去掉了，它们是这一层的几版，不是几层楼
  const floorWord = [...words[0]!.slice(0, lead), ...words[0]!.slice(words[0]!.length - tail)].map((w) => labelOf([w]).rank).find((r) => r !== null)
  const sameFloor = floorWord !== undefined && labels.every((l) => l.rank === null && !l.roof)
  const ranks = labels.map((l) => (sameFloor ? floorWord : l.rank))
  // 版本名只留分得开的词：尺寸和几版都有的词去掉（「11x15 Disrepair Day NoLight」→「Day NoLight」）
  const everywhere = new Set(words[0]!.map((w) => w.text.toLocaleLowerCase()).filter((w) => words.every((list) => list.some((x) => x.text.toLocaleLowerCase() === w))))
  const own = (name: string): string => name.split(' ').filter((w) => !SIZE_WORD.test(w) && !everywhere.has(w.toLocaleLowerCase())).join(' ')
  const repeated = ranks.every((r) => r !== null) && new Set(ranks).size < ranks.length
  // 普通图片（不是 UVTT）名字里都没有层号、也没有地下室 / 屋顶字样：是同一层的几个版本（Bandit_Cave / _Night / _Gridless），同高
  if (opts.unnumbered === 'variants' && ranks.every((r) => r === null) && !labels.some((l) => l.roof)) {
    const names = files.map((f) => uvttSceneName(f.fileName))
    const order = files.map((_, i) => i).sort((a, b) => names[a]!.localeCompare(names[b]!, undefined, { numeric: true, sensitivity: 'base' }))
    return { sceneName: naming.sceneName, levels: order.map((i) => ({ file: files[i]!, name: own(labels[i]!.name) || t('levels.newName', { n: 1 }), floor: 0, variant: own(labels[i]!.name) || null })) }
  }
  const byNumber = ranks.every((r, i) => r !== null || !!labels[i]!.name)
  if (!repeated) return { sceneName: naming.sceneName, levels: naming.floors.map((f, i) => { const own = labels[files.indexOf(f.file)]!; return { ...f, name: own.name ? f.name : floorTitle(own.rank, i, byNumber), floor: i } }) }
  const distinct = [...new Set(ranks as number[])].sort((a, b) => a - b)
  const order = files.map((_, i) => i).sort((a, b) => ranks[a]! - ranks[b]! || labels[a]!.name.localeCompare(labels[b]!.name, undefined, { numeric: true, sensitivity: 'base' }))
  return {
    sceneName: naming.sceneName,
    levels: order.map((i) => {
      const floor = distinct.indexOf(ranks[i]!)
      const base = floorTitle(ranks[i]!, floor, byNumber)
      const variant = own(labels[i]!.name)
      return { file: files[i]!, name: variant ? `${base} · ${variant}` : base, base, floor, variant: variant || null }
    }),
  }
}

type Raw = Record<string, unknown>
const isRaw = (v: unknown): v is Raw => !!v && typeof v === 'object' && !Array.isArray(v)
const rawList = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])
/** 原件那一项除了位置以外的字段：参与「两版是不是同一个对象」的判断。 */
const otherFields = (v: unknown): Raw => { if (!isRaw(v)) return {}; const { bounds: _b, position: _p, ...rest } = v; return rest }

/** 一份文件里能放进场景的一个对象。same = 两版之间「完全一样」的判断依据。 */
interface Found { kind: 'wall' | 'door' | 'window' | 'light'; data: Raw; cells?: number; kept: Kept; same: string }

/** 一份文件 → 它的对象（场景像素坐标）和放不下的项。 */
function objectsOf(file: UvttRead, place: { x: number; y: number }, cell: number): { found: Found[]; left: Kept[]; offset: Record<string, number> } {
  const { map } = file
  const rect = placeableRect(map.size)
  const fromCorner = (pt: UvttPoint): UvttPoint => ({ x: pt.x - map.origin.x, y: pt.y - map.origin.y })
  const px = (c: UvttPoint): [number, number] => [Math.round((c.x + place.x) * cell), Math.round((c.y + place.y) * cell)]
  const found: Found[] = [], left: Kept[] = []
  const at = (path: string, why?: string): Kept => ({ file: file.fileName, path, ...(why ? { why } : {}) })
  /** 裁到图上的那一段；整段在外或短到不成段 = 记下原因。 */
  const segment = (a: UvttPoint, b: UvttPoint, path: string): { c: [number, number, number, number]; kept: Kept } | null => {
    const inside = clipSegment(a, b, rect)
    if (!inside) { left.push(at(path, '在图片范围外')); return null }
    const [x0, y0] = px(inside[0]), [x1, y1] = px(inside[1])
    if (x0 === x1 && y0 === y1) { left.push(at(path, '两端落在同一个像素上')); return null }
    return { c: [x0, y0, x1, y1], kept: at(path, inside[0] !== a || inside[1] !== b ? '超出图片的部分裁掉了' : undefined) }
  }
  const add = (kind: Found['kind'], data: Raw, kept: Kept, extra: unknown, cells?: number): void => {
    found.push({ kind, data, kept, ...(cells === undefined ? {} : { cells }), same: JSON.stringify([kind, data, cells ?? null, extra]) })
  }
  // 解析器把墙线和物件轮廓接成一串；分组和序号照原件记
  const walls = rawList(file.raw?.line_of_sight).length
  map.polylines.forEach((line, n) => {
    const group = file.raw && n >= walls ? 'objects_line_of_sight' : 'line_of_sight', i = group === 'line_of_sight' ? n : n - walls
    const cells = line.map(fromCorner)
    for (let k = 1; k < cells.length; k++) {
      const got = segment(cells[k - 1]!, cells[k]!, `${group}/${i}/${k - 1}`)
      if (got) add('wall', { c: got.c }, got.kept, group)
    }
  })
  map.portals.forEach((portal, i) => {
    const got = segment(fromCorner(portal.bounds[0]), fromCorner(portal.bounds[1]), `portals/${i}`)
    if (!got) return
    const extra = otherFields(rawList(file.raw?.portals)[i])
    if (portal.closed) add('door', { c: got.c, door: 1, ds: 0 }, got.kept, extra)
    else add('window', { c: got.c, door: 0, light: 30, sight: 30, threshold: { attenuation: true, light: 10, sight: 10 } }, got.kept, extra)
  })
  map.lights.forEach((light, i) => {
    const pos = fromCorner(light.position)
    if (!isWithin(pos, rect)) { left.push(at(`lights/${i}`, '在图片范围外')); return }
    const [x, y] = px(pos)
    add('light', { x, y, config: { angle: 360, color: light.color, alpha: Math.min(1, 0.05 * light.intensity) } }, at(`lights/${i}`), otherFields(rawList(file.raw?.lights)[i]), light.range)
  })
  return { found, left, offset: place.x || place.y ? { offsetX: Math.round(place.x * cell), offsetY: Math.round(place.y * cell) } : {} }
}

function environmentOf(file: UvttRead): VersionEnvironment {
  const { map } = file, said = isRaw(file.raw?.environment) ? file.raw!.environment.ambient_light : undefined
  const ambient = typeof said === 'string' ? said : map.ambientLight ?? undefined
  return { darkness: map.bakedLighting || map.ambientLight === null ? 0 : Math.round((1 - brightnessOf(map.ambientLight)) * 100) / 100, ...(ambient ? { ambient } : {}), baked: map.bakedLighting }
}

/** 几份的原点、图幅、墙线一模一样（名字里又没有层号）= 同一层的几版。 */
export const sameShape = (maps: ReadonlyArray<Pick<UvttMap, 'origin' | 'size' | 'polylines'>>): boolean => new Set(maps.map((m) => JSON.stringify([m.origin, m.size, m.polylines]))).size === 1

// 名字里哪些词是「第几层」、哪些是「哪一版」：去掉它们剩下的是主体名（通用的导出命名用词，不认具体作品）
const SIZE_WORD = /^\d+x\d+$/i
const SAYS_FLOOR = /^(?:(?:b|l|f|lvl|level|floor)\d+|\d+f|\d+(?:st|nd|rd|th)|basement|cellar|roofs?|attic|ground|upper|lower|floors?|levels?|lvl|storey|story)$/i
const VERSION_WORD = /^(?:day|night|dawn|dusk|sunset|sunrise|winter|summer|spring|autumn|fall|rain|snow|fog|storm|grid|gridded|gridless|nogrid|lights?|nolights?|lit|unlit|baked|clean)$/i

function nameParts(fileName: string): { subject: string; floor: boolean; number: boolean; version: string } {
  const words = wordsOf(uvttSceneName(fileName)).map((w) => w.text).filter((w) => !SIZE_WORD.test(w))
  const floor = words.some((w, i) => SAYS_FLOOR.test(w) && (!/^(?:floors?|levels?|lvl|storey|story)$/i.test(w) || /^\d+$/.test(words[i + 1] ?? words[i - 1] ?? '')))
  const rest = words.filter((w) => !SAYS_FLOOR.test(w) && !VERSION_WORD.test(w))
  return { subject: rest.filter((w) => !/^\d+$/.test(w)).join(' ').toLocaleLowerCase(), floor, number: rest.some((w) => /^\d+$/.test(w)), version: words.filter((w) => VERSION_WORD.test(w)).join(' ').toLocaleLowerCase() }
}

/** 一批里哪几份是同一张图（几层楼、几个版本）。files 已经限定在同一个文件夹、同样的每格像素。
 *  去掉层号和版别后主体名一样才考虑合：名字都写明楼层的合；形状完全一样（同一层的几版）的合；
 *  只有光秃数字的还要图幅和原点一样；其余各建各的。
 *  名字里只有层号、版别，没有主体名的算同一组；这时同一层又没写版别的分不清谁是谁，各建各的。 */
export function uvttBuildings<T extends { fileName: string; map: Pick<UvttMap, 'origin' | 'size' | 'polylines'> }>(files: readonly T[]): Array<{ name: string; files: T[] }> {
  const bySubject = new Map<string, T[]>()
  for (const f of files) { const k = nameParts(f.fileName).subject; bySubject.set(k, [...(bySubject.get(k) ?? []), f]) }
  return [...bySubject].flatMap(([subject, list]) => {
    const parts = list.map((f) => nameParts(f.fileName)), maps = list.map((f) => f.map)
    const sameFrame = new Set(maps.map((m) => JSON.stringify([m.origin, m.size]))).size === 1
    const together = list.length > 1 && (parts.every((p) => p.floor) || sameShape(maps) || (sameFrame && parts.every((p) => p.floor || p.number)))
    const clash = (): boolean => { const at = uvttFloorGroups(list).levels.map((l) => `${l.floor}|${nameParts(l.file.fileName).version}`); return new Set(at).size < at.length }
    return together && (subject || !clash()) ? [{ name: uvttFloorGroups(list).sceneName, files: list }] : list.map((f) => ({ name: uvttSceneName(f.fileName), files: [f] }))
  })
}

/** 去掉层号和版别后的主体名；空 = 名字里只有层号、版别。 */
export const uvttSubject = (fileName: string): string => nameParts(fileName).subject

/** 分在几个文件夹里的几份能不能合成一张图：文件夹之间是同一栋楼的几版（每个文件夹都有别的文件夹也有的层），同一层的几版图幅和原点一样、版别各不相同。 */
export function uvttMergeable<T extends { fileName: string; map: Pick<UvttMap, 'origin' | 'size' | 'polylines'> }>(files: readonly T[], folderOf: (file: T) => string): boolean {
  const seen = new Map<number, { frame: string; versions: Set<string> }>()
  const { levels } = uvttFloorGroups(files, sameShape(files.map((f) => f.map)) ? { unnumbered: 'variants' } : {})
  const shares = (folder: string): boolean => levels.some((a) => folderOf(a.file) === folder && levels.some((b) => b.floor === a.floor && folderOf(b.file) !== folder))
  return [...new Set(files.map(folderOf))].every(shares) && levels.every((l) => {
    const frame = JSON.stringify([l.file.map.origin, l.file.map.size]), version = nameParts(l.file.fileName).version, at = seen.get(l.floor)
    if (!at) { seen.set(l.floor, { frame, versions: new Set([version]) }); return true }
    return at.frame === frame && !at.versions.has(version) && !!at.versions.add(version)
  })
}

/** 一组 UVTT → 一张官方场景草稿。images 交来每份的底图字节（atlas readImage 读出的）。 */
export function uvttScene(files: readonly UvttRead[]): SceneDraft {
  const problem = floorsProblem(files.map((f) => ({ fileName: f.fileName, bytes: f.bytes, map: f.map, cellSize: f.cellSize })))
  if (problem) throw new Error(problem)
  const { sceneName, levels: plan } = uvttFloorGroups(files, files.length > 1 && sameShape(files.map((f) => f.map)) ? { unnumbered: 'variants' } : {})
  const maps = plan.map((p) => p.file.map)
  const { at } = floorPlacement(maps)
  // 场景网格 = 角上那份的格子（atlas importUvttFloors 同法）
  const ref = Math.max(0, at.findIndex((p) => p.x === 0 && p.y === 0))
  const cell = plan[ref]!.file.cellSize
  const width = Math.round(Math.max(...plan.map((p, i) => (at[i]!.x + p.file.map.size.x) * cell)))
  const height = Math.round(Math.max(...plan.map((p, i) => (at[i]!.y + p.file.map.size.y) * cell)))
  const walls: Raw[] = [], lights: Raw[] = [], levels: Raw[] = [], left: Kept[] = []
  const images: SceneDraft['images'] = {}
  const counts = { levels: 0, walls: 0, doors: 0, windows: 0, lights: 0, versions: 0 }
  const floors: number[] = []
  const fileLevels: number[] = []
  const versionImages: NonNullable<SceneDraft['versionImages']> = {}
  const byFloor = new Map<number, number[]>()
  plan.forEach((p, i) => byFloor.set(p.floor, [...(byFloor.get(p.floor) ?? []), i]))
  const lightCells: Record<string, number> = {}
  const imageOf = (i: number): DraftImage => ({ bytes: plan[i]!.file.map.image.bytes, type: plan[i]!.file.map.image.type, name: plan[i]!.file.fileName })
  for (const members of byFloor.values()) {
    const i0 = members[0]!
    const levelId = docId()
    const parts = members.map((i) => objectsOf(plan[i]!.file, at[i]!, cell))
    // 版本：第一份是第一版；名字照各自那个词，重名加序号
    const taken = new Set<string>()
    const versions = members.map((i, k): DraftVersion => {
      const want = plan[i]!.variant || `版本 ${k + 1}`
      let name = want, n = 2
      while (taken.has(name.toLowerCase())) name = `${want} ${n++}`
      taken.add(name.toLowerCase())
      return { id: docId(), name, environment: environmentOf(plan[i]!.file) }
    })
    // 完全一样的对象按出现次数配对：第 n 次出现属于「至少出现过 n 次」的那几版
    const groups = new Map<string, Found[][]>()
    parts.forEach((part, k) => {
      for (const f of part.found) {
        const g = groups.get(f.same) ?? members.map(() => [] as Found[])
        g[k]!.push(f); groups.set(f.same, g)
      }
      left.push(...part.left)
    })
    for (const g of groups.values()) {
      for (let n = 0; n < Math.max(...g.map((x) => x.length)); n++) {
        const owners = g.flatMap((x, k) => (x[n] ? [{ k, f: x[n]! }] : []))
        const { f } = owners[0]!
        const id = docId()
        const mine = { kept: owners.map((o) => o.f.kept), ...(owners.length < members.length ? { versions: owners.map((o) => versions[o.k]!.id) } : {}) }
        const doc = { _id: id, ...structuredClone(f.data), levels: [levelId], flags: { [MAP_FLAG]: mine } }
        if (f.kind === 'light') { lightCells[id] = f.cells!; lights.push(doc); counts.lights++ } else { walls.push(doc); counts[`${f.kind}s`]++ }
      }
    }
    const base = members.length > 1 ? plan[i0]!.base ?? t('levels.newName', { n: plan[i0]!.floor + 1 }) : plan[i0]!.name
    levels.push({ _id: levelId, name: base, sort: levels.length, background: { src: null, ...parts[0]!.offset } })
    images[levelId] = imageOf(i0)
    floors.push(plan[i0]!.floor)
    for (const i of members) fileLevels[files.indexOf(plan[i]!.file)] = levels.length - 1
    versionImages[levelId] = { first: versions[0]!, others: members.slice(1).map((i, k) => ({ ...versions[k + 1]!, image: imageOf(i) })) }
    counts.versions += members.length - 1
  }
  counts.levels = levels.length
  const notes: string[] = []
  const outside = left.filter((x) => x.why === '在图片范围外').length
  if (outside) notes.push(`${outside} 处墙 / 门 / 灯在图片范围外（导出时整张画布的墙都带上了，图只截了其中一块），没放；原件里都还在`)
  return {
    name: sceneName,
    data: { name: sceneName, width, height, padding: 0, grid: { type: 1, size: Math.round(cell), ...DEFAULT_SCALE }, flags: { [MAP_FLAG]: { gridCalibrated: true, ...(left.length ? { kept: left } : {}) } }, environment: { darknessLevel: versionImages[String(levels[0]!._id)]!.first.environment!.darkness }, levels, walls, lights },
    images,
    floors,
    fileLevels,
    lightCells,
    versionImages,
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
