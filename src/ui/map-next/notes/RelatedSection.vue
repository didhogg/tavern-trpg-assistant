<script setup lang="ts">
// 「相关」节（P8-5E 设计 E08）：这个对象和哪些东西有关、为什么。分组来自登记（地点、人物、物品、资料、笔记、失联），每条带固定的几种来源标记，点开回到来源位置。
//   自动提及只在这里显示、从来不落盘；手动关联只写发起方；视角过滤先于合并和计数。跨图没读完的来源只说「还没查完」，不说「没有」。
import { computed, markRaw } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import { REL_REASON_LABEL, groupRelated, relatedOf } from '../../../core/map/note-related'
import { refKey, type HolderRef, type KeyInfo, type TargetRef } from '../../../core/map/refs'
import PickTargetPage from './PickTargetPage.vue'
import { openNote } from './open'
import { useNotesUi } from './use-notes'

const props = defineProps<{ holder: HolderRef; readonly?: boolean }>()
const ui = useNotesUi()
const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
const groups = computed(() => groupRelated(relatedOf(refKey(props.holder), ui.relCtx.value)))
const writable = computed(() => !props.readonly && !map.readOnly)
const reasons = (sources: ReadonlyArray<{ reason: keyof typeof REL_REASON_LABEL }>): string => [...new Set(sources.map((s) => REL_REASON_LABEL[s.reason]))].join('、')
const manual = (sources: ReadonlyArray<{ reason: string }>): boolean => sources.some((s) => s.reason === 'manual')
/** 还有来源没读出来（跨图 / 没打开的来源）：只说「还没查完」。 */
const partial = computed(() => map.mapSources.some((s) => s.uses.some((u) => !!u.scene && !map.wantedScenes.includes(u.scene))))
function go(info: KeyInfo, at?: { note: string; page: string }): void {
  if (info.kind === 'feature') { map.goToFeature(`${info.layer}/${info.feature}`); return }
  if (info.kind === 'scene') { modal.close(); map.open(info.scene); return }
  if (info.kind === 'note' || info.kind === 'page') { openNote({ note: info.note, ...(info.page ? { page: info.page } : {}) }); return }
  if (at) { openNote({ note: at.note, page: at.page }); return }
  toast.push('info', '这个对象暂时不能在这里打开', { ms: 3000 })
}
function add(): void { modal.open({ key: 'rel-pick', title: '关联到…', component: markRaw(PickTargetPage), props: { holder: props.holder }, variant: 'dialog', width: 520, height: 560 }) }
async function remove(info: KeyInfo): Promise<void> {
  if (info.kind === 'note' || info.kind === 'page') return
  try { await map.removeEntity(props.holder, info as TargetRef) } catch (e) { toast.push('error', `没能取消：${e instanceof Error ? e.message : String(e)}`) }
}
</script>

<template>
  <section class="nt-sec" data-testid="related-section">
    <header class="nt-sec__head"><h4>相关</h4><span v-if="writable" class="nt-sec__acts"><button class="mn-link" type="button" data-testid="related-add" @click="add">＋ 关联…</button></span></header>
    <p v-if="!groups.length" class="nt-dlg__muted" data-testid="related-empty">{{ partial ? '还没查完（有的地图还没读出来）' : '还没有相关的内容' }}</p>
    <template v-else>
      <div v-for="g in groups" :key="g.group.id" :data-testid="`related-group-${g.group.id}`">
        <h5>{{ g.group.label }}</h5>
        <ul class="nt-sec__list">
          <li v-for="i in g.items" :key="i.target">
            <button class="nt-sec__name" type="button" :data-testid="`related-row`" @click="go(i.info, i.sources.find((s) => s.at)?.at)">{{ ui.describeKey(i.target)?.name ?? '（找不到了）' }} <em class="nt-dlg__muted">{{ reasons(i.sources) }}</em></button>
            <button v-if="writable && manual(i.sources)" class="mn-link" type="button" aria-label="取消这条手动关联" data-testid="related-remove" @click="remove(i.info)">×</button>
          </li>
        </ul>
      </div>
      <p v-if="partial" class="nt-dlg__muted" data-testid="related-partial">还没查完：有的地图还没读出来，这里可能不全。</p>
    </template>
  </section>
</template>
