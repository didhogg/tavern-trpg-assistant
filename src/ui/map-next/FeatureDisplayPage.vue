<script setup lang="ts">
// 要素显示设置（设计 D24，左栏原位换页，页头 `< 要素   要素显示设置`）：按这张图真实有的数据类型分节，只放本阶段已经能生效的项——现在只有「地名标注」一项；
//   底图淡化、文字大小、点位大小、密集聚合、网格透度等 D24 的其他行，对应能力做好的阶段再出现，这里不放不能用的假控件。
//   全部是本机观看偏好：选了立即生效、不写存档、不进撤销、不触发「有未保存修改」（label-mode.ts）。
import { computed } from 'vue'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import Segmented from '../kit/Segmented.vue'
import Switch from '../kit/Switch.vue'
import { resetTokenLabels, setTokenLabel, tokenLabels } from './token/labels'
import { LABEL_MODES, labelMode, setLabelMode, type LabelMode } from './label-mode'

const emit = defineEmits<{ back: [] }>()
const map = useMapStore()
const hasFeatures = computed(() => map.sceneLayers.some((l) => l.features.some((f) => f.geometry)))
const mode = computed({ get: () => labelMode.value as string, set: (v: string) => setLabelMode(v as LabelMode) })
const reset = (): void => { setLabelMode('auto'); resetTokenLabels() }
const hint = computed(() => LABEL_MODES.find((m) => m.id === labelMode.value)?.hint ?? '')
</script>

<template>
  <div class="mn-set" data-testid="map-display-settings">
    <div class="mn-set__head">
      <button class="mn-iconbtn" type="button" aria-label="返回要素列表" data-testid="map-display-back" @click="emit('back')"><Icon name="caret-left" :size="14" /></button>
      <span class="mn-set__crumb"><button class="mn-link" type="button" @click="emit('back')">要素</button><span class="mn-set__title">要素显示设置</span></span>
    </div>
    <div class="mn-left__scroll">
      <p class="mn-set__note">按数据类型调整显示效果，只改你这台设备上怎么看，不改战役存档。</p>
      <template v-if="hasFeatures">
        <h4 class="mn-set__sec">地理要素</h4>
        <section class="mn-set__row" data-testid="map-display-labels">
          <label class="mn-set__label">地名标注</label>
          <Segmented v-model="mode" label="地名标注" :options="LABEL_MODES.map((m) => ({ value: m.id, label: m.label }))" data-testid="map-display-label-mode" />
          <p class="mn-set__samples" data-testid="map-display-label-hint">{{ hint }}</p>
        </section>
      </template>
      <p v-else class="mn-left__none" data-testid="map-display-empty">这张图上还没有可显示的要素。</p>
      <h4 class="mn-set__sec">棋子</h4>
      <section class="mn-set__row mn-set__switch" data-testid="map-display-token-names">
        <span class="mn-set__label">一直显示棋子名字</span>
        <Switch :model-value="tokenLabels.name" label="一直显示棋子名字" @update:model-value="setTokenLabel('name', $event)" />
      </section>
      <section class="mn-set__row mn-set__switch" data-testid="map-display-token-bars">
        <span class="mn-set__label">一直显示棋子血条</span>
        <Switch :model-value="tokenLabels.hp" label="一直显示棋子血条" @update:model-value="setTokenLabel('hp', $event)" />
      </section>
      <p class="mn-set__samples">关着时，指着或选中棋子才显示。</p>
      <div class="mn-set__row">
        <button class="mn-feat__reset" type="button" :disabled="labelMode === 'auto' && !tokenLabels.name && !tokenLabels.hp" data-testid="map-display-reset" @click="reset"><Icon name="arrow-counter-clockwise" :size="13" />恢复默认显示</button>
      </div>
    </div>
  </div>
</template>
