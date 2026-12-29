// 移动与墙门的唯一协调入口（P8-6B §1）。规则在 core/map/ 的纯函数里，写入走 map store 的窄接口，这里只做“谁、什么、一步撤销”。
import { defineStore } from 'pinia'
import { useMapStore } from './map'
import { useToastStore } from './toast'
import { wallProps } from '../core/map/wall-props'

export const useMapMovementStore = defineStore('map-movement', () => {
  const map = useMapStore(), toast = useToastStore()
  const wallById = (id: string): Record<string, unknown> | null => ((map.current as { walls?: Array<Record<string, unknown>> } | null)?.walls ?? []).find((w) => w._id === id) ?? null

  /** 开、关、锁、解锁：一次 = 一步撤销。限知下没公开的暗门当墙，这里也不认它是门。 */
  async function setDoor(id: string, ds: 0 | 1 | 2): Promise<boolean> {
    const wall = wallById(id)
    if (!wall) return false
    const now = wallProps(wall)
    if (!now.door || now.ds === ds || (now.door === 2 && map.local?.sight === 'limited')) return false
    if (map.readOnly) { toast.error('这个窗口只能查看，不能开关门'); return false }
    const mark = map.undoMark()
    try { await map.editWall(id, { ds }) } catch (e) { toast.error(`门没改成：${e instanceof Error ? e.message : String(e)}`); return false }
    map.undoToast(ds === 2 ? '门锁上了' : ds === 1 ? '门开了' : now.ds === 2 ? '门解锁了' : '门关上了', mark)
    return true
  }
  return { setDoor, wallById }
})
