// 人物那一行上的数（级或 CR、状态、血、AC）：人物列表和【关联 · 人物】读同一份，两边写法一样。
import { computed, ref } from 'vue'
import type { RosterRow } from '../../rules/kernel/people'
import { categoryOf } from '../../stores/roster'
import { useImageSrc } from '../kit/use-image'
import { crText } from '../person/view'

export function usePersonLine(row: () => RosterRow) {
  const usesCr = computed(() => row().type === 'npc' || ['npc', 'enemy'].includes(categoryOf(row())))
  const rank = computed(() => usesCr.value ? `CR ${crText(row().cr)}` : row().level ? `${row().level} 级` : '等级 —')
  const pills = computed(() => [...row().conditions, ...row().effects])
  const hp = computed(() => { const h = row().hp; return h && h.value !== null && (h.effectiveMax || h.max) ? h : null })
  const hpMax = computed(() => hp.value ? Math.max(1, hp.value.effectiveMax ?? hp.value.max ?? 1) : 1)
  const pct = computed(() => hp.value ? Math.max(0, Math.min(100, Math.round(((hp.value.value ?? 0) / hpMax.value) * 100))) : 0)
  const tempPct = computed(() => hp.value?.temp ? Math.min(100 - pct.value, Math.round((hp.value.temp / hpMax.value) * 100)) : 0)
  const isLow = computed(() => !!hp.value && (hp.value.value ?? 0) > 0 && pct.value < 34)
  const isDown = computed(() => !!hp.value && (hp.value.value ?? 0) <= 0)
  const broken = ref(false), image = useImageSrc(() => row().img), src = computed(() => (broken.value ? null : image.value))
  return { usesCr, rank, pills, hp, hpMax, pct, tempPct, isLow, isDown, broken, src }
}
