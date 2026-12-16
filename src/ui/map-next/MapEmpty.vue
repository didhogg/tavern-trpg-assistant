<script setup lang="ts">
// D04：空战役起手页 / 未开战役过渡提示 / 只读态（P8-3 1A）。1A 只点亮「新建空白地图」一张卡，其余三张随 2A/2B/3A 点亮，这里不画。
import { useMapStore } from '../../stores/map'
import { useUiStore } from '../../stores/ui'
import Icon from '../kit/Icon.vue'
import { openNewBlank } from './open-new-blank'

defineProps<{ kind: 'no-campaign' | 'empty' }>()
const map = useMapStore()
const ui = useUiStore()
</script>

<template>
  <div class="mn-empty" data-testid="map-empty">
    <template v-if="kind === 'no-campaign'">
      <div class="trpg-empty" data-testid="map-no-campaign">
        <Icon name="info" :size="18" />
        <p>当前未打开战役，请先去首页开启战役（地图库书架将在后续单元开放）。</p>
        <button class="trpg-btn trpg-btn--primary" type="button" data-testid="map-go-home" @click="ui.go('home')">去首页开战役</button>
      </div>
    </template>
    <template v-else>
      <h2 class="mn-empty__title">当前战役还没有地图</h2>
      <div class="mn-empty__cards">
        <button class="mn-card" type="button" :disabled="map.readOnly" :title="map.readOnly ? '另一个窗口正在使用助手，此窗口为只读' : undefined" data-testid="map-card-blank" @click="openNewBlank()">
          <Icon name="map-trifold" :size="28" />
          <strong>新建空白地图</strong>
          <span>先建位后补底图</span>
        </button>
      </div>
      <p v-if="map.readOnly" class="trpg-field__hint" data-testid="map-readonly-note"><Icon name="lock" :size="14" />另一个窗口正在使用助手，此窗口为只读，不能新建地图。</p>
    </template>
  </div>
</template>
