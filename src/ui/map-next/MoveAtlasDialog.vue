<script setup lang="ts">
// 「移至其他集…」小弹窗（设计 a5fe6510 M2-2）：其他地图集单选；有子图时显示「连同 N 张子地图一起移过去」（默认勾选，取消 = 子图留原集并上移一级）；只有 1 个集时提示先新建集并禁主钮。
import { computed, ref } from 'vue'
import { descendantsOf } from '../../core/map/tree'
import { atlasOfScene, scenesIn } from '../../core/map/atlas'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'

const props = defineProps<{ scene: string }>()
const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
const me = computed(() => map.scenes.find((s) => s._id === props.scene) ?? null)
const from = computed(() => (me.value ? atlasOfScene(map.mapView, me.value) : null))
const others = computed(() => map.atlasList.filter((a) => a._id !== from.value))
const kids = computed(() => (me.value ? descendantsOf(scenesIn(map.mapView, from.value), props.scene).size : 0))
const target = ref<string | null>(null)
const withKids = ref(true)
const busy = ref(false)
const failure = ref('')
const canGo = computed(() => !!target.value && !busy.value && !map.readOnly)
async function go(): Promise<void> {
  if (!canGo.value || !me.value) return
  const name = me.value.name, to = map.atlasList.find((a) => a._id === target.value)?.name ?? ''
  busy.value = true; failure.value = ''
  try { await map.moveToAtlas(props.scene, target.value!, kids.value > 0 ? withKids.value : true); modal.close(true); toast.push('success', `已将「${name}」移至「${to}」`) } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
</script>

<template>
  <form class="mn-form" data-testid="map-move-atlas" novalidate @submit.prevent="go">
    <p v-if="failure" class="trpg-field__err mn-form__fail" data-testid="map-move-failure"><Icon name="warning" :size="14" />没有移动成功：{{ failure }}</p>
    <p class="mn-form__lead">把「{{ me?.name }}」移到哪个地图集</p>
    <p v-if="!others.length" class="trpg-field__hint mn-form__hint" data-testid="map-move-atlas-none"><Icon name="info" :size="14" />现在只有一个地图集，请先新建一个地图集。</p>
    <ul v-else class="mn-pick" role="radiogroup" aria-label="选择地图集" data-testid="map-move-atlas-list">
      <li v-for="a in others" :key="a._id">
        <button type="button" class="mn-pick__row" role="radio" :aria-checked="target === a._id" :data-testid="`map-move-atlas-${a._id}`" @click="target = a._id"><i class="mn-pick__dot" aria-hidden="true" /><span class="mn-pick__name">{{ a.name }}</span></button>
      </li>
    </ul>
    <Checkbox v-if="kids > 0" v-model="withKids" class="mn-form__check" data-testid="map-move-with-kids">连同下级 {{ kids }} 张子地图一起移过去</Checkbox>
    <div class="mn-form__actions">
      <button class="trpg-btn" type="button" data-testid="map-move-cancel" @click="modal.close(true)">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="!canGo" data-testid="map-move-go">确认移动</button>
    </div>
  </form>
</template>
