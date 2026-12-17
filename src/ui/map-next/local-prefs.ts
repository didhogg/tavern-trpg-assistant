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
