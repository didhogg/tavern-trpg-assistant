<script setup lang="ts">
// 一层的样式与透明度（UNIT 3，骨架 §7.4.1 图层 [⋯]）：名字、颜色（区块用；不填 = 照 tavern-map 按顺序配色）、透明度（区块 / 线 / 点都用）。写进图层 style（存档）。
import { computed, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { reportError } from '../actions'

const props = defineProps<{ layerId: string }>()
const map = useMapStore()
const modal = useModalStore()
const layer = computed(() => map.allLayers.find((l) => l.id === props.layerId) ?? null)
const name = ref(layer.value?.name ?? '')
const color = ref(layer.value?.style.color ?? '')
const opacity = ref(Math.round((layer.value?.style.opacity ?? 1) * 100))
function save(): void {
  const l = layer.value
  if (!l) return
  try {
    const style = { ...l.style, opacity: opacity.value / 100 }
    if (color.value) style.color = color.value; else delete style.color
    map.editLayer(l.id, { name: name.value, style })
    modal.close(true)
  } catch (e) { reportError(e, '改样式没成功') }
}
</script>

<template>
  <div v-if="layer" class="map-form" data-testid="map-layer-style">
    <label class="map-form__row"><span class="map-form__label">名字</span><input v-model="name" class="map-input" type="text" maxlength="60" data-testid="map-layer-style-name"></label>
    <div class="map-form__row">
      <span class="map-form__label">颜色（区块用；留空 = 照导入时的自动配色）</span>
      <div class="map-form__inline">
        <input v-model="color" type="color" aria-label="颜色" data-testid="map-layer-style-color">
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="!color" @click="color = ''">自动配色</button>
      </div>
    </div>
    <label class="map-form__row"><span class="map-form__label">透明度 {{ opacity }}%</span><input v-model.number="opacity" type="range" min="10" max="100" step="5" data-testid="map-layer-style-opacity"></label>
    <div class="map-actions">
      <button class="trpg-btn" type="button" @click="modal.close(true)">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="map.readOnly || !name.trim()" data-testid="map-layer-style-save" @click="save">保存</button>
    </div>
  </div>
</template>
