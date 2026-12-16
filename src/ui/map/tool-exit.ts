// 离开工具的统一判断（P8-3 A2，设计 v5 D03-0；执行规划 A2 第 3 条）：[‹ 退出]、Esc、窄屏工作台 ×、切图、切层、放位置、换页都走这里。
// 工具没有半成品 = 直接走（切换类动作顺带退出工具）；有半成品 = 弹严格两键确认；勾了「不再提醒」= 直接放弃。
// B2 的前进 / 后退导航同样调 gate。切图 / 切层 / 放位置由地图 store 的 toolGate 接进来，换页由 ui store 的 leaveGuards 接进来。
import { markRaw, onBeforeUnmount, onMounted } from 'vue'
import { useMapStore } from '../../stores/map'
import { useUiStore, type PageId } from '../../stores/ui'
import { askChoice } from '../kit/choice'
import MapLeaveConfirm from './MapLeaveConfirm.vue'
import { MAP_TOOLS } from './shell'

/** 「不再提醒，直接放弃」存在本机（不进存档；读写失败 = 照旧提醒）。 */
const MUTE_KEY = 'trpg-assistant:map-tool-noask-v1'
export function leaveMuted(): boolean {
  try { return localStorage.getItem(MUTE_KEY) === '1' } catch (e) { console.warn('[trpg-assistant] 读不到「不再提醒」设置，照旧提醒', e); return false }
}
export function setLeaveMuted(on: boolean): void {
  try { if (on) localStorage.setItem(MUTE_KEY, '1'); else localStorage.removeItem(MUTE_KEY) } catch (e) { console.warn('[trpg-assistant] 「不再提醒」没存上', e) }
}

/** how：exit = 退出工具；switch = 切图 / 切层 / 放位置（做之前退出工具）；leave = 换页（工具留着，只放弃半成品）。 */
type How = 'exit' | 'switch' | 'leave'
const VERB: Record<How, string> = { exit: '退出', switch: '切换', leave: '离开' }

export function useToolExit() {
  const map = useMapStore()
  const ui = useUiStore()
  const tool = () => MAP_TOOLS.find((t) => t.id === map.ui?.tool) ?? null
  function exitTool(): void {
    const u = map.ui
    if (!u?.tool) return
    tool()?.discard?.()
    if (u.workbench === tool()?.workbench) u.workbench = null
    u.tool = null
  }
  function settle(how: How): void {
    if (how === 'leave') tool()?.discard?.(); else exitTool()
  }
  let asking = false
  const queue: Array<() => void> = []
  /** 返回 true = 现在就能做（已处理好工具）；false = 去问了，确认后自动跑 run。 */
  function gate(run: () => void, how: How): boolean {
    if (!map.ui?.tool) return true
    const p = tool()?.pending?.() ?? null
    if (!p || leaveMuted()) { settle(how); return true }
    queue.push(run)
    if (asking) return false
    asking = true
    void askChoice<{ leave: boolean; mute: boolean }>({
      key: 'confirm:map-leave-tool', title: p.title, component: markRaw(MapLeaveConfirm),
      props: (answer) => ({ message: p.message, leave: p.leave.replace('{verb}', VERB[how]), stay: p.stay, onAnswer: answer }),
    }, { leave: false, mute: false }).then((r) => {
      asking = false
      const runs = queue.splice(0)
      if (!r.leave) return
      if (r.mute) setLeaveMuted(true)
      settle(how)
      for (const f of runs) f()
    })
    return false
  }
  /** [‹ 退出]、Esc（没有可先取消的一笔时）、窄屏工作台 ×。 */
  const leaveTool = (): void => { gate(() => {}, 'exit') }
  /** Esc 阶梯（设计 v5 D03 第 3 条）：工具先自己处理（取消没画完的一笔）；没东西可取消了才退出工具。 */
  function escape(): void {
    if (tool()?.escape?.()) return
    leaveTool()
  }
  const pageGuard = (next: PageId): boolean => gate(() => ui.go(next), 'leave')
  onMounted(() => { map.toolGate = (run) => gate(run, 'switch'); ui.leaveGuards.add(pageGuard) })
  onBeforeUnmount(() => { if (map.toolGate) map.toolGate = null; ui.leaveGuards.delete(pageGuard) })
  return { gate, leaveTool, escape }
}
