<script setup lang="ts">
// D04-B：未开酒馆聊天 / 未开战役（3A 前的过渡，设计 baa5acbd）。与「新建空白地图」同款居中羊皮纸卡片；
// 对齐首页空态（ui/home/HomeEmpty.vue）的两个真实状态；不出现「当前战役还没有地图」之类的误导文案。
import { ref } from 'vue'
import { useCampaignStore } from '../../stores/campaign'
import { useSavesStore } from '../../stores/saves'
import { openSaveDrawer, openWizard } from '../saves/actions'
import { useOnShow } from '../kit/use-on-show'
import MapCard from './MapCard.vue'
import { READ_ONLY_TIP } from './texts'

defineProps<{ kind: 'no-chat' | 'no-campaign' }>()
const campaign = useCampaignStore()
const saves = useSavesStore()
const count = ref(0)
useOnShow(() => { void saves.count().then((n) => { count.value = n }) })
</script>

<template>
  <div class="mn-start" data-testid="map-start" :data-kind="kind">
    <template v-if="kind === 'no-chat'">
      <h2 class="mn-start__title">还没有打开酒馆聊天</h2>
      <MapCard static icon="globe" title="请先在酒馆中打开一个聊天" sub="打开任意聊天后即可开团用图" testid="map-no-chat" />
    </template>
    <template v-else>
      <h2 class="mn-start__title">当前还没有开启战役</h2>
      <div class="mn-start__cards">
        <MapCard icon="sparkle" title="新建战役" sub="为当前聊天开启新冒险" :disabled="campaign.readOnly" :reason="READ_ONLY_TIP" testid="map-start-new" @pick="openWizard()" />
        <MapCard v-if="count > 0" icon="folder-simple" title="打开存档" :sub="`读取已有的 ${count} 个存档`" testid="map-start-saves" @pick="openSaveDrawer()" />
      </div>
      <p class="mn-start__note">地图库书架将在后续单元开放。</p>
    </template>
  </div>
</template>
