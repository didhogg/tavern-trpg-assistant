// 树行前置 [!] 小窗里的内容（设计 C1 / a5fe6510 M2-4）：只写真实异常；四态各自的说明与真可用的按钮，没有假按钮。
//   ① 坐标未对齐：只有说明；② 解析缓存缺失：说明 + [重新读取数据]；③ 本地底图丢失 / 损坏：只有说明；④ 在线加载失败 / 断网：说明 + [重试加载]。
//   ③④ 只有这一层真的读过一次才知道（画布读底图失败时登记在导航里），没读过的层不会凭空报异常。
import type { Issue } from '../kit/IssuePopover.vue'
import { useMapStore } from '../../stores/map'
import { useToastStore } from '../../stores/toast'
import { useMapNav } from './nav'
import { openAlign } from './open-b2'
import { openSettings } from './open-settings'
import { openRecover } from './open-recover'

export function useTreeIssues() {
  const map = useMapStore()
  const nav = useMapNav()
  const toast = useToastStore()

  function levelIssues(scene: string, level: string, levelName: string): Issue[] {
    const out: Issue[] = []
    const bad = map.mismatchLevels.get(scene)?.get(level) ?? []
    if (bad.length) out.push({ text: `层级「${levelName}」有 ${bad.length} 份数据位置没有对齐：${bad.map((b) => `「${b.name}」`).join('')}的坐标与当前底图对不上，暂时不能在画布显示。`, actions: [{ label: '手动对齐位置…', testid: 'map-issue-align', run: () => openAlign(scene, level) }, { label: '查看文件与数据…', testid: 'map-issue-files', run: () => openSettings({ scene, level, tab: 'files' }) }] })
    const need = [...map.sourceErrors.entries()].filter(([id, e]) => e.needsBuild && map.mapSources.some((s) => s.id === id && s.uses.some((u) => u.scene === scene && (!u.level || u.level === level))))
    if (need.length) out.push({ text: '这一层的原始数据需要重新读取后才能在画布显示。', actions: [{ label: '重新读取数据', testid: 'map-issue-rebuild', run: () => { void rebuild(need.map(([id]) => id)) } }] })
    const f = nav.failureOf(scene, level)
    if (f === 'file-missing') out.push({ text: '这一层的底图文件找不到或已损坏。可以在地图设置里更换底图。', actions: [{ label: '去地图设置换图…', testid: 'map-issue-change-base', run: () => openSettings({ scene, level }) }, { label: '处理…', testid: 'map-issue-recover', run: () => openRecover({ scene, level }) }] })
    if (f === 'net-failed') out.push({ text: '这一层的在线底图加载失败：网络已断开或地址暂时不可访问。', actions: [{ label: '重试加载', testid: 'map-issue-retry', run: () => nav.retry(scene, level) }] })
    return out
  }
  async function rebuild(ids: string[]): Promise<void> {
    try { for (const id of ids) await map.rebuildSource(id) } catch (e) { toast.push('error', `没能重新读取：${e instanceof Error ? e.message : String(e)}`) }
  }
  /** 整张图的异常 = 各层异常合在一起（多层图的图行也要亮 [!]）。levels 为空时（没有层）无异常。 */
  function sceneIssues(scene: string, levels: ReadonlyArray<{ _id: string; name: string }>): Issue[] {
    return levels.flatMap((l) => levelIssues(scene, l._id, l.name))
  }
  return { levelIssues, sceneIssues }
}
