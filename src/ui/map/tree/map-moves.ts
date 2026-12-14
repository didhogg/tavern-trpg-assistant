// 已有地图的整理命令（P8-F3 前端①，设计 M11 / A25）：拖放和 [⋯] 菜单都调这里，一个动作只有一条执行路径。
//   改上级 / 换地图集 / 搬一层到另一张图 / 一层拆成新图 / 单层图并进另一张图 —— 全是 store 已有的一次写入（setParent、moveToAtlas、moveLevelTo、splitLevel、mergeMap）。
//   这里只管：选目标（免拖时）、并入前说清会移除原图、结果的提示（两张图尺寸不同等 warnings）、按返回的新编号定位过去。
import { markRaw } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useToastStore } from '../../../stores/toast'
import { levelsOf } from '../../../core/map/data'
import { askChoice } from '../../kit/choice'
import { askConfirm } from '../../kit/confirm'
import { reportError } from '../actions'
import MapPickPage from './MapPickPage.vue'
import MapNamePage from './MapNamePage.vue'

const nameOf = (id: string) => useMapStore().scenes.find((s) => s._id === id)?.name ?? '这张图'
const levelCount = (id: string) => { const s = useMapStore().scenes.find((x) => x._id === id); return s ? levelsOf(s).length : 0 }
const levelName = (scene: string, level: string) => { const s = useMapStore().scenes.find((x) => x._id === scene); return (s ? levelsOf(s).find((l) => l._id === level)?.name : null) || '这一层' }
function tell(done: string, warnings: readonly string[]): void {
  const t = useToastStore()
  t.push('success', done)
  for (const w of warnings) t.push('info', w)
}

/** 免拖时选目标图：同一个地图集里的图按树缩进列出，不合法的灰掉写原因。 */
export async function pickMap(title: string, message: string, atlas: string | null, ok: (id: string) => string | null): Promise<string | null> {
  const map = useMapStore()
  const options = map.flatIn(atlas).map((n) => { const why = ok(n.scene._id); return { value: n.scene._id, label: n.scene.name, depth: n.depth, disabled: !!why, hint: why ?? undefined } })
  return askChoice<string | null>({ key: `map-pick:${title}`, title, component: markRaw(MapPickPage), props: (answer) => ({ message, options, answer }) }, null)
}

export const canChild = (id: string, parent: string): string | null => (id === parent ? '不能挂到自己下面' : useMapStore().canSetParent(id, parent) ? null : '不能挂到自己的下级下面')
export const canMerge = (id: string, into: string): string | null => (id === into ? '不能并进自己' : levelCount(id) !== 1 ? '只有一层的图才能整张并成别的图的一层' : null)
export const canMoveLevel = (scene: string, into: string): string | null => (scene === into ? '已经在这张图上' : null)

export async function setChild(id: string, parent: string | null): Promise<void> {
  const map = useMapStore()
  try { await map.setParent(id, parent); tell(parent ? `「${nameOf(id)}」已挂到「${nameOf(parent)}」下面` : `「${nameOf(id)}」已移到顶层`, []) } catch (e) { reportError(e, '改上级没成功') }
}
export async function chooseParent(id: string): Promise<void> {
  const map = useMapStore()
  const s = map.scenes.find((x) => x._id === id)
  if (!s) return
  const to = await pickMap('改上级', `把「${s.name}」挂到哪张图下面？（只列本集；选自己或下级不行）`, map.atlasOf(s), (x) => canChild(id, x))
  if (to) await setChild(id, to)
}

/** 单层图并进另一张图（原图删掉，它的下级上移一级）：先说清楚再做。 */
export async function mergeInto(id: string, into: string): Promise<void> {
  const map = useMapStore()
  const why = canMerge(id, into)
  if (why) { useToastStore().push('info', why); return }
  const ok = await askConfirm({ title: '并成一层', message: `把「${nameOf(id)}」整张并成「${nameOf(into)}」的一层？并入后「${nameOf(id)}」这张图会被移除，它的底图、物件、数据、笔记链接都跟着搬过去；它的下级地图上移一级。`, confirmLabel: '并进去', danger: true })
  if (!ok) return
  try { const r = await map.mergeMap(id, into); map.open(into); map.openLevel(r.level); tell(`已并成「${nameOf(into)}」的一层`, r.warnings) } catch (e) { reportError(e, '并入没成功') }
}
export async function chooseMerge(id: string): Promise<void> {
  const map = useMapStore()
  const s = map.scenes.find((x) => x._id === id)
  if (!s) return
  const to = await pickMap('并入其他地图', `把「${s.name}」并成哪张图的一层？`, map.atlasOf(s), (x) => canMerge(id, x))
  if (to) await mergeInto(id, to)
}

/** 一层搬到另一张已有的图。 */
export async function moveLevel(scene: string, level: string, into: string): Promise<void> {
  const map = useMapStore()
  const why = canMoveLevel(scene, into)
  if (why) { useToastStore().push('info', why); return }
  const nm = levelName(scene, level)
  try { const r = await map.moveLevelTo(scene, level, into); map.open(into); map.openLevel(r.level); tell(`「${nm}」已搬到「${nameOf(into)}」`, r.warnings) } catch (e) { reportError(e, '搬层级没成功') }
}
export async function chooseMoveLevel(scene: string, level: string): Promise<void> {
  const map = useMapStore()
  const s = map.scenes.find((x) => x._id === scene)
  if (!s) return
  const to = await pickMap('搬到其他地图', `把「${levelName(scene, level)}」搬到哪张图？这一层只属于它的墙门灯、数据、位置会跟着走；整张图都有的留在原图。`, map.atlasOf(s), (x) => canMoveLevel(scene, x))
  if (to) await moveLevel(scene, level, to)
}

/** 一层拆成独立的新图（同一地图集、顶层；名字默认用层名）。 */
export async function splitOut(scene: string, level: string): Promise<void> {
  const map = useMapStore()
  if (levelCount(scene) <= 1) { useToastStore().push('info', '这张图只有这一层，不能拆；要挪位置请用「改上级」或「移至其他地图集」'); return }
  const name = await askChoice<string | null>({ key: 'map-split-name', title: '拆成独立地图', component: markRaw(MapNamePage), props: (answer) => ({ message: '新地图的名字', initial: levelName(scene, level), confirmLabel: '拆出来', answer }) }, null)
  if (!name) return
  try { const r = await map.splitLevel(scene, level, { name }); map.open(r.id); tell(`已拆成独立地图「${name}」`, r.warnings) } catch (e) { reportError(e, '拆分没成功') }
}
