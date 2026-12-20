// VTT 场景的坐标（P8-5B1 §8B）：官方场景里的墙、图块、绘图、图钉都用「整张画布」的坐标（含四周的留边 padding），
//   背景图画在画布里的 (sceneX, sceneY) 处。插件画布把背景图的左上角当 (0, 0)，所以场景物件要减去这个偏移才对得上背景。
//   留边：padding × 场景宽（高）向上取整到整格（官方 Scene.getDimensions 的做法：留边是格子大小的整数倍）。
import type { SceneData } from './data'

type Doc = Record<string, unknown>
const isObject = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
const num = (v: unknown, d = 0): number => (typeof v === 'number' && Number.isFinite(v) ? v : d)

export interface SceneRect { x: number; y: number; width: number; height: number }
/** 背景图在整张画布里的位置（官方场景才有 padding / grid.size；没有的 = 0，物件坐标就是背景像素）。 */
export function sceneRectOf(scene: Pick<SceneData, 'width' | 'height'> & { padding?: unknown; grid?: unknown }): SceneRect {
  const width = num(scene.width), height = num(scene.height)
  const size = isObject(scene.grid) ? num(scene.grid.size) : 0
  const padding = num(scene.padding)
  if (!(size > 0) || !(padding > 0)) return { x: 0, y: 0, width, height }
  return { x: Math.ceil((width * padding) / size) * size, y: Math.ceil((height * padding) / size) * size, width, height }
}

/** 场景里一个图块（官方 Tile）画布需要的事实：左上角、大小（场景像素，已减去留边偏移）、旋转（度）、透明度、隐藏、贴图地址、叠放顺序。读不懂的 = null。 */
export interface SceneTile { id: string; x: number; y: number; width: number; height: number; rotation: number; alpha: number; hidden: boolean; src: string; order: [number, number]; levels: string[] }
export function sceneTilesOf(scene: SceneData & { padding?: unknown; grid?: unknown; tiles?: unknown }): SceneTile[] {
  const r = sceneRectOf(scene)
  const list = Array.isArray(scene.tiles) ? scene.tiles : []
  const out: SceneTile[] = []
  for (const [i, t] of list.entries()) {
    if (!isObject(t)) continue
    const width = num(t.width), height = num(t.height)
    if (!(width > 0) || !(height > 0)) continue
    const tex = isObject(t.texture) ? t.texture : {}
    out.push({
      id: typeof t._id === 'string' ? t._id : `#${i}`,
      x: num(t.x) - r.x, y: num(t.y) - r.y, width, height,
      rotation: num(t.rotation), alpha: Math.min(1, Math.max(0, num(t.alpha, 1))), hidden: t.hidden === true,
      src: typeof tex.src === 'string' ? tex.src : '',
      order: [num(t.elevation), num(t.sort, i)],
      levels: Array.isArray(t.levels) ? t.levels.filter((x): x is string => typeof x === 'string') : [],
    })
  }
  // 叠放：低的在下（官方按 elevation 再按 sort）
  return out.sort((a, b) => a.order[0] - b.order[0] || a.order[1] - b.order[1])
}
/** 这个图块属于不属于这一层（官方 levels 空 = 每一层都有）。 */
export const tileOnLevel = (t: Pick<SceneTile, 'levels'>, level: string): boolean => !t.levels.length || t.levels.includes(level)
