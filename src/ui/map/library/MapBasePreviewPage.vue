<script setup lang="ts">
// < 地图管理 · 预览底图（设计稿 §8.4.6）：纯只读看书架上这一版的底图（缩放、切楼层）、要素数量、笔记条数，不启动画布工具。
//   底部 [放入本战役]（有战役且本战役还没有这张图时）和 [返回]。瓦片底图不在这里画（要地图引擎），只写规格。
import { computed, onMounted, ref, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useMapLibraryStore } from '../../../stores/map-library'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import { backgroundOf, levelsOf, type SceneData } from '../../../core/map/data'
import { baseOf } from '../../../core/map/base'

import { useImageSrc } from '../../kit/use-image'
import Icon from '../../kit/Icon.vue'
import Segmented from '../../kit/Segmented.vue'
import { sceneFacts } from '../facts'
import { reportError } from '../actions'

const props = defineProps<{ map: string; version: string }>()
const store = useMapStore()
const lib = useMapLibraryStore()
const modal = useModalStore()
const toast = useToastStore()
onMounted(async () => { try { await lib.ensure([props.version]) } catch (e) { reportError(e, '读这一版没成功') } })
const docs = computed(() => lib.lookup(props.version))
const scene = computed(() => (docs.value ? (docs.value.scene as unknown as SceneData) : null))
const seq = computed(() => lib.versionOf(props.version)?.seq)
const levels = computed(() => (scene.value ? levelsOf(scene.value) : []))
const levelId = ref<string | null>(null)
const level = computed(() => levels.value.find((l) => l._id === levelId.value) ?? levels.value[0] ?? null)
const levelOptions = computed(() => [...levels.value].reverse().map((l) => ({ value: l._id, label: l.name })))
const levelPick = computed({ get: () => level.value?._id ?? '', set: (v: string) => { levelId.value = v } })
const tiles = computed(() => baseOf(level.value).kind === 'tiles')
const src = useImageSrc(() => (level.value && !tiles.value ? backgroundOf(level.value) : null))
const zoom = ref(1)
const features = ref<number | string>('…')
watch(docs, async (d, _, cleanup) => {
  let live = true
  cleanup(() => { live = false })
  const count = d ? await store.featureCount(d) : '…'
  if (live) features.value = count
}, { immediate: true })
const notes = computed(() => docs.value?.notes.length ?? 0)
const used = computed(() => store.catalog.flatMap((g) => g.items).find((i) => i.map === props.map)?.used ?? null)
const busy = ref(false)
async function put(): Promise<void> {
  const item = store.catalog.flatMap((g) => g.items).find((i) => i.map === props.map)
  if (!item) return
  busy.value = true
  try { await store.addMaps([{ ...item, version: props.version }]); toast.success(`已放入本战役（只存引用，记得点「保存」）`); modal.pop() } catch (e) { reportError(e, '放入本战役没成功') } finally { busy.value = false }
}
</script>

<template>
  <div class="trpg-drawer" data-testid="map-preview">
    <div class="trpg-drawer__body map-form">
      <p v-if="!docs" class="trpg-loading" role="status"><span class="trpg-spinner" aria-hidden="true" />正在读这一版…</p>
      <template v-else>
        <p class="map-card-box__title">{{ scene?.name }}<span class="map-pos__hint">v{{ seq ?? '?' }} · {{ scene ? sceneFacts(scene) : '' }} · 地理要素 {{ features }} 项 · 笔记 {{ notes }} 条</span></p>
        <div class="map-mrow__btns">
          <Segmented v-if="levelOptions.length > 1" v-model="levelPick" :options="levelOptions" label="楼层" />
          <span v-if="!tiles && src" class="map-mrow__btns">
            <button class="trpg-icon-btn" type="button" aria-label="缩小" data-testid="map-preview-out" @click="zoom = Math.max(0.25, zoom / 1.25)"><Icon name="minus" :size="16" /></button>
            <span class="map-pos__hint">{{ Math.round(zoom * 100) }}%</span>
            <button class="trpg-icon-btn" type="button" aria-label="放大" data-testid="map-preview-in" @click="zoom = Math.min(4, zoom * 1.25)"><Icon name="plus" :size="16" /></button>
            <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="zoom = 1">适应宽度</button>
          </span>
        </div>
        <div class="map-preview" data-testid="map-preview-box">
          <img v-if="src" :src="src" alt="" :style="{ width: `${zoom * 100}%` }">
          <p v-else-if="tiles" class="map-empty-note">这一层是瓦片底图（{{ scene ? sceneFacts(scene) : '' }}），放入本战役后在画布里查看。</p>
          <p v-else class="map-empty-note">这一层还没有底图</p>
        </div>
      </template>
    </div>
    <footer class="trpg-drawer__bottom trpg-drawer__bottom--confirm">
      <button class="trpg-btn" type="button" data-testid="map-preview-back" @click="modal.pop()">返回</button>
      <button v-if="store.inCampaign && !used" class="trpg-btn trpg-btn--primary" type="button" :disabled="busy || store.readOnly || !docs" data-testid="map-preview-put" @click="put">放入本战役</button>
    </footer>
  </div>
</template>
