// 底栏按钮上写给谁加：按人物编号取名字（正在看的这个人用页面读数，别人用名单上的；没有人物卡的棋子用棋子名）。只用来显示。
import { computed, type ComputedRef } from 'vue'
import { useMapTokensStore } from '../../stores/map-tokens'
import { usePersonStore } from '../../stores/person'
import { useRosterStore } from '../../stores/roster'
import { tokenTarget } from '../../stores/status-service'

export function useActorName(actorId: () => string): ComputedRef<string> {
  const person = usePersonStore()
  const roster = useRosterStore()
  return computed(() => {
    const token = tokenTarget(actorId())
    if (token) return useMapTokensStore().nameOf(useMapTokensStore().spot(token.scene, token.id)?.token)
    return String((person.id === actorId() ? person.sheet?.name : roster.rows.find((r) => r.id === actorId())?.name) ?? '')
  })
}
