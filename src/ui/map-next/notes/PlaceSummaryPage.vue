<script setup lang="ts">
// 地点卡片（P8-5E 设计 E04.3、稿 §5.9.16）：点正文里的地点、点【关联】里地图上的东西看到的小页——名字、在哪、它自己的笔记和关联；[在地图上看] 关闭弹窗跳过去，提示条给「回到…」。
import type { HolderRef } from '../../../core/map/refs'
import { ref } from 'vue'
import HeldEnd from '../object/HeldEnd.vue'
import HeldPane from '../object/HeldPane.vue'
import TabRow from '../object/TabRow.vue'
import { useHeld, type HeldPage } from '../object/use-held'
import type { From } from './open-target'
import { usePlaceCard } from './use-place-card'

const props = defineProps<{ place: Extract<HolderRef, { kind: 'scene' | 'feature' | 'embedded' }> & { /** 指着哪一层楼。 */ level?: string }; from?: From }>()
const { holder, info, state, why, load, go } = usePlaceCard(() => props.place, () => props.from)
const held = useHeld(() => holder.value, () => info.value?.name ?? ''), page = ref<HeldPage>('notes')
</script>

<template>
  <div class="nt-sum" data-testid="place-summary">
    <p v-if="state === 'wait'" class="nt-dlg__muted rl-wait" data-testid="place-summary-wait">正在读…</p>
    <p v-else-if="state === 'failed'" data-testid="place-summary-failed">没读出来：{{ why }} <button class="ob-link" type="button" data-testid="place-summary-retry" @click="load(true)">再试</button></p>
    <p v-else-if="!info" class="nt-dlg__muted" data-testid="place-summary-gone">已经不在了。</p>
    <template v-else>
      <strong data-testid="place-summary-name">{{ info.name }}</strong>
      <p class="nt-dlg__muted" data-testid="place-summary-path">{{ info.path }}</p>
      <button class="trpg-btn" type="button" data-testid="place-summary-go" @click="go">{{ place.kind === 'scene' ? '打开这张地图' : '在地图上看' }} ▸</button>
      <TabRow v-model="page" :tabs="held.tabs.value" label="笔记、关联"><template #end><HeldEnd :held="held" :page="page" /></template></TabRow>
      <HeldPane :held="held" :page="page" />
    </template>
  </div>
</template>
