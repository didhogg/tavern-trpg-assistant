// 本机偏好（只存 localStorage，不进战役存档，驾驶员 12-17 裁决）：
//   ① 全局：当前工具集与自定义工具集（activeToolSetId / customToolSets）；
//   ② 按图（sceneId）记的「网格显示」选择（M4 的要素勾选会复用同一份存法）。
// 坏数据一律丢弃，读写都包 try/catch：存不了不影响使用。
import { reactive, watch } from 'vue'
import { blankPrefs, sanitizePrefs, type ToolPrefs } from './tool-sets'

const TOOLS_KEY = 'trpg-assistant:map-tools-v1'
const SCENE_KEY = 'trpg-assistant:map-scene-local-v1'
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

function read(key: string): unknown {
  try { return typeof localStorage === 'undefined' ? null : JSON.parse(localStorage.getItem(key) ?? 'null') } catch (e) { console.warn('[trpg-assistant] 读取地图本机偏好失败', e); return null }
}
function write(key: string, v: unknown): void {
  try { if (typeof localStorage !== 'undefined') localStorage.setItem(key, JSON.stringify(v)) } catch (e) { console.warn('[trpg-assistant] 保存地图本机偏好失败', e) }
}

export const toolPrefs = reactive<ToolPrefs>(sanitizePrefs(read(TOOLS_KEY)))
export function setToolPrefs(next: ToolPrefs): void { toolPrefs.activeToolSetId = next.activeToolSetId; toolPrefs.customToolSets = next.customToolSets }
export function resetToolPrefs(): void { setToolPrefs(blankPrefs()) }
watch(toolPrefs, () => write(TOOLS_KEY, { activeToolSetId: toolPrefs.activeToolSetId, customToolSets: toolPrefs.customToolSets }), { deep: true })

/** 每张图自己的「网格显示」：true 显 / false 藏 / 没记录 = 按图的默认。 */
function loadScene(): Record<string, boolean> {
  const raw = read(SCENE_KEY)
  const out: Record<string, boolean> = {}
  if (isObj(raw) && isObj(raw.grid)) for (const [k, v] of Object.entries(raw.grid)) if (typeof v === 'boolean') out[k] = v
  return out
}
export const gridChoice = reactive<Record<string, boolean>>(loadScene())
watch(gridChoice, () => write(SCENE_KEY, { grid: gridChoice }), { deep: true })
export const setGridChoice = (sceneId: string, on: boolean): void => { gridChoice[sceneId] = on }
export const clearGridChoice = (sceneId: string): void => { delete gridChoice[sceneId] }

/** 光影（单元 3C）：开关和画质只记在这台设备，不进存档。 */
export type LightQuality = 'saver' | 'balanced' | 'high'
const LIGHT_KEY = 'trpg-assistant:map-light-v1'
const savedLight = read(LIGHT_KEY)
export const lightPrefs = reactive<{ on: boolean; /** 图里已经画好光影的那些图单独一个开关。 */ baked: boolean; quality: LightQuality }>({
  on: !(isObj(savedLight) && savedLight.on === false),
  baked: isObj(savedLight) && savedLight.baked === true,
  quality: isObj(savedLight) && (savedLight.quality === 'saver' || savedLight.quality === 'high') ? savedLight.quality : 'balanced',
})
watch(lightPrefs, () => write(LIGHT_KEY, { on: lightPrefs.on, baked: lightPrefs.baked, quality: lightPrefs.quality }), { deep: true })
/** 上次给灯设的范围（尺）：下一盏照它放。坏数据当没有。 */
const RANGE_KEY = 'trpg-assistant:map-light-range-v1'
const savedRange = read(RANGE_KEY)
const reach = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v < 100_000
export const lightRange = reactive<{ last: { bright: number; dim: number } | null }>({ last: isObj(savedRange) && reach(savedRange.bright) && reach(savedRange.dim) ? { bright: savedRange.bright, dim: savedRange.dim } : null })
/** null = 忘掉。 */
export function rememberRange(range: { bright: number; dim: number } | null): void { lightRange.last = range; write(RANGE_KEY, range) }
/** 这次打开里的状况，不存：这台设备画不出（一直灰着）；这一张图画不出（换图再试）；撑不住时临时降到的画质。 */
export const lightState = reactive<{ unsupported: boolean; failed: string; lowered: LightQuality | null; scene: string }>({ unsupported: false, failed: '', lowered: null, scene: '' })
/** 现在看的是哪张图：换了图，上一张的降档和「画不出」作废。画布换图时整个重建，所以记在这里认。 */
export function lightScene(scene: string): void { if (lightState.scene !== scene) Object.assign(lightState, { scene, failed: '', lowered: null }) }
/** 这张图的 ◐ 归哪个开关：图里画好光影的默认关，和别的图互不影响。 */
export const lightKey = (facts: { baked: boolean } | null): 'on' | 'baked' => (facts?.baked ? 'baked' : 'on')
/** ◐ 灰着时写的原因；能画 = 空。 */
export const lightBlocked = (scene: string): string => (lightState.unsupported ? '这台设备画不出光影' : lightState.failed === scene ? '这张图画不出光影' : '')
