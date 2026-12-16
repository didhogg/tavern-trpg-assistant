<script setup lang="ts">
// 「改上级…」小弹窗（设计 a5fe6510 M2-2）：同集缩进单选树，首项「放在集顶层（无上级）」；> 8 项带筛选；自身 / 子孙 / 当前上级灰禁并写原因。双键 [取消] [确认移动]。
import { computed, ref } from 'vue'
import { atlasOfScene, scenesIn } from '../../core/map/atlas'
import { parentOf } from '../../core/map/data'
import { buildTree, canSetParent, descendantsOf, flattenTree } from '../../core/map/tree'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import Icon from '../kit/Icon.vue'
import { indentOf } from './tree-model'

const props = defineProps<{ scene: string }>()
const map = useMapStore()
const modal = useModalStore()
const me = computed(() => map.scenes.find((s) => s._id === props.scene) ?? null)
const inAtlas = computed(() => (me.value ? scenesIn(map.mapView, atlasOfScene(map.mapView, me.value)) : []))
const nowParent = computed(() => { const p = me.value ? parentOf(me.value) : null; return p && inAtlas.value.some((s) => s._id === p) ? p : null })
const kids = computed(() => descendantsOf(inAtlas.value, props.scene))
const TOP = '__top__'
interface Opt { id: string; name: string; depth: number; why: string }
const all = computed<Opt[]>(() => [
  { id: TOP, name: '放在集顶层（无上级）', depth: 0, why: nowParent.value === null ? '当前上级' : '' },
  ...flattenTree(buildTree(inAtlas.value)).map(({ scene, depth }) => ({ id: scene._id, name: scene.name, depth, why: scene._id === props.scene ? '当前地图' : kids.value.has(scene._id) ? '不能挂到子地图下，会形成循环' : scene._id === nowParent.value ? '当前上级' : !canSetParent(inAtlas.value, props.scene, scene._id) ? '不能选这张图' : '' })),
])
const filter = ref('')
const shown = computed(() => { const q = filter.value.trim().toLowerCase(); return q ? all.value.filter((o) => o.id === TOP || o.name.toLowerCase().includes(q)) : all.value })
const choice = ref<string | null>(null)
const busy = ref(false)
const failure = ref('')
const canGo = computed(() => choice.value !== null && !busy.value && !map.readOnly)
async function go(): Promise<void> {
  if (!canGo.value) return
  busy.value = true; failure.value = ''
  try { await map.setParent(props.scene, choice.value === TOP ? null : choice.value); modal.close(true) } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
</script>

<template>
  <form class="mn-form" data-testid="map-move-parent" novalidate @submit.prevent="go">
    <p v-if="failure" class="trpg-field__err mn-form__fail" data-testid="map-move-failure"><Icon name="warning" :size="14" />没有移动成功：{{ failure }}</p>
    <p class="mn-form__lead">把「{{ me?.name }}」放到哪张图下面（同一个地图集内）</p>
    <input v-if="all.length > 8" v-model="filter" class="trpg-input mn-form__filter" type="text" placeholder="筛选地图…" aria-label="筛选地图" data-autofocus data-testid="map-move-filter" autocomplete="off" />
    <ul class="mn-pick" role="radiogroup" aria-label="选择上级" data-testid="map-move-list">
      <li v-for="o in shown" :key="o.id">
        <button type="button" class="mn-pick__row" role="radio" :aria-checked="choice === o.id" :disabled="!!o.why" :style="{ paddingLeft: `${8 + indentOf(o.depth) * 14}px` }" :data-testid="`map-move-opt-${o.id}`" @click="choice = o.id">
          <i class="mn-pick__dot" aria-hidden="true" /><span class="mn-pick__name">{{ o.name }}</span><em v-if="o.why" class="mn-pick__why">{{ o.why }}</em>
        </button>
      </li>
      <li v-if="!shown.length" class="mn-pick__none">没有匹配的地图</li>
    </ul>
    <div class="mn-form__actions">
      <button class="trpg-btn" type="button" data-testid="map-move-cancel" @click="modal.close(true)">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="!canGo" data-testid="map-move-go">确认移动</button>
    </div>
  </form>
</template>
