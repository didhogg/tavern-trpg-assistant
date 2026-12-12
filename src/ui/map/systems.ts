import { computed, watch } from 'vue'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import { useMapStore } from '../../stores/map'
import { hasSystemModule } from '../../rules/system-modules'
import type { Member } from '../../core/map/positions'

interface Provider { family: string; load(): void; members(): Member[] }
const providers = Object.values(import.meta.glob<Provider>('./systems/*.ts', { eager: true }))

export function useMapMembers() {
  const campaign = useCampaignStore()
  const app = useAppStore()
  const map = useMapStore()
  const provider = computed(() => {
    const ws = campaign.workspace
    const family = ws && app.svc().rules.get(ws.ruleId)?.family
    return hasSystemModule(family, !!ws?.data.kernel, 'map') ? providers.find(p => p.family === family) : undefined
  })
  watch([provider, () => campaign.contextVersion], ([source]) => source?.load(), { immediate: true })
  watch(() => provider.value?.members() ?? [], rows => { map.members = rows }, { immediate: true })
}
