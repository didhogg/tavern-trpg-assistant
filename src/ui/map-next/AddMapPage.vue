<script setup lang="ts">
// D09 「添加地图」工作台（2A）：页签栏只显示已实装的两项 [从文件导入] [新建空白图]；书架、资料库、跨战役同步到阶段才长出来，不画假页签。
//   弹窗标题永远是「添加地图」。切页签不丢当前页签里已读的内容之外的东西：导入读到一半时不能切页签（先取消或确认）。
import { computed, ref } from 'vue'
import { mapLibraryTab } from '../../rules/system-modules'
import { CODE_SETS } from '../../library/sources'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import { useLibViewStore } from '../../stores/libview'
import type { AddIntent } from './import-flow'
import ImportFilesTab from './ImportFilesTab.vue'
import ImportLibraryTab from './ImportLibraryTab.vue'
import NewBlankPage from './NewBlankPage.vue'

const props = defineProps<{ intent: AddIntent }>()
// 页签④ 由体系登记决定出不出现（rules/system-modules.ts 的 mapSources）：非适用体系完全不渲染，不放灰禁假页签
const app = useAppStore()
const campaign = useCampaignStore()
const lib = useLibViewStore()
const family = computed(() => (campaign.workspace ? app.svc().rules.get(campaign.workspace.ruleId)?.family ?? null : null))
const hasLibrary = computed(() => mapLibraryTab(family.value, CODE_SETS[lib.campaignLib?.codeSet ?? '']?.format))
type TabId = 'import' | 'blank' | 'library'
const tab = ref<TabId>(props.intent.tab === 'library' && !hasLibrary.value ? 'import' : props.intent.tab ?? 'import')
const tabs = computed<Array<{ value: TabId; label: string }>>(() => [{ value: 'import', label: '从文件导入' }, { value: 'blank', label: '新建空白图' }, ...(hasLibrary.value ? [{ value: 'library' as const, label: '从资料库选取' }] : [])])
</script>

<template>
  <div class="mn-addmap" data-testid="map-add">
    <div class="mn-addmap__tabs" role="tablist" aria-label="添加方式">
      <button v-for="t in tabs" :key="t.value" class="mn-addmap__tab" :class="{ 'is-on': tab === t.value }" type="button" role="tab" :aria-selected="tab === t.value" :data-testid="`add-tab-${t.value}`" @click="tab = t.value">{{ t.label }}</button>
    </div>
    <ImportFilesTab v-if="tab === 'import'" :intent="intent" />
    <ImportLibraryTab v-else-if="tab === 'library'" :intent="intent" />
    <NewBlankPage v-else :atlas="intent.atlas ?? null" :parent="intent.parent ?? null" />
  </div>
</template>
