// 底栏按钮上写给谁加：按人物编号取名字（正在看的这个人用页面读数，别人用名单上的）。只用来显示。
import { computed, type ComputedRef } from 'vue'
import { usePersonStore } from '../../stores/person'
import { useRosterStore } from '../../stores/roster'

export function useActorName(actorId: () => string): ComputedRef<string> {
  const person = usePersonStore()
  const roster = useRosterStore()
  return computed(() => String((person.id === actorId() ? person.sheet?.name : roster.rows.find((r) => r.id === actorId())?.name) ?? ''))
}
