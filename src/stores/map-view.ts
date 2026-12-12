// 地图页的本机状态（P8-1；不进存档，数据合同 §3「不进存档」）：每个战役当前看哪张图、每张图看哪层、镜头、全知 / 限知、面板开关。
// 存 localStorage；读写失败只提示，不影响使用（隐私窗口、存储满）。
import { reactive, watch } from 'vue'

export interface MapCamera { x: number; y: number; zoom: number }
export interface MapViewState {
  /** 当前看的地图编号。 */
  scene: string | null
  /** 每张图上次看的楼层。 */
  levels: Record<string, string>
  /** 每张图上次的镜头（像素坐标 + Leaflet 缩放级）。 */
  cameras: Record<string, MapCamera>
  /** 最近看过的地图（新的在前，面包屑 ▾ 用）。 */
  recent: string[]
  /** 全知 = 底图；限知 = 玩家版。 */
  sight: 'full' | 'limited'
  /** 左右栏开着没有（null = 跟屏宽默认：宽屏开、小窗收）。 */
  left: boolean | null
  right: boolean | null
}

const STORAGE_KEY = 'trpg-assistant:map-view-v1'
const RECENT_MAX = 8

const blank = (): MapViewState => ({ scene: null, levels: {}, cameras: {}, recent: [], sight: 'full', left: null, right: null })
const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

function sanitize(raw: unknown): MapViewState {
  const out = blank()
  if (!isObject(raw)) return out
  if (typeof raw.scene === 'string') out.scene = raw.scene
  if (isObject(raw.levels)) for (const [k, v] of Object.entries(raw.levels)) if (typeof v === 'string') out.levels[k] = v
  if (isObject(raw.cameras)) for (const [k, v] of Object.entries(raw.cameras)) if (isObject(v) && [v.x, v.y, v.zoom].every((n) => typeof n === 'number' && Number.isFinite(n))) out.cameras[k] = { x: v.x as number, y: v.y as number, zoom: v.zoom as number }
  if (Array.isArray(raw.recent)) out.recent = raw.recent.filter((x): x is string => typeof x === 'string').slice(0, RECENT_MAX)
  if (raw.sight === 'limited') out.sight = 'limited'
  if (typeof raw.left === 'boolean') out.left = raw.left
  if (typeof raw.right === 'boolean') out.right = raw.right
  return out
}

function loadAll(): Record<string, MapViewState> {
  if (typeof localStorage === 'undefined') return {}
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as unknown
    return isObject(raw) ? Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, sanitize(v)])) : {}
  } catch (err) {
    console.warn('[trpg-assistant] 读取地图本机状态失败', err)
    return {}
  }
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
export function mapViewOf(ownerKey: string): MapViewState {
  if (!all[ownerKey]) all[ownerKey] = blank()
  return all[ownerKey]
}

/** 记一次「看了这张图」。 */
export function noteRecent(state: MapViewState, sceneId: string): void {
  state.recent = [sceneId, ...state.recent.filter((x) => x !== sceneId)].slice(0, RECENT_MAX)
}
