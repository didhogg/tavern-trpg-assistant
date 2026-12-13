<script setup lang="ts">
// 名称、所在、按钮、标签都来自详情种类登记表（ui/map/shell.ts），这里不算。
import { computed } from 'vue'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import { useMapShell } from './shell'
import MapStateChip from './library/MapStateChip.vue'

const map = useMapStore()
const shell = useMapShell()
const id = computed(() => map.selected?.id ?? '')
const kind = computed(() => shell.detailKind.value)
/** 状态胶囊：只有引用了底本的地图才有意义（旧存档、没有地图库的图不出）。 */
const origin = computed(() => (kind.value?.origin && map.composition.baseScenes.size ? kind.value.origin(id.value) : null))
const notice = computed(() => (kind.value?.notice ? kind.value.notice(id.value) : null))
const tabs = computed(() => (kind.value?.tabs ?? []).filter((t) => !t.when || t.when(id.value)))
const tab = computed(() => { const want = kind.value ? map.ui?.detailTab[kind.value.kind] : undefined; return tabs.value.find((t) => t.id === want) ?? tabs.value[0] ?? null })
function pickTab(t: string): void { const u = map.ui; if (u && kind.value) u.detailTab[kind.value.kind] = t }
</script>

<template>
  <div v-if="kind && shell.detail.value" class="map-detail" data-testid="map-detail">
    <div class="map-detail__head" data-testid="map-detail-head">
      <div class="map-detail__top">
        <button v-if="map.detailHistory.length" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="map-detail-back" @click="map.previousDetail()"><Icon name="caret-left" :size="14" /> 返回</button>
        <button class="trpg-icon-btn" type="button" aria-label="关闭详情" data-testid="map-detail-close" @click="map.clearSelection()"><Icon name="x" :size="18" /></button>
      </div>
      <div v-if="notice" class="map-notice" role="status" data-testid="map-detail-notice">
        <span>{{ notice.text }}</span>
        <button v-if="notice.action" class="trpg-btn trpg-btn--small" type="button" data-testid="map-detail-notice-action" @click="notice.action.run()">{{ notice.action.label }}</button>
      </div>
      <div class="map-detail__title"><Icon :name="kind.icon" :size="16" /><strong data-testid="map-detail-name">{{ shell.detail.value.name }}</strong></div>
      <MapStateChip v-if="origin" v-bind="origin" />
      <div v-if="!kind.header && shell.detail.value.where" class="map-detail__where">{{ shell.detail.value.where }}</div>
      <div v-if="kind.actions?.length" class="map-detail__acts" data-testid="map-detail-actions">
        <button
          v-for="a in kind.actions" :key="a.id" class="trpg-btn trpg-btn--small" type="button"
          :disabled="!!a.disabled?.(id)" :title="a.disabled?.(id) ?? undefined" @click="a.run(id)">
  {{ a.title?.(id) ?? a.label }}
  </button>
      </div>
    </div>
    <component :is="kind.header" v-if="kind.header" :where="shell.detail.value.where" :id="id" :key="id" />
    <template v-if="tabs.length">
      <div class="map-tabs map-detail__tabs" role="tablist">
        <button v-for="t in tabs" :key="t.id" class="map-tab" type="button" role="tab" :aria-selected="t.id === tab?.id" :data-testid="`map-detail-tab-${t.id}`" @click="pickTab(t.id)">{{ t.label }}</button>
      </div>
      <component :is="tab!.component" :key="id" :id="id" />
    </template>
  </div>
</template>
