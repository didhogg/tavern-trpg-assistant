<script setup lang="ts">
// 手动关联选目标（P8-5E 设计 E08）：人物、地图、地图上的对象。选了就是一条「手动关联」，只写在发起方（原生槽或 map.relLinks），对方在【相关】里反查看到。
import { computed, ref } from 'vue'
import Icon from '../../kit/Icon.vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { useRosterStore } from '../../../stores/roster'
import { useToastStore } from '../../../stores/toast'
import type { HolderRef, TargetRef } from '../../../core/map/refs'

const props = defineProps<{ holder: HolderRef }>()
const map = useMapStore()
const roster = useRosterStore()
const modal = useModalStore()
const toast = useToastStore()
const q = ref('')
interface Row { key: string; label: string; hint: string; to: TargetRef }
const rows = computed<Row[]>(() => {
  const s = q.value.trim().toLowerCase()
  const hit = (t: string): boolean => !s || t.toLowerCase().includes(s)
  const out: Row[] = []
  for (const r of roster.rows) if (hit(r.name)) out.push({ key: `a:${r.id}`, label: r.name, hint: '人物', to: { kind: 'actor', actor: r.id } })
  for (const sc of map.scenes) if (hit(sc.name)) out.push({ key: `s:${sc._id}`, label: sc.name, hint: '地图', to: { kind: 'scene', scene: sc._id } })
  if (s) for (const l of map.allLayers) for (const f of l.features) { const n = String((f.properties as Record<string, unknown>)[l.fields.name ?? 'name'] ?? ''); if (n && hit(n) && out.length < 80) out.push({ key: `f:${l.id}/${f.id}`, label: n, hint: `${l.name}`, to: { kind: 'feature', layer: l.id, feature: String(f.id) } }) }
  return out.slice(0, 80)
})
async function pick(to: TargetRef): Promise<void> {
  try { await map.addEntity(props.holder, to); toast.push('success', '已关联', { ms: 2500 }); modal.done() } catch (e) { toast.push('error', `没能关联：${e instanceof Error ? e.message : String(e)}`) }
}
</script>

<template>
  <div class="nt-pick" data-testid="rel-pick">
    <label class="mn-search"><Icon name="magnifying-glass" :size="14" /><input v-model="q" type="text" placeholder="搜人物、地图、地图上的对象…" aria-label="搜关联目标" data-testid="rel-pick-search" autocomplete="off" /></label>
    <ul class="nt-pick__list">
      <li v-for="r in rows" :key="r.key"><div class="nt-pick__head"><strong>{{ r.label }}</strong><em class="nt-dlg__muted">{{ r.hint }}</em><button class="trpg-btn trpg-btn--small" type="button" :data-testid="`rel-pick-${r.key}`" @click="pick(r.to)">关联</button></div></li>
      <li v-if="!rows.length" class="nt-dlg__muted" data-testid="rel-pick-none">没有找到</li>
    </ul>
  </div>
</template>
