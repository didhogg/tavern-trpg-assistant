// 地图页的本机状态（P8-1；不进存档，数据合同 §3「不进存档」）：每个战役当前看哪张图、每张图看哪层、镜头、全知 / 限知、面板开关（「最近看过的地图」12-12 修订去掉）。
// 存 localStorage；读写失败只提示，不影响使用（隐私窗口、存储满）。
import { reactive, watch } from 'vue'

export interface MapCamera { x: number; y: number; zoom: number }
export interface MapViewState {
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
  /** 全知 = 底图；限知 = 玩家版。 */
  sight: 'full' | 'limited'
  /** 左右栏：false = 用户自己收起的（程序不会再自己打开）；null = 按宽度默认（左栏宽档开、中 / 窄档收；右栏开）。只由用户点耳标改（P8-1 修订 §8-1）。 */
  left: boolean | null
  right: boolean | null
  /** 窄档下栏（我的位置 / 详情）展开着没有（null = 默认展开）。同样只由用户改。 */
  bottom: boolean | null
}

const STORAGE_KEY = 'trpg-assistant:map-view-v1'

const blank = (): MapViewState => ({ scene: null, atlas: null, lastScene: {}, atlasOrder: 'manual', levels: {}, cameras: {}, sight: 'full', left: null, right: null, bottom: null })
const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

function sanitize(raw: unknown): MapViewState {
  const out = blank()
  if (!isObject(raw)) return out
  if (typeof raw.scene === 'string') out.scene = raw.scene
  if (typeof raw.atlas === 'string') out.atlas = raw.atlas
  if (isObject(raw.lastScene)) for (const [k, v] of Object.entries(raw.lastScene)) if (typeof v === 'string') out.lastScene[k] = v
  if (raw.atlasOrder === 'name') out.atlasOrder = 'name'
  if (isObject(raw.levels)) for (const [k, v] of Object.entries(raw.levels)) if (typeof v === 'string') out.levels[k] = v
  if (isObject(raw.cameras)) for (const [k, v] of Object.entries(raw.cameras)) if (isObject(v) && [v.x, v.y, v.zoom].every((n) => typeof n === 'number' && Number.isFinite(n))) out.cameras[k] = { x: v.x as number, y: v.y as number, zoom: v.zoom as number }
  if (raw.sight === 'limited') out.sight = 'limited'
  if (typeof raw.left === 'boolean') out.left = raw.left
  if (typeof raw.right === 'boolean') out.right = raw.right
  if (typeof raw.bottom === 'boolean') out.bottom = raw.bottom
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
