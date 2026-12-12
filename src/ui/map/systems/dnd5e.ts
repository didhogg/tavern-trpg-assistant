import { useRosterStore } from '../../../stores/roster'

export const family = 'dnd5e'
export function load() {
  const roster = useRosterStore()
  if (!roster.rows.length) void roster.load()
}
export function members() {
  return useRosterStore().peersOf('party').map(({ id, name, img }) => ({ id, name, img }))
}
