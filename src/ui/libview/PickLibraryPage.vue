<script setup lang="ts">
// 全库数据搜索，在挑的时候（稿 §5.5.3）：左边就是平时那一页，每行多一个框；右边看清楚再勾；最底下是给谁、已勾几个。
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { useLibViewStore } from '../../stores/libview'
import { useModalStore } from '../../stores/modal'
import { usePickStore } from '../../stores/pick'
import { useUiStore } from '../../stores/ui'
import Icon from '../kit/Icon.vue'
import PickBar from '../kit/PickBar.vue'
import EntryPage from './EntryPage.vue'
import MapDetailPage from './MapDetailPage.vue'
import PickBookPane from './PickBookPane.vue'
import SearchPage from './SearchPage.vue'
import { lookKey, pane, type LookAt } from './pick-library'

const props = defineProps<{ pageKey: string }>()
const ui = useUiStore(), modal = useModalStore(), pick = usePickStore(), lib = useLibViewStore()
const wide = computed(() => ui.layout === 'wide'), viewing = ref(false)
/** 右边看过的一串，最后一个是正看着的；从列表点的重新开始，卡里点的往后接。 */
const looks = shallowRef<LookAt[]>([]), now = computed(() => looks.value.at(-1) ?? null)
function look(l: LookAt): void { looks.value = [l]; viewing.value = true }
function back(): void { if (looks.value.length > 1) looks.value = looks.value.slice(0, -1); else viewing.value = false }
/** 窄屏看卡时，Esc 先退回列表。 */
function keys(e: KeyboardEvent): void { if (e.key === 'Escape' && (looks.value.length > 1 || (!wide.value && viewing.value))) { e.preventDefault(); e.stopPropagation(); back() } }
const mine = (l: LookAt): boolean => { if (modal.top?.key !== props.pageKey || !now.value) return false; looks.value = [...looks.value, l]; return true }
onMounted(() => { pane.value = mine })
onBeforeUnmount(() => { if (pane.value === mine) pane.value = null })
const finish = (): void => { void pick.finish() }
</script>

<template>
  <div class="tp pk" :data-viewing="viewing || undefined" data-testid="pick-library" @keydown="keys">
    <div v-show="wide || !viewing" class="tp-list"><SearchPage picking :at="now ? lookKey(looks[0]!) : ''" @look="look" @finish="finish" /></div>
    <div v-if="wide || viewing" class="tp-card pk-card">
      <button v-if="now && (looks.length > 1 || !wide)" type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet pk-back" data-testid="pick-back" @click="back"><Icon name="caret-left" :size="14" />{{ looks.length > 1 ? looks.at(-2)!.name : '回到列表' }}</button>
      <p v-if="!now" class="lib-muted pk-hint">点前面的框是勾；点名字，右边就是它的卡。</p>
      <EntryPage v-else-if="now.kind === 'entry' && lib.campaignLib" :key="lookKey(now)" :entry-ref="now.ref" :page-key="`pick:${lookKey(now)}`" v-bind="now.selection ? { selection: now.selection } : {}" body-only />
      <PickBookPane v-else-if="now.kind === 'book'" :key="lookKey(now)" :id="now.id" :set="now.set" :prop="now.prop" :name="now.name" @finish="finish" />
      <MapDetailPage v-else-if="now.kind === 'map'" :key="lookKey(now)" :set="now.set" :prop="now.prop" :corpus="now.corpus" :map="now.map" :name="now.name" />
    </div>
    <PickBar @finish="finish" />
  </div>
</template>
