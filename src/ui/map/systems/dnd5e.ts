import { useRosterStore } from '../../../stores/roster'
import { useAppStore } from '../../../stores/app'
import { useCampaignStore } from '../../../stores/campaign'
import type { GridSpec, Pt } from '../../../core/map/grid'

export const family = 'dnd5e'
export function load() {
  const roster = useRosterStore()
  if (!roster.rows.length) void roster.load()
}
export function members() {
  return useRosterStore().peersOf('party').map(({ id, name, img }) => ({ id, name, img }))
}
/** 5e 测距：交结算小窗官方网格类按核心「对角线」设定量（dnd5e 用核心设定；UNIT 4）。 */
export async function measure(grid: GridSpec, waypoints: readonly Pt[]): Promise<number> {
  const key = useCampaignStore().owner?.ownerKey
  if (!key) throw new Error('还没有当前战役')
  const { session } = await useAppStore().svc().backend.kernel.session(key)
  const r = await session.call('mapMeasure', { grid: { type: grid.type, size: grid.size, distance: grid.distance, units: grid.units }, waypoints: waypoints.map((p) => ({ x: p.x, y: p.y })) }) as { distance: number }
  return r.distance
}
