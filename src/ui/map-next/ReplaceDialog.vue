<script setup lang="ts">
// 换成别的文件：你的修改怎么接过去（设计 P8-4 B1-4）。新文件已读进来（只读，什么都没写）：
//   自动接上（确认是同一个对象，默认折起）/ 需要你选（逐项下拉，默认「先不接，保留原样」）/ 新文件里没有的（默认保留）。
//   每一项都有安全的默认，没有「未决定」，[换文件] 随时可点；想两份都留走「同时放到这一层」，不加第三个按钮。
//   取消 / × / Esc = 这一批新读进来的文件清掉、0 写入；失败窗口不关、红字写原因，再点就是重试；成功关窗，6 秒提示条带 [撤销]。
import { computed, onBeforeUnmount, ref } from 'vue'
import type { Decisions, OldEdit } from '../../core/map/file-replace'
import { hasNothingToCarry } from '../../core/map/file-replace'
import type { ReplaceDraft } from '../../stores/map-files'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import Icon from '../kit/Icon.vue'
import Combobox from '../kit/Combobox.vue'
import SelectField from '../kit/SelectField.vue'

const props = defineProps<{ draft: ReplaceDraft; /** 这份文件在别处还有几处在用（写「只换这一处」）。 */ others: number; whereText: string }>()
const map = useMapStore()
const modal = useModalStore()
const plan = computed(() => props.draft.plan)
const decisions = ref<Decisions>({ ...props.draft.decisions })
const autoOpen = ref(false)
const KEEP = '__keep__', DROP = '__drop__'
const valueOf = (e: OldEdit): string => { const d = decisions.value[e.key]; return !d || d === 'keep' ? KEEP : d === 'drop' ? DROP : `${d.to.item}\n${d.to.id}` }
function set(e: OldEdit, v: string): void {
  decisions.value = { ...decisions.value, [e.key]: v === KEEP ? 'keep' : v === DROP ? 'drop' : { to: { item: v.split('\n')[0]!, id: v.split('\n').slice(1).join('\n') } } }
}
const describe = (e: OldEdit): string => (e.what.length ? `（${e.what.join('、')}）` : '')
/** 能接到哪几个：像的排在前面，全部列出，可以打字找。 */
const chooseOpts = computed(() => new Map((plan.value?.choose ?? []).map((e) => [e.key, [{ value: KEEP, label: '先不接，保留原样' }, ...e.candidates.map((c) => ({ value: `${e.item}\n${c.id}`, label: `接到「${c.name}」` }))]])))
const missingOpts = [{ value: KEEP, label: '保留，标记「新文件里没有」' }, { value: DROP, label: '去掉这条修改' }]
const labelOf = (v: string, opts: Array<{ value: string; label: string }>): string => opts.find((o) => o.value === v)?.label ?? ''
const sizeText = (s: { width: number; height: number } | null): string => (s ? `${s.width}×${s.height}` : '未知')
const resized = computed(() => (props.draft.kind === 'image' && props.draft.size && props.draft.size.from && props.draft.size.to && (props.draft.size.from.width !== props.draft.size.to.width || props.draft.size.from.height !== props.draft.size.to.height)))
const nothing = computed(() => props.draft.kind === 'image' || (plan.value ? hasNothingToCarry(plan.value) : true))

const busy = ref(false)
const failure = ref('')
let settled = false
async function go(): Promise<void> {
  if (busy.value || map.readOnly) return
  busy.value = true; failure.value = ''
  try { await map.commitReplace(props.draft.id, decisions.value); settled = true; modal.done() } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
async function also(): Promise<void> {
  if (busy.value || map.readOnly) return
  busy.value = true; failure.value = ''
  try { await map.commitAlso(props.draft.id); settled = true; modal.done() } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
// 取消 / ✕ / Esc 离开这一页 = 清掉这一批新读进来的文件
onBeforeUnmount(() => { if (!settled) void map.cancelReplace(props.draft.id) })
</script>

<template>
  <form class="mn-form mn-replace" data-testid="replace-file" novalidate @submit.prevent="go">
    <p v-if="failure" class="trpg-field__err mn-form__fail" role="alert" data-testid="replace-failure"><Icon name="warning" :size="14" />没有换成功：{{ failure }}</p>
    <dl v-if="draft.swap" class="mn-replace__swap" data-testid="replace-swap">
      <dt>换哪里</dt><dd data-testid="replace-where">{{ whereText }}</dd>
      <dt>新底图</dt><dd data-testid="replace-to">{{ draft.swap.to }}<em>{{ draft.swap.online ? '在线地址，要联网' : '本地文件' }}</em></dd>
      <dt>原来的</dt><dd data-testid="replace-old">{{ draft.oldName }}<em>{{ draft.swap.kept ? '留作备用' : others > 0 ? '这里不再用，别处照旧' : '不再放在这里' }}</em></dd>
    </dl>
    <p v-else class="mn-form__lead" data-testid="replace-lead">{{ others > 0 ? `只换「${whereText}」这一处；别处仍用旧文件。` : `换完以后「${whereText}」用新文件，旧文件不再放在这里。` }}</p>

    <template v-if="draft.kind === 'data' && plan && !nothing">
      <section class="mn-replace__sec" data-testid="replace-auto">
        <button type="button" class="mn-replace__head" :aria-expanded="autoOpen" :disabled="!plan.auto.length" data-testid="replace-auto-toggle" @click="autoOpen = !autoOpen">
          <Icon :name="autoOpen ? 'caret-down' : 'caret-right'" :size="12" /><b>自动接上 {{ plan.auto.length }} 项</b><em>确认是同一个对象，修改、笔记、关联、队伍照旧</em>
        </button>
        <ul v-if="autoOpen" class="mn-replace__rows"><li v-for="e in plan.auto" :key="e.key">{{ e.name }}<em>{{ describe(e) }}</em></li></ul>
      </section>
      <section v-if="plan.choose.length" class="mn-replace__sec" data-testid="replace-choose">
        <p class="mn-replace__head"><b>需要你选 {{ plan.choose.length }} 项</b></p>
        <div v-for="e in plan.choose" :key="e.key" class="mn-replace__item" :data-testid="`replace-item-${e.key}`">
          <span class="mn-replace__name">{{ e.name }}<em>{{ describe(e) }}</em></span>
          <Combobox :model-value="valueOf(e)" :label="`${e.name} 怎么接`" :options="chooseOpts.get(e.key)!" @update:model-value="(v: string | undefined) => set(e, v ?? KEEP)" />
        </div>
      </section>
      <section v-if="plan.missing.length" class="mn-replace__sec" data-testid="replace-missing">
        <p class="mn-replace__head"><b>新文件里没有的 {{ plan.missing.length }} 项</b></p>
        <div v-for="e in plan.missing" :key="e.key" class="mn-replace__item" :data-testid="`replace-item-${e.key}`">
          <span class="mn-replace__name">{{ e.name }}<em>{{ describe(e) }}</em></span>
          <SelectField :model-value="valueOf(e)" :label="`${e.name} 怎么办`" :options="missingOpts" :selected-label="labelOf(valueOf(e), missingOpts)" @update:model-value="(v: string | undefined) => set(e, v ?? KEEP)" />
        </div>
      </section>
    </template>
    <p v-else-if="draft.kind === 'data'" class="mn-replace__none" data-testid="replace-none">这份文件上没有你挂过、改过的东西，直接换就行。</p>

    <p v-if="draft.note" class="mn-impact__note" data-testid="replace-note"><Icon name="info" :size="14" />{{ draft.note }}</p>
    <p v-if="draft.coordsChanged && draft.kind === 'data'" class="mn-impact__note is-warn" data-testid="replace-warn"><Icon name="warning" :size="14" />新文件的坐标范围和原来不同：换完看一眼位置对不对，对不上就重新对齐。</p>
    <p v-if="resized" class="mn-impact__note is-warn" data-testid="replace-size"><Icon name="warning" :size="14" />新文件尺寸 {{ sizeText(draft.size!.to) }}，原来 {{ sizeText(draft.size!.from) }}：位置对不上的数据可能要重新对齐。</p>
    <p class="mn-impact__note" data-testid="replace-also-note"><Icon name="info" :size="14" />不想换掉旧的？可以把新文件 <button type="button" class="mn-replace__link" :disabled="busy" data-testid="replace-also" @click="also">同时放到这一层</button>，两份都保留。</p>
    <div class="mn-form__actions mn-levelop__actions">
      <button class="trpg-btn" type="button" data-testid="replace-cancel" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="busy || map.readOnly" data-testid="replace-go">换文件</button>
    </div>
  </form>
</template>
