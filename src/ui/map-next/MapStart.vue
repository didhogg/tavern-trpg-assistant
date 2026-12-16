<script setup lang="ts">
// P1 / P2：未开酒馆聊天 / 未开战役（3A 前，设计 D04 全空态区分总规范）。无主壳、全空白底，只留居中同构方框：
// 无大标题、无底部小字、无虚线框、无红按钮。P1 静默不可点；P2 点整卡直调 openWizard()，有存档并排 openSaveDrawer()。
import { ref } from 'vue'
import { useCampaignStore } from '../../stores/campaign'
import { useSavesStore } from '../../stores/saves'
import Icon from '../kit/Icon.vue'
import { openSaveDrawer, openWizard } from '../saves/actions'
import { useOnShow } from '../kit/use-on-show'
import MapCard from './MapCard.vue'
import { READ_ONLY_LINES, READ_ONLY_TIP } from './texts'

defineProps<{ kind: 'no-chat' | 'no-campaign' }>()
const campaign = useCampaignStore()
const saves = useSavesStore()
const count = ref(0)
useOnShow(() => { void saves.count().then((n) => { count.value = n }) })
</script>

<template>
  <div class="mn-start" data-testid="map-start" :data-kind="kind">
    <MapCard v-if="kind === 'no-chat'" static icon="globe" title="请先在酒馆中打开一个聊天" sub="打开任意聊天后即可开团用图" testid="map-no-chat" />
    <template v-else>
      <div class="mn-start__cards">
        <MapCard icon="sparkle" title="新建战役" sub="为当前聊天开启冒险" :disabled="campaign.readOnly" :reason="READ_ONLY_TIP" testid="map-start-new" @pick="openWizard()" />
        <MapCard v-if="count > 0" icon="folder-simple" title="打开存档" :sub="`读取已有的 ${count} 个存档`" testid="map-start-saves" @pick="openSaveDrawer()" />
      </div>
      <p v-if="campaign.readOnly" class="mn-lock" data-testid="map-readonly-note"><Icon name="lock" :size="14" /><span><span v-for="s in READ_ONLY_LINES" :key="s" class="mn-lock__s">{{ s }}</span></span></p>
    </template>
  </div>
</template>
