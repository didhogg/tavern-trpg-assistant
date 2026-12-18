<script setup lang="ts">
// 「移到指定位置…」小窗（设计 P8-4 A3）：样式同「移至其他集…」的单选列表；列出同一上级下的全部同级地图（含被搜索隐藏的）：
//   首项「放在最前」，其余每项「放在『X』之后」；现在的位置灰显「现在在这里」。双键 [取消] [移到这里●]。地图集同理（列出全部地图集）。
import { computed, ref } from 'vue'
import { atlasOfScene, scenesIn } from '../../core/map/atlas'
import { atlasPositionChoices, positionChoices, type Slot } from '../../core/map/order'
import { useModalStore } from '../../stores/modal'
import Icon from '../kit/Icon.vue'
import { useSpaceOps } from './space-ops'

const props = defineProps<{ kind: 'scene' | 'atlas'; id: string; shelf?: boolean }>()
const ops = useSpaceOps(!!props.shelf)
const modal = useModalStore()
const name = computed(() => (props.kind === 'scene' ? ops.view.value.scenes.find((s) => s._id === props.id)?.name : ops.atlases.value.find((a) => a._id === props.id)?.name) ?? '')
interface Opt { key: string; label: string; here: boolean; slot?: Slot; before?: string | null }
const options = computed<Opt[]>(() => {
  if (props.kind === 'atlas') return atlasPositionChoices(ops.atlasesManual.value, props.id).map((c, i) => ({ key: String(i), label: c.label, here: c.here, before: c.before }))
  const me = ops.view.value.scenes.find((s) => s._id === props.id)
  if (!me) return []
  return positionChoices(scenesIn(ops.view.value, atlasOfScene(ops.view.value, me)), props.id).map((c, i) => ({ key: String(i), label: c.label, here: c.here, slot: c.slot }))
})
const choice = ref<string | null>(null)
const busy = ref(false)
const failure = ref('')
const canGo = computed(() => choice.value !== null && !busy.value && !ops.readOnly.value && options.value.find((o) => o.key === choice.value)?.here === false)
async function go(): Promise<void> {
  const o = options.value.find((x) => x.key === choice.value)
  if (!canGo.value || !o) return
  busy.value = true; failure.value = ''
  try {
    if (props.kind === 'atlas') await ops.placeAtlas(props.id, o.before ?? null)
    else await ops.placeScene(props.id, o.slot!)
    modal.done()
  } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
</script>

<template>
  <form class="mn-form" data-testid="map-place-at" novalidate @submit.prevent="go">
    <p v-if="failure" class="trpg-field__err mn-form__fail" role="alert" data-testid="map-place-failure"><Icon name="warning" :size="14" />没有移动成功：{{ failure }}</p>
    <p class="mn-form__lead">把「{{ name }}」放到哪里{{ kind === 'scene' ? '（同一上级下）' : '' }}</p>
    <ul class="mn-pick" role="radiogroup" aria-label="选择位置" data-testid="map-place-list">
      <li v-for="o in options" :key="o.key">
        <button type="button" class="mn-pick__row" role="radio" :aria-checked="choice === o.key" :disabled="o.here" :data-testid="`map-place-opt-${o.key}`" @click="choice = o.key">
          <i class="mn-pick__dot" aria-hidden="true" /><span class="mn-pick__name">{{ o.label }}</span><em v-if="o.here" class="mn-pick__why">现在在这里</em>
        </button>
      </li>
      <li v-if="!options.length" class="mn-pick__none">没有可选的位置</li>
    </ul>
    <div class="mn-form__actions">
      <button class="trpg-btn" type="button" data-testid="map-place-cancel" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="!canGo" data-testid="map-place-go">移到这里</button>
    </div>
  </form>
</template>
