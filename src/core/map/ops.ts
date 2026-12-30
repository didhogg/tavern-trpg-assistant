// 地图块的增删改（P8-1）：纯函数，输入存档里的原样 map 段，交回要写回的新 map 段。
// 场景本身的字段由调用方先交结算小窗官方 Scene 类洗过（stores/map.ts）；这里只管放进去 / 拿出来 / 改插件 flags。
// 只替换动到的那几个数组，map 段里其它键（包括读不懂的）原样留着。
import { MAP_FLAG } from './data'
import { dropSceneSources } from './sources/records'
import { mapBlockOf, readMap, type MapBlock, type SceneData } from './data'
import { effectiveParents } from './tree'
import { settleGone } from './cut'
import { withSceneFlag } from './scene-flag'

export { withSceneFlag }

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const idOf = (v: unknown): string | null => (isObject(v) && typeof v._id === 'string' ? v._id : null)

/** 只把改动的键盖到原 map 段上。 */
function patch(raw: unknown, changes: Partial<MapBlock>): Record<string, unknown> {
  return { ...(isObject(raw) ? raw : {}), ...changes }
}

/** 加一张图（已洗过的场景）。编号已存在 = 报错，不覆盖。 */
export function addScene(raw: unknown, scene: SceneData): Record<string, unknown> {
  const { block } = mapBlockOf(raw)
  if (block.scenes.some((s) => idOf(s) === scene._id)) throw new Error(`地图编号重复：${scene._id}`)
  return patch(raw, { scenes: [...block.scenes, scene] })
}

/** 换掉一张图（已洗过的场景，按编号找）。 */
/** 只改一层的插件标记里“探索图”这一格；别的原样。 */
export function withExploredRef(raw: unknown, sceneId: string, levelId: string, ref: string | null): Record<string, unknown> {
  const scene = mapBlockOf(raw).block.scenes.find((s) => idOf(s) === sceneId) as (Record<string, unknown> & { levels?: Array<Record<string, unknown> & { _id?: string; flags?: Record<string, unknown> }> }) | undefined
  if (!scene) return raw as Record<string, unknown>
  const levels = (scene.levels ?? []).map((l) => {
    if (l._id !== levelId) return l
    const flags = (l.flags ?? {}), mine = { ...((flags[MAP_FLAG] ?? {}) as Record<string, unknown>) }
    if (ref) mine.explored = ref
    else delete mine.explored
    return { ...l, flags: { ...flags, [MAP_FLAG]: mine } }
  })
  return replaceScene(raw, { ...scene, levels } as unknown as SceneData)
}
export function replaceScene(raw: unknown, scene: SceneData): Record<string, unknown> {
  const { block } = mapBlockOf(raw)
  let hit = false
  const scenes = block.scenes.map((s) => { if (idOf(s) === scene._id) { hit = true; return scene } return s })
  if (!hit) throw new Error(`找不到地图：${scene._id}`)
  return patch(raw, { scenes })
}

/**
 * 删一张图（驾驶员 12-12：下级上移一级）：直接下级的 parent 改成被删图的上级（被删的是顶层 → 下级变顶层）；
 * 指向被删图的位置删掉（队伍变「还没放」）。交回新 map 段和被改了上级的下级编号（调用方再交官方洗；flags 改动官方原样收）。
 */
function dropScene(raw: unknown, id: string): { map: Record<string, unknown>; movedUp: string[] } {
  const { block } = mapBlockOf(raw)
  const target = block.scenes.find((s) => idOf(s) === id)
  if (!target) throw new Error(`找不到地图：${id}`)
  const parents = effectiveParents(readMap(raw).view.scenes)
  const up = parents.get(id) ?? null
  const movedUp: string[] = []
  const scenes = block.scenes.filter((s) => idOf(s) !== id).map((s) => {
    const sid = idOf(s)
    if (!sid || parents.get(sid) !== id) return s
    movedUp.push(sid)
    return withSceneFlag(s as Record<string, unknown>, 'parent', up ?? undefined)
  })
  const positions = block.positions.filter((p) => !(isObject(p) && p.scene === id))
  // 这张图的要素图层一起删（UNIT 3；图层只属于一张图）
  const layers = block.layers.filter((l) => !(isObject(l) && l.scene === id))
  // 来源记录（F3）：只用在这张图上的一起删；还挂在别的图上的只去掉这张图的用途（原件在资产库，别处还在用的不受影响）
  return { map: dropSceneSources(patch(raw, { scenes, positions, layers }), id), movedUp }
}
/** 删一张图：关联两头断开、挂接去掉、笔记里放着的表跟着去掉（cut.ts）。withNotes = 上面的笔记也删（还放在别处的不删）。 */
export function deleteScene(raw: unknown, id: string, opts: { withNotes?: boolean } = {}): { map: Record<string, unknown>; movedUp: string[] } {
  const r = dropScene(raw, id)
  return { ...r, map: settleGone(raw, r.map, opts) }
}

/** 一张图名下所有下级（孙图也算），不含它自己。 */
export function descendantsOf(raw: unknown, id: string): string[] {
  const parents = effectiveParents(readMap(raw).view.scenes)
  const out: string[] = []
  const walk = (at: string): void => { for (const [sid, up] of parents) if (up === at && !out.includes(sid)) { out.push(sid); walk(sid) } }
  walk(id)
  return out
}

/** 连同下级一起删（D13-A「同时删除下级 N 张子地图」）：这张图和它名下所有图一并去掉，位置、图层、来源记录同 deleteScene；别的图不动。 */
export function deleteSceneTree(raw: unknown, id: string, opts: { withNotes?: boolean } = {}): { map: Record<string, unknown>; removed: string[] } {
  const all = [...descendantsOf(raw, id).reverse(), id]
  let map: Record<string, unknown> = isObject(raw) ? raw : {}
  for (const sid of all) map = dropScene(map, sid).map
  return { map: settleGone(raw, map, opts), removed: all }
}

/** 某人（who）的位置：替换原来那条（P8-1 修订 §8-4：记 图 + 层 + 点；point 没有 = 只知道在这张图里，旧数据）。 */
export function setPosition(raw: unknown, who: string, at: { at?: string; radius?: number; scene: string; level?: string; point?: { x: number; y: number } }): Record<string, unknown> {
  const { block } = mapBlockOf(raw)
  const rest = block.positions.filter((p) => !(isObject(p) && p.who === who))
  // 收在这个标记里的棋子跟着标记走，改位置不许丢
  const folded = (block.positions.find((p) => isObject(p) && p.who === who) as { folded?: unknown } | undefined)?.folded
  return patch(raw, { positions: [...rest, { ...(folded ? { folded } : {}), who, scene: at.scene, ...(at.at ? { at: at.at } : {}), ...(at.radius ? { radius: at.radius } : {}), ...(at.level ? { level: at.level } : {}), ...(at.point ? { point: { x: at.point.x, y: at.point.y } } : {}) }] })
}

/** 清掉某人的位置。 */
export function clearPosition(raw: unknown, who: string): Record<string, unknown> {
  const { block } = mapBlockOf(raw)
  return patch(raw, { positions: block.positions.filter((p) => !(isObject(p) && p.who === who)) })
}

