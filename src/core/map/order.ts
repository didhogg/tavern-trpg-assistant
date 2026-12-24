// 手动顺序（P8-4 4A，设计 A0 规则 4 / A2 / A3）：同级地图和地图集的前后，写官方 Scene.sort / Folder.sort，不改存档结构。
//   纯函数：交回新 map 段 + 改了的图编号（调用方逐张交官方洗，再一次写入）。
//   「手动 / 按名称」只是看的方式（tree.ts 的 SortMode）；这里的重排永远按手动顺序算（sort，相同再按名字），
//   第一次调顺序（sort 全相同）时先按名字排好当起点，不打乱。
import { atlasOfFolder, atlasOfScene, mapScenes, moveSceneToAtlas, scenesIn } from './atlas'
import { readMap, type FolderData, type SceneData } from './data'
import { withSceneFlag } from './ops'
import { canSetParent, effectiveParents, siblingCmp } from './tree'

/** 同一上级下的位置：放在 before 这张同级图之前；before = null = 放在末尾。 */
export interface Slot { parent: string | null; before: string | null; /** 放在最外层时，放进哪个文件夹（地图集自己，或里面的一个章节）；不给 = 不动。 */ folder?: string }
export type Step = 'up' | 'down' | 'first' | 'last'

/** 手动顺序下，atlas 这批图里某个上级名下的全部同级图（含 id 自己），按显示顺序。 */
export function siblingsUnder(scenes: readonly SceneData[], parent: string | null): SceneData[] {
  const parents = effectiveParents(scenes)
  return scenes.filter((s) => (parents.get(s._id) ?? null) === parent).sort(siblingCmp('manual'))
}

/** 和它排在一起的：同一个上级下面的；都在最外层时，还要在同一个章节里。 */
export function peersOf(scenes: readonly SceneData[], id: string): SceneData[] {
  const me = scenes.find((s) => s._id === id), parent = currentParent(scenes, id), all = siblingsUnder(scenes, parent)
  return parent === null ? all.filter((s) => (s.folder ?? null) === (me?.folder ?? null)) : all
}

/** 一张图现在的上级（孤儿、成环 = 顶层）。 */
export const currentParent = (scenes: readonly SceneData[], id: string): string | null => effectiveParents(scenes).get(id) ?? null

/** 上移 / 下移 / 最前 / 最后 要落到哪里；已经在头 / 尾（或只有一个）= null（没有动作）。 */
export function stepSlot(scenes: readonly SceneData[], id: string, step: Step): Slot | null {
  const parent = currentParent(scenes, id)
  const sibs = peersOf(scenes, id)
  const at = sibs.findIndex((s) => s._id === id)
  if (at < 0 || sibs.length < 2) return null
  const rest = sibs.filter((s) => s._id !== id)
  if (step === 'first') return at === 0 ? null : { parent, before: rest[0]!._id }
  if (step === 'last') return at === sibs.length - 1 ? null : { parent, before: null }
  if (step === 'up') return at === 0 ? null : { parent, before: sibs[at - 1]!._id }
  return at === sibs.length - 1 ? null : { parent, before: sibs[at + 2]?._id ?? null }
}

/** 菜单「移到指定位置…」的候选：同一上级下的全部同级（含被搜索隐藏的），首项「放在最前」，其余「放在『X』之后」。 */
export interface PositionChoice { label: string; slot: Slot; /** 已经是现在的位置 */ here: boolean }
export function positionChoices(scenes: readonly SceneData[], id: string): PositionChoice[] {
  const parent = currentParent(scenes, id)
  const sibs = peersOf(scenes, id)
  const rest = sibs.filter((s) => s._id !== id)
  const at = sibs.findIndex((s) => s._id === id)
  const out: PositionChoice[] = [{ label: '放在最前', slot: { parent, before: rest[0]?._id ?? null }, here: at === 0 }]
  rest.forEach((s, i) => out.push({ label: `放在「${s.name}」之后`, slot: { parent, before: rest[i + 1]?._id ?? null }, here: at === i + 1 }))
  return out
}

/** 把一张图放到 slot：必要时改上级，并重写目标上级名下全部同级的 sort（100、200…）。位置和上级都没变 = changed 为空。 */
export function placeScene(raw: unknown, id: string, slot: Slot): { map: Record<string, unknown>; changed: string[] } {
  const view = readMap(raw).view
  const me = view.scenes.find((s) => s._id === id)
  if (!me) throw new Error(`找不到地图：${id}`)
  const inAtlas = scenesIn(view, atlasOfScene(view, me))
  if (slot.parent !== null && !inAtlas.some((s) => s._id === slot.parent)) throw new Error('上级地图要在同一个地图集里')
  if (!canSetParent(inAtlas, id, slot.parent)) throw new Error('不能挂到自己的子地图下')
  if (slot.before === id) throw new Error('不能放在自己之前')
  if (slot.folder && atlasOfFolder(view, slot.folder) !== atlasOfScene(view, me)) throw new Error('要放的章节不在这个地图集里')
  const rebox = slot.parent === null && !!slot.folder && me.folder !== slot.folder
  const sibs = siblingsUnder(inAtlas, slot.parent).filter((s) => s._id !== id)
  let at = sibs.length
  if (slot.before !== null) {
    at = sibs.findIndex((s) => s._id === slot.before)
    if (at < 0) throw new Error('目标位置已经不在这一级里')
  }
  const list = [...sibs.slice(0, at), me, ...sibs.slice(at)]
  const oldParent = currentParent(inAtlas, id)
  const reparent = oldParent !== slot.parent
  // 原地放回去（上级和先后都没变）= 什么都不写，sort 全相同的起点也不被改动
  if (!reparent && !rebox && siblingsUnder(inAtlas, slot.parent).every((s, i) => s._id === list[i]!._id)) return { map: raw as Record<string, unknown>, changed: [] }
  const target = new Map(list.map((s, i) => [s._id, (i + 1) * 100]))
  return mapScenes(raw, (s, sid) => {
    const sort = target.get(sid)
    if (sort === undefined) return null
    if (sid === id) return reparent || rebox || s.sort !== sort ? withSceneFlag({ ...s, sort, ...(rebox ? { folder: slot.folder } : {}) }, 'parent', slot.parent ?? undefined) : null
    return s.sort === sort ? null : { ...s, sort }
  })
}

/** 放到任何一个集里、任何一张图下面的某个位置：换集、改上级、排先后一次算完。atlas 就是现在这个集 = 普通的挪位置。 */
export function placeSceneAcross(raw: unknown, id: string, to: Slot & { atlas: string; withKids: boolean }): { map: Record<string, unknown>; changed: string[] } {
  const view = readMap(raw).view, me = view.scenes.find((s) => s._id === id)
  if (!me) throw new Error(`找不到地图：${id}`)
  const slot: Slot = { parent: to.parent, before: to.before, ...(to.folder ? { folder: to.folder } : {}) }
  if (atlasOfScene(view, me) === to.atlas) return placeScene(raw, id, slot)
  const a = moveSceneToAtlas(raw, id, to.atlas, to.withKids), b = placeScene(a.map, id, slot)
  return { map: b.map, changed: [...new Set([...a.changed, ...b.changed])] }
}

// ───────── 地图集 ─────────
/** 地图集编号按手动顺序重排：id 放到 before 之前（before = null = 末尾）。原来就在那里 = 返回 null。 */
export function atlasOrderWith(atlases: readonly FolderData[], id: string, before: string | null): string[] | null {
  const ids = atlases.map((a) => a._id)
  const rest = ids.filter((x) => x !== id)
  if (!ids.includes(id)) throw new Error('找不到这个地图集')
  const at = before === null ? rest.length : rest.indexOf(before)
  if (at < 0) throw new Error('目标位置已经不在了')
  const next = [...rest.slice(0, at), id, ...rest.slice(at)]
  return next.every((x, i) => x === ids[i]) ? null : next
}
export function atlasStepOrder(atlases: readonly FolderData[], id: string, step: Step): string[] | null {
  const ids = atlases.map((a) => a._id)
  const at = ids.indexOf(id)
  if (at < 0 || ids.length < 2) return null
  const rest = ids.filter((x) => x !== id)
  if (step === 'first') return at === 0 ? null : atlasOrderWith(atlases, id, rest[0] ?? null)
  if (step === 'last') return at === ids.length - 1 ? null : atlasOrderWith(atlases, id, null)
  if (step === 'up') return at === 0 ? null : atlasOrderWith(atlases, id, ids[at - 1]!)
  return at === ids.length - 1 ? null : atlasOrderWith(atlases, id, ids[at + 2] ?? null)
}
export function atlasPositionChoices(atlases: readonly FolderData[], id: string): Array<{ label: string; before: string | null; here: boolean }> {
  const ids = atlases.map((a) => a._id)
  const rest = atlases.filter((a) => a._id !== id)
  const at = ids.indexOf(id)
  return [{ label: '放在最前', before: rest[0]?._id ?? null, here: at === 0 }, ...rest.map((a, i) => ({ label: `放在「${a.name}」之后`, before: rest[i + 1]?._id ?? null, here: at === i + 1 }))]
}

/** 新建 / 导入 / 拆出 / 放入的地图在这个集、这个上级名下排最后用的 sort（设计 B3）：现有同级里最大的 sort + 100。按名称模式下 sort 不起作用，照样写，切回手动就在最后。 */
export function endSort(raw: unknown, atlas: string | null, parent: string | null): number {
  const list = scenesIn(readMap(raw).view, atlas)
  const parents = effectiveParents(list)
  return Math.max(0, ...list.filter((s) => (parents.get(s._id) ?? null) === parent).map((s) => s.sort ?? 0)) + 100
}
