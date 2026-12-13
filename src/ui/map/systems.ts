import { computed, watch } from 'vue'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import { useMapStore } from '../../stores/map'
import { hasSystemModule } from '../../rules/system-modules'
import type { Member } from '../../core/map/positions'

import type { GridSpec, Pt } from '../../core/map/grid'
/** 体系的地图模块（规划 §5b）：队伍成员；measure = 按该体系规则量折线（例：5e 对角线；没有 = 通用直线距离）。 */
interface Provider { family: string; load(): void; members(): Member[]; measure?(grid: GridSpec, waypoints: readonly Pt[]): Promise<number> }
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
  watch(provider, (p) => { map.measureRule = p?.measure ? p.measure : null }, { immediate: true })
}
