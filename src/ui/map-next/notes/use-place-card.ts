// 地点卡片读到哪一步、去哪（稿 §5.1.10）：那张图没打开过，东西要现读；正在读、没读出来、真的没了分开说。
import { computed, onScopeDispose, ref, watch } from 'vue'
import { refKey, type HolderRef } from '../../../core/map/refs'
import { useMapStore } from '../../../stores/map'
import { goToObject, goToPlace, type From } from './open-target'
import { useNotesUi } from './use-notes'

export type CardPlace = Extract<HolderRef, { kind: 'scene' | 'feature' | 'embedded' }> & { /** 指着哪一层楼。 */ level?: string }
export function usePlaceCard(place: () => CardPlace, from: () => From | undefined) {
  const map = useMapStore(), ui = useNotesUi()
  const sceneName = (id: string): string => map.scenes.find((s) => s._id === id)?.name ?? ''
  const holder = computed<HolderRef>(() => { const { level: _level, ...h } = place() as { level?: string }; return h as HolderRef })
  const info = computed(() => {
    const h = place(), v = ui.viewKey(refKey(holder.value))
    if (!v || v.state === 'gone') return null
    if (h.kind === 'scene') { const lv = (map.scenes.find((s) => s._id === h.scene) as { levels?: Array<{ _id: string; name: string }> } | undefined)?.levels?.find((l) => l._id === h.level); return { name: v.name, path: lv ? `地图 › ${lv.name}` : '地图' } }
    if (h.kind === 'embedded') return { name: v.name, path: sceneName(h.scene) }
    const hit = map.featureAnywhere(`${h.layer}/${h.feature}`)
    return hit ? { name: v.name, path: `${sceneName(hit.layer.scene)} › ${hit.layer.name}` } : null
  })
  /** 那张图没打开过，东西要现读：正在读、没读出来、真的没了分开写。读的时候换了别的卡片，晚到的不算。 */
  const state = ref<'wait' | 'ok' | 'failed'>('wait'), why = ref('')
  let turn = 0
  async function load(again = false): Promise<void> {
    const h = place(), me = ++turn
    if (h.kind !== 'feature' || map.featureAnywhere(`${h.layer}/${h.feature}`)) { state.value = 'ok'; return }
    state.value = 'wait'
    try { await map[again ? 'retryFeature' : 'ensureFeature'](`${h.layer}/${h.feature}`); if (me === turn) state.value = 'ok' } catch (e) { if (me === turn) { why.value = e instanceof Error ? e.message : String(e); state.value = 'failed' } }
  }
  watch(() => refKey(holder.value), () => void load(), { immediate: true })
  onScopeDispose(() => { turn = -1 })
  function go(): void { const h = place(); if (h.kind === 'embedded') goToObject(h, from()); else if (h.kind === 'scene') goToPlace(`scene:${h.scene}`, from(), h.level); else goToPlace(`${h.layer}/${h.feature}`, from()) }
  return { holder, info, state, why, load, go }
}
