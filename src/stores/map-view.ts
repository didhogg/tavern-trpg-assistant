// 地图页的本机状态（P8-1；不进存档，数据合同 §3「不进存档」）：每个战役当前看哪张图、每张图看哪层、镜头、全知 / 限知、面板开关（「最近看过的地图」12-12 修订去掉）。
// 存 localStorage；读写失败只提示，不影响使用（隐私窗口、存储满）。
import { reactive, ref, watch } from 'vue'
import { z } from 'zod'
import { groupSchema, positionSchema } from '../core/map/data'
import { MAX_PIN_HISTORY, type PositionChange } from '../core/map/positions'

const historyEntry = z.object({
  focus: z.string(), change: z.object({
    positions: z.array(positionSchema), groups: z.array(groupSchema),
    absent: z.array(z.enum(['groups', 'positions'])).optional(),
    clear: z.array(z.string()), remove: z.array(z.string()),
  }),
})

export interface MapCamera { x: number; y: number; zoom: number }
export interface MapViewState {
  focus: string
  snapPlaces: boolean
  ringWhileAdjusting: boolean
  posHistory: Array<{ focus: string; change: PositionChange }>
  /** 当前看的地图编号。 */
  scene: string | null
  /** 当前地图集编号（UNIT 2a 补；null = 按当前地图算 / 第一个集）。 */
  atlas: string | null
  /** 每个地图集上次看的图（[加载地图集] 回到这里）。 */
  lastScene: Record<string, string>
  /** 地图集管理弹窗里地图集怎么排：手动（官方 sort）/ 按名称。 */
  atlasOrder: 'manual' | 'name'
  /** 每张图上次看的楼层。 */
  levels: Record<string, string>
  /** 每张图上次的镜头（像素坐标 + Leaflet 缩放级）。 */
  cameras: Record<string, MapCamera>
  /** 视频底图的循环、静音（按图记在本机，不写存档；设计 §8.1，驾驶员 12-20 第 4 项）。没记过 = 循环开、静音开。 */
  video: Record<string, { loop: boolean; mute: boolean }>
  /** 全知 = 底图；限知 = 玩家版。 */
  sight: 'full' | 'limited'
  /** 左右栏：false = 用户自己收起的（程序不会再自己打开）；null = 按宽度默认（左栏宽档开、中 / 窄档收；右栏开）。只由用户点耳标改（P8-1 修订 §8-1）。 */
  left: boolean | null
  right: boolean | null
  /** 窄档下栏（我的位置 / 详情）展开着没有（null = 默认展开）。同样只由用户改。 */
  bottom: boolean | null
  /** 左右栏用户亲手拖出的宽度（P8-3 A1；null = 默认）。窗口变窄只临时压窄显示，不改这里。 */
  leftWidth: number | null
  rightWidth: number | null
  /** 贴底工作台用户拖出的高度（P8-3 A2；null = 默认）。 */
  benchHeight: number | null
  /** 顶左工具丸收起了没有（P8-3 1A，设计 §3.3）：宽 / 中窄档与极窄档分别记；null = 按档默认（宽 / 中窄展开，极窄收起）。 */
  toolCollapsedWide: boolean | null
  toolCollapsedNarrow: boolean | null
  /** 极窄档下栏三态（设计 §4.5）：collapsed = 40px 摘要条，half = 默认半展，expanded = 高展；null = 默认半展。 */
  sheetState: 'collapsed' | 'half' | 'expanded' | null
  /** 下栏用户拖出的高度占地图页高的比例（0.1–0.65）；null = 默认 36%。 */
  sheetRatio: number | null
  /** 地图页界面态（UNIT 0，驾驶员 12-12：切页面 / 关插件窗口再回来，界面停在上次的样子）。 */
  ui: MapUiState
  /** 地图页看本战役还是地图库（P8-L1 L-A；每个战役各记各的，切页面、刷新都记得）。 */
  space: 'campaign' | 'library'
  /** 「暂不升级，且不再提醒这一版」（P8-L1 L-B）：底本图编号 → 不再提醒的版本身份。 */
  skipNewer: Record<string, string>
  /** 「暂不升级」旧存档迁入地图库（L-C，设计补稿第 7 条）：这个战役不再自动弹预览。 */
  skipMigrate: boolean
}

/** 选中的东西：哪种（详情种类登记表的 kind；'party' = 我的位置图钉）、编号、在哪张图上（换图就清掉）。 */
export interface MapSelection { kind: string; id: string; scene: string }
export interface MapUiState {
  leftTab: string | null
  /** 每个左栏标签自己的搜索字。 */
  queries: Record<string, string>
  /** 地图树收起的节点。 */
  collapsed: string[]
  /** 中 / 窄档左栏临时盖出来没有（宽度换档才收回）。 */
  peek: boolean
  /** 左栏 / 右栏的滚动位置（按位置名）。 */
  scroll: Record<string, number>
  /** 正在用的工具（工具登记表 id）。 */
  tool: string | null
  /** 开着的工作台、压成细条没有。 */
  workbench: string | null
  folded: boolean
  /** 放「我的位置」中（顶中引导条）。 */
  picking: boolean
  selected: MapSelection | null
  /** 每种东西上次看的详情标签。 */
  detailTab: Record<string, string>
  /** 要素标签（UNIT 3）：每张图藏起来的图层 / 分类（键 = 图层编号，或「图层编号|分类」）。 */
  hidden: Record<string, string[]>
  /** 只看：每张图里画出来当背景、点不中的图层 / 分类 / 图块那一组（键同 hidden）；没有记录 = 全都点得中。 */
  behind: Record<string, string[]>
  /** 每张图存下的镜片（一组开关的快照）；lens = 每张图当前选的镜片名（显示用）。 */
  lenses: Record<string, Array<{ name: string; hidden: string[] }>>
  lens: Record<string, string>
  /** 批量清单在看哪一层（每张图各记各的）。 */
  batch: Record<string, string>
  /** 右栏「附近」每张图各记各的看法（M4 B3，只在本机，不进存档）：半径（占图宽的比例）、不看的图层（类别筛选）、折起的组（图层编号）。 */
  nearby: Record<string, NearbyView>
}
export interface NearbyView { radius?: number; off?: string[]; fold?: string[] }

const STORAGE_KEY = 'trpg-assistant:map-view-v1'

const blankUi = (): MapUiState => ({ leftTab: null, queries: {}, collapsed: [], peek: false, scroll: {}, tool: null, workbench: null, folded: false, picking: false, selected: null, detailTab: {}, hidden: {}, behind: {}, lenses: {}, lens: {}, batch: {}, nearby: {} })
const blank = (): MapViewState => ({ focus: 'party', snapPlaces: true, ringWhileAdjusting: true, posHistory: [], scene: null, atlas: null, lastScene: {}, atlasOrder: 'manual', levels: {}, cameras: {}, video: {}, sight: 'full', left: null, right: null, bottom: null, leftWidth: null, rightWidth: null, benchHeight: null, toolCollapsedWide: null, toolCollapsedNarrow: null, sheetState: null, sheetRatio: null, ui: blankUi(), space: 'campaign', skipNewer: {}, skipMigrate: false })
const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const str = (v: unknown): string | null => (typeof v === 'string' && v ? v : null)
function strings<T>(v: unknown, keep: (x: unknown) => x is T): Record<string, T> {
  const out: Record<string, T> = {}
  if (isObject(v)) for (const [k, x] of Object.entries(v)) if (keep(x)) out[k] = x
  return out
}

export function sanitizeUi(raw: unknown): MapUiState {
  const out = blankUi()
  if (!isObject(raw)) return out
  out.leftTab = str(raw.leftTab)
  out.queries = strings(raw.queries, (x): x is string => typeof x === 'string')
  if (Array.isArray(raw.collapsed)) out.collapsed = raw.collapsed.filter((x): x is string => typeof x === 'string')
  out.peek = raw.peek === true
  out.scroll = strings(raw.scroll, (x): x is number => typeof x === 'number' && Number.isFinite(x) && x >= 0)
  out.tool = str(raw.tool)
  out.workbench = str(raw.workbench)
  out.folded = raw.folded === true
  out.picking = raw.picking === true
  const sel = raw.selected
  if (isObject(sel) && str(sel.kind) && str(sel.id) && str(sel.scene)) out.selected = { kind: sel.kind as string, id: sel.id as string, scene: sel.scene as string }
  out.detailTab = strings(raw.detailTab, (x): x is string => typeof x === 'string' && !!x)
  const keys = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string')
  out.hidden = strings(raw.hidden, keys)
  out.behind = strings(raw.behind, keys)
  if (isObject(raw.lenses)) for (const [k, v] of Object.entries(raw.lenses)) if (Array.isArray(v)) out.lenses[k] = v.filter((x): x is { name: string; hidden: string[] } => isObject(x) && !!str(x.name) && keys(x.hidden)).map((x) => ({ name: x.name, hidden: [...x.hidden] }))
  out.lens = strings(raw.lens, (x): x is string => typeof x === 'string' && !!x)
  out.batch = strings(raw.batch, (x): x is string => typeof x === 'string' && !!x)
  if (isObject(raw.nearby)) for (const [k, v] of Object.entries(raw.nearby)) {
    if (!isObject(v)) continue
    const item: NearbyView = {}
    if (typeof v.radius === 'number' && Number.isFinite(v.radius) && v.radius > 0 && v.radius <= 1) item.radius = v.radius
    if (keys(v.off)) item.off = [...v.off]
    if (keys(v.fold)) item.fold = [...v.fold]
    out.nearby[k] = item
  }
  return out
}

function sanitize(raw: unknown): MapViewState {
  const out = blank()
  if (!isObject(raw)) return out
  if (typeof raw.focus === 'string' && /^(party|(person|group):.+)$/.test(raw.focus)) out.focus = raw.focus
  out.snapPlaces = raw.snapPlaces !== false
  out.ringWhileAdjusting = raw.ringWhileAdjusting !== false
  if (Array.isArray(raw.posHistory)) out.posHistory = raw.posHistory.slice(-MAX_PIN_HISTORY).flatMap(entry => {
    const parsed = historyEntry.safeParse(entry)
    return parsed.success ? [parsed.data] : []
  })
  if (typeof raw.scene === 'string') out.scene = raw.scene
  if (typeof raw.atlas === 'string') out.atlas = raw.atlas
  if (isObject(raw.lastScene)) for (const [k, v] of Object.entries(raw.lastScene)) if (typeof v === 'string') out.lastScene[k] = v
  if (raw.atlasOrder === 'name') out.atlasOrder = 'name'
  if (isObject(raw.levels)) for (const [k, v] of Object.entries(raw.levels)) if (typeof v === 'string') out.levels[k] = v
  if (isObject(raw.cameras)) for (const [k, v] of Object.entries(raw.cameras)) if (isObject(v) && [v.x, v.y, v.zoom].every((n) => typeof n === 'number' && Number.isFinite(n))) out.cameras[k] = { x: v.x as number, y: v.y as number, zoom: v.zoom as number }
  if (isObject(raw.video)) for (const [k, v] of Object.entries(raw.video)) if (isObject(v) && typeof v.loop === 'boolean' && typeof v.mute === 'boolean') out.video[k] = { loop: v.loop, mute: v.mute }
  if (raw.sight === 'limited') out.sight = 'limited'
  if (typeof raw.left === 'boolean') out.left = raw.left
  if (typeof raw.right === 'boolean') out.right = raw.right
  if (typeof raw.bottom === 'boolean') out.bottom = raw.bottom
  if (typeof raw.leftWidth === 'number' && Number.isFinite(raw.leftWidth) && raw.leftWidth > 0) out.leftWidth = raw.leftWidth
  if (typeof raw.rightWidth === 'number' && Number.isFinite(raw.rightWidth) && raw.rightWidth > 0) out.rightWidth = raw.rightWidth
  if (typeof raw.benchHeight === 'number' && Number.isFinite(raw.benchHeight) && raw.benchHeight > 0) out.benchHeight = raw.benchHeight
  if (typeof raw.toolCollapsedWide === 'boolean') out.toolCollapsedWide = raw.toolCollapsedWide
  if (typeof raw.toolCollapsedNarrow === 'boolean') out.toolCollapsedNarrow = raw.toolCollapsedNarrow
  if (raw.sheetState === 'collapsed' || raw.sheetState === 'half' || raw.sheetState === 'expanded') out.sheetState = raw.sheetState
  if (typeof raw.sheetRatio === 'number' && Number.isFinite(raw.sheetRatio) && raw.sheetRatio >= 0.1 && raw.sheetRatio <= 0.65) out.sheetRatio = raw.sheetRatio
  out.ui = sanitizeUi(raw.ui)
  if (raw.space === 'library') out.space = 'library'
  out.skipNewer = strings(raw.skipNewer, (x): x is string => typeof x === 'string' && !!x)
  out.skipMigrate = raw.skipMigrate === true
  return out
}

/**
 * 本机状态读得出来没有（P8-5E 可见性）：ok = 读到了；fresh = 第一次用 / 没有记录（按既有默认：全知）；
 * failed = 本机存储读不出来（隐私窗口、被禁、内容损坏）。读不出来时不能把「没读到」当成「全知」：新建的状态按安全的限知起步，可以 retryViewLoad() 重读。
 */
export type ViewLoad = 'ok' | 'fresh' | 'failed'
export const viewLoad = ref<ViewLoad>('ok')
function loadAll(): Record<string, MapViewState> {
  viewLoad.value = 'ok'
  if (typeof localStorage === 'undefined') { viewLoad.value = 'failed'; return {} }
  try {
    const text = localStorage.getItem(STORAGE_KEY)
    if (text === null) { viewLoad.value = 'fresh'; return {} }
    const raw = JSON.parse(text) as unknown
    if (!isObject(raw)) { viewLoad.value = 'failed'; return {} }
    return Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, sanitize(v)]))
  } catch (err) {
    console.warn('[trpg-assistant] 读取地图本机状态失败', err)
    viewLoad.value = 'failed'
    return {}
  }
}
/** 重读本机状态（读失败后可重试）：读成功就换上读到的，没读成功仍是限知。已经在内存里改过的当前战役状态不丢（以内存为准补上读到的其余战役）。 */
export function retryViewLoad(): ViewLoad {
  const fresh = loadAll()
  for (const [k, v] of Object.entries(fresh)) if (!all[k]) all[k] = v
  return viewLoad.value
}

const all = reactive<Record<string, MapViewState>>(loadAll())
let timer: ReturnType<typeof setTimeout> | undefined
watch(all, () => {
  if (timer !== undefined) clearTimeout(timer)
  timer = setTimeout(() => {
    if (typeof localStorage === 'undefined') return
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(all)) } catch (err) { console.warn('[trpg-assistant] 保存地图本机状态失败', err) }
  }, 300)
}, { deep: true })

/** 某个战役（按归属键）的地图本机状态；没有就建一份。 */
export { sanitize as sanitizeMapView }

export function mapViewOf(ownerKey: string): MapViewState {
  if (!all[ownerKey]) { const b = blank(); if (viewLoad.value === 'failed') b.sight = 'limited'; all[ownerKey] = b }
  return all[ownerKey]
}
/** 某个战役现在是全知还是限知（地图页以外的入口读这一个；按战役 ownerKey，不用地图库的临时视角代替）。没有战役 = null：调用方先等，不能把没有当全知。 */
export const sightOf = (ownerKey: string | null): 'full' | 'limited' | null => (ownerKey ? mapViewOf(ownerKey).sight : null)
