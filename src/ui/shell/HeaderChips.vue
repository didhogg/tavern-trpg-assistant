<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import { useSavesStore } from '../../stores/saves'
import { useToastStore } from '../../stores/toast'
import { useUiStore } from '../../stores/ui'
import Icon from '../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../kit/MoreMenu.vue'
import AiPill from '../ai/AiPill.vue'
import { openSaveDrawer, saveNow } from '../saves/actions'

const props = defineProps<{ layout: 'wide' | 'mid' | 'narrow' }>()
const app = useAppStore()
const campaign = useCampaignStore()
const saves = useSavesStore()
const toast = useToastStore()
const ui = useUiStore()

const visible = computed(() => app.booted && campaign.hasCampaign)
const menu = computed<MenuItem[]>(() => [...(visible.value ? [{ key: 'saves', label: '存档' }] : []), { key: 'close', label: '收起助手' }])
const campName = computed(() => saves.view?.name ?? campaign.currentSave?.name ?? '战役')
const saveName = computed(() => campaign.currentSave?.name ?? '存档')

function onMenu(key: string): void {
  if (key === 'saves') openSaveDrawer()
  else ui.windowOpen = false
}
const explainReadOnly = () => toast.info('插件在另一个窗口里已打开，这个窗口只能查看，不能新建或修改。')
</script>

<template>
  <div class="trpg-head__chips">
    <template v-if="visible">
      <button v-if="props.layout !== 'narrow'" class="trpg-pill trpg-chip" type="button" data-testid="save-chip" aria-haspopup="dialog" @click="openSaveDrawer">
        <span class="trpg-chip__camp">{{ campName }}</span><span class="trpg-chip__save">/ {{ saveName }}</span><Icon name="caret-down" :size="14" />
      </button>
      <button v-if="campaign.dirty && !campaign.readOnly" class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" data-testid="save-button" @click="saveNow()">保存</button>
      <button v-if="campaign.readOnly" class="trpg-badge" data-tone="warn" type="button" @click="explainReadOnly">只读</button>
      <AiPill :layout="props.layout" />
    </template>
    <MoreMenu v-if="props.layout === 'narrow'" label="助手" :items="menu" @select="onMenu" />
  </div>
</template>
