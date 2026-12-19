<script setup lang="ts">
// D09 「添加地图」工作台（2A）：页签栏只显示已实装的两项 [从文件导入] [新建空白图]；书架、资料库、跨战役同步到阶段才长出来，不画假页签。
//   弹窗标题永远是「添加地图」。切页签不丢当前页签里已读的内容之外的东西：导入读到一半时不能切页签（先取消或确认）。
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { familyHasLibraryMaps, mapLibraryTab } from '../../rules/system-modules'
import { CODE_SETS } from '../../library/sources'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import { useLibViewStore } from '../../stores/libview'
import type { AddIntent } from './import-flow'
import ImportFilesTab from './ImportFilesTab.vue'
import ImportLibraryTab from './ImportLibraryTab.vue'
import ImportCampaignTab from './ImportCampaignTab.vue'
import ImportShelfTab from './ImportShelfTab.vue'
import NewBlankPage from './NewBlankPage.vue'

const props = defineProps<{ intent: AddIntent }>()
// 页签④ 由体系登记决定出不出现（rules/system-modules.ts 的 mapSources）：非适用体系完全不渲染，不放灰禁假页签
const app = useAppStore()
const campaign = useCampaignStore()
const lib = useLibViewStore()
const family = computed(() => (campaign.workspace ? app.svc().rules.get(campaign.workspace.ruleId)?.family ?? null : null))
// 刷新后直接从地图页进来时书架设置还没读（只有【库】页、人物页读过）：窗口打开时补读（同人物页），读的时候页签④按体系登记先出现、页签里显示骨架；
//   读完发现这个战役的资料集格式不在登记里，页签④收起并回到「从文件导入」。
const loaded = computed(() => !!lib.campaignLib)
const hasLibrary = computed(() => (loaded.value ? mapLibraryTab(family.value, CODE_SETS[lib.campaignLib?.codeSet ?? '']?.format) : familyHasLibraryMaps(family.value)))
onMounted(() => { if (!lib.campaignLib && !lib.loading) void lib.load(app.svc(), campaign.owner?.ownerKey ?? null) })
type TabId = 'import' | 'blank' | 'shelf' | 'library' | 'campaign'
const tab = ref<TabId>(props.intent.tab === 'library' && !hasLibrary.value ? 'import' : props.intent.tab ?? 'import')
watch(hasLibrary, (on) => { if (!on && tab.value === 'library') tab.value = 'import' })
// 页签放不下时可横向滑：两端用 ‹ › 提示还有更多（不靠悬停），当前页签自动滚进可见范围
const bar = ref<HTMLElement | null>(null)
const more = ref({ left: false, right: false })
function measure(): void { const el = bar.value; if (!el) return; more.value = { left: el.scrollLeft > 2, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 2 } }
const nudge = (dir: -1 | 1): void => { bar.value?.scrollBy({ left: dir * 140, behavior: 'smooth' }) }
let tabObs: ResizeObserver | undefined
onMounted(() => { if (bar.value && typeof ResizeObserver !== 'undefined') { tabObs = new ResizeObserver(measure); tabObs.observe(bar.value) } void nextTick(() => { bar.value?.querySelector('.is-on')?.scrollIntoView({ inline: 'nearest', block: 'nearest' }); measure() }) })
onBeforeUnmount(() => tabObs?.disconnect())
watch(tab, () => { void nextTick(() => { bar.value?.querySelector('.is-on')?.scrollIntoView({ inline: 'nearest', block: 'nearest' }); measure() }) })
const toShelf = props.intent.target === 'shelf'
const tabs = computed<Array<{ value: TabId; label: string }>>(() => toShelf ? [{ value: 'import', label: '导入到地图库' }] : [{ value: 'import', label: '从文件导入' }, { value: 'blank', label: '新建空白图' }, { value: 'shelf', label: '从地图库选取' }, ...(hasLibrary.value ? [{ value: 'library' as const, label: '从资料库选取' }] : []), ...(campaign.workspace ? [{ value: 'campaign' as const, label: '从其他战役复制' }] : [])])
</script>

<template>
  <div class="mn-addmap" data-testid="map-add">
    <div class="mn-addmap__tabwrap">
      <button v-if="more.left" class="mn-addmap__more" type="button" aria-label="向左看更多页签" data-testid="add-tabs-left" @click="nudge(-1)">‹</button>
      <div ref="bar" class="mn-addmap__tabs" role="tablist" aria-label="添加方式" @scroll.passive="measure">
      <button v-for="t in tabs" :key="t.value" class="mn-addmap__tab" :class="{ 'is-on': tab === t.value }" type="button" role="tab" :aria-selected="tab === t.value" :data-testid="`add-tab-${t.value}`" @click="tab = t.value">{{ t.label }}</button>
      </div>
      <button v-if="more.right" class="mn-addmap__more" type="button" aria-label="向右看更多页签" data-testid="add-tabs-right" @click="nudge(1)">›</button>
    </div>
    <ImportFilesTab v-if="tab === 'import'" :intent="intent" />
    <ImportShelfTab v-else-if="tab === 'shelf'" :intent="intent" />
    <ImportLibraryTab v-else-if="tab === 'library'" :intent="intent" />
    <ImportCampaignTab v-else-if="tab === 'campaign'" />
    <NewBlankPage v-else :atlas="intent.atlas ?? null" :parent="intent.parent ?? null" />
  </div>
</template>
