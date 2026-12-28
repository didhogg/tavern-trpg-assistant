// 状态叫什么：页头、效果页、添加窗口、提示条都从这里取（库条目的叫法，没有条目才用内核的）。名单按战役读一次。
import { defineStore } from 'pinia'
import { computed, shallowRef } from 'vue'
import { namedStatuses, type LibStatus, type NamedStatus, type StatusMeta } from '../core/status'
import { useAppStore } from './app'
import { useCampaignStore } from './campaign'
import { usePersonStore } from './person'
import { useStatusService } from './status-service'

export const useStatusNames = defineStore('status-names', () => {
  const campaign = useCampaignStore()
  const person = usePersonStore()
  const service = useStatusService()
  const catalog = shallowRef<LibStatus[]>([])
  /** 人物页没打开过（地图上的棋子用）时，内核的状态登记自己读一次。 */
  const own = shallowRef<StatusMeta[]>([])
  let loaded = ''
  /** fresh = 重读（添加窗口打开时：包可能刚开关过）。 */
  async function load(fresh = false): Promise<void> {
    const key = `${campaign.owner?.ownerKey ?? ''}|${campaign.contextVersion}`
    if (!fresh && key === loaded) return
    loaded = key
    try {
      const owner = campaign.owner?.ownerKey
      if (!person.glossary && owner) own.value = ((await useAppStore().svc().backend.people.glossary(owner)).statuses ?? []) as StatusMeta[]
      catalog.value = await service.listCatalog()
    } catch (e) { loaded = ''; throw e }
  }
  const statuses = computed<NamedStatus[]>(() => namedStatuses((person.glossary?.statuses ?? own.value) as StatusMeta[], catalog.value))
  return { catalog, statuses, load }
})
